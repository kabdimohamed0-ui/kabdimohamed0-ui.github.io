import React, { useEffect, useRef, useState } from "react";

// WebGL black-hole renderer adapted from the supplied "ATLASMARKET - aperçu 3D" preview.
// Pipeline: ray-marched accretion disc (with light bending) -> two-level bloom -> filmic composite.
// Kept dependency-free so it can be dropped into any view.

const VERTEX_SHADER = `
attribute vec2 p;
varying vec2 uv;
void main() {
  uv = p * .5 + .5;
  gl_Position = vec4(p, 0., 1.);
}
`;

const SCENE_FRAGMENT = `
precision highp float;
varying vec2 uv;
uniform vec2 uRes;      // render size in pixels
uniform vec2 uCentre;   // hole centre, in half-heights from the canvas centre
uniform float uFocal, uTime, uDist, uIncl, uAz, uRoll;

const float R_IN = 2.7;
const float R_OUT = 10.5;
const float R_FAR = 24.;

float hash(vec3 p) {
  p = fract(p * vec3(.1031, .1030, .0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y) * p.z);
}

float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(
    mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
    f.z
  );
}

// Gas filaments: fine across the radius, long along the orbit.
float gas(float r, float a, float seed) {
  vec2 c = vec2(cos(a), sin(a));
  float n = noise(vec3(c * 1.6, r * 1.5 + seed)) * .42;
  n += noise(vec3(c * 2.7 + 7., r * 4.2 + seed)) * .30;
  n += noise(vec3(c * 4.5 + 3., r * 11. + seed)) * .18;
  n += noise(vec3(c * 8. + 5., r * 25. + seed)) * .10;
  return n;
}

// Two offset, cross-faded cycles let the inner disc orbit faster forever without winding up.
float swirl(float r, float a) {
  float w = 5.2 * pow(r, -1.5);
  float t = uTime / 26.;
  float p1 = fract(t), p2 = fract(t + .5);
  float g1 = gas(r, a - w * (p1 - .5) * 26., floor(t) * 5.3);
  float g2 = gas(r, a - w * (p2 - .5) * 26., floor(t + .5) * 5.3 + 41.);
  return mix(g1, g2, abs(p1 * 2. - 1.));
}

vec2 disc(vec3 hit, vec3 dir) {
  float r = length(hit.xz);
  float g = swirl(r, atan(hit.z, hit.x));
  float edge = smoothstep(R_IN, R_IN + .35, r) * (1. - smoothstep(R_OUT * .45, R_OUT, r + (g - .5) * 5.));
  float body = smoothstep(.26, .74, g);
  float heat = pow(R_IN / r, 2.1);
  // Relativistic beaming: the side turning towards us is brighter.
  vec3 v = normalize(vec3(-hit.z, 0., hit.x)) * sqrt(.5 / (r - 1.));
  float shift = sqrt(max(1. - 1.5 / r, 0.)) / (1. - dot(v, -dir));
  float light = heat * (.12 + 1.9 * body * body) * pow(shift, 2.6) * 3.4;
  return vec2(light, clamp(edge * (.35 + body), 0., 1.)) * vec2(edge, 1.);
}

float stars(vec3 d) {
  float s = 0.;
  for (int i = 0; i < 2; i++) {
    float k = i == 0 ? 46. : 110.;
    vec3 q = d * k, c = floor(q);
    float h = hash(c + float(i) * 17.);
    if (h > (i == 0 ? .962 : .955)) {
      vec3 o = vec3(hash(c + 3.1), hash(c + 5.7), hash(c + 9.2)) * .6 + .2;
      float e = length(fract(q) - o);
      float m = hash(c + 21.);
      s += exp(-e * e * (i == 0 ? 210. : 120.)) * (.12 + 1.5 * m * m * m);
    }
  }
  float dust = noise(d * 2.2 + 4.) * noise(d * 5.1);
  return s * .6 + pow(dust, 2.2) * .085;
}

void main() {
  vec2 q = (uv * 2. - 1.) * vec2(uRes.x / uRes.y, 1.) - uCentre;
  float cr = cos(uRoll), sr = sin(uRoll);
  q = mat2(cr, -sr, sr, cr) * q;

  float ci = cos(uIncl), si = sin(uIncl), ca = cos(uAz), sa = sin(uAz);
  vec3 pos = uDist * vec3(ci * sa, si, ci * ca);
  vec3 f = -pos / uDist, rt = vec3(ca, 0., -sa), up = cross(rt, f);
  vec3 dir = normalize(q.x * rt + q.y * up + uFocal * f);

  // Jump straight to the region where light bends noticeably.
  if (uDist > R_FAR) {
    float b = dot(pos, dir), d = b * b - uDist * uDist + R_FAR * R_FAR;
    if (d > 0.) pos += dir * (-b - sqrt(d) + .001);
  }

  vec3 L = cross(pos, dir);
  float h2 = dot(L, L), haze = 0., caught = 0.;
  vec3 h0 = vec3(0.), h1 = vec3(0.), d0 = dir, d1 = dir;
  int hits = 0;

  for (int i = 0; i < 130; i++) {
    float r2 = dot(pos, pos), r = sqrt(r2);
    if (r < 1.02) { caught = 1.; break; }
    if (r > R_FAR && dot(pos, dir) > 0.) break;
    float dt = clamp((r - .85) * .16, .035, 1.5);
    vec3 a = -1.5 * h2 * pos / (r2 * r2 * r);
    vec3 mid = dir + a * dt * .5;
    vec3 next = pos + mid * dt;
    float n2 = dot(next, next);
    dir = mid - .75 * h2 * next * dt / (n2 * n2 * sqrt(n2));
    if (pos.y * next.y < 0.) {
      vec3 x = mix(pos, next, pos.y / (pos.y - next.y));
      float xr = length(x.xz);
      if (xr > R_IN && xr < R_OUT) {
        if (hits == 0) { h0 = x; d0 = normalize(mid); }
        else if (hits == 1) { h1 = x; d1 = normalize(mid); }
        hits++;
      }
    }
    float pr = length(next.xz);
    haze += exp(-abs(next.y) * 3.2) * smoothstep(R_IN - .4, R_IN + .8, pr) * exp(-pr * .42) * dt;
    pos = next;
  }

  float l = 0., t = 1.;
  if (hits > 0) { vec2 s = disc(h0, d0); l += s.x * t; t *= 1. - s.y * .92; }
  if (hits > 1) { vec2 s = disc(h1, d1); l += s.x * t; t *= 1. - s.y * .92; }
  // Light that circled the hole: the photon ring, never thinner than pixels can show.
  float w = max(.018, 1.8 * uDist * 2. / (uFocal * uRes.y));
  float k = (sqrt(h2) - 2.6) / w;
  l += exp(-k * k) * min(1., .03 / w) * 1.5 * t;
  if (caught < .5) l += stars(normalize(dir)) * t;
  l += haze * .16;
  gl_FragColor = vec4(vec3(sqrt(clamp(l, 0., 4.) * .25)), 1.);
}
`;

const BLUR_FRAGMENT = `
precision mediump float;
varying vec2 uv;
uniform sampler2D uTex;
uniform vec2 uStep;
uniform float uCut;

float s(vec2 o) {
  float v = texture2D(uTex, uv + o * uStep).r;
  v = v * v * 4.;
  return max(v - uCut, 0.);
}

void main() {
  float l = s(vec2(0.)) * .227
    + (s(vec2(1.385)) + s(vec2(-1.385))) * .316
    + (s(vec2(3.231)) + s(vec2(-3.231))) * .0703;
  gl_FragColor = vec4(vec3(sqrt(min(l, 4.) * .25)), 1.);
}
`;

const COMPOSITE_FRAGMENT = `
precision highp float;
varying vec2 uv;
uniform sampler2D uScene, uNear, uWide;
uniform float uGain, uSeed, uSun;

float v(sampler2D t) {
  float x = texture2D(t, uv).r;
  return x * x * 4.;
}

// uSun = 0 -> pure monochrome black hole; uSun = 1 -> sun palette (ember, orange, gold, white-hot).
vec3 palette(float lum) {
  float l = clamp(lum, 0., 1.6);
  if (uSun < .5) return vec3(l);
  vec3 ember = vec3(.55, .10, .015);
  vec3 orange = vec3(1.0, .42, .06);
  vec3 gold = vec3(1.0, .74, .26);
  vec3 hot = vec3(1.0, .96, .84);
  vec3 col = mix(ember * (l * 2.2), orange, smoothstep(.03, .30, l));
  col = mix(col, gold, smoothstep(.28, .68, l));
  col = mix(col, hot, smoothstep(.72, 1.15, l));
  return col * (0.92 + 0.35 * l);
}

void main() {
  float l = v(uScene) + v(uNear) * .55 + v(uWide) * .75;
  l = 1. - exp(-l * 1.25 * uGain);
  l = pow(l, .82);
  float g = fract(sin(dot(gl_FragCoord.xy + uSeed, vec2(12.9898, 78.233))) * 43758.5453);
  l += (g - .5) * .022;
  gl_FragColor = vec4(palette(max(l, 0.)), 1.);
}
`;

export function createBlackHoleRenderer(canvas) {
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "high-performance"
  });
  if (!gl || gl.isContextLost()) return null;

  const compile = (type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader) || "Shader compile error");
    }
    return shader;
  };

  const makeProgram = (fragmentSource) => {
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX_SHADER));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragmentSource));
    gl.bindAttribLocation(program, 0, "p");
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) || "Program link error");
    }
    const locations = {};
    return {
      id: program,
      at: (name) => (name in locations ? locations[name] : (locations[name] = gl.getUniformLocation(program, name)))
    };
  };

  const makeTarget = () => {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]
    ].forEach(([key, value]) => gl.texParameteri(gl.TEXTURE_2D, key, value));
    return { tex: texture, fbo: gl.createFramebuffer(), w: 0, h: 0 };
  };

  const sizeTarget = (target, width, height) => {
    if (target.w === width && target.h === height) return;
    target.w = width;
    target.h = height;
    gl.bindTexture(gl.TEXTURE_2D, target.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target.tex, 0);
  };

  const sceneProgram = makeProgram(SCENE_FRAGMENT);
  const blurProgram = makeProgram(BLUR_FRAGMENT);
  const compositeProgram = makeProgram(COMPOSITE_FRAGMENT);

  const full = makeTarget();
  const nearA = makeTarget();
  const nearB = makeTarget();
  const wideA = makeTarget();
  const wideB = makeTarget();

  const vertexBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const draw = (target) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fbo : null);
    gl.viewport(0, 0, target ? target.w : canvas.width, target ? target.h : canvas.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const blur = (sourceTexture, destination, stepX, stepY, cut) => {
    gl.bindTexture(gl.TEXTURE_2D, sourceTexture);
    gl.uniform2f(blurProgram.at("uStep"), stepX / destination.w, stepY / destination.h);
    gl.uniform1f(blurProgram.at("uCut"), cut);
    draw(destination);
  };

  return (params, scale = 1) => {
    // Composite leaves units 1-2 active, so always reset before allocating/binding textures.
    gl.activeTexture(gl.TEXTURE0);
    const width = Math.max(2, Math.round(canvas.width * scale));
    const height = Math.max(2, Math.round(canvas.height * scale));
    sizeTarget(full, width, height);
    sizeTarget(nearA, Math.max(2, width >> 2), Math.max(2, height >> 2));
    sizeTarget(nearB, Math.max(2, width >> 2), Math.max(2, height >> 2));
    sizeTarget(wideA, Math.max(2, width >> 4), Math.max(2, height >> 4));
    sizeTarget(wideB, Math.max(2, width >> 4), Math.max(2, height >> 4));

    gl.useProgram(sceneProgram.id);
    gl.uniform2f(sceneProgram.at("uRes"), width, height);
    gl.uniform2f(sceneProgram.at("uCentre"), params.cx, params.cy);
    [
      ["uFocal", params.focal],
      ["uTime", params.time],
      ["uDist", params.dist],
      ["uIncl", params.incl],
      ["uAz", params.az],
      ["uRoll", params.roll]
    ].forEach(([name, value]) => gl.uniform1f(sceneProgram.at(name), value));
    draw(full);

    gl.useProgram(blurProgram.id);
    gl.uniform1i(blurProgram.at("uTex"), 0);
    blur(full.tex, nearA, 1, 0, 0.35);
    blur(nearA.tex, nearB, 0, 1, 0);
    blur(nearB.tex, wideA, 1.4, 0, 0);
    blur(wideA.tex, wideB, 0, 1.4, 0);
    blur(wideB.tex, wideA, 2.4, 0, 0);
    blur(wideA.tex, wideB, 0, 2.4, 0);

    gl.useProgram(compositeProgram.id);
    [full, nearB, wideB].forEach((target, index) => {
      gl.activeTexture(gl.TEXTURE0 + index);
      gl.bindTexture(gl.TEXTURE_2D, target.tex);
    });
    gl.uniform1i(compositeProgram.at("uScene"), 0);
    gl.uniform1i(compositeProgram.at("uNear"), 1);
    gl.uniform1i(compositeProgram.at("uWide"), 2);
    gl.uniform1f(compositeProgram.at("uGain"), params.gain);
    gl.uniform1f(compositeProgram.at("uSeed"), (60 * params.time) % 97);
    // Midnight keeps the classic white hole; Solar renders a sun-coloured accretion disc.
    const currentTheme = typeof document !== "undefined" ? document.documentElement.dataset.theme || "void" : "void";
    gl.uniform1f(compositeProgram.at("uSun"), currentTheme === "void" ? 0 : 1);
    draw(null);
    gl.activeTexture(gl.TEXTURE0);
  };
}

const PRESETS = {
  // dist/incl/roll/gain mirror the original preview presets; quality keeps the fragment raymarch smooth.
  auth: { dist: 17, incl: 9, roll: -13, gain: 0.95, shadow: 0.5, quality: 0.62 },
  hero: { dist: 17, incl: 11, roll: 14, gain: 1, shadow: 0.46, quality: 0.78 }
};

const DEG = Math.PI / 180;

export default function BlackHoleCanvas({ className = "", variant = "hero", interactive = true }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return undefined;

    let renderer = null;
    try {
      renderer = createBlackHoleRenderer(canvas);
    } catch (err) {
      console.warn("[blackhole] WebGL disabled:", err.message);
    }
    if (!renderer) {
      setFailed(true);
      return undefined;
    }

    const preset = PRESETS[variant] || PRESETS.hero;
    const motionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    let reduced = Boolean(motionQuery?.matches);
    let visible = true;
    let disposed = false;
    let running = false;
    let frame = 0;
    let contextLost = false;
    let quality = 0.7;
    let frames = 0;
    let frameTimeSum = 0;
    let downgrades = 0;

    const state = {
      time: 40,
      az: 0.6,
      targetX: 0,
      targetY: 0,
      x: 0,
      y: 0,
      last: 0
    };

    const initialQuality = () => {
      if (reduced) return 0.48;
      if (window.innerWidth < 700) return Math.min(0.56, preset.quality);
      return preset.quality;
    };
    quality = initialQuality();

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const cssW = Math.max(2, rect.width || wrap.clientWidth || 320);
      const cssH = Math.max(2, rect.height || wrap.clientHeight || 260);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      // The scene shader is heavy (130 march steps), so render below CSS resolution and
      // let adaptQuality() lower it further on slow GPUs.
      const targetW = Math.max(2, Math.round(cssW * dpr * quality));
      const targetH = Math.max(2, Math.round(cssH * dpr * quality));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    };

    const paramsForFrame = () => {
      const focal = (preset.shadow * preset.dist) / 2.6;
      return {
        cx: 0,
        cy: 0,
        focal,
        time: state.time,
        dist: preset.dist,
        incl: preset.incl * DEG + 0.07 * state.y,
        az: state.az,
        roll: preset.roll * DEG + 0.05 * state.x,
        gain: preset.gain
      };
    };

    const paint = () => {
      if (disposed || contextLost || !renderer) return;
      try {
        renderer(paramsForFrame());
      } catch (err) {
        console.warn("[blackhole] render failed:", err.message);
      }
    };

    const shouldRun = () => !disposed && !reduced && visible && !contextLost;

    const tick = (now) => {
      frame = 0;
      if (!shouldRun()) {
        running = false;
        return;
      }
      const prev = state.last || now;
      const raw = Math.max(0, now - prev);
      const dt = Math.min(0.1, raw / 1000);
      state.last = now;
      state.time += dt;
      state.az += 0.012 * dt;
      const ease = 1 - Math.exp(-3 * dt);
      state.x += (state.targetX - state.x) * ease;
      state.y += (state.targetY - state.y) * ease;
      paint();

      // Adaptive quality: after 24 frames, lower resolution if the GPU keeps missing 30fps.
      if (raw > 0 && raw < 250) {
        frames += 1;
        frameTimeSum += raw;
        if (frames >= 24) {
          const avg = frameTimeSum / frames;
          frames = 0;
          frameTimeSum = 0;
          if (avg > 28 && quality > 0.4) {
            quality = Math.max(0.4, quality * 0.72);
            downgrades += 1;
            resize();
            // Very slow software renderers: freeze on the current frame instead of burning CPU.
            if (avg > 75 && downgrades >= 2) {
              running = false;
              return;
            }
          }
        }
      }
      frame = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (running || !shouldRun()) return;
      running = true;
      state.last = 0;
      frames = 0;
      frameTimeSum = 0;
      frame = requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      running = false;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };

    const syncRun = () => {
      if (shouldRun()) {
        startLoop();
      } else {
        stopLoop();
        if (!reduced && visible && !contextLost) paint();
      }
    };

    const onPointerMove = (event) => {
      if (!interactive || reduced || event.pointerType === "touch") return;
      const rect = wrap.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      state.targetX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      state.targetY = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    };
    const onPointerLeave = () => {
      state.targetX = 0;
      state.targetY = 0;
    };

    const onResize = () => {
      resize();
      paint();
    };

    const onMotionChange = () => {
      reduced = Boolean(motionQuery?.matches);
      quality = initialQuality();
      resize();
      if (reduced) {
        stopLoop();
        paint();
      } else {
        syncRun();
      }
    };

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else syncRun();
    };

    const onContextLost = (event) => {
      event.preventDefault();
      contextLost = true;
      stopLoop();
    };
    const onContextRestored = () => {
      try {
        renderer = createBlackHoleRenderer(canvas);
      } catch (err) {
        renderer = null;
        setFailed(true);
        return;
      }
      contextLost = false;
      resize();
      paint();
      syncRun();
    };

    let resizeObserver = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(onResize);
      resizeObserver.observe(wrap);
    } else {
      window.addEventListener("resize", onResize);
    }

    let intersectionObserver = null;
    if (typeof IntersectionObserver !== "undefined") {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          visible = Boolean(entries[0]?.isIntersecting);
          syncRun();
        },
        { threshold: 0.01 }
      );
      intersectionObserver.observe(wrap);
    }

    if (interactive) {
      wrap.addEventListener("pointermove", onPointerMove, { passive: true });
      wrap.addEventListener("pointerleave", onPointerLeave);
    }
    document.addEventListener("visibilitychange", onVisibility);
    motionQuery?.addEventListener?.("change", onMotionChange);
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);

    resize();
    paint();
    syncRun();

    return () => {
      disposed = true;
      stopLoop();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      window.removeEventListener("resize", onResize);
      wrap.removeEventListener("pointermove", onPointerMove);
      wrap.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      motionQuery?.removeEventListener?.("change", onMotionChange);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
    };
  }, [variant, interactive]);

  return (
    <div
      ref={wrapRef}
      className={`blackhole ${variant} ${failed ? "no-webgl" : ""} ${className}`.trim()}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} />
    </div>
  );
}

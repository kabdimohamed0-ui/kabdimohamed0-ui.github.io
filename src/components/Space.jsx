import React, { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { createBlackHoleRenderer } from "./BlackHoleCanvas.jsx";

// Global WebGL black-hole backdrop, ported from the supplied ATLASMARKET 3D design.
// One fixed canvas sits behind the whole app; every view places a [data-hole-anchor]
// element where the hole should live, and the renderer glides to it.

const DEG = Math.PI / 180;
const PLUNGE_MS = 1500;

// dist / incl(deg) / roll(deg) / gain mirror the reference camera presets.
const PRESETS = {
  loading: { dist: 19, incl: 7, roll: -14, gain: 0.9, x: 0.5, y: 0.5, size: 0.11 },
  login: { dist: 17, incl: 8, roll: -13, gain: 1 },
  register: { dist: 17, incl: 14, roll: 15, gain: 1 },
  overview: { dist: 17, incl: 10, roll: 13, gain: 1 },
  inbox: { dist: 18, incl: 58, roll: 12, gain: 0.9 },
  markets: { dist: 17, incl: 6, roll: -11, gain: 1 },
  positions: { dist: 17, incl: 32, roll: -20, gain: 0.95 },
  portfolio: { dist: 18, incl: 24, roll: -12, gain: 0.95 },
  ai: { dist: 17, incl: 42, roll: -18, gain: 0.95 },
  history: { dist: 17, incl: -11, roll: -16, gain: 1 },
  settings: { dist: 17, incl: -26, roll: 18, gain: 0.95 },
  admin: { dist: 18, incl: -34, roll: 10, gain: 0.9 }
};

function prefersReducedMotion() {
  try {
    return Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  } catch {
    return false;
  }
}

const Space = forwardRef(function Space({ view = "loading" }, ref) {
  const canvasRef = useRef(null);
  const veilRef = useRef(null);
  const viewRef = useRef(view);
  const wakeRef = useRef(() => {});
  // The admin directory is a data page: keep the black hole as a still image there
  // instead of animating it every frame (it was dropping the page to ~11 fps).
  const calmRef = useRef(view === "admin");
  const plungeRef = useRef(null);
  const emergeFlagRef = useRef(false);

  useImperativeHandle(
    ref,
    () => ({
      async plunge() {
        if (prefersReducedMotion()) return;
        plungeRef.current = performance.now();
        const veil = veilRef.current;
        if (veil) {
          veil.style.transition = "opacity 600ms ease-in 900ms";
          veil.style.opacity = "1";
        }
        await new Promise((resolve) => setTimeout(resolve, 1560));
      },
      emerge() {
        if (plungeRef.current === null) return;
        plungeRef.current = null;
        emergeFlagRef.current = true;
        wakeRef.current();
        const veil = veilRef.current;
        if (veil) {
          veil.style.transition = "opacity 1100ms ease-out 120ms";
          veil.style.opacity = "0";
        }
      }
    }),
    []
  );

  useEffect(() => {
    viewRef.current = view;
    calmRef.current = view === "admin";
    wakeRef.current();
  }, [view]);

  useEffect(() => {
    // Repaint with the new palette (sun vs monochrome) when the theme changes.
    wakeRef.current();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    let renderer = null;
    const initRenderer = () => {
      try {
        renderer = createBlackHoleRenderer(canvas);
      } catch (err) {
        console.warn("Black hole disabled:", err.message);
        renderer = null;
      }
      const host = canvas.parentNode;
      if (host && host.classList) host.classList.toggle("no-webgl", !renderer);
    };
    initRenderer();

    const param = new URLSearchParams(window.location.search).get("bh");
    let still = param === "still" || prefersReducedMotion();
    let scale = param === "high" ? 1 : param === "low" ? 0.4 : 0.8;
    let slowCount = 0;
    let sampleMs = 0;
    let sampleFrames = 0;
    let restoreQuality = null;
    let adaptive = !param;
    let settleFrames = 0;
    let raf = 0;
    let last = 0;
    let emergeBase = null;

    const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
    const state = { ready: false, time: 40, az: 0.6, gain: 0 };

    const requestFrame = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const computeDesired = () => {
      const preset = PRESETS[viewRef.current] || PRESETS.overview;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const anchor = document.querySelector("[data-hole-anchor]");

      let x = (preset.x ?? 0.7) * vw;
      let y = (preset.y ?? 0.3) * vh;
      let size = (preset.size ?? 0.12) * vh;
      let gain = preset.gain;
      let tilt = 0;

      if (anchor) {
        const rect = anchor.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const scrolled = Math.min(1, window.scrollY / vh);
          x = rect.left + rect.width / 2;
          y = rect.top + rect.height / 2 + 0.55 * window.scrollY;
          size = Math.min(0.27 * rect.height, 0.2 * rect.width);
          gain *= 1 - 0.55 * scrolled;
          tilt = 26 * scrolled;
        }
      }

      // Keep the ring readable on narrow screens.
      const incl = vw < 700 ? Math.sign(preset.incl) * Math.min(18, Math.abs(preset.incl)) : preset.incl;
      return {
        dist: preset.dist,
        incl: (incl + Math.sign(incl) * tilt) * DEG,
        roll: preset.roll * DEG,
        gain,
        cx: (x - vw / 2) / (vh / 2),
        cy: (vh / 2 - y) / (vh / 2),
        shadow: size / (vh / 2)
      };
    };

    function frame(now) {
      raf = 0;
      if (!renderer || document.hidden) return;

      const raw = now - last;
      const dt = Math.min(0.1, raw / 1000 || 0.016);
      last = now;
      const desired = computeDesired();

      const frozen = still || calmRef.current;
      if (!state.ready || (frozen && plungeRef.current === null)) {
        Object.assign(
          state,
          desired,
          frozen ? {} : { gain: 0, dist: desired.dist * 1.5, shadow: desired.shadow * 0.55 }
        );
        state.ready = true;
      }

      if (emergeFlagRef.current) {
        emergeFlagRef.current = false;
        emergeBase = null;
        Object.assign(
          state,
          desired,
          frozen
            ? {}
            : {
                shadow: desired.shadow * 0.12,
                roll: desired.roll - 0.9,
                incl: desired.incl + 0.35
              }
        );
      }

      if (plungeRef.current !== null) {
        if (!emergeBase) emergeBase = { ...state };
        const t = Math.min(1, (now - plungeRef.current) / PLUNGE_MS);
        const n = t * t * t;
        state.dist = emergeBase.dist + (2.1 - emergeBase.dist) * (1 - (1 - n) * (1 - 0.35 * t));
        state.cx = emergeBase.cx * (1 - n);
        state.cy = emergeBase.cy * (1 - n);
        state.roll = emergeBase.roll + 1.5 * n;
        state.incl = emergeBase.incl + 0.25 * n;
        state.gain = emergeBase.gain * (1 + 0.8 * n);
      } else {
        const ease = 1 - Math.exp(2.6 * -dt);
        ["dist", "incl", "roll", "shadow", "gain"].forEach((key) => {
          state[key] += (desired[key] - state[key]) * ease;
        });
        const centerEase = 1 - Math.exp(6 * -dt);
        state.cx += (desired.cx - state.cx) * centerEase;
        state.cy += (desired.cy - state.cy) * centerEase;
        state.focal = (state.shadow * state.dist) / 2.6;
      }

      const pointerEase = 1 - Math.exp(3 * -dt);
      pointer.sx += (pointer.x - pointer.sx) * pointerEase;
      pointer.sy += (pointer.y - pointer.sy) * pointerEase;
      if (!frozen) {
        state.time += dt;
        state.az += 0.012 * dt;
      }

      try {
        renderer(
          {
            ...state,
            incl: state.incl + 0.09 * pointer.sy,
            roll: state.roll + 0.05 * pointer.sx,
            az: state.az + 0.35 * pointer.sx
          },
          scale
        );
      } catch (err) {
        console.warn("Black hole render failed:", err.message);
      }

      if (frozen) {
        if (plungeRef.current !== null) {
          requestFrame();
          return;
        }
        if (settleFrames-- > 0) requestFrame();
        return;
      }

      // Adaptive resolution: step down on slow frames, freeze on very slow GPUs, recover later.
      if (adaptive && raw > 0 && raw < 3000) {
        sampleMs += raw;
        sampleFrames += 1;
        if (sampleFrames === 24 || sampleMs > 2500) {
          const avg = sampleMs / sampleFrames;
          slowCount = avg > 27 ? slowCount + 1 : 0;
          if (restoreQuality && avg > 0.9 * restoreQuality.avg && avg < 60) {
            scale = restoreQuality.scale;
            adaptive = false;
          } else if (slowCount > 1 || avg > 60) {
            if (scale > 0.36) {
              restoreQuality = { avg, scale };
              scale = Math.max(0.35, 0.72 * scale);
            } else if (avg > 110) {
              still = true;
              scale = 0.8;
              settleFrames = 2;
            }
          } else {
            restoreQuality = null;
          }
          sampleMs = 0;
          sampleFrames = 0;
        }
      }

      requestFrame();
    }

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(2, Math.round(window.innerWidth * dpr));
      canvas.height = Math.max(2, Math.round(window.innerHeight * dpr));
      wakeRef.current();
    };

    wakeRef.current = () => {
      settleFrames = 2;
      requestFrame();
    };

    const onScroll = () => {
      if (still || calmRef.current) wakeRef.current();
    };
    const onPointerMove = (event) => {
      if (event.pointerType === "touch" || still) return;
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    const onVisibility = () => {
      last = performance.now();
      sampleMs = 0;
      sampleFrames = 0;
      wakeRef.current();
    };
    const onContextLost = (event) => {
      event.preventDefault();
      renderer = null;
    };
    const onContextRestored = () => {
      initRenderer();
      wakeRef.current();
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);

    return () => {
      cancelAnimationFrame(raf);
      raf = 0;
      renderer = null;
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
    };
  }, []);

  return (
    <>
      <div className="space" aria-hidden="true">
        <canvas ref={canvasRef} />
      </div>
      <div className="space-veil" aria-hidden="true" ref={veilRef} />
    </>
  );
});

export default Space;

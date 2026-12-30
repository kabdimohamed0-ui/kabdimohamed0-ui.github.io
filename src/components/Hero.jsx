import React from 'react';
import Icon from './Icon';

export default function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero-grid-lines" aria-hidden="true" />
      <div className="hero-shell">
        <div className="hero-copy">
          <div className="hero-kicker"><span className="kicker-dot" /> DIGITAL DEVELOPMENT / PORTFOLIO 2026</div>
          <p className="hero-intro">Hello, I'm</p>
          <h1>Mohamed<br /><span>Kabdi<span className="hero-period">.</span></span></h1>
          <div className="hero-role-line">
            <span className="role-bar" />
            <p>Full-Stack Developer <span>·</span> Morocco</p>
          </div>
          <p className="hero-description">
            I build thoughtful web experiences, connecting clean interfaces with reliable back-end logic.
            Curious by nature. Focused on making ideas work in the real world.
          </p>
          <div className="hero-actions">
            <a className="button button-lime" href="#projects">Explore my work <Icon name="arrow" size={16} /></a>
            <a className="text-link" href="#contact">Get in touch <Icon name="right" size={15} /></a>
          </div>
          <div className="hero-footnote">
            <span className="hero-location"><Icon name="pin" size={13} /> Based in Morocco</span>
            <span className="footnote-divider" />
            <span>Building for the web, one problem at a time.</span>
          </div>
        </div>

        <div className="hero-art" data-hole-anchor aria-hidden="true" />
      </div>
      <div className="hero-bottom-rule"><span>SCROLL TO EXPLORE</span><span className="scroll-line" /></div>
    </section>
  );
}

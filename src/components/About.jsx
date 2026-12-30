import React from 'react';
import SectionHeading from './SectionHeading';
import Icon from './Icon';

export default function About() {
  return (
    <section className="about section-light" id="about">
      <div className="content-shell">
        <div className="about-layout">
          <div className="about-heading-wrap">
            <SectionHeading index="01" label="A LITTLE ABOUT ME" title={<>Building with<br /><em>intention.</em></>} />
            <div className="about-aside-mark">ABOUT<br />/ 2026</div>
          </div>
          <div className="about-copy">
            <p className="about-lead">I'm Mohamed, a Full-Stack Developer who enjoys bringing digital ideas to life — from the first interface detail to the logic running behind it.</p>
            <p className="about-body">My work sits between design, code and problem-solving. I like understanding how a product should work, breaking it into clear pieces, and building each part with care. I'm continuously learning, experimenting and improving through practical projects.</p>
            <div className="about-values">
              <div><span className="value-icon"><Icon name="code" size={18} /></span><strong>Thoughtful code</strong><small>Readable, structured and maintainable.</small></div>
              <div><span className="value-icon"><Icon name="layers" size={18} /></span><strong>End-to-end thinking</strong><small>Connecting the interface, API and data.</small></div>
              <div><span className="value-icon"><Icon name="spark" size={18} /></span><strong>Always learning</strong><small>Curiosity that turns into better work.</small></div>
            </div>
          </div>
        </div>
        <div className="about-bottomline"><span>DESIGN THINKING</span><i /><span>DEVELOPMENT</span><i /><span>CONTINUOUS LEARNING</span></div>
      </div>
    </section>
  );
}

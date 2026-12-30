import React from 'react';
import { profile } from '../data';
import Icon from './Icon';

export default function Contact() {
  return (
    <section className="contact-section section-light" id="contact">
      <div className="content-shell">
        <div className="contact-panel">
          <div className="contact-topline"><span>04 / START A CONVERSATION</span><span className="contact-orbit">MK<span>↗</span></span></div>
          <div className="contact-main">
            <div>
              <p className="contact-kicker">HAVE A PROJECT IN MIND?</p>
              <h2>Let's make<br /><em>something useful.</em></h2>
              <p className="contact-description">Have an idea, an opportunity or a problem worth solving? I'd be glad to hear about it.</p>
            </div>
            <div className="contact-actions">
              <a className="contact-email" href={`mailto:${profile.email}`}><span>{profile.email}</span><Icon name="arrow" size={19} /></a>
              <div className="social-row">
                <a href={profile.github} target="_blank" rel="noreferrer"><Icon name="github" size={16} /> GitHub <Icon name="arrow" size={12} /></a>
                <a href={profile.linkedin} target="_blank" rel="noreferrer"><Icon name="linkedin" size={16} /> LinkedIn <Icon name="arrow" size={12} /></a>
              </div>
            </div>
          </div>
          <div className="contact-bottomline"><span><i /> OPEN TO CONNECT</span><span>BASED IN MOROCCO</span></div>
        </div>
      </div>
    </section>
  );
}

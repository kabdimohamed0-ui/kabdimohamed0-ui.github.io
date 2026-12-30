import React from 'react';
import { stackGroups } from '../data';
import SectionHeading from './SectionHeading';
import Icon from './Icon';

export default function Stack() {
  return (
    <section className="stack-section section-light" id="stack">
      <div className="content-shell">
        <div className="stack-head-row">
          <SectionHeading index="02" label="TOOLS OF THE TRADE" title={<>The stack behind<br /><em>the build.</em></>} />
          <p className="stack-intro">A practical toolkit for creating responsive interfaces, building application logic and working with structured data.</p>
        </div>
        <div className="stack-grid">
          {stackGroups.map((group) => (
            <article className="stack-card" key={group.number}>
              <div className="stack-card-top"><span>{group.number} / 04</span><Icon name="arrow" size={17} /></div>
              <h3>{group.title}</h3>
              <p>{group.note}</p>
              <div className="tool-list">{group.tools.map((tool) => <span key={tool}>{tool}</span>)}</div>
            </article>
          ))}
        </div>
        <div className="stack-note"><span className="stack-note-dot" /> My toolkit keeps evolving as I take on new challenges.</div>
      </div>
    </section>
  );
}

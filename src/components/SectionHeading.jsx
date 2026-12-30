import React from 'react';

export default function SectionHeading({ index, label, title, light = false }) {
  return (
    <div className={`section-heading ${light ? 'section-heading-light' : ''}`}>
      <div className="section-eyebrow"><span>{index}</span><i />{label}</div>
      <h2>{title}</h2>
    </div>
  );
}

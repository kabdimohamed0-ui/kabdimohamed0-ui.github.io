import React from 'react';

function WaslaVisual() {
  return (
    <div className="project-visual wasla-visual" aria-label="Conceptual preview of the Wasla carpooling interface">
      <div className="mock-browser-bar"><div className="mock-dots"><i /><i /><i /></div><span>wasla.app / journeys</span><b>↗</b></div>
      <div className="wasla-mock-content">
        <div className="wasla-mock-copy"><small>YOUR NEXT RIDE, CONNECTED.</small><strong>Go further.<br /><em>Together.</em></strong><span className="mock-action">Find a journey <b>↗</b></span></div>
        <div className="map-art"><div className="map-grid" /><div className="map-road road-a" /><div className="map-road road-b" /><div className="map-road road-c" /><div className="map-route-line" /><span className="map-point point-a">A</span><span className="map-point point-b">B</span><span className="map-label label-a">RABAT</span><span className="map-label label-b">CASABLANCA</span></div>
      </div>
      <div className="wasla-mock-footer"><span>01 / PUBLISH A RIDE</span><span>02 / FIND YOUR ROUTE</span><span>03 / TRAVEL TOGETHER</span></div>
    </div>
  );
}

function AtlasVisual() {
  return (
    <div className="project-visual atlas-visual" aria-label="Conceptual preview of the ATLASMARKET AI market dashboard">
      <div className="atlas-mock-top"><span><i /> ATLASMARKET <b>AI</b></span><small>MARKET INTELLIGENCE / CONCEPT</small></div>
      <div className="atlas-mock-main">
        <div className="atlas-side-label">OVERVIEW <i /> AGENTS <i /> WATCHLIST</div>
        <div className="atlas-dashboard">
          <div className="atlas-dash-heading"><div><small>MARKET OVERVIEW</small><strong>Signals, in context.</strong></div><span>DEMO UI</span></div>
          <div className="atlas-stat-row"><div><small>MARKET STATUS</small><b>Monitoring</b></div><div><small>DATA FEED</small><b className="feed-status">Connected*</b></div><div><small>AGENT MODE</small><b>Multi-agent</b></div></div>
          <div className="atlas-graph"><div className="graph-labels"><span>MARKET ACTIVITY</span><span>ILLUSTRATIVE DATA</span></div><svg viewBox="0 0 500 112" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="areaFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#b8f36b" stopOpacity=".26"/><stop offset="1" stopColor="#b8f36b" stopOpacity="0"/></linearGradient></defs><path d="M0 86 C30 79 39 91 67 67 S105 71 126 59 S159 70 181 46 S216 58 243 39 S278 61 305 43 S350 52 370 28 S405 41 430 20 S470 30 500 8 V112 H0Z" fill="url(#areaFill)"/><path d="M0 86 C30 79 39 91 67 67 S105 71 126 59 S159 70 181 46 S216 58 243 39 S278 61 305 43 S350 52 370 28 S405 41 430 20 S470 30 500 8" fill="none" stroke="#b8f36b" strokeWidth="2.2"/></svg></div>
          <div className="atlas-agent-row"><span className="agent-avatar">01</span><span>Market scanner</span><i>READY</i><span className="agent-avatar">02</span><span>Signal analyst</span><i>READY</i></div>
        </div>
      </div>
      <div className="atlas-mock-foot"><span>* Concept interface — no live market data shown.</span><span>ATLAS / 001</span></div>
    </div>
  );
}

export default function ProjectVisual({ theme }) {
  return theme === 'wasla' ? <WaslaVisual /> : <AtlasVisual />;
}

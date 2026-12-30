import React from 'react';
import { profile } from '../data';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="content-shell footer-inner">
        <a href="#home" className="footer-brand"><span>m</span>k<span className="footer-dot">.</span></a>
        <p>Designed & built by {profile.name} <span>© {new Date().getFullYear()}</span></p>
        <a className="back-top" href="#home">BACK TO TOP ↑</a>
      </div>
    </footer>
  );
}

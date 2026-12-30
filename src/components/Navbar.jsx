import React, { useState } from 'react';
import Icon from './Icon';

const links = [
  ['About', '#about'],
  ['Stack', '#stack'],
  ['Projects', '#projects'],
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <div className="nav-shell">
        <a className="brand" href="#home" onClick={closeMenu} aria-label="Mohamed Kabdi home">
          <span className="brand-mark">m<span>.</span>k</span>
          <span className="brand-name">MOHAMED KABDI</span>
        </a>

        <button
          className="menu-toggle"
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen}
        >
          <Icon name={menuOpen ? 'close' : 'menu'} size={21} />
        </button>

        <nav className={`nav-links ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
          {links.map(([label, href]) => (
            <a key={href} href={href} onClick={closeMenu}>{label}</a>
          ))}
          <a className="nav-contact" href="#contact" onClick={closeMenu}>
            Let's talk <Icon name="arrow" size={14} />
          </a>
        </nav>
      </div>
    </header>
  );
}

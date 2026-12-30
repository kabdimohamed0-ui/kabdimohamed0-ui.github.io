import React, { useEffect, useRef, useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Stack from './components/Stack';
import Projects from './components/Projects';
import Contact from './components/Contact';
import Footer from './components/Footer';
import initWarp from './warp';
import Space from './components/Space';
import './styles.css';

export default function App() {
  const space = useRef(null);
  const [falling, setFalling] = useState(false);
  useEffect(() => initWarp(space, setFalling), []);

  useEffect(() => {
    const revealItems = document.querySelectorAll('.stack-card, .project-card, .about-copy, .section-heading');
    if (!('IntersectionObserver' in window)) {
      revealItems.forEach((item) => item.classList.add('is-visible'));
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <Space ref={space} view="overview" />
      <Navbar />
      <div className={`screen ${falling ? 'falling' : ''}`}>
      <main>
        <Hero />
        <About />
        <Stack />
        <Projects />
        <Contact />
      </main>
      <Footer />
      </div>
    </>
  );
}

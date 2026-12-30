// Clicking an in-page link: the page falls into the black hole, then emerges at the target section.
export default function initWarp(space, setFalling) {
  let busy = false;
  const onClick = async (event) => {
    const link = event.target.closest('a[href^="#"]');
    const target = link && document.querySelector(link.getAttribute('href'));
    if (!target || event.ctrlKey || event.metaKey || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    event.preventDefault();
    if (busy) return;
    busy = true;
    setFalling(true);
    await space.current.plunge();
    window.history.pushState(null, '', link.getAttribute('href'));
    document.documentElement.style.scrollBehavior = 'auto';
    target.scrollIntoView();
    document.documentElement.style.scrollBehavior = '';
    setFalling(false);
    space.current.emerge();
    busy = false;
  };
  document.addEventListener('click', onClick);
  return () => document.removeEventListener('click', onClick);
}

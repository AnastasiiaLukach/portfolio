/* Case study page: highlight the section you're reading in the side contents. */
(() => {
  const links = [...document.querySelectorAll('.toc-side ol a')];
  const sections = [...new Set(links.map((a) => a.getAttribute('href')))].map((h) => document.querySelector(h)).filter(Boolean);

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${e.target.id}`));
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  sections.forEach((s) => io.observe(s));

  /* header: hide on scroll down, show on scroll up */
  const bars = [document.querySelector('.case-nav')].filter(Boolean);
  let lastY = window.scrollY;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (Math.abs(y - lastY) < 6) return;
    bars.forEach((el) => el.classList.toggle('is-hidden', y > lastY && y > 80));
    lastY = y;
  }, { passive: true });

  /* wide diagrams: start at the centre, drag sideways with the mouse */
  document.querySelectorAll('.shot-pan').forEach((el) => {
    const centre = () => { el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2; };
    const img = el.querySelector('img');
    if (img && !img.complete) img.addEventListener('load', centre, { once: true }); else centre();
    let startX = 0, startLeft = 0, down = false;
    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      down = true; startX = e.clientX; startLeft = el.scrollLeft;
      el.classList.add('is-dragging'); el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => { if (down) el.scrollLeft = startLeft - (e.clientX - startX); });
    const up = () => { down = false; el.classList.remove('is-dragging'); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  });
})();

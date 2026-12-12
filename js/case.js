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

  /* compare slider: the range input sets where the two screens meet */
  document.querySelectorAll('.compare').forEach((box) => {
    const range = box.querySelector('input[type="range"]');
    const set = () => box.style.setProperty('--pos', `${range.value}%`);
    range.addEventListener('input', set);
    set();
  });
})();

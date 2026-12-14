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

  /* motion scenes: cross-fade through the frames, pause while hovered */
  // StenoHealth features: cards scroll up while the panel stays pinned; the tab follows the card in view
  document.querySelectorAll('[data-scrollfeat]').forEach((wrap) => {
    const track = wrap.querySelector('.st-track');
    const cards = [...track.querySelectorAll('img')];
    const tabs = [...wrap.querySelectorAll('.st-tabs li')];
    let ticking = false;
    const update = () => {
      ticking = false;
      const r = wrap.getBoundingClientRect();
      const sticky = wrap.querySelector('.st-sticky');
      const run = r.height - sticky.offsetHeight;
      const p = run > 0 ? Math.min(1, Math.max(0, -r.top / run)) : 0;
      const f = p * (cards.length - 1), i = Math.floor(f), t = f - i;
      const a = cards[i].offsetTop, b = (cards[i + 1] || cards[i]).offsetTop;
      track.style.transform = `translateY(${-(a + (b - a) * t)}px)`;
      const on = Math.round(f);
      tabs.forEach((li, k) => li.classList.toggle('is-on', k === on));
    };
    const ask = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    cards.forEach((img) => img.addEventListener('load', ask));
    update();
  });
})();

(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- texts used by interactions (edit here) ---------- */
  const TEXT = {
    facts: [
      'I can spend hours aligning a pixel grid.',
      'My favorite shortcut is ⌘ + Z (not only in Figma).',
      'I collect screenshots of beautiful interfaces.',
      'My best ideas come during long walks.',
      'We will replace these with your real facts.'
    ],
    copied: 'Email copied ✓'
  };

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  $$('.reveal').forEach((el) => {
    const siblings = $$('.reveal', el.parentElement).filter((s) => s.parentElement === el.parentElement);
    el.style.setProperty('--d', `${Math.min(siblings.indexOf(el), 5) * 0.08}s`);
    io.observe(el);
  });

  /* ---------- magnetic buttons ---------- */
  if (finePointer && !reduceMotion) {
    $$('.magnetic').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.25;
        const y = (e.clientY - r.top - r.height / 2) * 0.35;
        el.style.transform = `translate(${x}px, ${y}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- project cards: tilt + cursor bubble ---------- */
  const bubble = $('.cursor-bubble');
  if (finePointer) {
    window.addEventListener('pointermove', (e) => {
      bubble.style.setProperty('--x', `${e.clientX}px`);
      bubble.style.setProperty('--y', `${e.clientY}px`);
    }, { passive: true });

    $$('[data-cursor]').forEach((card) => {
      const cover = $('.project-cover', card);
      card.addEventListener('pointerenter', () => { bubble.textContent = card.dataset.cursor; bubble.classList.add('show'); });
      card.addEventListener('pointerleave', () => {
        bubble.classList.remove('show');
        cover.style.setProperty('--rx', '0deg'); cover.style.setProperty('--ry', '0deg');
      });
      if (!reduceMotion) {
        card.addEventListener('pointermove', (e) => {
          const r = cover.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          cover.style.setProperty('--rx', `${-py * 6}deg`);
          cover.style.setProperty('--ry', `${px * 8}deg`);
        });
      }
    });
  }

  /* ---------- tabs ---------- */
  const tabs = $$('.tab');
  const indicator = $('.tab-indicator');
  function moveTabIndicator() {
    const active = $('.tab.is-active');
    if (!active) return;
    indicator.style.width = `${active.offsetWidth}px`;
    indicator.style.transform = `translateX(${active.offsetLeft}px)`;
  }
  tabs.forEach((tab) => tab.addEventListener('click', () => {
    tabs.forEach((x) => { x.classList.toggle('is-active', x === tab); x.setAttribute('aria-selected', x === tab); });
    $$('.tab-panel').forEach((p) => p.classList.toggle('is-active', p.dataset.panel === tab.dataset.tab));
    moveTabIndicator();
  }));
  window.addEventListener('resize', moveTabIndicator);
  if (document.fonts) document.fonts.ready.then(moveTabIndicator);

  /* ---------- random fact ---------- */
  const factText = $('#factText');
  let lastFact = -1;
  $('#factBtn').addEventListener('click', () => {
    const facts = TEXT.facts;
    let i; do { i = Math.floor(Math.random() * facts.length); } while (i === lastFact && facts.length > 1);
    lastFact = i;
    factText.classList.remove('show');
    setTimeout(() => { factText.textContent = facts[i]; factText.classList.add('show'); }, 150);
  });

  /* ---------- copy email + toast ---------- */
  const toast = $('.toast');
  let toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
  }
  $('#copyEmail').addEventListener('click', async (e) => {
    const email = e.currentTarget.dataset.email;
    try { await navigator.clipboard.writeText(email); showToast(TEXT.copied); }
    catch (err) { window.location.href = `mailto:${email}`; }
  });

  /* ---------- clock ---------- */
  const clock = $('#clock');
  const tick = () => {
    clock.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Kyiv' }).format(new Date());
  };
  tick(); setInterval(tick, 15000);
  $('#year').textContent = new Date().getFullYear();

  /* ---------- dock: active section ---------- */
  const dockItems = $$('.dock-item');
  const sections = dockItems.map((a) => $(a.getAttribute('href')));
  const sectionIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        dockItems.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${e.target.id}`));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach((s) => s && sectionIO.observe(s));

  /* ---------- topbar background on scroll ---------- */
  const topbar = $('.topbar');
  const onScroll = () => topbar.classList.toggle('scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  moveTabIndicator();
})();

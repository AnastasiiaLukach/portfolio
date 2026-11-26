(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- texts used by interactions (edit here) ---------- */
  const TEXT = {
    mascot: ['Hi there! 👋', 'Nice here, right?', 'That tickles!', 'Check the work ↓', 'I live here 🌱'],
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

  /* ---------- draggable stickers ---------- */
  let zTop = 10;
  $$('[data-drag]').forEach((el) => {
    let startX, startY, baseX = 0, baseY = 0, moved = false;

    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target.closest('input, label, button')) return;
      el.setPointerCapture(e.pointerId);
      startX = e.clientX; startY = e.clientY; moved = false;
      el.classList.add('is-dragging');
      el.style.zIndex = ++zTop;
    });
    el.addEventListener('pointermove', (e) => {
      if (!el.hasPointerCapture(e.pointerId)) return;
      const dx = e.clientX - startX, dy = e.clientY - startY;
      if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
      el.style.setProperty('--dx', `${baseX + dx}px`);
      el.style.setProperty('--dy', `${baseY + dy}px`);
    });
    const end = (e) => {
      if (!el.hasPointerCapture(e.pointerId)) return;
      el.releasePointerCapture(e.pointerId);
      baseX += e.clientX - startX; baseY += e.clientY - startY;
      el.classList.remove('is-dragging');
      el.dataset.moved = moved ? '1' : '';
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  });

  /* ---------- mascot ---------- */
  const mascotWrap = $('.s-mascot');
  const svg = $('.mascot');
  const eyes = $$('.m-eye', svg);
  const speech = $('.speech', mascotWrap);
  let speechTimer;

  if (!reduceMotion) {
    window.addEventListener('pointermove', (e) => {
      const r = svg.getBoundingClientRect();
      const scale = r.width / 160;
      eyes.forEach((eye) => {
        const cx = r.left + eye.dataset.cx * scale;
        const cy = r.top + eye.dataset.cy * scale;
        const ang = Math.atan2(e.clientY - cy, e.clientX - cx);
        const dist = Math.min(6, Math.hypot(e.clientX - cx, e.clientY - cy) / 30);
        $('.m-pupil', eye).style.transform = `translate(${Math.cos(ang) * dist}px, ${Math.sin(ang) * dist}px)`;
      });
    }, { passive: true });
  }

  let phrase = 0;
  mascotWrap.addEventListener('click', () => {
    if (mascotWrap.dataset.moved) return;
    const phrases = TEXT.mascot;
    speech.textContent = phrases[phrase++ % phrases.length];
    speech.classList.add('show');
    mascotWrap.classList.remove('bounce'); void mascotWrap.offsetWidth; mascotWrap.classList.add('bounce');
    clearTimeout(speechTimer);
    speechTimer = setTimeout(() => speech.classList.remove('show'), 2200);
  });
  // say hi once on load
  setTimeout(() => mascotWrap.click(), 1400);

  /* ---------- hero stickers ---------- */
  // component card: the switch turns the card itself dark
  const demoSwitch = $('#demoSwitch');
  demoSwitch.addEventListener('click', () => {
    const on = demoSwitch.getAttribute('aria-pressed') !== 'true';
    demoSwitch.setAttribute('aria-pressed', on);
    demoSwitch.closest('.s-component').classList.toggle('is-dark', on);
  });

  // color tokens: hover shows the hex, click copies it
  const hexLabel = $('.swatch-hex');
  $$('.swatch').forEach((sw) => {
    sw.addEventListener('mouseenter', () => { hexLabel.textContent = sw.dataset.hex; });
    sw.addEventListener('click', async () => {
      hexLabel.textContent = sw.dataset.hex;
      try { await navigator.clipboard.writeText(sw.dataset.hex); showToast(`Copied ${sw.dataset.hex}`); } catch (e) {}
    });
  });

  // light bulb: click to switch the idea on
  const bulb = $('.s-bulb');
  bulb.addEventListener('click', () => { if (!bulb.dataset.moved) bulb.classList.toggle('is-on'); });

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

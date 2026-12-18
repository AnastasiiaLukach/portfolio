(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- texts used by interactions (edit here) ---------- */
  const TEXT = {
    facts: [
      'I share my home with three cats and a dog, so my desk is never really mine.',
      "I've been skiing, snowboarding, surfing and skateboarding, and I still can't pick a favourite.",
      'I spent 1.5 years learning cartoon 3D animation. Bringing characters to life is my favourite hobby now.',
      "I've designed mascots for brands, and I get attached to every single one.",
      "I always carry a sketchbook, even when I'm travelling."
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

  /* ---------- projects: show the first five, the rest on demand ---------- */
  $('#casesMore')?.addEventListener('click', (e) => {
    const list = $('#cases');
    list.classList.remove('is-collapsed');
    $$('.case', list).slice(5).forEach((c, i) => c.style.setProperty('--d', `${Math.min(i, 3) * 0.08}s`));
    e.currentTarget.setAttribute('aria-expanded', 'true');
    e.currentTarget.parentElement.hidden = true;
  });

  /* ---------- skills: three chips per group on mobile, the rest on demand ---------- */
  $$('.skill-groups .chips').forEach((ul) => {
    const extra = ul.children.length - 3;
    if (extra < 1) return;
    ul.classList.add('is-collapsed');
    const li = document.createElement('li');
    li.className = 'chips-more';
    li.innerHTML = `<button type="button">+${extra} more</button>`;
    li.querySelector('button').addEventListener('click', () => { ul.classList.remove('is-collapsed'); li.remove(); });
    ul.appendChild(li);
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

  /* ---------- project cards: cursor bubble ---------- */
  const bubble = $('.cursor-bubble');
  if (finePointer) {
    window.addEventListener('pointermove', (e) => {
      bubble.style.setProperty('--x', `${e.clientX}px`);
      bubble.style.setProperty('--y', `${e.clientY}px`);
    }, { passive: true });

    $$('[data-cursor]').forEach((card) => {
      card.addEventListener('pointerenter', () => { bubble.textContent = card.dataset.cursor; bubble.classList.add('show'); });
      card.addEventListener('pointerleave', () => { bubble.classList.remove('show'); });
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
  let factBag = [];
  // reserve room for the longest fact so the section never jumps
  function sizeFactBox() {
    const current = factText.textContent;
    factText.style.minHeight = '0px';
    let max = 0;
    TEXT.facts.forEach((t) => { factText.textContent = t; max = Math.max(max, factText.offsetHeight); });
    factText.textContent = current;
    factText.style.minHeight = `${max}px`;
  }
  sizeFactBox();
  window.addEventListener('resize', sizeFactBox);
  if (document.fonts) document.fonts.ready.then(sizeFactBox);
  $('#factBtn').addEventListener('click', () => {
    const facts = TEXT.facts;
    // shuffle bag: every fact shows once before any repeats
    if (!factBag.length) {
      factBag = facts.map((_, k) => k);
      for (let k = factBag.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [factBag[k], factBag[j]] = [factBag[j], factBag[k]]; }
      if (factBag[0] === lastFact && factBag.length > 1) factBag.push(factBag.shift());
    }
    const i = factBag.shift();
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
  $('#copyEmail')?.addEventListener('click', async (e) => {
    const email = e.currentTarget.dataset.email;
    try { await navigator.clipboard.writeText(email); showToast(TEXT.copied); }
    catch (err) { window.location.href = `mailto:${email}`; }
  });

  /* ---------- contact form (Web3Forms) ---------- */
  const form = $('#contactForm');
  if (form) {
    const status = form.querySelector('.cf-status');
    const btn = form.querySelector('.cf-submit');
    const btnText = form.querySelector('.cf-submit-text');
    const setStatus = (msg, err) => { status.textContent = msg; status.classList.toggle('is-error', !!err); };
    form.addEventListener('input', (e) => e.target.closest('.cf-field')?.classList.remove('is-invalid'));
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      let ok = true;
      form.querySelectorAll('input[required], textarea[required]').forEach((f) => {
        const bad = !f.value.trim() || (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim()));
        f.closest('.cf-field').classList.toggle('is-invalid', bad);
        if (bad) ok = false;
      });
      if (!ok) { setStatus('Please fill in all fields with a valid email.', true); return; }
      if (form.elements.botcheck.checked) return;
      btn.disabled = true; btnText.textContent = 'Sending…'; setStatus('');
      const data = {
        access_key: form.dataset.key,
        subject: 'New message from your portfolio',
        from_name: 'Portfolio contact form',
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        message: form.elements.message.value.trim(),
      };
      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(data),
        });
        const json = await res.json();
        if (!json.success) throw new Error(json.message);
        form.reset(); form.classList.add('is-sent');
        btnText.textContent = 'Sent ✓';
        setStatus('Thank you! I’ll get back to you soon.');
        setTimeout(() => { form.classList.remove('is-sent'); btn.disabled = false; btnText.textContent = 'Send message'; }, 6000);
      } catch (err) {
        btn.disabled = false; btnText.textContent = 'Send message';
        setStatus('Something went wrong. Please try again in a moment.', true);
      }
    });
  }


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

  /* ---------- dock: hide on scroll down, show on scroll up ---------- */
  const dock = $('.dock');
  let lastY = window.scrollY;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (Math.abs(y - lastY) < 6) return;
    dock.classList.toggle('is-hidden', y > lastY && y > 80);
    lastY = y;
  }, { passive: true });

  moveTabIndicator();
})();

/* ---------- clean address bar: no "index.html", no "#section" ---------- */
(() => {
  const cleanPath = () => location.pathname.replace(/index\.html$/, '') + location.search;
  const clean = () => { try { history.replaceState(null, '', cleanPath()); } catch (e) {} };
  const go = (id, smooth) => {
    const el = id === 'home' ? null : document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
    else window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
  };
  // arriving with a hash (e.g. from a case page "Back to work"): land on the section, then tidy the URL
  const first = location.hash.slice(1);
  if (first) {
    window.addEventListener('load', () => { go(first, false); clean(); }, { once: true });
    if (document.readyState === 'complete') { go(first, false); clean(); }
  } else if (/index\.html$/.test(location.pathname)) {
    clean();
  }
  // in-page links scroll without writing "#section" into the address bar
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const id = a.getAttribute('href').slice(1);
    if (!id || (id !== 'home' && !document.getElementById(id))) return;
    e.preventDefault();
    go(id, true);
    clean();
  });
})();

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
  // StenoHealth features: the frame scrolls on its own (wheel/touch inside it), the page scrolls outside it; the tab follows the card in view
  document.querySelectorAll('[data-scrollfeat]').forEach((wrap) => {
    const view = wrap.querySelector('.st-view');
    const cards = [...view.querySelectorAll('img')];
    const tabs = [...wrap.querySelectorAll('.st-tabs li')];
    const update = () => {
      const mid = view.scrollTop + view.clientHeight / 2;
      let on = 0;
      cards.forEach((c, k) => { if (c.offsetTop <= mid) on = k; });
      tabs.forEach((li, k) => li.classList.toggle('is-on', k === on));
    };
    view.addEventListener('scroll', update, { passive: true });
    tabs.forEach((li, k) => {
      li.style.cursor = 'pointer';
      li.addEventListener('click', () => view.scrollTo({ top: cards[k].offsetTop, behavior: 'smooth' }));
    });
    update();
  });
})();

/* ---------- tap to expand screens on phones & tablets ---------- */
(() => {
  const small = window.matchMedia('(max-width: 860px)');
  const expandIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 5h5v5M19 5l-6 6M10 19H5v-5M5 19l6-6"/></svg>';
  let shots = [...document.querySelectorAll('.shot')].filter(s =>
    (s.querySelectorAll('img').length === 1 || s.closest('.ia-fig')) && !s.querySelector('.compare, .st-view, .pt-frame, video'));
  // wide design tiles in the showcase (exported straight from Figma, no frame around them)
  document.querySelectorAll('.showcase > img.sc-wide, .showcase figure > img').forEach(img => {
    const wrap = document.createElement('div');
    wrap.className = 'zoom-wrap';
    if (img.classList.contains('sc-wide')) { wrap.classList.add('sc-wide'); img.classList.remove('sc-wide'); }
    img.parentNode.insertBefore(wrap, img);
    wrap.appendChild(img);
    shots.push(wrap);
  });
  if (!shots.length) return;

  const box = document.createElement('div');
  box.className = 'lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.innerHTML = '<button class="lb-close" type="button" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="lb-stage"><img alt=""></div><p class="lb-hint">Tap the image to zoom in</p>';
  document.body.appendChild(box);
  const big = box.querySelector('img');
  const hint = box.querySelector('.lb-hint');

  const open = (img) => {
    big.src = img.currentSrc || img.src;
    big.alt = img.alt;
    box.classList.remove('zoomed');
    hint.textContent = 'Tap the image to zoom in';
    box.classList.add('open');
    document.body.classList.add('lb-lock');
    box.scrollTo(0, 0);
  };
  const close = () => { box.classList.remove('open', 'zoomed'); document.body.classList.remove('lb-lock'); };

  shots.forEach(shot => {
    const img = shot.querySelector('img');
    shot.classList.add('can-zoom');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'zoom-btn';
    btn.setAttribute('aria-label', 'Expand image');
    btn.innerHTML = expandIcon;
    shot.appendChild(btn);
    shot.addEventListener('click', (e) => {
      if (!small.matches || e.target.closest('a')) return;
      e.preventDefault();
      open(shot.querySelector('img.is-active') || img);
    });
  });

  big.addEventListener('click', (e) => {
    e.stopPropagation();
    const r = big.getBoundingClientRect();
    const fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
    const zoomed = box.classList.toggle('zoomed');
    hint.textContent = zoomed ? 'Drag to look around · tap to zoom out' : 'Tap the image to zoom in';
    if (zoomed) {
      const z = big.getBoundingClientRect();
      box.scrollTo(fx * z.width - box.clientWidth / 2, fy * z.height + 64 - box.clientHeight / 2);
    } else {
      box.scrollTo(0, 0);
    }
  });
  box.addEventListener('click', (e) => { if (e.target === box || e.target.classList.contains('lb-stage') || e.target.closest('.lb-close')) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && box.classList.contains('open')) close(); });
})();


/* information architecture: switch the sitemap by user role */
(() => {
  document.querySelectorAll('.ia-tabs').forEach((bar) => {
    const tabs = [...bar.querySelectorAll('.tab')];
    const ind = bar.querySelector('.tab-indicator');
    const imgs = [...bar.parentElement.querySelectorAll('.ia-fig img[data-role]')];
    const place = () => {
      const a = bar.querySelector('.tab.is-active');
      if (!a || !ind) return;
      ind.style.width = `${a.offsetWidth}px`;
      ind.style.transform = `translateX(${a.offsetLeft}px)`;
    };
    tabs.forEach((t) => t.addEventListener('click', () => {
      tabs.forEach((x) => { x.classList.toggle('is-active', x === t); x.setAttribute('aria-selected', x === t); });
      imgs.forEach((i) => { const on = i.dataset.role === t.dataset.role; i.classList.toggle('is-active', on); if (on) i.loading = 'eager'; });
      place();
    }));
    window.addEventListener('resize', place);
    if (document.fonts) document.fonts.ready.then(place);
    place();
  });
})();

/* demo request form (Web3Forms), used on the NDA case */
(() => {
  const form = document.getElementById('demoForm');
  if (!form) return;
  const status = form.querySelector('.cf-status');
  const btn = form.querySelector('.cf-submit');
  const btnText = form.querySelector('.cf-submit-text');
  const label = btnText.textContent;
  const setStatus = (msg, err) => { status.textContent = msg; status.classList.toggle('is-error', !!err); };
  form.addEventListener('input', (e) => e.target.closest('.cf-field')?.classList.remove('is-invalid'));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll('input[required]').forEach((f) => {
      const bad = !f.value.trim() || (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim()));
      f.closest('.cf-field').classList.toggle('is-invalid', bad);
      if (bad) ok = false;
    });
    if (!ok) { setStatus('Please add your name and a valid email.', true); return; }
    if (form.elements.botcheck.checked) return;
    btn.disabled = true; btnText.textContent = 'Sending…'; setStatus('');
    const data = {
      access_key: form.dataset.key,
      subject: 'Demo request: NDA case',
      from_name: 'Portfolio demo request',
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      company: form.elements.company.value.trim() || '—',
      message: 'Wants a demo of the NDA agreement platform case.',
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
      setStatus('Thank you! I’ll get back to you to discuss a time.');
      setTimeout(() => { form.classList.remove('is-sent'); btn.disabled = false; btnText.textContent = label; }, 6000);
    } catch (err) {
      btn.disabled = false; btnText.textContent = label;
      setStatus('Something went wrong. Please try again in a moment.', true);
    }
  });
})();

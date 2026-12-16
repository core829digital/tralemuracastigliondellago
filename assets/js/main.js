/* ==========================================================================
   Tra le Mura — interactions & motion
   Vanilla JS, no dependencies. One rAF loop drives every scroll-linked effect.
   ========================================================================== */
(() => {
  'use strict';

  const doc = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let scrollY = window.scrollY;

  /* ---------- Intro curtain ---------- */
  const start = () => requestAnimationFrame(() => doc.classList.add('is-loaded'));
  if (reduced) start();
  else if (document.readyState === 'complete') setTimeout(start, 900);
  else window.addEventListener('load', () => setTimeout(start, 700), { once: true });
  // never keep users waiting on a slow asset
  setTimeout(start, 2600);

  /* ---------- Split headings into masked lines ---------- */
  // Splits by words, then groups words into visual lines after layout.
  const splitLines = (el) => {
    const html = el.innerHTML;
    el.dataset.src = html;
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    const words = [];
    tmp.childNodes.forEach((node) => {
      if (node.nodeType === 3) {
        node.textContent.split(/(\s+)/).forEach((t) => { if (t.trim()) words.push({ t, em: false }); });
      } else if (node.nodeName === 'EM') {
        node.textContent.split(/(\s+)/).forEach((t) => { if (t.trim()) words.push({ t, em: true }); });
      } else if (node.textContent.trim()) {
        words.push({ t: node.textContent.trim(), em: false });
      }
    });
    el.innerHTML = words.map((w) => `<span class="wd">${w.em ? `<em>${w.t}</em>` : w.t}</span>`).join(' ');
    const spans = $$('.wd', el);
    const lines = [];
    let top = null;
    spans.forEach((s) => {
      const t = s.offsetTop;
      if (top === null || Math.abs(t - top) > 4) { lines.push([]); top = t; }
      lines[lines.length - 1].push(s.innerHTML);
    });
    el.innerHTML = lines
      .map((l, i) => `<span class="line" style="--l:${i}"><span>${l.join(' ')}</span></span>`)
      .join('');
  };
  const splitEls = $$('[data-split]');
  const runSplit = () => splitEls.forEach((el) => {
    if (el.dataset.src) el.innerHTML = el.dataset.src;
    splitLines(el);
  });
  document.fonts && document.fonts.ready ? document.fonts.ready.then(runSplit) : runSplit();

  /* ---------- Reveal on enter ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.01 });
  $$('[data-reveal], [data-split]').forEach((el) => io.observe(el));

  /* ---------- Hero title characters ---------- */
  $$('.hero__title-big .char').forEach((c, i) => c.style.setProperty('--i', i));

  /* ---------- Header behaviour ---------- */
  const header = $('[data-header]');
  const hero = $('[data-hero]');
  const series = $('[data-series]');
  const footer = $('.footer');
  let lastY = scrollY;
  const updateHeader = () => {
    const pastHero = scrollY > (hero ? hero.offsetHeight - 80 : 80);
    header.classList.toggle('is-solid', pastHero);
    const goingDown = scrollY > lastY + 4;
    const goingUp = scrollY < lastY - 4;
    if (!doc.classList.contains('menu-open')) {
      if (goingDown && scrollY > vh * 0.6) header.classList.add('is-hidden');
      else if (goingUp) header.classList.remove('is-hidden');
    }
    // dark sections behind the header
    const probe = 40;
    const inDark = [series, footer].some((s) => {
      if (!s) return false;
      const r = s.getBoundingClientRect();
      return r.top <= probe && r.bottom >= probe;
    });
    header.classList.toggle('is-dark-section', pastHero && inDark);
    lastY = scrollY;
  };

  /* current nav link */
  const navLinks = $$('.nav a');
  const sections = navLinks.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  const updateNav = () => {
    let current = null;
    sections.forEach((s) => { if (s.getBoundingClientRect().top < vh * 0.45) current = s.id; });
    navLinks.forEach((a) => a.classList.toggle('is-current', a.getAttribute('href') === `#${current}`));
  };

  /* ---------- Mobile menu ---------- */
  const burger = $('[data-burger]');
  const menu = $('[data-menu]');
  const setMenu = (open) => {
    doc.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.querySelector('.sr-only').textContent = open ? 'Chiudi il menu' : 'Apri il menu';
    menu.setAttribute('aria-hidden', String(!open));
    header.classList.remove('is-hidden');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(!doc.classList.contains('menu-open')));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Hero parallax ---------- */
  const heroLayers = $$('[data-depth]', hero).map((el) => ({ el, depth: parseFloat(el.dataset.depth) }));
  const titleWrap = $('.hero__title-wrap');
  const updateHero = () => {
    if (!hero) return;
    const h = hero.offsetHeight;
    if (scrollY > h) return;
    const p = scrollY / h;
    heroLayers.forEach(({ el, depth }) => {
      el.style.transform = `translate3d(0, ${(scrollY * depth).toFixed(1)}px, 0)`;
    });
    if (titleWrap) {
      // the title sinks behind the town while scrolling
      titleWrap.style.transform = `translate3d(0, ${(scrollY * 0.32).toFixed(1)}px, 0) scale(${(1 - p * 0.06).toFixed(3)})`;
      titleWrap.style.opacity = String(clamp(1 - p * 1.3));
    }
  };

  /* ---------- Manifesto: words light up with scroll ---------- */
  const scrub = $('[data-scrub-words]');
  let scrubWords = [];
  if (scrub) {
    const walk = (node, out) => {
      node.childNodes.forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((t) => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(t)); return; }
            const s = document.createElement('span');
            s.className = 'w'; s.textContent = t; frag.appendChild(s); out.push(s);
          });
          n.replaceWith(frag);
        } else walk(n, out);
      });
    };
    walk(scrub, scrubWords);
  }
  const updateScrub = () => {
    if (!scrub || reduced) return;
    const r = scrub.getBoundingClientRect();
    const p = clamp((vh * 0.82 - r.top) / (r.height + vh * 0.25));
    const n = Math.round(p * scrubWords.length);
    scrubWords.forEach((w, i) => w.classList.toggle('is-on', i < n));
  };

  /* ---------- Series: pinned horizontal scroll ---------- */
  const track = $('[data-series-track]');
  const bar = $('[data-series-bar]');
  let seriesDistance = 0;
  const desktopSeries = () => vw > 900 && !reduced;
  const measureSeries = () => {
    if (!series || !track) return;
    if (desktopSeries()) {
      seriesDistance = Math.max(0, track.scrollWidth - vw);
      series.style.height = `${seriesDistance + vh}px`;
    } else {
      series.style.height = '';
      track.style.transform = '';
    }
  };
  let seriesX = 0;
  const updateSeries = () => {
    if (!series || !track) return;
    if (desktopSeries()) {
      const top = series.offsetTop;
      const p = clamp((scrollY - top) / (seriesDistance || 1));
      const target = -p * seriesDistance;
      seriesX = Math.abs(target - seriesX) < 0.5 ? target : lerp(seriesX, target, 0.14);
      track.style.transform = `translate3d(${seriesX.toFixed(1)}px, 0, 0)`;
      if (bar) bar.style.transform = `scaleX(${(-seriesX / (seriesDistance || 1)).toFixed(4)})`;
      return Math.abs(target - seriesX) > 0.5; // still animating
    }
    if (bar) bar.style.transform = `scaleX(${clamp(track.scrollLeft / Math.max(1, track.scrollWidth - track.clientWidth)).toFixed(4)})`;
    return false;
  };
  track && track.addEventListener('scroll', () => requestTick(), { passive: true });

  /* ---------- Map: walls draw with scroll, filters, hover sync ---------- */
  const map = $('[data-map]');
  const walls = map && $('[data-draw]', map);
  let wallLen = 0;
  if (walls) {
    wallLen = walls.getTotalLength();
    walls.style.strokeDasharray = `${wallLen}`;
    walls.style.strokeDashoffset = reduced ? '0' : `${wallLen}`;
  }
  const updateMap = () => {
    if (!walls || reduced) { map && map.classList.add('is-drawn'); return; }
    const r = map.getBoundingClientRect();
    const p = clamp((vh * 0.9 - r.top) / (vh * 0.75));
    walls.style.strokeDashoffset = String(wallLen * (1 - p));
    if (p > 0.6) map.classList.add('is-drawn');
  };
  if (map) {
    const items = $$('.map__list li', map);
    const marks = $$('.map__mark', map);
    const hot = (pin, on) => {
      items.forEach((i) => i.classList.toggle('is-hot', on && i.dataset.pin === pin));
      marks.forEach((m) => m.classList.toggle('is-hot', on && m.dataset.pin === pin));
    };
    [...items, ...marks].forEach((el) => {
      el.addEventListener('mouseenter', () => hot(el.dataset.pin, true));
      el.addEventListener('mouseleave', () => hot(el.dataset.pin, false));
    });
    const chips = $$('[data-filter]', map);
    chips.forEach((chip) => chip.addEventListener('click', () => {
      const f = chip.dataset.filter;
      chips.forEach((c) => { c.classList.toggle('is-active', c === chip); c.setAttribute('aria-pressed', String(c === chip)); });
      items.forEach((i) => i.classList.toggle('is-off', f !== 'all' && i.dataset.type !== f));
      marks.forEach((m) => {
        const type = /^\d$/.test(m.dataset.pin) ? 'shop' : 'place';
        m.classList.toggle('is-off', f !== 'all' && type !== f);
      });
    }));
  }

  /* ---------- Counters ---------- */
  const counters = $$('[data-count]');
  const cio = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      cio.unobserve(e.target);
      const el = e.target;
      const end = parseInt(el.dataset.count, 10);
      if (reduced) { el.textContent = end; return; }
      const from = end > 100 ? end - 260 : 0;
      const t0 = performance.now();
      const dur = 1800;
      const step = (t) => {
        const k = clamp((t - t0) / dur);
        const eased = 1 - Math.pow(1 - k, 4);
        el.textContent = Math.round(from + (end - from) * eased);
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  counters.forEach((c) => cio.observe(c));

  /* ---------- Events: cursor-following preview ---------- */
  const preview = $('[data-preview]');
  const previewInner = $('[data-preview-inner]');
  const kitesArt = `<svg viewBox="0 0 200 250" aria-hidden="true">
      <g stroke="#1f2226" stroke-width=".8" fill="none" opacity=".55"><path d="M62 88 C70 140 40 190 70 250"/><path d="M140 62 C130 120 160 170 128 250"/><path d="M104 140 C110 180 96 210 104 250"/></g>
      <path d="M62 40 L84 66 L62 98 L40 66 Z" fill="#b05d3b"/><path d="M62 40 L62 98" stroke="#7c2f17" stroke-width=".8"/>
      <path d="M140 22 L158 44 L140 70 L122 44 Z" fill="#5d7b8c"/><path d="M122 44 L158 44" stroke="#2f4a59" stroke-width=".8"/>
      <path d="M104 104 L118 122 L104 144 L90 122 Z" fill="#e2b45a"/>
      <circle cx="160" cy="112" r="10" fill="#ab977d" opacity=".85"/>
    </svg>`;
  if (preview && finePointer && !reduced) {
    let mx = 0, my = 0, px = 0, py = 0, active = false, raf = 0;
    const loop = () => {
      px = lerp(px, mx, 0.16); py = lerp(py, my, 0.16);
      const rot = clamp((mx - px) * 0.08, -8, 8);
      preview.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${rot.toFixed(2)}deg) scale(${active ? 1 : 0.6})`;
      if (active || Math.abs(mx - px) > 0.5) raf = requestAnimationFrame(loop); else raf = 0;
    };
    $$('.event').forEach((row) => {
      row.addEventListener('mouseenter', (e) => {
        const src = row.dataset.img;
        if (src === 'kites') { previewInner.className = 'events__preview-inner kites'; previewInner.style.backgroundImage = ''; previewInner.innerHTML = kitesArt; }
        else { previewInner.className = 'events__preview-inner'; previewInner.innerHTML = ''; previewInner.style.backgroundImage = `url("${src}")`; }
        if (!active) { px = mx = e.clientX; py = my = e.clientY; }
        active = true; preview.classList.add('is-on');
        if (!raf) raf = requestAnimationFrame(loop);
      });
      row.addEventListener('mouseleave', () => { active = false; preview.classList.remove('is-on'); });
      row.addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; });
    });
    // preload preview images
    $$('.event').forEach((row) => { if (row.dataset.img !== 'kites') { const i = new Image(); i.src = row.dataset.img; } });
  }

  /* ---------- Magnetic buttons ---------- */
  if (finePointer && !reduced) {
    $$('[data-magnetic]').forEach((el) => {
      const strength = 0.22;
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * strength;
        const y = (e.clientY - r.top - r.height / 2) * strength;
        el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transition = 'transform .7s cubic-bezier(.22,.9,.2,1), color .5s';
        el.style.transform = '';
        setTimeout(() => { el.style.transition = ''; }, 700);
      });
    });
  }

  /* ---------- Form (demo: client-side only) ---------- */
  const form = $('[data-form]');
  if (form) {
    const err = $('[data-form-error]', form);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      $$('[required]', form).forEach((f) => {
        const valid = f.type === 'checkbox' ? f.checked : f.value.trim().length > 1;
        const field = f.closest('.field');
        if (field) field.classList.toggle('is-invalid', !valid);
        if (!valid) ok = false;
      });
      if (!ok) { err.textContent = 'Compila i campi obbligatori e accetta il trattamento dei dati.'; return; }
      err.textContent = '';
      // TODO (produzione): collegare a un endpoint (es. Vercel Function / Formspree) per l'invio reale.
      form.classList.add('is-done');
    });
  }

  /* ---------- Render loop ---------- */
  let ticking = false;
  const frame = () => {
    ticking = false;
    scrollY = window.scrollY;
    updateHeader();
    updateNav();
    if (!reduced) updateHero();
    updateScrub();
    updateMap();
    const moving = updateSeries();
    if (moving) requestTick();
  };
  function requestTick() {
    if (!ticking) { ticking = true; requestAnimationFrame(frame); }
  }
  window.addEventListener('scroll', requestTick, { passive: true });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const widthChanged = window.innerWidth !== vw;
      vw = window.innerWidth; vh = window.innerHeight;
      measureSeries();
      if (widthChanged) runSplit();
      $$('[data-split]').forEach((el) => { if (el.getBoundingClientRect().top < vh) el.classList.add('is-in'); });
      requestTick();
    }, 150);
  });

  // pause SVG SMIL animation (water ripple) for reduced motion users
  if (reduced) $$('svg').forEach((s) => s.pauseAnimations && s.pauseAnimations());

  measureSeries();
  // re-measure once images & fonts settle
  window.addEventListener('load', () => { measureSeries(); requestTick(); });
  requestTick();
})();

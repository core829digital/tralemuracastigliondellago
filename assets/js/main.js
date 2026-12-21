/* ==========================================================================
   Tra le Mura — movimento e interazioni
   Lenis (smooth scroll) + GSAP / ScrollTrigger
   ========================================================================== */
(() => {
  'use strict';

  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const libs = !!(window.gsap && window.ScrollTrigger && window.Lenis);
  let motion = root.classList.contains('motion');
  if (motion && !libs) { root.classList.remove('motion', 'is-gated'); motion = false; }

  const isMobile = () => window.innerWidth < 760;
  const isTablet = () => window.innerWidth >= 760 && window.innerWidth < 1100;
  // Modalità leggera: stesso design, meno lavoro per dispositivi con poca CPU / GPU / memoria
  const lite = () => root.classList.contains('lite');
  // inset con raggi ellittici (rx / ry) negli angoli superiori: stesso formato per tutte le forme,
  // così GSAP interpola senza salti tra arco, schermo intero e cornice
  const clip = (o) => {
    const rx = o.R || 0, ry = o.Ry === undefined ? rx : o.Ry;
    return `inset(${o.t}px ${o.r}px ${o.b}px ${o.l}px round ${rx}px ${rx}px 0px 0px / ${ry}px ${ry}px 0px 0px)`;
  };
  const FULL = 'inset(0px 0px 0px 0px round 0px 0px 0px 0px / 0px 0px 0px 0px)';

  let lenis = null;
  let book = null; // { goTo(i), st, tl }

  /* ------------------------------------------------------------------
     Scroll helpers
     ------------------------------------------------------------------ */
  const scrollToY = (y) => {
    if (lenis) {
      const dist = Math.abs(y - window.scrollY);
      lenis.scrollTo(y, { duration: Math.min(2.8, 1.1 + dist / 9000), easing: (t) => 1 - Math.pow(1 - t, 4) });
    } else {
      window.scrollTo({ top: y, behavior: 'auto' });
    }
  };
  const scrollToEl = (el) => scrollToY(el.getBoundingClientRect().top + window.scrollY);
  const goChapter = (i) => {
    if (book) return book.goTo(i);
    const el = $$('[data-chap]')[i];
    if (el) scrollToEl(el);
  };

  /* ------------------------------------------------------------------
     Menu
     ------------------------------------------------------------------ */
  const menu = $('[data-menu]');
  const menuBtn = $('[data-menu-btn]');
  const menuLabel = $('[data-menu-label]');
  const menuPanel = $('[data-menu-panel]');
  let menuOpen = false;
  menuPanel.setAttribute('data-lenis-prevent', '');

  function setMenu(open) {
    if (open === menuOpen) return;
    menuOpen = open;
    menu.classList.toggle('is-open', open);
    root.classList.toggle('is-menu', open);
    menu.setAttribute('aria-hidden', String(!open));
    menuBtn.setAttribute('aria-expanded', String(open));
    menuLabel.textContent = open ? 'Chiudi il menu' : 'Apri il menu';
    setChapterIndex(false);
    if (open) {
      lenis && lenis.stop();
      if (motion) {
        gsap.fromTo($$('.menu__nav a, .menu__actions > *, .menu__script', menu),
          { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: .055, ease: 'expo.out', delay: .25, overwrite: true });
      }
      setTimeout(() => { const a = $('.menu__nav a', menu); a && a.focus({ preventScroll: true }); }, 300);
    } else {
      lenis && lenis.start();
      menuBtn.focus({ preventScroll: true });
    }
  }
  menuBtn.addEventListener('click', () => setMenu(!menuOpen));
  $$('[data-menu-close]').forEach((el) => el.addEventListener('click', () => setMenu(false)));

  /* ------------------------------------------------------------------
     Drawer candidatura
     ------------------------------------------------------------------ */
  const drawer = $('[data-drawer]');
  const drawerPanel = $('[data-drawer-panel]');
  let drawerOpen = false;
  let lastFocus = null;
  drawerPanel.setAttribute('data-lenis-prevent', '');

  function setDrawer(open) {
    if (open === drawerOpen) return;
    drawerOpen = open;
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    if (open) {
      lastFocus = document.activeElement;
      if (menuOpen) setMenu(false);
      lenis && lenis.stop();
      setTimeout(() => { const f = $('input', drawer); f && f.focus({ preventScroll: true }); }, 500);
    } else {
      lenis && lenis.start();
      lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true });
    }
  }
  $$('[data-open-form]').forEach((b) => b.addEventListener('click', () => setDrawer(true)));
  $$('[data-close-form]').forEach((b) => b.addEventListener('click', () => setDrawer(false)));

  /* Form (solo lato client: da collegare a un servizio di invio) */
  const form = $('[data-form]');
  const formErr = $('[data-form-error]');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let ok = true;
    $$('[required]', form).forEach((input) => {
      const valid = input.type === 'checkbox' ? input.checked : input.value.trim().length > 1;
      (input.closest('.field') || input.closest('.check')).classList.toggle('is-invalid', !valid);
      if (!valid) ok = false;
    });
    if (!ok) { formErr.textContent = 'Compila i campi obbligatori contrassegnati con *.'; return; }
    formErr.textContent = '';
    form.classList.add('is-done');
    drawerPanel.scrollTop = 0;
  });
  form.addEventListener('input', (e) => {
    const box = e.target.closest('.field, .check');
    if (box) box.classList.remove('is-invalid');
  });

  /* ------------------------------------------------------------------
     Crediti fotografici
     ------------------------------------------------------------------ */
  const creditsBtn = $('[data-credits-btn]');
  const credits = $('#credits');
  creditsBtn.addEventListener('click', () => {
    const open = credits.hidden;
    credits.hidden = !open;
    creditsBtn.setAttribute('aria-expanded', String(open));
    if (motion) ScrollTrigger.refresh();
    if (open) setTimeout(() => scrollToEl(creditsBtn), 60);
  });

  /* ------------------------------------------------------------------
     Pillola capitolo + indice
     ------------------------------------------------------------------ */
  const chapterUI = $('[data-chapter-ui]');
  const chapterPill = $('[data-chapter-pill]');
  const chapterLabel = $('[data-chapter-label]');
  const chapterNames = ['Capitolo I', 'Capitolo II', 'Capitolo III'];
  let currentChapter = 0;

  function setChapterIndex(open) {
    chapterUI.classList.toggle('is-open', open);
    chapterPill.setAttribute('aria-expanded', String(open));
  }
  chapterPill.addEventListener('click', () => setChapterIndex(!chapterUI.classList.contains('is-open')));

  function setCurrentChapter(i) {
    if (i === currentChapter) return;
    currentChapter = i;
    $$('[data-chapter-index] button').forEach((b, k) => b.classList.toggle('is-current', k === i));
    if (motion) {
      gsap.timeline()
        .to(chapterLabel, { yPercent: -60, opacity: 0, duration: .25, ease: 'power2.in' })
        .add(() => { chapterLabel.textContent = chapterNames[i]; })
        .fromTo(chapterLabel, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .45, ease: 'expo.out' });
    } else {
      chapterLabel.textContent = chapterNames[i];
    }
  }
  $$('[data-chapter-index] button')[0].classList.add('is-current');

  /* ------------------------------------------------------------------
     Link interni
     ------------------------------------------------------------------ */
  document.addEventListener('click', (e) => {
    const go = e.target.closest('[data-chapter-go]');
    if (go) {
      e.preventDefault();
      setMenu(false); setChapterIndex(false);
      goChapter(+go.dataset.chapterGo);
      return;
    }
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id === '#top') { e.preventDefault(); setMenu(false); scrollToY(0); return; }
    const target = id.length > 1 && document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    setMenu(false);
    setTimeout(() => scrollToEl(target), menuOpen ? 0 : 10);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (drawerOpen) setDrawer(false);
    else if (menuOpen) setMenu(false);
    else setChapterIndex(false);
  });

  /* ==================================================================
     SENZA MOVIMENTO: fine qui
     ================================================================== */
  if (!motion) {
    chapterUI.remove();
    return;
  }

  /* ==================================================================
     MOVIMENTO
     ================================================================== */
  gsap.registerPlugin(ScrollTrigger, CustomEase);
  CustomEase.create('mura', 'M0,0 C0.6,0 0.12,1 1,1');
  ScrollTrigger.config({ ignoreMobileResize: true });
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  /* ------------------------------------------------------------------
     PERFORMANCE
     1. modalità leggera subito se il dispositivo lo chiede (poca memoria, risparmio dati)
     2. altrimenti si misura il frame rate reale durante i primi scroll:
        se resta sotto ~52 fps si passa alla modalità leggera
     3. le animazioni continue (anelli, badge) girano solo quando sono sullo schermo
     ------------------------------------------------------------------ */
  const conn = navigator.connection || {};
  const fx = new URLSearchParams(location.search).get('fx'); // ?fx=lite | ?fx=full per i test
  if (fx === 'lite' || (fx !== 'full' && ((navigator.deviceMemory && navigator.deviceMemory <= 2) || conn.saveData))) root.classList.add('lite');

  const liteHooks = [];
  const enableLite = () => {
    if (lite()) return;
    root.classList.add('lite');
    $$('[data-hpar]').forEach((img) => { img.style.transform = ''; });
    liteHooks.forEach((fn) => fn());
    ScrollTrigger.refresh();
  };
  (() => {
    if (lite() || fx === 'full') return;
    let lastScroll = 0, prev = 0;
    const samples = [];
    window.addEventListener('scroll', () => { lastScroll = performance.now(); }, { passive: true });
    const tick = (t) => {
      if (prev && t - lastScroll < 120 && !document.hidden) samples.push(t - prev);
      prev = t;
      if (samples.length >= 150) {
        const avg = samples.reduce((a, b) => a + b, 0) / samples.length;
        const janky = samples.filter((d) => d > 25).length / samples.length;
        window.__fxProbe = { avg: +avg.toFixed(1), janky: +janky.toFixed(2) };
        if (avg > 19 || janky > 0.2) enableLite(); // media sotto ~52 fps o troppi scatti
        return; // decisione presa una sola volta
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  })();

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.target.classList.toggle('is-live', e.isIntersecting));
    }, { rootMargin: '10% 0px' });
    $$('.ring, .badge').forEach((el) => io.observe(el));
  } else {
    $$('.ring, .badge').forEach((el) => el.classList.add('is-live'));
  }

  lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();

  /* ------------------------------------------------------------------
     Split del wordmark in lettere
     ------------------------------------------------------------------ */
  $$('[data-split-chars]').forEach((el) => {
    const text = el.textContent;
    el.setAttribute('aria-label', text);
    el.innerHTML = text.split('').map((c) => c === ' ' ? ' ' : `<span class="cmask" aria-hidden="true"><span class="char">${c}</span></span>`).join('');
  });

  /* ------------------------------------------------------------------
     SOGLIA + GENESI
     ------------------------------------------------------------------ */
  const gate = $('[data-gate]');
  const gateClip = $('[data-gate-clip]');
  const gateImg = $('[data-genesi-img]');
  const genesi = $('[data-genesi]');
  const frame = $('[data-genesi-frame]');
  const media = $('[data-genesi-media]');
  const border = $('[data-genesi-border]');
  const caps = $$('[data-genesi-cap]');
  const enterBtn = $('[data-enter]');
  const countEl = $('[data-count]');
  let gated = true;
  let ready = false;

  // Arco della soglia: proporzioni per mobile, tablet e desktop
  // telefono in orizzontale (schermo basso): arco a sinistra, scritta a destra
  const isShortLand = () => window.innerWidth > window.innerHeight && window.innerHeight < 520;
  const archBox = () => {
    const vw = window.innerWidth, vh = window.innerHeight;
    if (isShortLand()) {
      const h = vh * 0.6, w = Math.min(h * 0.74, vw * 0.3);
      const top = vh * 0.24, l = vw * 0.27 - w / 2;
      return { t: top, r: vw - l - w, b: vh - top - h, l, R: w / 2, h };
    }
    const h = vh * (isMobile() ? 0.52 : 0.5);
    const w = Math.min(vw * (isMobile() ? 0.62 : isTablet() ? 0.46 : 0.28), h * 0.74, 460);
    const top = vh * (isMobile() ? 0.12 : 0.125);
    const l = (vw - w) / 2;
    return { t: top, r: l, b: vh - top - h, l, R: w / 2, h };
  };
  // Cornice finale: riprende l'arco della soglia (arco ribassato su schermi larghi)
  const finBox = () => {
    const vw = window.innerWidth, vh = window.innerHeight;
    const side = vw * (isMobile() ? 0.06 : isTablet() ? 0.08 : 0.1);
    const t = vh * (isMobile() ? 0.13 : 0.15);
    const b = vh * (isMobile() ? 0.2 : 0.14);
    const fw = vw - side * 2, fh = vh - t - b;
    return { t, r: side, b, l: side, R: fw / 2, Ry: Math.min(fw / 2, fh * (isMobile() ? 0.42 : 0.34)) };
  };

  /* Forma della soglia calcolata a ogni fotogramma (nessuna interpolazione di stringhe:
     il browser normalizza clip-path e GSAP mescolerebbe i numeri, appiattendo l'arco).
     rise: 0 → arco chiuso dal basso, 1 → arco pieno
     open: 0 → arco, 1 → tutto schermo (la cupola si allarga e si spiana solo alla fine) */
  const gateShape = { rise: 0, open: 0 };
  const drawGate = () => {
    const a = archBox(), vw = window.innerWidth, vh = window.innerHeight;
    const o = gateShape.open, k = 1 - o * o;
    const t = (a.t + a.h * (1 - gateShape.rise)) * (1 - o);
    const r = a.r * (1 - o), l = a.l * (1 - o), b = a.b * (1 - o);
    const w = vw - l - r, h = Math.max(vh - t - b, 0);
    const rx = (w / 2) * k;
    const ry = Math.min(w / 2, Math.max(a.R, h * 0.62)) * k;
    gateClip.style.clipPath = clip({ t, r, b, l, R: rx, Ry: Math.min(ry, h) });
  };
  drawGate();
  gsap.set(gateImg, { scale: 1.35 });
  gsap.set('.gate__word .char', { yPercent: 115 });
  gsap.set('[data-gate-in]', { opacity: 0, y: 14 });

  const intro = gsap.timeline({ delay: 0.2 })
    .to(gateShape, { rise: 1, duration: 1.7, ease: 'mura', onUpdate: drawGate })
    .to(gateImg, { scale: 1.12, duration: 2.6, ease: 'expo.out' }, '<')
    .to('[data-gate-in]', { opacity: 1, y: 0, duration: 1.1, stagger: 0.14, ease: 'power3.out' }, '-=1.1')
    .to('.gate__word .char', { yPercent: 0, duration: 1.2, stagger: 0.045, ease: 'expo.out' }, '-=1.25');

  // contatore di caricamento
  const counter = { v: 0 };
  const renderCount = () => { countEl.textContent = String(Math.round(counter.v)).padStart(3, '0'); };
  gsap.to(counter, { v: 86, duration: 2.4, ease: 'power2.out', onUpdate: renderCount });
  const imgReady = (img) => (img.complete && img.naturalWidth ? Promise.resolve() : new Promise((r) => { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); }));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  Promise.race([
    Promise.all([document.fonts ? document.fonts.ready : null, imgReady(gateImg), wait(2600)]),
    wait(7000),
  ]).then(() => {
    gsap.to(counter, {
      v: 100, duration: 0.7, ease: 'power2.inOut', onUpdate: renderCount, overwrite: true,
      onComplete() {
        intro.progress() < 1 ? intro.then(showEnter) : showEnter();
      },
    });
  });

  function showEnter() {
    ready = true;
    enterBtn.disabled = false;
    gsap.timeline()
      .to(countEl, { opacity: 0, y: -10, duration: 0.4, ease: 'power2.in' })
      .fromTo(enterBtn, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'expo.out' });
  }

  function enter() {
    if (!gated || !ready) return;
    gated = false;
    gate.classList.add('is-leaving');
    const tl = gsap.timeline({
      onComplete() {
        gate.classList.remove('is-leaving');
        gate.setAttribute('hidden', '');
        gsap.set(gateClip, { clearProps: 'clipPath' });
      },
    });
    tl.fromTo('.pill', { autoAlpha: 0, y: -28 }, { autoAlpha: 1, y: 0, duration: 1.1, ease: 'expo.out' }, 1.35);
    root.classList.remove('is-gated');
    tl.to(['.gate__bottom', '.gate__top'], { opacity: 0, y: -18, duration: 0.7, ease: 'power2.in', stagger: 0.06 }, 0)
      .to(gateShape, { rise: 1, open: 1, duration: 1.8, ease: 'mura', onUpdate: drawGate }, 0.25)
      .to(gateImg, { scale: 1, duration: 2.3, ease: 'mura' }, 0.25)
      .fromTo('.genesi__copy > *', { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.14, ease: 'power3.out' }, 1.35)
      .to('.genesi__scroll', { opacity: 1, duration: 0.9 }, 1.8)
      // lo scroll si sblocca appena la foto è a tutto schermo: le due animazioni si passano il testimone
      .add(() => lenis.start(), 1.7);
  }
  enterBtn.addEventListener('click', enter);
  window.addEventListener('wheel', (e) => { if (gated && ready && e.deltaY > 0) enter(); }, { passive: true });
  let touchY = 0;
  window.addEventListener('touchstart', (e) => { touchY = e.touches[0].clientY; }, { passive: true });
  window.addEventListener('touchmove', (e) => { if (gated && ready && touchY - e.touches[0].clientY > 30) enter(); }, { passive: true });
  window.addEventListener('keydown', (e) => { if (gated && ready && (e.key === 'ArrowDown' || e.key === ' ' || e.key === 'PageDown')) { e.preventDefault(); enter(); } });

  $('[data-genesi-scroll]').addEventListener('click', () => scrollToEl($('#manifesto')));

  // Genesi: la foto a tutto schermo si ritira in una cornice
  const layoutGenesi = () => {
    const f = finBox(), vh = window.innerHeight, g = 10;
    gsap.set(border, {
      top: f.t - g, left: f.l - g, right: f.r - g, bottom: f.b - g,
      borderRadius: `${f.R + g}px ${f.R + g}px 0px 0px / ${f.Ry + g}px ${f.Ry + g}px 0px 0px`,
    });
    gsap.set(caps[0], { left: f.l, top: vh - f.b + 18 });
    gsap.set(caps[1], { right: f.r, top: vh - f.b + 18 });
    if (gated) drawGate();
  };
  layoutGenesi();
  ScrollTrigger.addEventListener('refreshInit', layoutGenesi);

  const genesiTl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: genesi, start: 'top top', end: '+=100%', pin: true, scrub: 1, invalidateOnRefresh: true },
  });
  genesiTl
    .fromTo(frame, { clipPath: FULL }, { clipPath: () => clip(finBox()), ease: 'power2.inOut', duration: 1 }, 0)
    .to('[data-genesi-copy]', { opacity: 0, y: -50, duration: 0.45, ease: 'power1.in' }, 0)
    .to('[data-genesi-scroll]', { autoAlpha: 0, duration: 0.15 }, 0)
    .fromTo(border, { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.3 }, 0.7)
    .fromTo(caps, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.3 }, 0.72);
  // Zoom della foto dentro la cornice che si stringe: è l'unica combinazione costosa per la GPU
  // (immagine su un livello proprio sotto un ritaglio, misurato). In modalità leggera non si crea.
  const zoomTweens = [];
  const addZoom = (tl, tween) => { tl.add(tween, 0); zoomTweens.push(tween); };
  if (!lite()) addZoom(genesiTl, gsap.fromTo(media, { scale: 1 }, { scale: 1.1, duration: 1, ease: 'none' }));

  /* ------------------------------------------------------------------
     Rivelazioni testuali
     ------------------------------------------------------------------ */
  $$('.mask').forEach((mask) => {
    const line = $('[data-rise]', mask);
    if (!line) return;
    gsap.set(line, { y: 0, yPercent: 108 });
  });
  ScrollTrigger.batch('[data-rise]', {
    start: 'top 92%',
    once: true,
    onEnter: (els) => gsap.to(els, { yPercent: 0, duration: 1.3, stagger: 0.1, ease: 'expo.out' }),
  });
  ScrollTrigger.batch('[data-fade]', {
    start: 'top 90%',
    once: true,
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.2, stagger: 0.1, ease: 'power3.out' }),
  });

  // Le tre attività: gli archi salgono in sequenza
  ScrollTrigger.create({
    trigger: '[data-plinths]',
    start: 'top 80%',
    once: true,
    onEnter() {
      gsap.to('.plinth__arch', { y: 0, opacity: 1, duration: 1.5, stagger: 0.16, ease: 'expo.out' });
      gsap.from('.plinth figcaption', { opacity: 0, y: 20, duration: 1, stagger: 0.16, delay: 0.3, ease: 'power3.out' });
    },
  });

  // Sezioni in pietra: si aprono come un portale
  // (in modalità leggera si salta: ritagliare sezioni alte più schermate costa caro)
  const frameReveals = lite() ? [] : $$('[data-frame-reveal]').map((sec) => gsap.fromTo(sec,
    { clipPath: 'inset(0% 7% 0% 7% round 48px 48px 0px 0px)' },
    { clipPath: 'inset(0% 0% 0% 0% round 0px 0px 0px 0px)', ease: 'none',
      scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top 15%', scrub: true } }));
  liteHooks.push(() => frameReveals.forEach((t) => { t.scrollTrigger.kill(); t.kill(); gsap.set(t.targets(), { clearProps: 'clipPath' }); }));

  /* ------------------------------------------------------------------
     IL LIBRO: tre capitoli in orizzontale
     ------------------------------------------------------------------ */
  const bookEl = $('[data-book]');
  const track = $('[data-book-track]');
  const chaps = $$('[data-chap]');
  const parImgs = $$('[data-hpar]', bookEl);

  // Parallasse orizzontale: le posizioni si misurano una volta sola (in buildBook),
  // a ogni fotogramma si usa solo la x della traccia: zero letture di layout durante lo scroll
  let parBase = [];
  let lastTrackX = null;
  const measurePar = () => {
    parBase = parImgs.map((img) => {
      const r = img.parentElement.getBoundingClientRect();
      return { img, c: r.left + r.width / 2 - track.getBoundingClientRect().left, last: '' };
    });
    lastTrackX = null;
  };
  const updatePar = () => {
    if (root.classList.contains('lite')) return;
    const tx = gsap.getProperty(track, 'x');
    if (tx === lastTrackX) return;
    lastTrackX = tx;
    const vw = window.innerWidth;
    for (const it of parBase) {
      const cx = it.c + tx;
      if (cx < -vw || cx > vw * 2) continue;
      const v = `translate3d(${(-((cx - vw / 2) / vw) * 7).toFixed(2)}%,0,0)`;
      if (v !== it.last) { it.img.style.transform = v; it.last = v; }
    }
  };

  book = { st: null, tl: null, vw: 0, vh: 0 };
  book.goTo = (i) => {
    if (!book.st) return;
    const t = book.tl.labels['t' + i];
    scrollToY(book.st.start + t + 2);
  };

  function buildBook() {
    if (book.st) { book.st.kill(true); book.tl.kill(); }
    gsap.set(track, { x: 0 });
    const vw = window.innerWidth, vh = window.innerHeight;
    book.vw = vw; book.vh = vh;
    measurePar();
    const trackLeft = track.getBoundingClientRect().left;
    const tl = gsap.timeline({ defaults: { ease: 'none' }, paused: true });
    const starts = [];
    // PACE < 1: lo spostamento orizzontale scorre più veloce dello scroll
    const PACE = 0.8;
    let x = 0;

    chaps.forEach((ch, i) => {
      const open = $('.chap__open', ch);
      const zoom = $('[data-zoom]', ch);
      const zimg = $('img', zoom);
      const slot = $('[data-zoom-slot]', ch);
      const title = $('[data-zoom-title]', ch);
      const mast = $('.mast', ch);
      const arches = $$('.arch:not(.arch--zoom)', ch);

      const target = open.getBoundingClientRect().left - trackLeft;
      if (i > 0) tl.to(track, { x: -target, duration: (target - x) * PACE, force3D: true });
      x = target;
      starts.push(tl.duration() - vw * 0.5 * PACE);

      const ob = open.getBoundingClientRect();
      const sb = slot.getBoundingClientRect();
      const R = sb.width / 2;
      const from = clip({ t: sb.top - ob.top, r: ob.right - sb.right, b: ob.bottom - sb.bottom, l: sb.left - ob.left, R });
      const Z = vh * 0.9;

      tl.addLabel('c' + i)
        .fromTo(zoom, { clipPath: from }, { clipPath: FULL, duration: Z, ease: 'power2.inOut' })
        .fromTo(zimg, { scale: lite() ? 1 : 1.32 }, { scale: 1, duration: Z, ease: 'power2.inOut' }, '<')
        .fromTo(mast, { opacity: 1, y: 0 }, { opacity: 0, y: -40, duration: Z * 0.45, ease: 'power1.in' }, '<')
        .fromTo(arches, { y: 0 }, { y: (k) => (k % 2 ? 40 : 70), duration: Z * 0.6, ease: 'power1.in' }, '<')
        .fromTo(title, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: vh * 0.38, ease: 'power2.out' }, `-=${vh * 0.32}`)
        .addLabel('t' + i)
        .to({}, { duration: vh * 0.18 });
    });

    const end = track.scrollWidth - vw;
    tl.to(track, { x: -end, duration: (end - x) * PACE, force3D: true });

    book.tl = tl;
    book.st = ScrollTrigger.create({
      trigger: bookEl,
      start: 'top top',
      end: () => '+=' + tl.duration(),
      pin: true,
      scrub: 1,
      animation: tl,
      anticipatePin: 1,
      onToggle: (self) => { chapterUI.classList.toggle('is-on', self.isActive); if (!self.isActive) setChapterIndex(false); },
      onRefresh: updatePar,
    });
    tl.eventCallback('onUpdate', () => {
      const t = tl.time();
      let idx = 0;
      starts.forEach((s, k) => { if (t >= s) idx = k; });
      setCurrentChapter(idx);
      updatePar();
    });
  }
  buildBook();
  liteHooks.push(() => { buildBook(); ScrollTrigger.sort(); });

  /* ------------------------------------------------------------------
     Partecipa: parallasse verticale nelle cornici
     ------------------------------------------------------------------ */
  $$('[data-vpar]').forEach((img) => {
    gsap.fromTo(img, { yPercent: -7 }, { yPercent: 7, ease: 'none',
      scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* ------------------------------------------------------------------
     Momenti: fotografie sospese
     ------------------------------------------------------------------ */
  const momenti = $('.momenti');
  $$('.mo', momenti).forEach((mo, k) => {
    const s = parseFloat(getComputedStyle(mo).getPropertyValue('--s')) || 1;
    gsap.fromTo(mo,
      { y: () => window.innerHeight * 0.35 * s, rotate: () => (lite() ? 0 : k % 2 ? 1.5 : -1.5) },
      { y: () => -window.innerHeight * 0.35 * s, rotate: () => (lite() ? 0 : k % 2 ? -1 : 1), ease: 'none',
        scrollTrigger: { trigger: momenti, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
  });
  gsap.fromTo('.momenti__title', { scale: () => (lite() ? 1 : 0.86), opacity: 0.2 }, { scale: 1, opacity: 1, ease: 'none',
    scrollTrigger: { trigger: momenti, start: 'top 60%', end: 'top -40%', scrub: true, invalidateOnRefresh: true } });

  /* ------------------------------------------------------------------
     Finale: VIVI / [lago] / AMO
     ------------------------------------------------------------------ */
  const finale = $('[data-finale]');
  const fMedia = $('[data-finale-media]');
  const fTop = $$('.finale__inner > .rules:first-child, .finale__inner > .finale__line:nth-child(2)', finale);
  const fBot = $$('.finale__inner > .finale__line:nth-child(4), .finale__inner > .rules:last-child', finale);
  // "VIVI" e "AMO": l'apertura delle lettere si ottiene spostando ogni lettera (transform),
  // non con letter-spacing che ricalcolerebbe il testo a ogni fotogramma
  const splitWord = (el) => {
    const t = el.textContent.trim();
    el.setAttribute('aria-label', t);
    el.innerHTML = t.split('').map((c) => `<span class="fch" aria-hidden="true">${c}</span>`).join('');
    return $$('.fch', el);
  };
  const fWords = [splitWord($('[data-finale-a]')), splitWord($('[data-finale-b]'))];
  const fState = { p: 0 };
  let fBox = null;
  const measureFinale = () => {
    const r = fMedia.getBoundingClientRect();
    fBox = { W: r.width, H: r.height, w0: window.innerWidth * (isMobile() ? 0.4 : 0.22),
      fs: parseFloat(getComputedStyle($('[data-finale-a]')).fontSize) };
  };
  const drawFinale = () => {
    if (!fBox) measureFinale();
    const p = fState.p, { W, H, w0, fs } = fBox;
    const w = w0 + (W - w0) * p, h = H * p;
    const t = (H - h) / 2, l = (W - w) / 2;
    fMedia.style.clipPath = clip({ t, r: l, b: t, l, R: w / 2, Ry: Math.min(h * 0.62, w / 2) });
    const dy = (H - h) / 2;
    gsap.set(fTop, { y: dy, force3D: true });
    gsap.set(fBot, { y: -dy, force3D: true });
    const spread = 0.11 * fs * (1 - p);
    fWords.forEach((chars) => {
      const n = chars.length;
      chars.forEach((c, i) => { c.style.transform = `translate3d(${((i - (n - 1) / 2) * spread).toFixed(2)}px,0,0)`; });
    });
  };
  ScrollTrigger.addEventListener('refreshInit', () => { fBox = null; });
  const finaleTl = gsap.timeline({
    defaults: { ease: 'power2.inOut' },
    scrollTrigger: { trigger: finale, start: 'top top', end: '+=120%', pin: true, scrub: 1, invalidateOnRefresh: true,
      onRefresh: () => { measureFinale(); drawFinale(); } },
  })
    .fromTo(fState, { p: 0 }, { p: 1, duration: 1, onUpdate: drawFinale })
    .fromTo('[data-finale-script]', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }, 0.7);
  if (!lite()) addZoom(finaleTl, gsap.fromTo($('img', fMedia), { scale: 1.45 }, { scale: 1, duration: 1, ease: 'power2.inOut' }));
  liteHooks.push(() => zoomTweens.forEach((t) => { t.kill(); gsap.set(t.targets(), { clearProps: 'transform' }); }));
  drawFinale();

  /* ------------------------------------------------------------------
     Resize
     ------------------------------------------------------------------ */
  let rT = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rT);
    rT = setTimeout(() => {
      const vw = window.innerWidth, vh = window.innerHeight;
      if (vw === book.vw && Math.abs(vh - book.vh) < 160) return;
      buildBook();
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    }, 250);
  });

  // Ricalcolo quando font e immagini hanno definito le misure
  window.addEventListener('load', () => { buildBook(); ScrollTrigger.sort(); ScrollTrigger.refresh(); });
})();

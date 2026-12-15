/*
 * Muralize motion: slow, deliberate, like a wall being painted.
 *
 * No library. CSS transitions do the visual work (transform, opacity, clip-path only);
 * this file tags elements after each render, reveals them once with IntersectionObserver,
 * and runs the few scroll-linked effects from one passive, rAF-throttled scroll listener.
 *
 * Settings live in js/config.js under `motion`. Every "hidden before reveal" style is scoped
 * to html.motion, which is only added here, so if this script fails nothing stays hidden.
 */
(function () {
  'use strict';

  const settings = Object.assign(
    { enabled: true, speed: 1, pageTransitions: true, paintReveal: true, parallax: true, marquee: true, headerAutoHide: true },
    (window.MURALIZE_CONFIG || {}).motion || {}
  );
  const html = document.documentElement;
  const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const supported = 'IntersectionObserver' in window && 'animate' in Element.prototype;
  const active = settings.enabled && supported;
  const reduced = () => reduceQuery.matches;
  const ms = n => Math.round(n * (Number(settings.speed) || 1));
  const rtl = () => html.dir === 'rtl';
  const EASE = 'cubic-bezier(0.22, 0.61, 0.36, 1)';

  if (!active) { window.MuralizeMotion = null; return; }

  html.classList.add('motion');
  html.style.setProperty('--motion-speed', String(Number(settings.speed) || 1));
  if (!settings.marquee) html.classList.add('no-marquee');
  if (!settings.paintReveal) html.classList.add('no-wipe');
  // Never leave content hidden because of a script error.
  window.addEventListener('error', () => html.classList.remove('motion'));

  /* ---------- What gets which effect ---------- */
  const FADE = [
    '.page-intro .lead', '.page-intro .eyebrow', '.back-link', '.process-photos figcaption', '.meaning-map',
    '.section-head > p', '.section-head .eyebrow', 'main section > .container > p', '.band .eyebrow', '.band blockquote', '.band-note',
    '.purpose', '.boilerplate', '.quote-note', '.safety', '.cta-band .inner > *', '.aside-card', '.panel',
    '.sector-hero .lead', '.q-head > p', '.q-progress', '#part1', 'main .two-col > div:not(.section-head):not(.safety)',
  ];
  const STAGGER = ['.hero-grid > div:first-child', '.steps-preview', '.sector-grid', '.values', '.faq', '.question-list', '.included', '.chips', '.check-list', '.sector-nav', '.start-aside'];
  const LINES = ['main .h2:not(.visually-hidden)', '.page-intro h1.display', '.sector-headline', '.q-head h1', '.band blockquote p'];
  const DRAW = { '.hairline': 'soft', '.steps-preview': 'strong', '.question-list': 'strong', '.faq': 'strong', '.values': 'strong', '.included': 'strong' };

  let observer;
  const cleanups = [];

  function reveal(el) {
    if (el.classList.contains('is-in')) return;
    el.classList.add('is-in');
    if (el.dataset.split) scheduleUnsplit(el);
    if (el.classList.contains('meaning-map')) lightMeaningMap(el);
    // Once revealed, drop the reveal attributes so hover transitions are not delayed by stagger.
    const total = parseFloat(getComputedStyle(el).transitionDuration) * 1000 + parseFloat(getComputedStyle(el).transitionDelay) * 1000;
    if (el.dataset.reveal) setTimeout(() => { el.removeAttribute('data-reveal'); el.style.removeProperty('--i'); }, (total || 0) + 120);
  }

  function tag(el, kind, i) {
    // Never fade a block twice: skip anything already animated, inside an animated block, or holding one.
    if (!el || el.dataset.reveal || el.dataset.split || (el.parentElement && el.parentElement.closest('[data-reveal]')) || el.querySelector('[data-reveal], [data-split]')) return;
    el.dataset.reveal = kind;
    if (i != null) el.style.setProperty('--i', i);
  }

  /* ---------- Text splitting: heading lines and hero words ---------- */
  function splitWords(el) {
    const text = el.textContent;
    el.dataset.split = 'words';
    el.dataset.original = text;
    el.setAttribute('aria-label', text.trim());
    const parts = text.trim().split(/(\s+)/);
    let n = 0;
    el.innerHTML = parts.map(p => /\s+/.test(p) ? ' ' : `<span class="word-mask" aria-hidden="true"><span class="word-inner" style="--w:${n++}">${escapeHtml(p)}</span></span>`).join('');
  }
  function splitLines(el) {
    if (el.children.length) return; // only plain-text headings
    const text = el.textContent.trim();
    if (!text) return;
    el.dataset.original = el.textContent;
    el.dataset.split = 'lines';
    el.innerHTML = text.split(/(\s+)/).map(p => /\s+/.test(p) ? ' ' : `<span class="w">${escapeHtml(p)}</span>`).join('');
    const words = [...el.querySelectorAll('.w')];
    const lines = [];
    let top = null;
    words.forEach(w => {
      if (top === null || Math.abs(w.offsetTop - top) > 4) { lines.push([]); top = w.offsetTop; }
      lines[lines.length - 1].push(w.textContent);
    });
    el.setAttribute('aria-label', text);
    el.innerHTML = lines.map((l, i) => `<span class="line-mask" aria-hidden="true"><span class="line-inner" style="--l:${i}">${l.map(escapeHtml).join(' ')}</span></span>`).join('');
  }
  function scheduleUnsplit(el) {
    // Restore the plain text after the reveal so the heading reflows normally on resize.
    const count = el.querySelectorAll('.line-inner, .word-inner').length;
    const wait = ms(el.dataset.split === 'words' ? 1100 + count * 90 : 900 + count * 120) + 200;
    setTimeout(() => {
      if (!el.isConnected) return;
      el.textContent = el.dataset.original;
      el.removeAttribute('aria-label');
      delete el.dataset.split;
    }, wait);
  }
  function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  /* ---------- Meaning map: light each symbol in turn ---------- */
  function lightMeaningMap(map) {
    const items = [...map.querySelectorAll('.meaning-list li')];
    if (reduced()) { items.forEach(li => li.classList.add('is-lit')); return; }
    items.forEach((li, i) => setTimeout(() => li.classList.add('is-lit'), ms(600) + ms(450) * i));
  }

  /* ---------- Apply to a freshly rendered page ---------- */
  function apply(root, opts = {}) {
    const instant = !!opts.instant;
    if (observer) observer.disconnect();
    cleanups.splice(0).forEach(fn => fn());

    // Hero tagline: word by word on load.
    const hero = root.querySelector('.hero h1');
    if (hero && !instant) splitWords(hero);

    LINES.forEach(sel => root.querySelectorAll(sel).forEach(el => { if (!instant && !el.closest('.hero')) splitLines(el); }));
    STAGGER.forEach(sel => root.querySelectorAll(sel).forEach(group => {
      [...group.children].forEach((child, i) => tag(child, 'fade', i));
    }));
    // Paint wipe on images, one after another.
    root.querySelectorAll('.frame-media').forEach((el, i) => { el.dataset.reveal = 'wipe'; el.style.setProperty('--i', i); });
    FADE.forEach(sel => root.querySelectorAll(sel).forEach(el => tag(el, 'fade')));
    Object.entries(DRAW).forEach(([sel, kind]) => root.querySelectorAll(sel).forEach(el => { el.dataset.draw = kind; }));
    root.querySelectorAll('.panel').forEach(p => p.classList.add('has-tape'));

    const targets = root.querySelectorAll('[data-reveal], [data-split], [data-draw]');
    if (instant) {
      targets.forEach(el => { el.classList.add('is-in', 'no-transition'); if (el.classList.contains('meaning-map')) el.querySelectorAll('li').forEach(li => li.classList.add('is-lit')); });
      requestAnimationFrame(() => requestAnimationFrame(() => targets.forEach(el => { el.classList.remove('no-transition'); el.removeAttribute('data-reveal'); })));
    } else {
      // Clipped elements (the paint wipe) are watched through their frame, since a fully clipped box never "intersects".
      const watched = new Map();
      observer = new IntersectionObserver(entries => entries.forEach(e => {
        if (e.isIntersecting) { reveal(watched.get(e.target) || e.target); observer.unobserve(e.target); }
      }), { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
      targets.forEach(el => {
        const watch = el.dataset.reveal === 'wipe' ? el.parentElement : el;
        watched.set(watch, el);
        observer.observe(watch);
      });
    }

    setupTimeline(root, instant);
    setupFaq(root);
    setupParallax(root);
    onScroll();
  }

  /* ---------- How it works: tape line that draws as you scroll ---------- */
  let timeline = null;
  function setupTimeline(root, instant) {
    const wrap = root.querySelector('.timeline-wrap');
    timeline = null;
    if (!wrap) return;
    const steps = [...wrap.querySelectorAll('.timeline-step')];
    const track = wrap.querySelector('.timeline-track');
    const fill = track.firstElementChild;
    const asideNum = root.querySelector('.steps-aside-num');
    const asideTitle = root.querySelector('.steps-aside-title');
    timeline = { wrap, steps, track, fill, asideNum, asideTitle, max: 0, current: -1, instant };
    layoutTimeline();
  }
  function layoutTimeline() {
    if (!timeline) return;
    const { wrap, steps, track } = timeline;
    const first = steps[0].offsetTop + 22;
    const last = steps[steps.length - 1].offsetTop + 22;
    track.style.top = first + 'px';
    track.style.height = Math.max(0, last - first) + 'px';
    timeline.points = steps.map(s => s.offsetTop + 22 - first);
    timeline.length = last - first;
    if (timeline.instant) { timeline.max = timeline.length; }
    void wrap;
  }
  function updateTimeline() {
    if (!timeline || !timeline.wrap.isConnected) return;
    const rect = timeline.wrap.getBoundingClientRect();
    const anchor = window.innerHeight * 0.62;
    const first = rect.top + timeline.steps[0].offsetTop + 22;
    const progress = Math.max(0, Math.min(timeline.length, anchor - first));
    timeline.max = Math.max(timeline.max, reduced() ? timeline.length : progress);
    timeline.fill.style.transform = `scaleY(${timeline.length ? timeline.max / timeline.length : 1})`;
    let current = 0;
    timeline.points.forEach((p, i) => {
      if (timeline.max >= p - 2) timeline.steps[i].classList.add('is-in');
      if (progress >= p - 2) current = i;
    });
    if (reduced()) timeline.steps.forEach(s => s.classList.add('is-in'));
    if (current !== timeline.current && timeline.asideNum) {
      timeline.current = current;
      const num = String(current + 1).padStart(2, '0');
      const title = timeline.steps[current].querySelector('h3').lastChild.textContent;
      if (timeline.asideNum.textContent !== num) {
        timeline.asideNum.animate([{ opacity: 0, transform: reduced() ? 'none' : 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: ms(500), easing: EASE });
        timeline.asideTitle.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms(500), easing: EASE });
      }
      timeline.asideNum.textContent = num;
      timeline.asideTitle.textContent = title;
    }
  }

  /* ---------- FAQ: smooth open and close ---------- */
  function setupFaq(root) {
    root.querySelectorAll('.faq details').forEach(d => {
      const summary = d.querySelector('summary');
      const answer = d.querySelector('.answer');
      summary.addEventListener('click', e => {
        e.preventDefault();
        if (d.dataset.animating) return;
        d.dataset.animating = '1';
        const done = () => { delete d.dataset.animating; answer.style.removeProperty('overflow'); };
        answer.style.overflow = 'hidden';
        if (reduced()) {
          d.open = !d.open;
          if (d.open) answer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms(300) });
          done();
          return;
        }
        if (d.open) {
          d.classList.add('is-closing');
          const h = answer.offsetHeight;
          answer.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: ms(450), easing: EASE }).onfinish = () => { d.open = false; d.classList.remove('is-closing'); done(); };
        } else {
          d.open = true;
          const h = answer.offsetHeight;
          answer.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: ms(500), easing: EASE }).onfinish = done;
        }
      });
    });
  }

  /* ---------- Process photos: slight parallax ---------- */
  let parallaxItems = [];
  function setupParallax(root) {
    parallaxItems = settings.parallax ? [...root.querySelectorAll('.frame-media img')] : [];
    parallaxItems.forEach(img => img.classList.add('has-parallax'));
  }
  function updateParallax() {
    if (reduced()) return;
    const vh = window.innerHeight;
    parallaxItems.forEach(img => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) return;
      const p = ((r.top + r.height / 2) - vh / 2) / (vh / 2 + r.height / 2); // -1 … 1
      img.style.transform = `translate3d(0, ${(-p * 6).toFixed(2)}%, 0) scale(1.14)`;
    });
  }

  /* ---------- Header: hide on scroll down, return on scroll up ---------- */
  const header = document.querySelector('.site-header');
  let lastY = window.scrollY;
  function updateHeader() {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 8);
    const menuOpen = document.body.classList.contains('menu-open');
    const focusInside = header.contains(document.activeElement) && document.activeElement !== document.body;
    if (!settings.headerAutoHide || reduced() || menuOpen || y < 160 || focusInside) header.classList.remove('is-tucked');
    else if (y > lastY + 6) header.classList.add('is-tucked');
    else if (y < lastY - 6) header.classList.remove('is-tucked');
    lastY = y;
  }

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; updateHeader(); updateTimeline(); updateParallax(); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  header.addEventListener('focusin', () => header.classList.remove('is-tucked'));
  window.addEventListener('resize', () => { layoutTimeline(); onScroll(); }, { passive: true });

  /* ---------- Page and language transitions ---------- */
  const wipe = document.createElement('div');
  wipe.className = 'page-wipe';
  wipe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(wipe);
  let transitioning = null;

  async function pageTransition(swap) {
    header.classList.remove('is-tucked');
    if (!settings.pageTransitions || transitioning) { swap(); return; }
    if (reduced()) {
      const main = document.getElementById('main');
      transitioning = fade(main, 1, 0, 200);
      await transitioning;
      swap();
      main.getAnimations().forEach(a => a.cancel());
      transitioning = null;
      return;
    }
    const dir = rtl() ? -1 : 1;
    wipe.style.display = 'block';
    transitioning = wipe.animate(
      [{ transform: `translateX(${-100 * dir}%)` }, { transform: 'translateX(0)' }],
      { duration: ms(260), easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' }
    ).finished;
    await transitioning;
    swap();
    transitioning = wipe.animate(
      [{ transform: 'translateX(0)' }, { transform: `translateX(${100 * dir}%)` }],
      { duration: ms(340), easing: EASE, fill: 'forwards' }
    ).finished;
    await transitioning;
    wipe.style.display = 'none';
    wipe.getAnimations().forEach(a => a.cancel());
    transitioning = null;
  }

  function fade(el, from, to, duration) {
    return el.animate([{ opacity: from }, { opacity: to }], { duration: ms(duration), easing: EASE, fill: 'forwards' }).finished;
  }
  async function languageTransition(swap) {
    const parts = [header, document.getElementById('main'), document.getElementById('site-footer')];
    await Promise.all(parts.map(el => fade(el, 1, 0, 220)));
    swap();
    await Promise.all(parts.map(el => fade(el, 0, 1, 320)));
    parts.forEach(el => el.getAnimations().forEach(a => a.cancel()));
  }

  /* ---------- Questionnaire steps slide sideways ---------- */
  async function slideStep(from, to, forward) {
    const sign = (forward ? 1 : -1) * (rtl() ? -1 : 1);
    const move = reduced() ? 0 : 32;
    if (from && from !== to) {
      await from.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-sign * move}px)` }], { duration: ms(300), easing: EASE }).finished;
      from.hidden = true;
    }
    to.hidden = false;
    to.animate([{ opacity: 0, transform: `translateX(${sign * move}px)` }, { opacity: 1, transform: 'none' }], { duration: ms(480), easing: EASE });
  }

  window.MuralizeMotion = { apply, pageTransition, languageTransition, slideStep, settings };
})();

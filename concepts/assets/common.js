/* Shared helpers for the concepts: the review switcher and the film controller. */
(function () {
  var CONCEPTS = [
    ['a.html', 'A', 'Bold editorial'],
    ['b.html', 'B', 'Immersive cinematic'],
    ['c.html', 'C', 'Artistic playground'],
  ];

  // Floating switcher, so the three directions can be compared quickly. Keys 1, 2, 3 also work.
  function switcher() {
    var here = location.pathname.split('/').pop() || 'index.html';
    var nav = document.createElement('nav');
    nav.className = 'cx-switch';
    nav.setAttribute('aria-label', 'Switch concept');
    nav.innerHTML = '<span>Concept</span>' + CONCEPTS.map(function (c) {
      return '<a href="' + c[0] + '"' + (c[0] === here ? ' aria-current="page"' : '') + '><b>' + c[1] + '</b><em>' + c[2] + '</em></a>';
    }).join('') + '<a href="index.html" title="All concepts">All</a>';
    document.body.appendChild(nav);
    document.addEventListener('keydown', function (e) {
      if (e.target.closest && e.target.closest('input, textarea, [contenteditable]')) return;
      var i = ['1', '2', '3'].indexOf(e.key);
      if (i > -1 && !e.metaKey && !e.ctrlKey && !e.altKey) location.href = CONCEPTS[i][0];
    });
  }

  /* Film: muted autoplay (never sound), pauses when off screen, respects reduced motion.
     Returns { video, toggle, sound, replay, on(event, fn) }. */
  function film(video, opts) {
    opts = opts || {};
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var wantPlay = !reduce && opts.autoplay !== false;
    var listeners = {};
    function emit(name) { (listeners[name] || []).forEach(function (fn) { fn(api); }); }
    video.muted = true; video.playsInline = true; video.preload = 'auto';
    var api = {
      video: video,
      playing: function () { return !video.paused && !video.ended; },
      toggle: function () { if (video.paused || video.ended) { wantPlay = true; video.play().catch(function () {}); } else { wantPlay = false; video.pause(); } },
      sound: function (on) { video.muted = on === undefined ? !video.muted : !on; if (!video.muted && video.paused) api.toggle(); emit('sound'); },
      replay: function () { video.currentTime = 0; wantPlay = true; video.play().catch(function () {}); emit('replay'); },
      on: function (name, fn) { (listeners[name] = listeners[name] || []).push(fn); return api; },
    };
    ['play', 'pause', 'ended', 'timeupdate', 'volumechange'].forEach(function (ev) { video.addEventListener(ev, function () { emit(ev); }); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting && wantPlay && video.paused && !video.ended) video.play().catch(function () {});
          else if (!e.isIntersecting && !video.paused && video.muted) video.pause();
        });
      }, { threshold: .25 }).observe(video);
    } else if (wantPlay) video.play().catch(function () {});
    return api;
  }

  function fmt(t) { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); }

  /* Adds .is-in to elements as they enter the viewport. Content is visible without JS. */
  function reveal(selector, opts) {
    var els = document.querySelectorAll(selector);
    if (!('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: (opts && opts.threshold) || .2, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  window.Concept = { switcher: switcher, film: film, fmt: fmt, reveal: reveal, reduce: matchMedia('(prefers-reduced-motion: reduce)').matches };
  document.documentElement.classList.add('js');
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', switcher); else switcher();
})();

/* Shared motion helpers for the Eng Amer Karim project family. */
(function (root) {
  'use strict';
  var reduce = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function reveal(selector) {
    var els = document.querySelectorAll(selector || '.reveal');
    if (reduce || !('IntersectionObserver' in root)) {
      els.forEach(function (e) { e.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* Count a number up from 0. Keeps decimals, thousands separators and suffixes. */
  function countUp(el, target, opts) {
    var o = opts || {};
    var decimals = o.decimals == null ? (String(target).indexOf('.') >= 0 ? 2 : 0) : o.decimals;
    var suffix = o.suffix || '';
    var prefix = o.prefix || '';
    var dur = o.duration || 720;
    var val = Number(target);
    if (!isFinite(val) || reduce) { el.textContent = prefix + target + suffix; return; }
    var t0 = null;
    function fmt(n) {
      var s = n.toFixed(decimals);
      var parts = s.split('.');
      parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      return prefix + parts.join('.') + suffix;
    }
    function step(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(val * eased);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = fmt(val);
    }
    requestAnimationFrame(step);
  }

  root.Motion = { reveal: reveal, countUp: countUp, reduce: reduce };
})(typeof globalThis !== 'undefined' ? globalThis : this);

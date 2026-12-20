(function () {
  'use strict';
  var H = window.Harness, Mo = window.Motion;
  var $ = function (id) { return document.getElementById(id); };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function n(v, d) { return Number(v).toLocaleString('en-US', { maximumFractionDigits: d == null ? 2 : d }); }
  function kv(parent, label, value) {
    var row = el('div', 'kv'); row.appendChild(el('span', null, label));
    var b = el('b', null, value); b.setAttribute('dir', 'ltr'); row.appendChild(b);
    parent.appendChild(row);
  }
  function calc() {
    var params = Number($('params').value) || 0;
    var prec = $('prec').value;
    var over = Number($('overhead').value) || 0;
    var machine = Number($('machine').value) || 0;
    var reserve = Number($('reserve').value) || 0;
    var layers = Number($('layers').value) || 0;
    var heads = Number($('heads').value) || 0;
    var dim = Number($('dim').value) || 0;
    var tokens = Number($('tokens').value) || 0;
    var kprec = $('kprec').value;
    var kvGB = H.kvCacheGB(layers, heads, dim, tokens, kprec);
    var f = H.fit(params, prec, over, kvGB, machine, reserve);
    Mo.countUp($('sWeights'), f.weights, { decimals: 2 });
    Mo.countUp($('sKv'), f.kv, { decimals: 2 });
    var v = $('sFits'); v.textContent = f.fits ? 'يدخل' : 'مش هيدخل';
    v.style.color = f.fits ? 'var(--lime)' : '#ff7a9c';
    Mo.countUp($('sFill'), f.fillPct, { decimals: 1 });
    Mo.countUp($('sMaxP'), H.maxParams(machine, reserve, prec, over, kvGB), { decimals: 1 });
    var fb = $('fitBox'); fb.innerHTML = '';
    fb.appendChild(el('div', f.fits ? 'ok-box' : 'warn-box', f.fits
      ? 'يدخل: محتاج ' + n(f.need, 2) + ' جيجا من ' + n(f.usable, 2) + ' جيجا متاحة، وفاضل ' + n(f.headroom, 2) + ' جيجا.'
      : 'مش هيدخل: محتاج ' + n(f.need, 2) + ' جيجا والمتاح ' + n(f.usable, 2) + ' جيجا، ناقص ' + n(-f.headroom, 2) + ' جيجا.'));
    kv(fb, 'الأوزان', n(f.weights, 2) + ' GB');
    kv(fb, 'كاش السياق', n(f.kv, 3) + ' GB');
    kv(fb, 'الإجمالي', n(f.need, 2) + ' GB');
    kv(fb, 'المتاح بعد المحجوز', n(f.usable, 2) + ' GB');
    kv(fb, 'نسبة الامتلاء', n(f.fillPct, 1) + '%');
    var qb = $('quantBox'); qb.innerHTML = '';
    [['fp16', 'int8'], ['fp16', 'int4'], ['fp32', 'fp16']].forEach(function (pair) {
      var q = H.quantize(params, pair[0], pair[1], over, kvGB);
      kv(qb, pair[0] + ' إلى ' + pair[1], n(q.before, 2) + ' ثم ' + n(q.after, 2) + ' GB، وفر ' + n(q.savedPct, 1) + '%');
    });
    var cb = $('ctxBox'); cb.innerHTML = '';
    kv(cb, 'كاش السياق', n(kvGB, 3) + ' GB');
    kv(cb, 'لكل 1000 توكن', n((kvGB / (tokens || 1)) * 1000, 4) + ' GB');
    kv(cb, 'أقصى سياق يفضل في الذاكرة', n(H.maxTokens(machine, reserve, f.weights, layers, heads, dim, kprec)) + ' توكن');
  }
  ['params', 'prec', 'overhead', 'machine', 'reserve', 'layers', 'heads', 'dim', 'tokens', 'kprec'].forEach(function (id) {
    var e = $(id);
    e.addEventListener('input', function () { clearTimeout(window.__t); window.__t = setTimeout(calc, 160); });
    e.addEventListener('change', calc);
  });
  $('themeBtn').onclick = function () {
    var root = document.documentElement;
    root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  };
  Mo.reveal('.reveal');
  calc();
})();

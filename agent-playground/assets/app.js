(function () {
  'use strict';
  var A = window.Agent, Mo = window.Motion;
  var $ = function (id) { return document.getElementById(id); };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function n(v, d) { return Number(v).toLocaleString('en-US', { maximumFractionDigits: d == null ? 2 : d }); }
  function kv(parent, label, value) {
    var row = el('div', 'kv'); row.appendChild(el('span', null, label));
    var b = el('b', null, value); b.setAttribute('dir', 'ltr'); row.appendChild(b);
    parent.appendChild(row);
  }
  function draw(p, maxSteps) {
    var svg = $('chart'), Wd = 520, H = 190, pad = 34;
    function x(i) { return pad + (i / Math.max(1, maxSteps)) * (Wd - pad - 14); }
    function y(v) { return H - pad - v * (H - pad - 18); }
    var line = '', area = '';
    for (var i = 0; i <= maxSteps; i++) {
      var v = A.successWithin(p, i);
      line += (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1) + ' ';
    }
    area = line + 'L' + x(maxSteps).toFixed(1) + ' ' + (H - pad) + ' L' + x(0).toFixed(1) + ' ' + (H - pad) + ' Z';
    var grid = '', labels = '';
    for (var g = 0; g <= 4; g++) {
      var val = g / 4, gy = y(val);
      grid += '<line x1="' + pad + '" y1="' + gy.toFixed(1) + '" x2="' + (Wd - 14) + '" y2="' + gy.toFixed(1) + '" stroke="rgba(255,255,255,.08)" stroke-dasharray="3 4"/>';
      labels += '<text x="' + (pad - 6) + '" y="' + (gy + 3).toFixed(1) + '" text-anchor="end">' + Math.round(val * 100) + '</text>';
    }
    var steps = '';
    [0, Math.round(maxSteps / 2), maxSteps].forEach(function (i) {
      steps += '<text x="' + x(i).toFixed(1) + '" y="' + (H - pad + 14) + '" text-anchor="middle">' + i + '</text>';
    });
    svg.innerHTML = grid + labels + '<defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#c8f751" stop-opacity=".28"/><stop offset="100%" stop-color="#c8f751" stop-opacity="0"/></linearGradient></defs>' +
      '<path d="' + area + '" fill="url(#g1)"/>' +
      '<path d="' + line + '" fill="none" stroke="#c8f751" stroke-width="2.4"/>' + steps;
  }
  function calc() {
    var p = Number($('p').value) || 0;
    var tps = Number($('tps').value) || 0;
    var max = Number($('max').value) || 1;
    var price = Number($('price').value) || 0;
    var retries = Number($('retries').value) || 1;
    var conf = (Number($('conf').value) || 95) / 100;
    var pEff = A.withRetries(p, retries);
    var l = A.loop(pEff, tps * retries, max, price);
    var b = A.breakdown(l, pEff);
    Mo.countUp($('sSuccess'), l.success * 100, { decimals: 1 });
    Mo.countUp($('sSteps'), l.cappedSteps, { decimals: 1 });
    Mo.countUp($('sTokens'), l.tokens, { decimals: 0 });
    Mo.countUp($('sCost'), l.cost, { decimals: 4 });
    Mo.countUp($('sCap'), l.capHit * 100, { decimals: 1 });

    var lb = $('loopBox'); lb.innerHTML = '';
    lb.appendChild(el('div', l.success >= 0.9 ? 'ok-box' : 'warn-box', l.success >= 0.9
      ? 'النجاح داخل ' + n(max, 0) + ' خطوة = ' + n(l.success * 100, 1) + '%.'
      : 'النجاح داخل ' + n(max, 0) + ' خطوة = ' + n(l.success * 100, 1) + '% بس، وفيه ' + n(l.capHit * 100, 1) + '% توصل للسقف وتفشل.'));
    kv(lb, 'احتمال الخطوة بعد المحاولات', n(pEff * 100, 1) + '%');
    kv(lb, 'خطوات متوقعة', n(l.cappedSteps, 2));
    kv(lb, 'توكنز', n(l.tokens, 0));
    kv(lb, 'تكلفة الحلقة', '$' + n(l.cost, 4));
    kv(lb, 'منها على محاولات فاشلة', '$' + n(b.wastedCost, 4));
    kv(lb, 'خطوات لثقة ' + n(conf * 100, 0) + '%', n(A.stepsFor(pEff, conf), 0));

    draw(pEff, max);
    var cb = $('curveBox'); cb.innerHTML = '';
    kv(cb, 'ثقة ٩٩٪ محتاجة', n(A.stepsFor(pEff, 0.99), 0) + ' خطوة');
    kv(cb, 'ثقة ٩٩.٩٪ محتاجة', n(A.stepsFor(pEff, 0.999), 0) + ' خطوة');
  }
  ['p', 'tps', 'max', 'price', 'retries', 'conf'].forEach(function (id) {
    $(id).addEventListener('input', function () { clearTimeout(window.__t); window.__t = setTimeout(calc, 160); });
  });
  $('themeBtn').onclick = function () {
    var root = document.documentElement;
    root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  };
  Mo.reveal('.reveal');
  calc();
})();

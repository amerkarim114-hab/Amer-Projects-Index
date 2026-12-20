(function () {
  'use strict';
  var W = window.Wrap, Mo = window.Motion;
  var $ = function (id) { return document.getElementById(id); };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function n(v) { return Number(v).toLocaleString('en-US', { maximumFractionDigits: 6 }); }

  function draw(series, amount) {
    var svg = $('chart'), Wd = 520, H = 200, pad = 34;
    if (!series.length) { svg.innerHTML = ''; return; }
    var lastNet = series[series.length - 1].net;
    var maxY = Math.max(amount, 1);
    var minY = Math.min(lastNet, amount * 0.9) * 0.96;
    if (minY < 0) minY = 0;
    var nPts = series.length + 1;
    function x(i) { return pad + (i / Math.max(1, nPts - 1)) * (Wd - pad - 14); }
    function y(v) { return H - pad - ((v - minY) / Math.max(1e-9, maxY - minY)) * (H - pad - 18); }
    var netPts = [[0, amount]].concat(series.map(function (s, i) { return [i + 1, s.net]; }));
    var netLine = netPts.map(function (p, i) { return (i ? 'L' : 'M') + x(p[0]).toFixed(1) + ' ' + y(p[1]).toFixed(1); }).join(' ');
    var area = netLine + ' L' + x(netPts.length - 1).toFixed(1) + ' ' + (H - pad) + ' L' + x(0).toFixed(1) + ' ' + (H - pad) + ' Z';
    var feeLine = series.map(function (s, i) { return (i ? 'L' : 'M') + x(i + 1).toFixed(1) + ' ' + y(s.cumulativeFee).toFixed(1); }).join(' ');
    var grid = '', labels = '';
    for (var g = 0; g <= 4; g++) {
      var val = minY + ((maxY - minY) / 4) * g;
      var gy = y(val);
      grid += '<line x1="' + pad + '" y1="' + gy.toFixed(1) + '" x2="' + (Wd - 14) + '" y2="' + gy.toFixed(1) + '" stroke="rgba(255,255,255,.08)" stroke-dasharray="3 4"/>';
      labels += '<text x="' + (pad - 6) + '" y="' + (gy + 3).toFixed(1) + '" text-anchor="end">' + fmtShort(val) + '</text>';
    }
    var dots = netPts.map(function (p) {
      return '<circle cx="' + x(p[0]).toFixed(1) + '" cy="' + y(p[1]).toFixed(1) + '" r="3" fill="#c8f751"/>';
    }).join('');
    var stepLabels = netPts.map(function (p, i) {
      return i === 0 ? '' : '<text x="' + x(p[0]).toFixed(1) + '" y="' + (H - pad + 14) + '" text-anchor="middle">' + i + '</text>';
    }).join('');
    svg.innerHTML = grid + labels + '<defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#c8f751" stop-opacity=".28"/><stop offset="100%" stop-color="#c8f751" stop-opacity="0"/></linearGradient></defs>' +
      '<path d="' + area + '" fill="url(#g1)"/>' +
      '<path d="' + netLine + '" fill="none" stroke="#c8f751" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="' + feeLine + '" fill="none" stroke="#fca311" stroke-width="1.8" stroke-dasharray="5 4"/>' +
      dots + stepLabels;
  }

  function fmtShort(v) {
    if (v >= 1000) return (v / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    if (v >= 10) return String(Math.round(v));
    return v.toFixed(1);
  }

  function calc() {
    var amount = Number($('amount').value) || 0;
    var bps = Number($('bps').value) || 0;
    var cap = Number($('cap').value) || 0;
    var dec = Number($('dec').value) || 0;
    var f = W.transferFee(amount, bps, cap, dec);
    var dp = dec > 2 ? 2 : dec;
    Mo.countUp($('sFee'), f.fee, { decimals: dp });
    Mo.countUp($('sNet'), f.net, { decimals: dp });
    Mo.countUp($('sCap'), cap > 0 ? Math.min(100, (f.raw / cap) * 100) : 0, { decimals: 1, suffix: '%' });

    var fb = $('feeBox'); fb.innerHTML = '';
    fb.appendChild(el('div', f.capped ? 'warn-box' : 'ok-box', f.capped
      ? 'السقف شغّال: الرسوم الخام ' + n(f.raw) + ' واتقصّت لـ' + n(f.fee) + '.'
      : 'من غير سقف: الرسوم ' + n(f.fee) + ' (' + bps + ' نقطة أساس) والصافي ' + n(f.net) + '.'));
    [['الرسوم الخام', n(f.raw)], ['بعد السقف', n(f.fee)], ['بعد الاقتطاع', n(f.fee)], ['الصافي', n(f.net)]].forEach(function (x) {
      var row = el('div', 'kv'); row.appendChild(el('span', null, x[0])); row.appendChild(el('b', null, x[1])); fb.appendChild(row);
    });

    var s = W.series(amount, bps, cap, dec, 5);
    draw(s, amount);
    Mo.countUp($('sAfter'), s.length ? s[s.length - 1].net : amount, { decimals: dp });

    var i = W.interest(Number($('principal').value) || 0, Number($('rate').value) || 0, Number($('days').value) || 0, $('mode').value);
    Mo.countUp($('sInterest'), i.value, { decimals: 2 });
    var ib = $('intBox'); ib.innerHTML = '';
    var pv = Number($('principal').value) || 0, earned = Math.max(0, i.earned);
    var pct = (pv + earned) > 0 ? (earned / (pv + earned)) * 100 : 0;
    var bar = el('div', 'bar-wrap');
    bar.innerHTML = '<div class="bar"><span class="b1" style="width:' + (100 - pct).toFixed(2) + '%"></span><span class="b2" style="width:' + pct.toFixed(2) + '%"></span></div>' +
      '<div class="bar-legend"><span><i class="b1"></i>رأس المال ' + n(pv) + '</span><span><i class="b2"></i>الربح ' + n(earned) + '</span></div>';
    ib.appendChild(bar);
    [['القيمة النهائية', n(i.value)], ['الربح', n(i.earned)], ['العائد السنوي الفعلي', i.effectiveAnnualPct + '%']].forEach(function (x) {
      var row = el('div', 'kv'); row.appendChild(el('span', null, x[0])); row.appendChild(el('b', null, x[1])); ib.appendChild(row);
    });

    var tb = $('tbl').querySelector('tbody'); tb.innerHTML = '';
    s.forEach(function (row) {
      var tr = document.createElement('tr');
      [String(row.step), n(row.fee), n(row.net), n(row.cumulativeFee)].forEach(function (v) { tr.appendChild(el('td', 'mono', v)); });
      tb.appendChild(tr);
    });
  }

  ['amount', 'bps', 'cap', 'dec', 'principal', 'rate', 'days', 'mode'].forEach(function (id) {
    $(id).addEventListener('input', function () { clearTimeout(window.__t); window.__t = setTimeout(calc, 160); });
    $(id).addEventListener('change', calc);
  });
  $('themeBtn').onclick = function () {
    var root = document.documentElement;
    root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  };
  Mo.reveal('.reveal');
  calc();
})();

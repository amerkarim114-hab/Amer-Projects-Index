(function () {
  'use strict';
  var S = window.Supply, Mo = window.Motion;
  var $ = function (id) { return document.getElementById(id); };
  var model = JSON.parse(JSON.stringify(S.DEFAULT_MODEL));
  var last = null;

  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function fmt(n) { return Number(n).toLocaleString('en-US', { maximumFractionDigits: 0 }); }

  function readModel() {
    model.maxSupply = Number($('max').value) || 0;
    model.initialFloat = Number($('float').value) || 0;
    model.emissionPerMonth = Number($('per').value) || 0;
    model.halvingMonths = Number($('half').value) || 12;
    model.genesis = $('genesis').value || '2024-01-01';
  }

  function drawChart(series) {
    var svg = $('chart');
    var W = 520, H = 260, pad = 26;
    var maxY = Math.max.apply(null, series.map(function (r) { return Math.max(r.circulating, r.vesting, r.emission); })) || 1;
    var n = series.length;
    function x(i) { return pad + (i / Math.max(1, n - 1)) * (W - pad * 2); }
    function y(v) { return H - pad - (v / maxY) * (H - pad * 2); }
    function path(key) {
      return series.map(function (r, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(r[key]).toFixed(1); }).join(' ');
    }
    var grid = '';
    for (var g = 0; g <= 4; g++) {
      var gy = pad + (g / 4) * (H - pad * 2);
      grid += '<line x1="' + pad + '" y1="' + gy + '" x2="' + (W - pad) + '" y2="' + gy + '" stroke="rgba(255,255,255,.07)" stroke-width="1"/>';
    }
    svg.innerHTML = grid +
      '<path d="' + path('emission') + '" fill="none" stroke="#fca311" stroke-width="1.6" opacity=".9"/>' +
      '<path d="' + path('vesting') + '" fill="none" stroke="#c4b5fd" stroke-width="1.6" opacity=".9"/>' +
      '<path d="' + path('circulating') + '" fill="none" stroke="#c8f751" stroke-width="2.4"/>' +
      '<circle cx="' + x(n - 1) + '" cy="' + y(series[n - 1].circulating) + '" r="4" fill="#c8f751"/>';
  }

  function calc() {
    readModel();
    var months = Math.min(240, Math.max(6, Number($('months').value) || 60));
    var an = S.analyze(model, months);
    last = an;
    Mo.countUp($('sCirc'), an.now.circulating);
    Mo.countUp($('sPct'), an.floatPctOfMax, { decimals: 2, suffix: '%' });
    Mo.countUp($('sInfl'), an.monthlyInflationPct, { decimals: 3, suffix: '%' });
    Mo.countUp($('sGrowth'), an.growthPct, { decimals: 1, suffix: '%' });
    $('halveTag').textContent = an.nextHalving ? 'النصف الجاي: شهر ' + an.nextHalving.month + ' · ' + an.nextHalving.date + ' (عصر ' + an.nextHalving.era + ')' : '—';

    drawChart(an.series);

    var tb = $('tbl').querySelector('tbody');
    tb.innerHTML = '';
    an.series.filter(function (r) { return r.month % Math.max(1, Math.round(months / 24)) === 0 || r.month === months; }).forEach(function (r) {
      var tr = document.createElement('tr');
      [r.month, r.date, fmt(r.emission), fmt(r.vesting), fmt(r.burned), fmt(r.circulating), r.pctOfMax + '%'].forEach(function (v) { tr.appendChild(el('td', 'mono', String(v))); });
      tb.appendChild(tr);
    });

    var bk = $('buckets'); bk.innerHTML = '';
    (model.buckets || []).forEach(function (b) {
      var row = el('div', 'bucket');
      var left = el('div');
      left.appendChild(el('div', null, b.name + ' · قفل ' + b.cliffMonths + ' شهر ثم ' + b.durationMonths + ' شهر'));
      var bar = el('div', 'bar'); var fill = el('i'); bar.appendChild(fill);
      left.appendChild(bar);
      var right = el('b', null, fmt(b.amount));
      row.appendChild(left); row.appendChild(right);
      bk.appendChild(row);
      var pct = Math.min(100, (S.vested(b, months) / b.amount) * 100);
      setTimeout(function () { fill.style.width = pct.toFixed(1) + '%'; }, 60);
    });

    var r = $('read'); r.innerHTML = '';
    [['المتداول عند الشهر ' + months, fmt(an.now.circulating)],
     ['المقفول', fmt(an.now.locked)],
     ['نسبة الإصدار من المتداول', ((an.now.emission / an.now.circulating) * 100).toFixed(1) + '%'],
     ['نسبة الاستحقاق من المتداول', ((an.now.vesting / an.now.circulating) * 100).toFixed(1) + '%'],
     ['المحرق الكلي', fmt(an.now.burned)],
     ['التضخم الشهري الحالي', an.monthlyInflationPct + '%'],
     ['النمو من الشهر ٠', an.growthPct + '%']].forEach(function (p) {
      var row = el('div', 'bucket');
      row.appendChild(el('span', null, p[0])); row.appendChild(el('b', null, String(p[1])));
      r.appendChild(row);
    });
  }

  $('calcBtn').onclick = calc;
  $('csvBtn').onclick = function () {
    if (!last) return;
    var blob = new Blob([S.toCsv(last.series)], { type: 'text/csv' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'supply-schedule.csv'; a.click();
  };
  $('themeBtn').onclick = function () {
    var root = document.documentElement;
    root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  };
  ['max', 'float', 'per', 'half', 'months', 'genesis'].forEach(function (id) {
    $(id).addEventListener('input', function () { clearTimeout(window.__t); window.__t = setTimeout(calc, 220); });
  });
  Mo.reveal('.reveal');
  calc();
})();

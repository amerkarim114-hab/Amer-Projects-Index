(function () {
  'use strict';
  var B = window.Burn, Mo = window.Motion;
  var $ = function (id) { return document.getElementById(id); };
  var last = null;
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function fmt(n) { return Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 }); }

  function draw(an, proj) {
    var svg = $('chart'), W = 520, H = 250, pad = 26;
    if (!an.series.length) { svg.innerHTML = ''; return; }
    var maxY = Math.max(an.total, proj.length ? proj[proj.length - 1].cumulative : 0) * 1.05 || 1;
    var n = an.series.length;
    var t0 = an.series[0].t, t1 = an.series[n - 1].t + 90 * 86400000;
    function x(t) { return pad + ((t - t0) / Math.max(1, t1 - t0)) * (W - pad * 2); }
    function y(v) { return H - pad - (v / maxY) * (H - pad * 2); }
    var line = an.series.map(function (p, i) { return (i ? 'L' : 'M') + x(p.t).toFixed(1) + ' ' + y(p.cumulative).toFixed(1); }).join(' ');
    var projLine = proj.map(function (p, i) {
      var t = an.series[n - 1].t + p.day * 86400000;
      return (i ? 'L' : 'M') + x(t).toFixed(1) + ' ' + y(p.cumulative).toFixed(1);
    }).join(' ');
    var grid = '';
    for (var g = 0; g <= 4; g++) {
      var gy = pad + (g / 4) * (H - pad * 2);
      grid += '<line x1="' + pad + '" y1="' + gy + '" x2="' + (W - pad) + '" y2="' + gy + '" stroke="rgba(255,255,255,.07)"/>';
    }
    svg.innerHTML = grid +
      '<path d="' + line + '" fill="none" stroke="#c8f751" stroke-width="2.4"/>' +
      '<path d="' + projLine + '" fill="none" stroke="#fca311" stroke-width="1.8" stroke-dasharray="5 4"/>' +
      '<circle cx="' + x(an.series[n - 1].t) + '" cy="' + y(an.total) + '" r="4" fill="#c8f751"/>';
  }

  function calc() {
    var parsed = B.parseEvents($('events').value);
    var supply = Number($('supply').value) || 0;
    var an = B.analyze(parsed.events, { supply: supply });
    last = { an: an, supply: supply };
    var rep = $('report'); rep.innerHTML = '';
    if (!parsed.events.length) { rep.appendChild(el('div', 'warn-box', 'مفيش أحداث صالحة — الشكل: date,amount,signature')); return; }
    if (parsed.errors.length) rep.appendChild(el('div', 'warn-box', parsed.errors.length + ' سطر مرفوض: ' + parsed.errors.slice(0, 3).map(function (e) { return 'سطر ' + e.line + ' (' + e.reason + ')'; }).join('، ')));
    rep.appendChild(el('div', 'ok-box', parsed.events.length + ' حدث · من ' + an.stats.first + ' لـ' + an.stats.last + ' · ' + an.stats.spanDays + ' يوم'));

    Mo.countUp($('sTotal'), an.total);
    Mo.countUp($('sDay'), an.stats.perDay, { decimals: 2 });
    Mo.countUp($('sRate30'), an.stats.rate30, { decimals: 2 });
    Mo.countUp($('sPct'), an.stats.pctOfSupply, { decimals: 3, suffix: '%' });

    var proj = B.project(an, 90, 'rate30');
    draw(an, proj);

    var tb = $('tbl').querySelector('tbody'); tb.innerHTML = '';
    an.series.slice().reverse().forEach(function (p, i) {
      var e = parsed.events[parsed.events.length - 1 - i];
      var tr = document.createElement('tr');
      [p.date, fmt(p.amount), fmt(p.cumulative), (e.signature || '—').slice(0, 10)].forEach(function (v) { tr.appendChild(el('td', 'mono', String(v))); });
      tb.appendChild(tr);
    });

    var r = $('read'); r.innerHTML = '';
    [['معدل/ساعة', fmt(an.stats.perHour)], ['معدل/يوم (كل الفترة)', fmt(an.stats.perDay)],
     ['آخر ٧ أيام', fmt(an.stats.rate7) + ' / يوم (' + an.stats.events7 + ' حدث)'],
     ['آخر ٣٠ يوم', fmt(an.stats.rate30) + ' / يوم (' + an.stats.events30 + ' حدث)'],
     ['متوسط الفرق بين الأحداث', an.stats.avgGapDays + ' يوم'],
     ['أكبر إحراق', fmt(an.stats.biggest.amount) + ' · ' + an.stats.biggest.date],
     ['أيام لحرق ١٪ إضافية', an.stats.daysToBurn1pct == null ? '—' : an.stats.daysToBurn1pct + ' يوم'],
     ['توقع ٩٠ يوم', fmt(proj[proj.length - 1].cumulative)]].forEach(function (p) {
      var row = el('div', 'kv'); row.appendChild(el('span', null, p[0])); row.appendChild(el('b', null, String(p[1])));
      r.appendChild(row);
    });
  }

  $('events').value = B.SAMPLE;
  $('calcBtn').onclick = calc;
  $('sampleBtn').onclick = function () { $('events').value = B.SAMPLE; calc(); };
  $('supply').addEventListener('input', function () { clearTimeout(window.__t); window.__t = setTimeout(calc, 220); });
  $('events').addEventListener('input', function () { clearTimeout(window.__t2); window.__t2 = setTimeout(calc, 300); });
  $('csvBtn').onclick = function () {
    if (!last) return;
    var head = 'date,amount,cumulative\n';
    var body = last.an.series.map(function (p) { return [p.date, p.amount, p.cumulative].join(','); }).join('\n');
    var blob = new Blob([head + body], { type: 'text/csv' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'burn-events.csv'; a.click();
  };
  $('themeBtn').onclick = function () {
    var root = document.documentElement;
    root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  };
  Mo.reveal('.reveal');
  calc();
})();

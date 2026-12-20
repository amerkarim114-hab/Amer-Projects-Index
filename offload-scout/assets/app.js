(function () {
  'use strict';
  var O = window.Offload, Mo = window.Motion;
  var $ = function (id) { return document.getElementById(id); };
  var current = null;
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function n(v) { return Number(v).toLocaleString('en-US', { maximumFractionDigits: 2 }); }

  function calc() {
    var p = O.parse($('incoming').value);
    var a = O.analyze(p.rows);
    current = { parsed: p, an: a };
    var rep = $('report'); rep.innerHTML = '';
    if (!p.rows.length) { rep.appendChild(el('div', 'warn-box', 'مفيش صفوف صالحة — الشكل: date,device,offload_gb')); return; }
    if (p.errors.length) rep.appendChild(el('div', 'warn-box', p.errors.length + ' سطر مرفوض: ' + p.errors.slice(0, 3).map(function (e) { return 'سطر ' + e.line + ' (' + e.reason + ')'; }).join('، ')));
    rep.appendChild(el('div', 'ok-box', p.rows.length + ' صف · من ' + a.stats.first + ' لـ' + a.stats.last + ' · متوسط ' + n(a.stats.avgPerRow) + ' GB/صف'));

    Mo.countUp($('sRows'), a.stats.rows);
    Mo.countUp($('sDev'), a.stats.devices);
    Mo.countUp($('sTotal'), a.stats.total, { decimals: 1 });
    Mo.countUp($('sAnom'), a.stats.anomalies);
    Mo.countUp($('sMiss'), a.stats.missingDays);

    var box = $('devices'); box.innerHTML = '';
    var maxTotal = Math.max.apply(null, a.devices.map(function (d) { return d.total; })) || 1;
    a.devices.forEach(function (d) {
      var wrap = el('div', 'dev');
      var top = el('div', 'dev-top');
      top.appendChild(el('b', null, d.device));
      top.appendChild(el('span', 'mono', n(d.total) + ' GB'));
      wrap.appendChild(top);
      var bar = el('div', 'bar'); var fill = el('i'); bar.appendChild(fill); wrap.appendChild(bar);
      wrap.appendChild(el('small', null, 'متوسط ' + n(d.mean) + ' · انحراف ' + n(d.sd) + ' · اتجاه ' + (d.slopePerDay >= 0 ? '+' : '') + d.slopePerDay + ' GB/يوم · R² ' + d.r2 + ' · ' + d.rows + ' يوم'));
      box.appendChild(wrap);
      setTimeout(function () { fill.style.width = ((d.total / maxTotal) * 100).toFixed(1) + '%'; }, 60);
    });

    var f = $('flags'); f.innerHTML = '';
    if (!a.anomalies.length && !a.gaps.length) f.appendChild(el('div', 'ok-box', 'مفيش شذوذ ولا أيام ناقصة — البيانات منتظمة.'));
    a.anomalies.forEach(function (x) {
      f.appendChild(el('div', 'warn-box', 'شذوذ: ' + x.device + ' في ' + x.date + ' = ' + n(x.gb) + ' GB (z = ' + x.z + ')'));
    });
    a.gaps.forEach(function (g) {
      f.appendChild(el('div', 'warn-box', 'أيام ناقصة: ' + g.missingDays + ' يوم بين ' + g.after + ' و' + g.before));
    });
  }

  function runDiff() {
    if (!current) calc();
    var prev = O.parse($('previous').value);
    var d = O.diff(prev.rows, current.parsed.rows);
    $('diffTag').textContent = d.inserted.length + ' إضافة · ' + d.updated.length + ' تحديث · ' + d.unchanged + ' بدون تغيير';
    var box = $('diffBox'); box.innerHTML = '';
    box.appendChild(el('div', d.updated.length ? 'warn-box' : 'ok-box', 'لو كتبت الملف ده: ' + d.inserted.length + ' صف جديد، ' + d.updated.length + ' صف اتغير، ' + d.unchanged + ' صف زي ما هو.'));
    d.updated.slice(0, 6).forEach(function (u) {
      box.appendChild(el('div', 'kv', u.device + ' · ' + u.date + ': ' + n(u.from) + ' → ' + n(u.to)));
    });
  }

  $('incoming').value = O.SAMPLE;
  $('previous').value = O.SAMPLE.split('\n').slice(0, 7).join('\n') + '\n2026-12-11,AK-Base-01,10.0';
  $('calcBtn').onclick = calc;
  $('sampleBtn').onclick = function () { $('incoming').value = O.SAMPLE; calc(); };
  $('diffBtn').onclick = runDiff;
  $('incoming').addEventListener('input', function () { clearTimeout(window.__t); window.__t = setTimeout(calc, 300); });
  $('themeBtn').onclick = function () {
    var r = document.documentElement;
    r.setAttribute('data-theme', r.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  };
  Mo.reveal('.reveal');
  calc();
})();

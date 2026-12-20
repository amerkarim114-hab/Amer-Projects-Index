(function () {
  'use strict';
  var D = window.Devices, Mo = window.Motion;
  var $ = function (id) { return document.getElementById(id); };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function n(v) { return Number(v).toLocaleString('en-US', { maximumFractionDigits: 2 }); }

  function calc() {
    var p = D.parse($('input').value);
    var a = D.analyze(p.rows);
    var rep = $('report'); rep.innerHTML = '';
    if (!p.rows.length) { rep.appendChild(el('div', 'warn-box', 'مفيش صفوف صالحة — الشكل: date,parent,device,gb')); return; }
    if (p.errors.length) rep.appendChild(el('div', 'warn-box', p.errors.length + ' سطر مرفوض: ' + p.errors.slice(0, 3).map(function (e) { return 'سطر ' + e.line + ' (' + e.reason + ')'; }).join('، ')));
    rep.appendChild(el('div', 'ok-box', p.rows.length + ' صف · ' + a.stats.days + ' يوم · من ' + a.stats.first + ' لـ' + a.stats.last));

    Mo.countUp($('sParents'), a.stats.parents);
    Mo.countUp($('sDevices'), a.stats.devices);
    Mo.countUp($('sTotal'), a.stats.total, { decimals: 1 });
    Mo.countUp($('sComplete'), a.stats.completeness, { decimals: 1, suffix: '%' });
    Mo.countUp($('sHhi'), a.stats.concentration);

    var box = $('parents'); box.innerHTML = '';
    var maxParent = Math.max.apply(null, a.parents.map(function (x) { return x.total; })) || 1;
    a.parents.forEach(function (par) {
      var wrap = el('div', 'parent');
      var top = el('div', 'parent-top');
      top.appendChild(el('b', null, par.parent));
      top.appendChild(el('span', 'mono', n(par.total) + ' GB · ' + par.shareOfAll + '%'));
      wrap.appendChild(top);
      var bar = el('div', 'bar'); var fill = el('i'); bar.appendChild(fill); wrap.appendChild(bar);
      wrap.appendChild(el('div', 'devrow', 'HHI ' + par.hhi + ' · أكبر جهاز ' + par.topDeviceShare + '%'));
      par.devices.forEach(function (d) {
        wrap.appendChild(el('div', 'devrow', d.device + ' — ' + n(d.total) + ' GB · ' + d.shareOfParent + '% · ' + n(d.perDay) + '/يوم'));
      });
      box.appendChild(wrap);
      setTimeout(function () { fill.style.width = ((par.total / maxParent) * 100).toFixed(1) + '%'; }, 60);
    });

    var m = $('matrix'); m.innerHTML = '';
    a.perDay.forEach(function (d) {
      var c = el('div', 'cell' + (d.reports >= a.stats.devices ? ' on' : ''));
      c.title = d.date + ' · ' + d.reports + ' تقرير';
      m.appendChild(c);
    });
    var pd = $('perday'); pd.innerHTML = '';
    a.perDay.forEach(function (d) {
      var row = el('div', 'kv');
      row.appendChild(el('span', null, d.date));
      row.appendChild(el('b', null, d.reports + ' تقرير · ' + n(d.gb) + ' GB'));
      pd.appendChild(row);
    });

    var r = $('read'); r.innerHTML = '';
    [['آباء', a.stats.parents], ['أجهزة', a.stats.devices], ['أيام', a.stats.days],
     ['تقارير متوقعة', a.stats.expectedReports], ['تقارير وصلت', a.stats.rows],
     ['نسبة الاكتمال', a.stats.completeness + '%'], ['تركيز HHI بين الآباء', a.stats.concentration],
     ['أكبر أب', a.stats.topParent]].forEach(function (x) {
      var row = el('div', 'kv');
      row.appendChild(el('span', null, x[0])); row.appendChild(el('b', null, String(x[1])));
      r.appendChild(row);
    });
  }

  $('input').value = D.SAMPLE;
  $('calcBtn').onclick = calc;
  $('sampleBtn').onclick = function () { $('input').value = D.SAMPLE; calc(); };
  $('input').addEventListener('input', function () { clearTimeout(window.__t); window.__t = setTimeout(calc, 300); });
  $('themeBtn').onclick = function () {
    var root = document.documentElement;
    root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  };
  Mo.reveal('.reveal');
  calc();
})();

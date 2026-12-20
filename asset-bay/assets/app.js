(function () {
  'use strict';
  var I = window.Image, Mo = window.Motion;
  var $ = function (id) { return document.getElementById(id); };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function n(v, d) { return Number(v).toLocaleString('en-US', { maximumFractionDigits: d == null ? 1 : d }); }
  function kv(parent, label, value) {
    var row = el('div', 'kv'); row.appendChild(el('span', null, label));
    var bb = el('b', null, value); bb.setAttribute('dir', 'ltr'); row.appendChild(bb);
    parent.appendChild(row);
  }
  var FORMATS = [['JPEG', 1], ['WebP', 0.62], ['AVIF', 0.45], ['PNG', 1.6]];
  function calc() {
    var slot = Number($('slot').value) || 0;
    var baseW = Number($('baseW').value) || 1;
    var baseB = (Number($('baseKb').value) || 0) * 1000;
    var served = Number($('served').value) || 0;
    var s = I.saving(baseB, baseW, served);
    var ladder = I.ladder(slot, baseW, 4);
    Mo.countUp($('sSaved'), s.savedPct, { decimals: 1 });
    $('sServed').textContent = I.human(s.served);
    Mo.countUp($('sLadder'), ladder.length, { decimals: 0 });
    $('sWebp').textContent = I.human(I.formatCost(s.served, 0.62));
    var ob = $('outBox'); ob.innerHTML = '';
    ob.appendChild(el('div', s.savedPct >= 50 ? 'ok-box' : 'warn-box', s.savedPct >= 50
      ? 'بتخدم ' + I.human(s.served) + ' بدل ' + I.human(baseB) + ' — وفر ' + n(s.savedPct, 1) + '%.'
      : 'الوفر ' + n(s.savedPct, 1) + '% بس: الحجم المخدوم قريب من الأصل، جرّب عرض أصغر.'));
    kv(ob, 'الأصل', I.human(baseB) + ' عند ' + n(baseW) + 'px');
    kv(ob, 'المخدوم', I.human(s.served) + ' عند ' + n(served) + 'px');
    kv(ob, 'الموفّر', I.human(s.saved));
    kv(ob, 'عرض المكان', n(slot) + 'px (يعني ' + n(Math.min(baseW, slot * 2)) + 'px لشاشة 2x)');
    var fb = $('fmtBox'); fb.innerHTML = '';
    var maxCost = I.formatCost(s.served, 1.6) || 1;
    FORMATS.forEach(function (f) {
      var cost = I.formatCost(s.served, f[1]);
      var row = el('div', 'bar-row');
      row.appendChild(el('span', 'lbl', f[0]));
      var bar = el('div', 'bar'); var fill = el('span');
      fill.style.width = ((cost / maxCost) * 100).toFixed(1) + '%';
      bar.appendChild(fill); row.appendChild(bar);
      row.appendChild(el('b', null, I.human(cost)));
      fb.appendChild(row);
    });
    var tb = $('tbl').querySelector('tbody'); tb.innerHTML = '';
    ladder.forEach(function (w) {
      var bytes = I.scale(baseB, baseW, w);
      var tr = document.createElement('tr');
      [n(w), I.human(bytes), n((bytes / baseB) * 100, 1) + '%'].forEach(function (v) {
        tr.appendChild(el('td', 'mono', v));
      });
      tb.appendChild(tr);
    });
    var items = ($('page').value || '').split('\n').map(function (line) {
      var p = line.trim().split(/\s+/).filter(Boolean);
      if (p.length < 3) return null;
      return { baseWidth: Number(p[0]) || 1, baseBytes: (Number(p[1]) || 0) * 1000, servedWidth: Number(p[2]) || 0 };
    }).filter(Boolean);
    var pw = I.pageWeight(items);
    Mo.countUp($('sPage'), pw.servedBytes / 1000, { decimals: 0 });
    var pb = $('pageBox'); pb.innerHTML = '';
    kv(pb, 'وزن الأصل', I.human(pw.originalBytes));
    kv(pb, 'الوزن المخدوم', I.human(pw.servedBytes));
    kv(pb, 'الموفّر', I.human(pw.savedBytes) + ' (' + n(pw.savedPct, 1) + '%)');
    kv(pb, 'عدد الصور', n(items.length));
  }
  ['slot', 'baseW', 'baseKb', 'served', 'page'].forEach(function (id) {
    $(id).addEventListener('input', function () { clearTimeout(window.__t); window.__t = setTimeout(calc, 160); });
  });
  $('themeBtn').onclick = function () {
    var root = document.documentElement;
    root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  };
  Mo.reveal('.reveal');
  calc();
})();

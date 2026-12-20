(function () {
  'use strict';
  var V = window.Vault, Mo = window.Motion;
  var $ = function (id) { return document.getElementById(id); };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function n(v, d) { return Number(v).toLocaleString('en-US', { maximumFractionDigits: d == null ? 2 : d }); }
  function kv(parent, label, value) {
    var row = el('div', 'kv'); row.appendChild(el('span', null, label));
    var b = el('b', null, value); b.setAttribute('dir', 'ltr'); row.appendChild(b);
    parent.appendChild(row);
  }
  function calc() {
    var rows = V.parse($('snips').value);
    var mskb = Number($('mskb').value) || 0.12;
    var views = Number($('views').value) || 0;
    var target = Number($('target').value) || 0;
    var w = V.weight(rows, mskb);
    var d = V.daily(w, views, mskb);
    var b = V.budget(w, target);
    Mo.countUp($('sMs'), w.ms, { decimals: 2 });
    Mo.countUp($('sKb'), w.kb, { decimals: 1 });
    Mo.countUp($('sCount'), w.count, { decimals: 0 });
    Mo.countUp($('sDaily'), d.seconds, { decimals: 1 });
    var v = $('sVerdict'); v.textContent = b.over ? 'عدّت' : 'جوه';
    v.style.color = b.over ? '#ff7a9c' : 'var(--lime)';

    var ord = V.order(rows);
    var tb = $('ord').querySelector('tbody'); tb.innerHTML = '';
    ord.forEach(function (s, i) {
      var tr = document.createElement('tr');
      [String(i + 1), s.name, String(s.priority), n(s.kb, 1)].forEach(function (x, j) {
        tr.appendChild(el('td', j === 1 ? '' : 'mono', x));
      });
      tb.appendChild(tr);
    });

    var bb = $('budgetBox'); bb.innerHTML = '';
    bb.appendChild(el('div', b.over ? 'warn-box' : 'ok-box', b.over
      ? 'الوزن ' + n(w.ms, 2) + ' مللي عدّى الميزانية (' + n(target, 0) + ' مللي) بزيادة ' + n(-b.headroomMs, 2) + ' مللي.'
      : 'الوزن ' + n(w.ms, 2) + ' مللي جوه الميزانية، فاضل ' + n(b.headroomMs, 2) + ' مللي.'));
    kv(bb, 'نسبة الاستخدام', n(b.usedPct, 1) + '%');
    kv(bb, 'التكلفة اليومية', n(d.seconds, 1) + ' ثانية');
    kv(bb, 'في الشهر', n(d.minutes * 30, 1) + ' دقيقة');
    kv(bb, 'مقتطفات مقفولة', n(rows.filter(function (r) { return !r.enabled; }).length, 0));

    var hb = $('heavyBox'); hb.innerHTML = '';
    var heavy = V.heaviest(rows, 3);
    heavy.forEach(function (h) {
      var row = el('div', 'kv');
      row.appendChild(el('span', null, h.name + ' · أولوية ' + h.priority));
      var val = el('b', null, n(h.kb, 1) + ' KB = ' + n(h.kb * mskb, 2) + ' ms');
      val.setAttribute('dir', 'ltr');
      row.appendChild(val);
      hb.appendChild(row);
    });
    var t = V.trim(rows, 2);
    kv(hb, 'لو شلت ' + t.removed.join(' و '), 'تكسب ' + n(t.ms, 2) + ' مللي (' + n(t.kb, 1) + ' كيلو)');
    kv(hb, 'الوزن بعد الشيل', n(Math.max(0, w.ms - t.ms), 2) + ' مللي');
  }
  ['snips', 'mskb', 'views', 'target'].forEach(function (id) {
    $(id).addEventListener('input', function () { clearTimeout(window.__t); window.__t = setTimeout(calc, 160); });
  });
  $('themeBtn').onclick = function () {
    var root = document.documentElement;
    root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  };
  Mo.reveal('.reveal');
  calc();
})();

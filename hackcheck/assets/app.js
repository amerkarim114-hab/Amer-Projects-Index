(function () {
  'use strict';
  var C = window.Check, Mo = window.Motion;
  var $ = function (id) { return document.getElementById(id); };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function n(v, d) { return Number(v).toLocaleString('en-US', { maximumFractionDigits: d == null ? 2 : d }); }
  function kv(parent, label, value) {
    var row = el('div', 'kv'); row.appendChild(el('span', null, label)); row.appendChild(el('b', null, value)); parent.appendChild(row);
  }
  function calc() {
    var entries = C.parse($('files').value);
    var required = $('required').value || '';
    var maxKb = Number($('maxkb').value) || 4096;
    var v = C.verdict(entries, required, maxKb);
    var verdictEl = $('sVerdict');
    verdictEl.textContent = v.ok ? 'سليمة' : 'مرفوضة';
    verdictEl.style.color = v.ok ? 'var(--lime)' : '#ff7a9c';
    Mo.countUp($('sFiles'), entries.length, { decimals: 0 });
    Mo.countUp($('sCov'), v.coverage.pct, { decimals: 1 });
    Mo.countUp($('sSize'), v.size.mb, { decimals: 2 });
    Mo.countUp($('sIssues'), v.problems.length, { decimals: 0 });
    var ob = $('outBox'); ob.innerHTML = '';
    ob.appendChild(el('div', v.ok ? 'ok-box' : 'warn-box', v.ok
      ? 'الحزمة سليمة: كل الملفات المطلوبة موجودة، مفيش تكرار، وكل ملف ليه بصمة.'
      : 'الحزمة فيها ' + v.problems.length + ' مشكلة: ' + v.problems.join(' · ')));
    kv(ob, 'ملفات مطلوبة ناقصة', v.missing.length ? v.missing.join(', ') : 'مفيش');
    kv(ob, 'أسماء مكررة', v.duplicates.length ? v.duplicates.join(', ') : 'مفيش');
    kv(ob, 'ملفات من غير بصمة', v.unhashed.length ? v.unhashed.join(', ') : 'مفيش');
    kv(ob, 'ملفات عدّت السقف', v.over.length ? v.over.join(', ') : 'مفيش');
    kv(ob, 'الحجم الكلي', n(v.size.kb, 0) + ' كيلو = ' + n(v.size.mb, 2) + ' ميجا');
    $('digest').textContent = v.digest.hex.toUpperCase();
    var tb = $('tbl').querySelector('tbody'); tb.innerHTML = '';
    entries.forEach(function (e) {
      var hasHash = /^[0-9a-f]{8,}$/.test(e.hash);
      var over = Number(e.kb) > maxKb;
      var tr = document.createElement('tr');
      tr.appendChild(el('td', 'mono', e.name));
      tr.appendChild(el('td', 'mono', n(e.kb, 0)));
      tr.appendChild(el('td', 'mono', hasHash ? e.hash : '—'));
      var td = document.createElement('td');
      td.appendChild(el('span', (hasHash && !over) ? 'ok-pill' : 'bad-pill', (hasHash && !over) ? 'سليم' : (over ? 'أكبر من السقف' : 'من غير بصمة')));
      tr.appendChild(td);
      tb.appendChild(tr);
    });
  }
  ['files', 'required', 'maxkb'].forEach(function (id) {
    $(id).addEventListener('input', function () { clearTimeout(window.__t); window.__t = setTimeout(calc, 160); });
  });
  $('themeBtn').onclick = function () {
    var root = document.documentElement;
    root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  };
  Mo.reveal('.reveal');
  calc();
})();

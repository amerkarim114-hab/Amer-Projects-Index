(function () {
  'use strict';
  var M = window.Macro, Mo = window.Motion;
  var $ = function (id) { return document.getElementById(id); };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function n(v, d) { return Number(v).toLocaleString('en-US', { maximumFractionDigits: d == null ? 2 : d }); }
  function calc() {
    var macros = M.parseMacros($('macros').value);
    var cpm = Number($('cpm').value) || 200;
    var ms = Number($('ms').value) || 0;
    var uses = Number($('uses').value) || 1;
    var ranked = M.rank(macros, cpm, ms, uses);
    var conf = M.conflicts(macros);
    Mo.countUp($('sCount'), macros.length, { decimals: 0 });
    Mo.countUp($('sConflict'), conf.length, { decimals: 0 });
    var totalDay = ranked.reduce(function (a, b) { return a + b.savedPerDay; }, 0);
    Mo.countUp($('sSaved'), totalDay, { decimals: 0 });
    Mo.countUp($('sMin'), totalDay / 60, { decimals: 1 });
    $('sTop').textContent = ranked.length ? ranked[0].chord : '—';
    var tb = $('tbl').querySelector('tbody'); tb.innerHTML = '';
    ranked.forEach(function (r) {
      var tr = document.createElement('tr');
      [r.chord, String(r.chars), n(r.savedSeconds, 2) + ' ث', n(r.savedPerDay, 1), n(r.savedPerDayMin, 2)].forEach(function (v) {
        tr.appendChild(el('td', 'mono', v));
      });
      tb.appendChild(tr);
    });
    var cb = $('confBox'); cb.innerHTML = '';
    cb.appendChild(el('div', conf.length ? 'warn-box' : 'ok-box', conf.length
      ? 'فيه تعارض: ' + conf.join(' · ') + ' — الاختصار الواحد متكرر، والتاني مش هيتنفذ.'
      : 'مفيش تعارض: كل اختصار مستخدم مرة واحدة بعد التطبيع.'));
    var kv = el('div', 'kv'); kv.appendChild(el('span', null, 'إجمالي الوقت الموفّر في اليوم'));
    kv.appendChild(el('b', null, n(totalDay / 60, 1) + ' دقيقة'));
    cb.appendChild(kv);
    var kv2 = el('div', 'kv'); kv2.appendChild(el('span', null, 'يعني في الشهر (30 يوم)'));
    kv2.appendChild(el('b', null, n((totalDay * 30) / 3600, 1) + ' ساعة'));
    cb.appendChild(kv2);
  }
  ['macros', 'cpm', 'ms', 'uses'].forEach(function (id) {
    $(id).addEventListener('input', function () { clearTimeout(window.__t); window.__t = setTimeout(calc, 160); });
  });
  $('themeBtn').onclick = function () {
    var root = document.documentElement;
    root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  };
  Mo.reveal('.reveal');
  calc();
})();

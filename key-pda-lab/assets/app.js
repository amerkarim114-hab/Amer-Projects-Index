(function () {
  'use strict';
  var P = window.Pda, Mo = window.Motion;
  var $ = function (id) { return document.getElementById(id); };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function n(v, d) { return Number(v).toLocaleString('en-US', { maximumFractionDigits: d == null ? 1 : d }); }
  function kv(parent, label, value) {
    var row = el('div', 'kv'); row.appendChild(el('span', null, label));
    var b = el('b', null, value); b.setAttribute('dir', 'ltr'); row.appendChild(b);
    parent.appendChild(row);
  }
  function calc() {
    var seeds = ($('seeds').value || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
    var mod = Number($('mod').value) || 2;
    var count = Number($('count').value) || 0;
    var bits = Number($('bits').value) || 32;
    var d = P.derive(seeds, mod);
    var cost = P.seedCost(seeds);
    var coll = P.collision(count);

    $('sAddr').textContent = d.address || '—';
    Mo.countUp($('sBump'), d.bump === null ? 0 : d.bump, { decimals: 0 });
    Mo.countUp($('sTries'), d.tries, { decimals: 0 });
    Mo.countUp($('sBytes'), cost.bytes, { decimals: 0 });
    Mo.countUp($('sColl'), coll.probability * 100, { decimals: 1 });

    var tb = $('tbl').querySelector('tbody'); tb.innerHTML = '';
    d.attempts.slice(0, 12).forEach(function (a, i) {
      var tr = document.createElement('tr');
      [String(i + 1), String(a.bump), a.hex, a.offCurve ? 'أيوه' : 'لأ'].forEach(function (x, j) {
        tr.appendChild(el('td', j === 3 ? '' : 'mono', x));
      });
      tb.appendChild(tr);
    });

    var tryBox = $('tryBox'); tryBox.innerHTML = '';
    tryBox.appendChild(el('div', d.bump !== null ? 'ok-box' : 'warn-box', d.bump !== null
      ? 'العنوان اتولد من bump ' + n(d.bump, 0) + ' بعد ' + n(d.tries, 0) + ' محاولة.'
      : 'مفيش bump مقبول في ٢٥٦ محاولة — الشرط صعب أكتر من اللازم.'));
    kv(tryBox, 'احتمال القبول في المحاولة', n(100 / mod, 2) + '%');
    kv(tryBox, 'المحاولات المتوقعة', n(P.expectedTries(1 / mod), 2));
    kv(tryBox, 'احتمال النجاح في ٨ محاولات', n(P.atLeastOne(1 / mod, 8) * 100, 2) + '%');
    kv(tryBox, 'البذور', seeds.join(' · '));

    var cb = $('collBox'); cb.innerHTML = '';
    cb.appendChild(el('div', coll.likely ? 'warn-box' : 'ok-box', coll.likely
      ? 'عند ' + n(count, 0) + ' عنوان، احتمال التصادم ' + n(coll.probability * 100, 2) + '% — الحل: مساحة أكبر أو بذرة فريدة.'
      : 'عند ' + n(count, 0) + ' عنوان، احتمال التصادم ' + n(coll.probability * 100, 2) + '% بس.'));
    kv(cb, 'فضاء العناوين', '2^' + n(bits, 0));
    kv(cb, 'عنوان عند تصادم ٥٠٪', n(P.birthdayBound(bits), 0));
    kv(cb, 'البذور بالبايت', n(cost.bytes, 0) + (cost.overLimit ? ' (فوق حد ٣٢ بايت)' : ' (جوه الحد)'));
  }
  ['seeds', 'mod', 'count', 'bits'].forEach(function (id) {
    $(id).addEventListener('input', function () { clearTimeout(window.__t); window.__t = setTimeout(calc, 160); });
  });
  $('themeBtn').onclick = function () {
    var root = document.documentElement;
    root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  };
  Mo.reveal('.reveal');
  calc();
})();

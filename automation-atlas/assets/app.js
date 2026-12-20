(function () {
  'use strict';
  var A = window.Atlas, Mo = window.Motion;
  var $ = function (id) { return document.getElementById(id); };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function n(v, d) { return Number(v).toLocaleString('en-US', { maximumFractionDigits: d == null ? 1 : d }); }
  function kv(parent, label, value) {
    var row = el('div', 'kv'); row.appendChild(el('span', null, label));
    var b = el('b', null, value); b.setAttribute('dir', 'ltr'); row.appendChild(b);
    parent.appendChild(row);
  }
  function calc() {
    var list = A.parse($('flows').value);
    var days = Number($('days').value) || 30;
    var perk = Number($('perk').value) || 0;
    var pern = Number($('pern').value) || 0;
    var factor = Number($('factor').value) || 1;
    var s = A.suite(list, days, perk, pern);
    var savedRuns = list.reduce(function (a, wf) { return a + A.batch(wf, factor).savedRuns * days; }, 0);
    Mo.countUp($('sRuns'), s.runs, { decimals: 0 });
    Mo.countUp($('sMin'), s.minutes, { decimals: 1 });
    Mo.countUp($('sHours'), s.hours, { decimals: 2 });
    Mo.countUp($('sCost'), s.cost, { decimals: 4 });
    Mo.countUp($('sSaved'), savedRuns, { decimals: 0 });

    var sb = $('suiteBox'); sb.innerHTML = '';
    sb.appendChild(el('div', s.cost > 1 ? 'warn-box' : 'ok-box', s.cost > 1
      ? 'الحزمة بتكلف $' + n(s.cost, 4) + ' في الشهر مقابل ' + n(s.runs, 0) + ' تشغيل.'
      : 'الحزمة بتكلف $' + n(s.cost, 4) + ' في الشهر مقابل ' + n(s.runs, 0) + ' تشغيل، وده رخيص.'));
    kv(sb, 'عدد الووركفلوز', n(s.workflows, 0));
    kv(sb, 'تشغيلات الشهر', n(s.runs, 0));
    kv(sb, 'دقايق التشغيل', n(s.minutes, 1));
    kv(sb, 'بالساعات', n(s.hours, 2) + ' ساعة');
    kv(sb, 'التكلفة الشهرية', '$' + n(s.cost, 4));
    kv(sb, 'في السنة', '$' + n(s.cost * 12, 2));

    var tb = $('tbl').querySelector('tbody'); tb.innerHTML = '';
    A.rank(list, days).forEach(function (r) {
      var tr = document.createElement('tr');
      [r.name, n(r.runs, 0), n(r.minutes, 1), n(r.nodes, 0)].forEach(function (x, i) {
        tr.appendChild(el('td', i === 0 ? '' : 'mono', x));
      });
      tb.appendChild(tr);
    });

    var bb = $('batchBox'); bb.innerHTML = '';
    list.forEach(function (wf) {
      var b = A.batch(wf, factor);
      var row = el('div', 'kv');
      row.appendChild(el('span', null, wf.name + ' · تجميع ' + n(factor, 0) + 'x'));
      var val = el('b', null, n(wf.runsPerDay, 0) + ' ← ' + n(b.runsPerDay, 0) + ' تشغيل/يوم، مدة ' + n(b.seconds, 1) + ' ث');
      val.setAttribute('dir', 'ltr');
      row.appendChild(val);
      bb.appendChild(row);
    });
    kv(bb, 'تشغيلات موفّرة في الشهر', n(savedRuns, 0));
    kv(bb, 'الشغل نفسه؟', list.every(function (wf) { return A.batch(wf, factor).sameWork; }) ? 'أيوه، نفس الثواني' : 'فيه فرق');
  }
  ['flows', 'days', 'perk', 'pern', 'factor'].forEach(function (id) {
    $(id).addEventListener('input', function () { clearTimeout(window.__t); window.__t = setTimeout(calc, 160); });
  });
  $('themeBtn').onclick = function () {
    var root = document.documentElement;
    root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  };
  Mo.reveal('.reveal');
  calc();
})();

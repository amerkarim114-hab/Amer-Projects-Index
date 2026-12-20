(function () {
  'use strict';
  var P = window.Prompt, Mo = window.Motion;
  var $ = function (id) { return document.getElementById(id); };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function n(v, d) { return Number(v).toLocaleString('en-US', { maximumFractionDigits: d == null ? 1 : d }); }
  function kv(parent, label, value) {
    var row = el('div', 'kv'); row.appendChild(el('span', null, label));
    var b = el('b', null, value); b.setAttribute('dir', 'ltr'); row.appendChild(b);
    parent.appendChild(row);
  }
  function calc() {
    var rows = P.parseLibrary($('lib').value);
    var outTokens = Number($('out').value) || 0;
    var ip = Number($('ip').value) || 0;
    var op = Number($('op').value) || 0;
    var disc = Number($('disc').value) || 0;
    var win = Number($('win').value) || 0;
    var b = P.budget(rows, outTokens);
    var c = P.cost(b, ip, op, disc);
    Mo.countUp($('sTokens'), b.inputTokens, { decimals: 0 });
    Mo.countUp($('sCache'), b.cachePct, { decimals: 1 });
    Mo.countUp($('sCost'), c.total, { decimals: 4 });
    Mo.countUp($('sSaved'), c.saved, { decimals: 4 });
    var max = rows.reduce(function (a, r) { return Math.max(a, r.tokens); }, 0);
    Mo.countUp($('sBig'), max, { decimals: 0 });
    var tb = $('tbl').querySelector('tbody'); tb.innerHTML = '';
    P.rank(rows).forEach(function (r) {
      var ws = P.windowShare(r.tokens, win);
      var tr = document.createElement('tr');
      [r.name, n(r.tokens, 0), n(r.uses, 0), n(r.spend, 0), r.cacheable ? 'نعم' : 'لأ', n(ws.pct, 2) + '%'].forEach(function (v, i) {
        tr.appendChild(el('td', i === 0 || i === 4 ? '' : 'mono', v));
      });
      tb.appendChild(tr);
    });
    var cb = $('costBox'); cb.innerHTML = '';
    cb.appendChild(el('div', c.saved > 0 ? 'ok-box' : 'warn-box', c.saved > 0
      ? 'التخزين المؤقت بيوفر ' + n(c.saved, 4) + ' دولار في اليوم (' + n(c.savedPct, 1) + '% من التكلفة).'
      : 'مفيش برومبت معلّم كـ«قابل للتخزين»، فمفيش وفر من التخزين المؤقت.'));
    kv(cb, 'توكنز الدخل', n(b.inputTokens, 0));
    kv(cb, 'منهم قابل للتخزين', n(b.cachedTokens, 0) + ' (' + n(b.cachePct, 1) + '%)');
    kv(cb, 'توكنز الخرج', n(b.outputTokens, 0));
    kv(cb, 'عدد النداءات', n(b.calls, 0));
    kv(cb, 'تكلفة اليوم', '$' + n(c.total, 4));
    kv(cb, 'من غير تخزين', '$' + n(c.withoutCache, 4));
    kv(cb, 'في الشهر (30 يوم)', '$' + n(c.total * 30, 2));
  }
  ['lib', 'out', 'ip', 'op', 'disc', 'win'].forEach(function (id) {
    $(id).addEventListener('input', function () { clearTimeout(window.__t); window.__t = setTimeout(calc, 160); });
  });
  $('themeBtn').onclick = function () {
    var root = document.documentElement;
    root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  };
  Mo.reveal('.reveal');
  calc();
})();

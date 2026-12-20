(function () {
  'use strict';
  var K = window.Kit, Mo = window.Motion;
  var $ = function (id) { return document.getElementById(id); };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function n(v, d) { return Number(v).toLocaleString('en-US', { maximumFractionDigits: d == null ? 2 : d }); }
  function kv(parent, label, value) {
    var row = el('div', 'kv'); row.appendChild(el('span', null, label));
    var b = el('b', null, value); b.setAttribute('dir', 'ltr'); row.appendChild(b);
    parent.appendChild(row);
  }
  function calc() {
    var parts = K.parse($('parts').value);
    var rate = Number($('rate').value) || 0;
    var month = Number($('month').value) || 30;
    var share = Number($('share').value) || 25;
    var t = K.total(parts);
    var l = K.lead(parts);
    var h = K.holding(parts, rate, month);
    Mo.countUp($('sTotal'), t.sum, { decimals: 2 });
    Mo.countUp($('sLead'), l.days, { decimals: 0 });
    Mo.countUp($('sParts'), t.count, { decimals: 0 });
    Mo.countUp($('sUnits'), t.units, { decimals: 0 });
    Mo.countUp($('sHold'), h.tiedCost, { decimals: 2 });

    var lb = $('leadBox'); lb.innerHTML = '';
    lb.appendChild(el('div', l.days >= 14 ? 'warn-box' : 'ok-box', l.days >= 14
      ? 'المشروع محبوس ' + n(l.days, 0) + ' يوم على ' + l.blockers.join(' و ') + '، اطلبهم الأول.'
      : 'أطول توريد ' + n(l.days, 0) + ' يوم على ' + (l.blockers.join(' و ') || 'مفيش') + '.'));
    kv(lb, 'تكلفة الفلوس المركونة', '$' + n(h.tiedCost, 2));
    kv(lb, 'قيمة البضاعة في الطريق', '$' + n(h.tiedValue, 2));
    kv(lb, 'متوسط أيام الانتظار', n(parts.length ? parts.reduce(function (a, p) { return a + p.leadDays; }, 0) / parts.length : 0, 1) + ' يوم');

    var tb = $('tbl').querySelector('tbody'); tb.innerHTML = '';
    K.order(parts).forEach(function (p) {
      var tr = document.createElement('tr');
      [p.part, n(p.leadDays, 0), '$' + n(p.cost, 2)].forEach(function (x, i) {
        tr.appendChild(el('td', i === 0 ? '' : 'mono', x));
      });
      tb.appendChild(tr);
    });

    var bb = $('bigBox'); bb.innerHTML = '';
    var big = K.biggest(parts, share);
    if (!big.length) bb.appendChild(el('p', 'hint', 'مفيش بند بياخد ' + n(share, 0) + '% أو أكتر من التكلفة.'));
    big.forEach(function (b) {
      var row = el('div', 'kv');
      row.appendChild(el('span', null, b.part + ' · ' + n(b.share, 1) + '% من العدة'));
      var val = el('b', null, '$' + n(b.cost, 2));
      val.setAttribute('dir', 'ltr');
      row.appendChild(val);
      bb.appendChild(row);
    });
    var worst = big[0];
    if (worst) {
      var part = parts.filter(function (p) { return p.part === worst.part; })[0];
      var s = K.substitute(part, part.price * 0.85, part.leadDays + 3);
      kv(bb, 'لو ' + part.part + ' نزل 15% واتأخر 3 أيام', 'توفر $' + n(s.saved, 2) + ' (' + n(s.savedPct, 1) + '%) مقابل ' + n(s.extraDays, 0) + ' يوم انتظار زيادة');
    }
  }
  ['parts', 'rate', 'month', 'share'].forEach(function (id) {
    $(id).addEventListener('input', function () { clearTimeout(window.__t); window.__t = setTimeout(calc, 160); });
  });
  $('themeBtn').onclick = function () {
    var root = document.documentElement;
    root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  };
  Mo.reveal('.reveal');
  calc();
})();

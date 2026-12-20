(function () {
  'use strict';
  var C = window.Contract, Mo = window.Motion;
  var $ = function (id) { return document.getElementById(id); };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function n(v, d) { return Number(v).toLocaleString('en-US', { maximumFractionDigits: d == null ? 2 : d }); }
  function kv(parent, label, value) {
    var row = el('div', 'kv'); row.appendChild(el('span', null, label));
    var b = el('b', null, value); b.setAttribute('dir', 'ltr'); row.appendChild(b);
    parent.appendChild(row);
  }
  var FLAGS = [['mint', 'إصدار جديد'], ['pause', 'إيقاف التحويل'], ['blacklist', 'قائمة حجب'], ['taxChange', 'تغيير الضريبة'], ['ownerBurn', 'حرق من محافظ'], ['upgrade', 'ترقية العقد']];
  function flags() {
    var f = {};
    FLAGS.forEach(function (x) { f[x[0]] = $('f-' + x[0]).checked; });
    return f;
  }
  function calc() {
    var holders = C.parseHolders($('holders').value);
    var minted = Number($('minted').value) || 0;
    var cap = Number($('cap').value) || 0;
    var amount = Number($('amount').value) || 0;
    var tax = Number($('tax').value) || 0;
    var r = C.reach(holders, 50);
    var t = C.topShare(holders, 10);
    var tr = C.transfer(amount, tax);
    var s = C.supply(minted, cap);
    var k = C.risk(flags());
    var v = C.verdict(holders, tax, flags());

    Mo.countUp($('sReach'), r.holders, { decimals: 0 });
    Mo.countUp($('sTop'), t.pct, { decimals: 1 });
    Mo.countUp($('sNet'), tr.received, { decimals: 2 });
    if (s.unlimited) { $('sLeft').textContent = 'مفتوح'; }
    else { Mo.countUp($('sLeft'), s.remaining, { decimals: 0 }); }
    var rk = $('sRisk'); rk.textContent = k.level;
    rk.style.color = k.score >= 70 ? '#ff7a9c' : (k.score >= 35 ? 'var(--gold)' : 'var(--lime)');

    var rb = $('riskBox'); rb.innerHTML = '';
    rb.appendChild(el('div', k.score >= 35 ? 'warn-box' : 'ok-box', k.active.length
      ? 'العقد بيملك ' + n(k.active.length, 0) + ' صلاحية خطرة، درجة ' + n(k.score, 0) + ' من 100.'
      : 'مفيش صلاحيات خطرة معلّمة، درجة 0.'));
    kv(rb, 'الصلاحيات المفعّلة', k.active.length ? k.active.join(' · ') : 'مفيش');
    kv(rb, 'صافي التحويل', n(tr.received, 4) + ' من ' + n(amount, 0));
    kv(rb, 'الضريبة', n(tr.fee, 4));
    kv(rb, 'ذهاب وعودة', 'بتخسر ' + n(tr.roundTrip, 4) + ' (' + n((tr.roundTrip / (amount || 1)) * 100, 2) + '%)');
    kv(rb, 'الإصدار', s.unlimited ? 'مفتوح بلا سقف' : n(s.minted, 0) + ' من ' + n(s.cap, 0) + ' (' + n(s.usedPct, 1) + '%)');

    var vb = $('verdictBox'); vb.innerHTML = '';
    vb.appendChild(el('div', v.ok ? 'ok-box' : 'warn-box', v.ok
      ? 'مفيش علامات خطر في الأرقام دي: التوزيع مش مركّز، والضريبة معقولة، ومفيش صلاحيات خطرة.'
      : 'فيه ' + v.problems.length + ' علامة خطر: ' + v.problems.join(' · ')));
    kv(vb, 'محافظ توصل لنص الإصدار', n(r.holders, 0) + ' (وصلوا ' + n(r.reachedPct, 2) + '%)');
    kv(vb, 'أعلى ١٠ محافظ', n(t.pct, 2) + '%');
    kv(vb, 'أعلى محفظة', holders.length ? n(Math.max.apply(null, holders.map(function (h) { return h.pct; })), 2) + '%' : '—');
  }
  var fb = $('flagsBox');
  FLAGS.forEach(function (f) {
    var label = el('label', 'flag');
    var input = document.createElement('input');
    input.type = 'checkbox';
    input.id = 'f-' + f[0];
    if (f[0] === 'mint' || f[0] === 'upgrade') input.checked = true;
    input.addEventListener('change', calc);
    label.appendChild(input);
    label.appendChild(document.createTextNode(' ' + f[1]));
    fb.appendChild(label);
  });
  ['holders', 'minted', 'cap', 'amount', 'tax'].forEach(function (id) {
    $(id).addEventListener('input', function () { clearTimeout(window.__t); window.__t = setTimeout(calc, 160); });
  });
  $('themeBtn').onclick = function () {
    var root = document.documentElement;
    root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  };
  Mo.reveal('.reveal');
  calc();
})();

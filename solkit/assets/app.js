(function () {
  'use strict';
  var S = window.Sol, Mo = window.Motion;
  var $ = function (id) { return document.getElementById(id); };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function n(v) { return Number(v).toLocaleString('en-US', { maximumFractionDigits: 9 }); }

  function opts() {
    return {
      balanceSol: Number($('balance').value) || 0,
      dataSize: Number($('size').value) || 0,
      signatures: Number($('sigs').value) || 1,
      microLamportsPerCU: Number($('micro').value) || 0,
      computeUnits: Number($('cu').value) || 0
    };
  }

  function calc() {
    var o = opts();
    var p = S.plan(o);
    Mo.countUp($('sFee'), p.feePerTx);
    Mo.countUp($('sMax'), p.maxTx);
    Mo.countUp($('sReserve'), p.reserveLamports);
    Mo.countUp($('sSpend'), p.spendableLamports);
    Mo.countUp($('sPct'), p.pctOfBalancePerTx, { decimals: 5, suffix: '%' });

    var w = $('warn'); w.innerHTML = '';
    if (p.belowReserve) w.appendChild(el('div', 'warn-box', 'الرصيد أقل من احتياطي الإيجار (' + n(p.reserveLamports) + ' لامبورت) — الحساب نفسه مش مغطى.'));
    else if (p.wouldDropBelowReserve) w.appendChild(el('div', 'warn-box', 'معاملة واحدة هتخلي الرصيد أقل من الاحتياطي.'));
    else w.appendChild(el('div', 'ok-box', 'الرصيد يغطي الاحتياطي، وباقي ' + n(p.spendableLamports) + ' لامبورت للصرف.'));

    var pct = Math.min(100, (p.feePerTx / Math.max(1, p.balanceLamports)) * 100 * 100);
    setTimeout(function () { $('bar').style.width = Math.min(100, Math.max(0.5, pct)).toFixed(2) + '%'; }, 60);

    var r = $('read'); r.innerHTML = '';
    [['الرسوم الأساسية', n(p.baseFee)], ['رسوم الأولوية', n(p.priorityFee)], ['إجمالي/معاملة', n(p.feePerTx)],
     ['بعد معاملة واحدة', n(p.leftAfterOne)], ['تكلفة ١٠٠ معاملة (SOL)', p.solSpentPer100],
     ['الاحتياطي', n(p.reserveLamports)]].forEach(function (x) {
      var row = el('div', 'kv');
      row.appendChild(el('span', null, x[0])); row.appendChild(el('b', null, String(x[1])));
      r.appendChild(row);
    });

    var lad = S.ladder(o);
    var tb = $('ladder').querySelector('tbody'); tb.innerHTML = '';
    lad.forEach(function (l) {
      var tr = document.createElement('tr');
      [n(l.microLamportsPerCU), n(l.fee), n(l.maxTx)].forEach(function (v) { tr.appendChild(el('td', 'mono', String(v))); });
      tb.appendChild(tr);
    });
  }

  ['balance', 'size', 'sigs', 'micro', 'cu'].forEach(function (id) {
    $(id).addEventListener('input', function () { clearTimeout(window.__t); window.__t = setTimeout(calc, 200); });
  });
  $('calcBtn').onclick = calc;
  $('resetBtn').onclick = function () {
    $('balance').value = 1; $('size').value = 165; $('sigs').value = 1; $('micro').value = 1000; $('cu').value = 200000; calc();
  };
  $('themeBtn').onclick = function () {
    var root = document.documentElement;
    root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  };
  Mo.reveal('.reveal');
  calc();
})();

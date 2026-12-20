(function () {
  'use strict';
  var E = window.Energy, Mo = window.Motion;
  var $ = function (id) { return document.getElementById(id); };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function n(v, d) { return Number(v).toLocaleString('en-US', { maximumFractionDigits: d == null ? 2 : d }); }
  function hms(sec) {
    var s = Math.max(0, Math.round(sec));
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
    return h + 'س ' + m + 'د';
  }
  function kv(parent, label, value) {
    var row = el('div', 'kv'); row.appendChild(el('span', null, label)); row.appendChild(el('b', null, value)); parent.appendChild(row);
  }

  function chart(day, maxEnergy, startEnergy, regen, spent) {
    var svg = $('chart'), Wd = 520, H = 200, pad = 34;
    var perHour = regen / 24;
    var spendPerHour = spent / 24;
    var pts = [], cur = startEnergy;
    for (var h = 0; h <= 24; h++) {
      pts.push([h, Math.max(0, Math.min(maxEnergy, cur))]);
      cur = cur + perHour - spendPerHour;
    }
    function x(h) { return pad + (h / 24) * (Wd - pad - 14); }
    function y(v) { return H - pad - (v / Math.max(1, maxEnergy)) * (H - pad - 18); }
    var line = pts.map(function (p, i) { return (i ? 'L' : 'M') + x(p[0]).toFixed(1) + ' ' + y(p[1]).toFixed(1); }).join(' ');
    var area = line + ' L' + x(24).toFixed(1) + ' ' + (H - pad) + ' L' + x(0).toFixed(1) + ' ' + (H - pad) + ' Z';
    var grid = '', labels = '';
    for (var g = 0; g <= 4; g++) {
      var val = (maxEnergy / 4) * g, gy = y(val);
      grid += '<line x1="' + pad + '" y1="' + gy.toFixed(1) + '" x2="' + (Wd - 14) + '" y2="' + gy.toFixed(1) + '" stroke="rgba(255,255,255,.08)" stroke-dasharray="3 4"/>';
      labels += '<text x="' + (pad - 6) + '" y="' + (gy + 3).toFixed(1) + '" text-anchor="end">' + Math.round(val) + '</text>';
    }
    var capLine = '<line x1="' + pad + '" y1="' + y(maxEnergy).toFixed(1) + '" x2="' + (Wd - 14) + '" y2="' + y(maxEnergy).toFixed(1) + '" stroke="#fca311" stroke-width="1.6" stroke-dasharray="6 5"/>';
    var stepLabels = '';
    [0, 6, 12, 18, 24].forEach(function (h) {
      stepLabels += '<text x="' + x(h).toFixed(1) + '" y="' + (H - pad + 14) + '" text-anchor="middle">' + h + '</text>';
    });
    svg.innerHTML = grid + labels + '<defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#c8f751" stop-opacity=".28"/><stop offset="100%" stop-color="#c8f751" stop-opacity="0"/></linearGradient></defs>' +
      '<path d="' + area + '" fill="url(#g1)"/>' + capLine +
      '<path d="' + line + '" fill="none" stroke="#c8f751" stroke-width="2.4" stroke-linejoin="round"/>' + stepLabels;
  }

  function calc() {
    var max = Number($('max').value) || 0;
    var spe = Number($('spe').value) || 0;
    var cost = Number($('cost').value) || 1;
    var price = Number($('price').value) || 0;
    var cur = Number($('cur').value) || 0;
    var hours = Number($('hours').value) || 0;
    var matches = Number($('matches').value) || 0;

    var cfg = $('cfgBox'); cfg.innerHTML = '';
    var cap = E.dailyCapacity(spe, cost);
    kv(cfg, 'طاقة تتجدد في اليوم', n(cap.energyPerDay));
    kv(cfg, 'ماتشات من التجديد لوحده', n(cap.matches));
    kv(cfg, 'ساعات لكل ماتش', n(cap.hoursPerMatch) + ' س');
    kv(cfg, 'وقت الامتلاء من صفر', hms(E.timeToFull(0, max, spe).seconds));

    var back = E.afterOffline(cur, max, spe, hours * 3600);
    Mo.countUp($('sEnergy'), back.energy, { decimals: 0 });
    Mo.countUp($('sWaste'), back.wasted, { decimals: 0 });
    Mo.countUp($('sMatches'), cap.matches, { decimals: 0 });
    var bb = $('backBox'); bb.innerHTML = '';
    var p = E.playable(back.energy, cost);
    bb.appendChild(el('div', back.wasted > 0 ? 'warn-box' : 'ok-box', back.wasted > 0
      ? 'في ' + n(back.wasted) + ' طاقة ضاعت وأنت بعيد لأن البار امتلأ قبل ما ترجع.'
      : 'بارك هيكون ' + n(back.energy) + ' من ' + n(max) + ' لما ترجع، ومفيش طاقة ضاعت.'));
    kv(bb, 'الطاقة بعد الغياب', n(back.energy) + ' / ' + n(max));
    kv(bb, 'ماتشات متاحة دلوقتي', n(p.matches));
    kv(bb, 'باقي بعد الماتشات', n(p.leftover));
    kv(bb, 'وقت للامتلاء من طاقتك الحالية', hms(E.timeToFull(cur, max, spe).seconds));

    var f = E.refill(price, max, cost, spe);
    Mo.countUp($('sCost'), f.costPerMatch, { decimals: 3 });
    var buy = $('buyBox'); buy.innerHTML = '';
    var d = E.day(cur, max, spe, cost, matches);
    Mo.countUp($('sEnd'), d.endEnergy, { decimals: 0 });
    buy.appendChild(el('div', d.sustainable ? 'ok-box' : 'warn-box', d.sustainable
      ? 'معدل لعبك (' + n(matches) + ' ماتش) بيتغطى بالتجديد لوحده، مش محتاج تشتري.'
      : 'معدل لعبك (' + n(matches) + ' ماتش) أعلى من التجديد: عجز ' + n(d.deficit) + ' طاقة في اليوم، يعني ' + Math.ceil(d.deficit / cost) + ' ماتش لازم تعبّيهم.'));
    kv(buy, 'كلفة الطاقة الواحدة', n(f.costPerEnergy, 6));
    kv(buy, 'كلفة الماتش بتعبئة', n(f.costPerMatch, 6));
    kv(buy, 'ماتشات في التعبئة الواحدة', n(f.matchesPerBar));
    kv(buy, 'الطاقة اللي بتشتريها بالسعر ده', n(max) + ' طاقة = ' + hms(f.secondsBought));

    chart(d, max, cur, cap.energyPerDay, d.spent);

    var tb = $('tbl').querySelector('tbody'); tb.innerHTML = '';
    [10, 20, 30, 40, 50, 60, 80].forEach(function (m) {
      var row = E.day(cur, max, spe, cost, m);
      var tr = document.createElement('tr');
      [String(m), n(m * cost), n(row.deficit), row.sustainable ? 'متوازن' : 'محتاج تعبئة'].forEach(function (v, i) {
        tr.appendChild(el('td', i === 3 ? '' : 'mono', v));
      });
      tb.appendChild(tr);
    });
  }

  ['max', 'spe', 'cost', 'price', 'cur', 'hours', 'matches'].forEach(function (id) {
    $(id).addEventListener('input', function () { clearTimeout(window.__t); window.__t = setTimeout(calc, 160); });
  });
  $('themeBtn').onclick = function () {
    var root = document.documentElement;
    root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  };
  Mo.reveal('.reveal');
  calc();
})();

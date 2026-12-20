(function () {
  'use strict';
  var T = window.Ticker, Mo = window.Motion;
  var $ = function (id) { return document.getElementById(id); };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function n(v, d) { return Number(v).toLocaleString('en-US', { maximumFractionDigits: d == null ? 2 : d }); }
  function kv(parent, label, value) {
    var row = el('div', 'kv'); row.appendChild(el('span', null, label)); row.appendChild(el('b', null, value)); parent.appendChild(row);
  }
  function parsePairs() {
    return ($('pairs').value || '').split('\n').map(function (line) {
      var p = line.trim().split(/[\s,]+/);
      if (!p[0]) return null;
      return { symbol: p[0].toUpperCase(), price: Number(p[1]) || 0, pct: Number(p[2]) || 0 };
    }).filter(Boolean);
  }

  function renderTrack(rot) {
    var track = $('track');
    track.innerHTML = '';
    rot.lines.forEach(function (l, i) {
      var item = el('span', 'item');
      item.appendChild(el('b', null, l.symbol));
      item.appendChild(document.createTextNode(l.priceText + ' '));
      var ch = el('span', l.pct > 0 ? 'up' : (l.pct < 0 ? 'down' : ''), l.changeText);
      item.appendChild(ch);
      track.appendChild(item);
    });
    var shift = rot.totalWidth;
    track.style.setProperty('--shift', '-' + shift + 'px');
    track.style.animationDuration = rot.cycleSeconds + 's';
  }

  function calc() {
    var dw = Number($('dw').value) || 0;
    var glyph = Number($('glyph').value) || 6;
    var gap = Number($('gap').value) || 0;
    var speed = Number($('speed').value) || 1;
    var hold = Number($('hold').value) || 0;
    var pairs = parsePairs();

    var rot = T.rotation(pairs, glyph, gap, speed, hold);
    rot.lines.forEach(function (l, i) {
      l.priceText = T.formatPrice(pairs[i].price);
      l.changeText = T.formatChange(pairs[i].pct);
      l.symbol = pairs[i].symbol;
      l.pct = pairs[i].pct;
    });
    renderTrack(rot);

    Mo.countUp($('sCycle'), rot.cycleSeconds, { decimals: 2 });
    Mo.countUp($('sPerHour'), rot.perHour, { decimals: 0 });
    var fit = T.fitCount(pairs, dw, glyph, gap);
    Mo.countUp($('sFit'), fit.count, { decimals: 0 });
    Mo.countUp($('sWidth'), rot.lines.length ? rot.lines[0].width : 0, { decimals: 0 });
    Mo.countUp($('sSpeed'), rot.effectiveSpeed, { decimals: 1 });

    var cb = $('cfgBox'); cb.innerHTML = '';
    cb.appendChild(el('div', fit.overflow > 0 ? 'warn-box' : 'ok-box', fit.overflow > 0
      ? 'الشاشة (' + n(dw) + 'px) بتاخد ' + n(fit.count) + ' سطر بس، و' + n(fit.overflow) + ' سطر مش بيطلع في العرض الثابت — محتاج شريط متحرك.'
      : 'كل الـ' + n(pairs.length) + ' سطر بيطلعوا على الشاشة الثابتة (' + n(fit.usedWidth) + 'px من ' + n(dw) + 'px).'));
    kv(cb, 'عرض كل السطور', n(rot.totalWidth) + ' px');
    kv(cb, 'وقت الدورة الكاملة', n(rot.cycleSeconds, 2) + ' ث');
    kv(cb, 'متوسط سرعة العرض', n(rot.effectiveSpeed, 2) + ' px/ث');
    kv(cb, 'سطر جديد كل', rot.lines.length ? n(rot.cycleSeconds / rot.lines.length, 2) + ' ث' : '—');

    var pb = $('pairsBox'); pb.innerHTML = '';
    var best = pairs.slice().sort(function (a, b) { return Math.abs(b.pct) - Math.abs(a.pct); })[0];
    if (best) {
      kv(pb, 'أكبر حركة', best.symbol + ' ' + T.formatChange(best.pct));
      var mv = T.move(best.price, best.pct);
      kv(pb, 'السعر قبل الحركة', T.formatPrice(mv.previous));
      kv(pb, 'الفرق', T.formatPrice(mv.delta));
    }
    kv(pb, 'أطول سطر', rot.lines.length ? rot.lines.reduce(function (a, b) { return a.width > b.width ? a : b; }).symbol : '—');
    kv(pb, 'حروف أطول سطر', rot.lines.length ? String(rot.lines.reduce(function (a, b) { return a.chars > b.chars ? a : b; }).chars) : '0');

    var note = $('boardNote');
    note.textContent = 'المعاينة بتتحرك بنفس ' + n(rot.cycleSeconds, 2) + ' ثانية للدورة وبسرعة ' + n(speed) + ' px/ث، و' + n(hold, 1) + ' ث توقف بعد كل عملة.';

    var tb = $('tbl').querySelector('tbody'); tb.innerHTML = '';
    rot.lines.forEach(function (l, i) {
      var p = pairs[i];
      var mv = T.move(p.price, p.pct);
      var tr = document.createElement('tr');
      [l.symbol, l.text, String(l.chars), n(l.width, 0), n(l.scroll, 2), T.formatPrice(mv.previous), T.formatPrice(mv.delta)].forEach(function (v, j) {
        tr.appendChild(el('td', j === 1 ? 'mono' : 'mono', v));
      });
      tb.appendChild(tr);
    });
  }

  ['dw', 'glyph', 'gap', 'speed', 'hold', 'pairs'].forEach(function (id) {
    $(id).addEventListener('input', function () { clearTimeout(window.__t); window.__t = setTimeout(calc, 180); });
  });
  $('themeBtn').onclick = function () {
    var root = document.documentElement;
    root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  };
  Mo.reveal('.reveal');
  calc();
})();

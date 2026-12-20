/* Ticker Board — crypto ticker rotation and formatting maths. Eng Amer Karim. */
(function (root) {
  'use strict';

  /* Decimals a price needs to stay readable without fake precision. */
  function decimals(price) {
    var p = Math.abs(Number(price) || 0);
    if (p === 0) return 2;
    if (p >= 1000) return 2;
    if (p >= 1) return 3;
    if (p >= 0.01) return 4;
    if (p >= 0.0001) return 6;
    return 8;
  }

  function formatPrice(price) {
    var d = decimals(price);
    return Number(price).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function formatChange(pct) {
    var p = Number(pct) || 0;
    return (p > 0 ? '+' : '') + p.toFixed(2) + '%';
  }

  /* Width of one ticker line in pixels: character count times the glyph width
     for the display font, plus the gap that follows it. */
  function lineWidth(symbol, price, pct, glyphPx, gapPx) {
    var text = symbol + ' ' + formatPrice(price) + ' ' + formatChange(pct);
    var w = text.length * (Number(glyphPx) || 6) + (Number(gapPx) || 0);
    return { text: text, chars: text.length, width: Number(w.toFixed(1)) };
  }

  /* How long one line takes to scroll fully past the display. */
  function scrollSeconds(widthPx, speedPxPerSec) {
    var s = Number(speedPxPerSec) || 1;
    return Number(((Number(widthPx) || 0) / s).toFixed(2));
  }

  /* Full rotation: every line scrolls, plus the hold time between them. */
  function rotation(pairs, glyphPx, gapPx, speedPxPerSec, holdSec) {
    var hold = Number(holdSec) || 0;
    var lines = pairs.map(function (p) {
      var l = lineWidth(p.symbol, p.price, p.pct, glyphPx, gapPx);
      l.scroll = scrollSeconds(l.width, speedPxPerSec);
      l.total = Number((l.scroll + hold).toFixed(2));
      return l;
    });
    var totalWidth = lines.reduce(function (a, b) { return a + b.width; }, 0);
    var totalTime = lines.reduce(function (a, b) { return a + b.total; }, 0);
    return {
      lines: lines,
      totalWidth: Number(totalWidth.toFixed(1)),
      cycleSeconds: Number(totalTime.toFixed(2)),
      perHour: totalTime > 0 ? Number(((3600 / totalTime) * lines.length).toFixed(2)) : 0,
      effectiveSpeed: totalTime > 0 ? Number((totalWidth / totalTime).toFixed(2)) : 0
    };
  }

  /* How many pairs fit on a static display of a given width. */
  function fitCount(pairs, displayWidthPx, glyphPx, gapPx) {
    var acc = 0, n = 0;
    for (var i = 0; i < pairs.length; i++) {
      var w = lineWidth(pairs[i].symbol, pairs[i].price, pairs[i].pct, glyphPx, gapPx).width;
      if (acc + w > displayWidthPx) break;
      acc += w; n++;
    }
    return { count: n, usedWidth: Number(acc.toFixed(1)), overflow: pairs.length - n };
  }

  /* Price move in absolute terms, and what the display would show at 2dp. */
  function move(price, pct) {
    var p = Number(price) || 0, c = Number(pct) || 0;
    var prev = p / (1 + c / 100);
    return {
      previous: Number(prev.toFixed(decimals(prev))),
      delta: Number((p - prev).toFixed(decimals(p)))
    };
  }

  var api = { decimals: decimals, formatPrice: formatPrice, formatChange: formatChange, lineWidth: lineWidth, scrollSeconds: scrollSeconds, rotation: rotation, fitCount: fitCount, move: move };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Ticker = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

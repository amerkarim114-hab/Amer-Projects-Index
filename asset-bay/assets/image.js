/* Asset Bay — responsive image budgets. Eng Amer Karim. */
(function (root) {
  'use strict';

  /* Pixels scale with the square of the width, so an estimated byte size for a
     target width follows the same ratio. */
  function scale(baseBytes, baseWidth, targetWidth) {
    var b = Number(baseBytes) || 0, bw = Number(baseWidth) || 1, tw = Number(targetWidth) || 0;
    return Math.round(b * Math.pow(tw / bw, 2));
  }

  /* A srcset ladder for a maximum display width: the 1x width and a 2x width,
     capped by the original. */
  function ladder(maxWidth, original, steps) {
    var w = Number(maxWidth) || 0;
    var orig = Number(original) || w;
    var n = Number(steps) || 4;
    var out = [];
    for (var i = 0; i < n; i++) {
      var target = Math.round(w * Math.pow(2, i));
      if (target > orig) break;
      out.push(target);
    }
    if (out.length === 0) out.push(Math.min(w, orig));
    return out;
  }

  /* Bytes saved by serving the right width instead of the original. */
  function saving(baseBytes, baseWidth, servedWidth) {
    var served = scale(baseBytes, baseWidth, servedWidth);
    var b = Number(baseBytes) || 0;
    return {
      served: served,
      saved: Math.max(0, b - served),
      savedPct: b > 0 ? Number((((b - served) / b) * 100).toFixed(1)) : 0
    };
  }

  /* Format comparison: a quality factor per format applied to the base size. */
  function formatCost(baseBytes, factor) {
    return Math.round((Number(baseBytes) || 0) * (Number(factor) || 1));
  }

  /* Total page weight for a set of images at their served widths. */
  function pageWeight(items) {
    var total = 0, original = 0;
    items.forEach(function (it) {
      original += Number(it.baseBytes) || 0;
      total += scale(it.baseBytes, it.baseWidth, it.servedWidth);
    });
    return {
      originalBytes: original,
      servedBytes: total,
      savedBytes: Math.max(0, original - total),
      savedPct: original > 0 ? Number((((original - total) / original) * 100).toFixed(1)) : 0
    };
  }

  function human(bytes) {
    var b = Number(bytes) || 0;
    if (b >= 1e6) return Number((b / 1e6).toFixed(2)) + ' MB';
    if (b >= 1e3) return Number((b / 1e3).toFixed(1)) + ' KB';
    return Math.round(b) + ' B';
  }

  var api = { scale: scale, ladder: ladder, saving: saving, formatCost: formatCost, pageWeight: pageWeight, human: human };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Image = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

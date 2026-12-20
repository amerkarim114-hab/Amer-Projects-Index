/* Cardboard Viewer — field of view, pixels per degree and IPD maths. Eng Amer Karim. */
(function (root) {
  'use strict';

  var DEG = 180 / Math.PI;

  /* Field of view from the half-height the lens covers and the focal length. */
  function fov(screenHeightMm, focalMm) {
    var h = (Number(screenHeightMm) || 0) / 2;
    var f = Number(focalMm) || 1;
    if (h <= 0 || f <= 0) return 0;
    return Number((2 * Math.atan(h / f) * DEG).toFixed(1));
  }

  /* Pixels per degree: how sharp the view is for a given screen resolution. */
  function ppd(screenHeightPx, fovDeg) {
    var px = Number(screenHeightPx) || 0;
    var f = Number(fovDeg) || 0;
    if (f <= 0) return 0;
    return Number((px / f).toFixed(2));
  }

  /* Resolution a phone needs to hit a target pixels-per-degree. */
  function neededPx(targetPpd, fovDeg) {
    return Math.round((Number(targetPpd) || 0) * (Number(fovDeg) || 0));
  }

  /* Half the screen goes to each eye; the eye box is what the lens can see. */
  function perEye(screenWidthPx) {
    return Math.round((Number(screenWidthPx) || 0) / 2);
  }

  /* Does the lens spacing match the viewer's interpupillary distance? */
  function ipd(lensSpacingMm, viewerIpdMm) {
    var l = Number(lensSpacingMm) || 0;
    var v = Number(viewerIpdMm) || 0;
    var diff = Math.abs(l - v);
    return {
      diff: Number(diff.toFixed(1)),
      ok: diff <= 2,
      adjustmentMm: Number((diff / 2).toFixed(1)),
      note: diff <= 2 ? 'مطابق' : (diff <= 6 ? 'محتاج تعديل بسيط' : 'مش مريح')
    };
  }

  /* Sweet spot: the distance where the screen fills the lens without clipping. */
  function screenDistance(screenHeightMm, fovDeg) {
    var h = (Number(screenHeightMm) || 0) / 2;
    var half = ((Number(fovDeg) || 0) / 2) / DEG;
    if (h <= 0 || half <= 0) return 0;
    return Number((h / Math.tan(half)).toFixed(1));
  }

  /* How many pixels each degree costs in memory terms: a rough sharpness score. */
  function sharpness(ppdValue) {
    var p = Number(ppdValue) || 0;
    var level = p >= 30 ? 'حاد جداً' : (p >= 20 ? 'حاد' : (p >= 12 ? 'مقبول' : 'مش واضح'));
    return { level: level, score: Number(Math.min(100, (p / 40) * 100).toFixed(0)) };
  }

  var api = { fov: fov, ppd: ppd, neededPx: neededPx, perEye: perEye, ipd: ipd, screenDistance: screenDistance, sharpness: sharpness };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Viewer = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* Harness Hub — model memory budget and context-fit maths. Eng Amer Karim. */
(function (root) {
  'use strict';

  /* Weights in billions of parameters, bytes per parameter by precision. */
  var PRECISION = { fp32: 4, fp16: 2, int8: 1, int4: 0.5 };

  function weightsGB(paramsB, precision, overheadPct) {
    var p = Number(paramsB) || 0;
    var bpp = PRECISION[precision] == null ? 2 : PRECISION[precision];
    var overhead = 1 + (Number(overheadPct) || 0) / 100;
    var gb = (p * 1e9 * bpp * overhead) / 1e9;
    return Number(gb.toFixed(2));
  }

  /* KV cache: 2 (key and value) x layers x heads x headDim x bytes x tokens. */
  function kvCacheGB(layers, heads, headDim, tokens, precision) {
    var bpp = PRECISION[precision] == null ? 2 : PRECISION[precision];
    var bytes = 2 * (Number(layers) || 0) * (Number(heads) || 0) * (Number(headDim) || 0) * bpp * (Number(tokens) || 0);
    return Number((bytes / 1e9).toFixed(3));
  }

  /* Does the whole thing fit in the machine's usable memory? */
  function fit(paramsB, precision, overheadPct, kvGB, machineGB, reserveGB) {
    var w = weightsGB(paramsB, precision, overheadPct);
    var kv = Number(kvGB) || 0;
    var usable = (Number(machineGB) || 0) - (Number(reserveGB) || 0);
    var need = Number((w + kv).toFixed(2));
    return {
      weights: w,
      kv: kv,
      need: need,
      usable: Number(usable.toFixed(2)),
      fits: need <= usable,
      headroom: Number((usable - need).toFixed(2)),
      fillPct: usable > 0 ? Number(((need / usable) * 100).toFixed(1)) : 0
    };
  }

  /* Largest parameter count that still fits, at a precision. */
  function maxParams(machineGB, reserveGB, precision, overheadPct, kvGB) {
    var usable = (Number(machineGB) || 0) - (Number(reserveGB) || 0) - (Number(kvGB) || 0);
    var bpp = PRECISION[precision] == null ? 2 : PRECISION[precision];
    var overhead = 1 + (Number(overheadPct) || 0) / 100;
    if (usable <= 0) return 0;
    return Number((usable / (bpp * overhead)).toFixed(2));
  }

  /* Context tokens that fit in the remaining memory. */
  function maxTokens(machineGB, reserveGB, weightsGBValue, layers, heads, headDim, precision) {
    var bpp = PRECISION[precision] == null ? 2 : PRECISION[precision];
    var free = (Number(machineGB) || 0) - (Number(reserveGB) || 0) - (Number(weightsGBValue) || 0);
    var perToken = (2 * (Number(layers) || 0) * (Number(heads) || 0) * (Number(headDim) || 0) * bpp) / 1e9;
    if (perToken <= 0 || free <= 0) return 0;
    return Math.floor(free / perToken);
  }

  /* Quantising changes the weights, not the KV cache. */
  function quantize(paramsB, from, to, overheadPct, kvGB) {
    var a = weightsGB(paramsB, from, overheadPct);
    var b = weightsGB(paramsB, to, overheadPct);
    return {
      before: a,
      after: b,
      saved: Number((a - b).toFixed(2)),
      savedPct: a > 0 ? Number((((a - b) / a) * 100).toFixed(1)) : 0,
      kvUnchanged: Number(kvGB) || 0
    };
  }

  var api = { weightsGB: weightsGB, kvCacheGB: kvCacheGB, fit: fit, maxParams: maxParams, maxTokens: maxTokens, quantize: quantize };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Harness = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

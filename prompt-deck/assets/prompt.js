/* PromptDeck — prompt token budget and cache savings. Eng Amer Karim. */
(function (root) {
  'use strict';
  function tokens(text) {
    var t = String(text || '');
    var chars = t.length;
    var words = t.trim() ? t.trim().split(/\s+/).length : 0;
    var byChars = Math.ceil(chars / 4);
    return Math.max(byChars, Math.min(words, byChars));
  }
  function parseLibrary(text) {
    return String(text || '').split('\n').map(function (line) {
      var p = line.trim().split('|').map(function (x) { return x.trim(); });
      if (p.length < 4) return null;
      return { name: p[0], prompt: p[1], uses: Number(p[2]) || 0, cacheable: /^(y|yes|1|true)$/i.test(p[3]) };
    }).filter(Boolean).map(function (r) {
      r.tokens = tokens(r.prompt);
      return r;
    });
  }
  function budget(rows, outputTokens) {
    var out = Number(outputTokens) || 0;
    var input = 0, cached = 0, calls = 0;
    rows.forEach(function (r) {
      var spend = r.tokens * r.uses;
      input += spend;
      calls += r.uses;
      if (r.cacheable) cached += spend;
    });
    var outTotal = out * calls;
    return {
      inputTokens: input,
      cachedTokens: cached,
      cachePct: input > 0 ? Number(((cached / input) * 100).toFixed(1)) : 0,
      outputTokens: outTotal,
      calls: calls,
      total: input + outTotal
    };
  }
  function cost(b, inputPrice, outputPrice, cacheDiscountPct) {
    var ip = Number(inputPrice) || 0, op = Number(outputPrice) || 0;
    var disc = (Number(cacheDiscountPct) || 0) / 100;
    var fresh = b.inputTokens - b.cachedTokens;
    var inputCost = (fresh / 1e6) * ip + (b.cachedTokens / 1e6) * ip * (1 - disc);
    var outputCost = (b.outputTokens / 1e6) * op;
    var noCache = (b.inputTokens / 1e6) * ip + outputCost;
    return {
      inputCost: Number(inputCost.toFixed(6)),
      outputCost: Number(outputCost.toFixed(6)),
      total: Number((inputCost + outputCost).toFixed(6)),
      withoutCache: Number(noCache.toFixed(6)),
      saved: Number((noCache - (inputCost + outputCost)).toFixed(6)),
      savedPct: noCache > 0 ? Number((((noCache - (inputCost + outputCost)) / noCache) * 100).toFixed(1)) : 0
    };
  }
  function rank(rows) {
    return rows.map(function (r) {
      return { name: r.name, tokens: r.tokens, uses: r.uses, spend: r.tokens * r.uses, cacheable: r.cacheable };
    }).sort(function (a, b) { return b.spend - a.spend; });
  }
  function windowShare(tokenCount, windowSize) {
    var w = Number(windowSize) || 0;
    return { pct: w > 0 ? Number(((tokenCount / w) * 100).toFixed(2)) : 0, fits: tokenCount <= w };
  }
  var api = { tokens: tokens, parseLibrary: parseLibrary, budget: budget, cost: cost, rank: rank, windowShare: windowShare };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Prompt = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

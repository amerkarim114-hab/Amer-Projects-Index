/* Agent Playground — agent loop success, steps, tokens and cost. Eng Amer Karim. */
(function (root) {
  'use strict';

  /* Probability the loop has succeeded at least once within n steps. */
  function successWithin(p, steps) {
    var prob = Math.min(1, Math.max(0, Number(p) || 0));
    var n = Math.max(0, Number(steps) || 0);
    return Number((1 - Math.pow(1 - prob, n)).toFixed(4));
  }

  /* Expected steps until the first success (geometric distribution). */
  function expectedSteps(p) {
    var prob = Number(p) || 0;
    if (prob <= 0) return Infinity;
    if (prob >= 1) return 1;
    return Number((1 / prob).toFixed(2));
  }

  /* The loop: steps, tokens and money, plus the chance of hitting the cap. */
  function loop(p, tokensPerStep, maxSteps, pricePerMillion) {
    var prob = Math.min(1, Math.max(0, Number(p) || 0));
    var tps = Number(tokensPerStep) || 0;
    var cap = Number(maxSteps) || 1;
    var price = Number(pricePerMillion) || 0;
    var exp = expectedSteps(prob);
    var used = Math.min(cap, exp === Infinity ? cap : exp);
    var tokens = used * tps;
    return {
      expectedSteps: exp === Infinity ? cap : exp,
      cappedSteps: Number(used.toFixed(2)),
      tokens: Number(tokens.toFixed(0)),
      cost: Number(((tokens / 1e6) * price).toFixed(4)),
      success: successWithin(prob, cap),
      capHit: Number(Math.pow(1 - prob, cap).toFixed(4))
    };
  }

  /* Retries make a weak step stronger: the chance at least one of r tries works. */
  function withRetries(p, retries) {
    var prob = Math.min(1, Math.max(0, Number(p) || 0));
    var r = Math.max(1, Number(retries) || 1);
    return Number((1 - Math.pow(1 - prob, r)).toFixed(4));
  }

  /* Where the money goes: the cost of a failed step against a successful one. */
  function breakdown(l, p) {
    var prob = Math.min(1, Math.max(0, Number(p) || 0));
    var failedShare = 1 - prob;
    return {
      perStepCost: Number((l.tokens / (l.cappedSteps || 1) / 1e6 * 1).toFixed(6)),
      wastedCost: Number((l.cost * failedShare).toFixed(4)),
      usefulCost: Number((l.cost * prob).toFixed(4))
    };
  }

  /* Steps needed to reach a target confidence. */
  function stepsFor(p, confidence) {
    var prob = Number(p) || 0;
    var c = Math.min(0.9999, Math.max(0.0001, Number(confidence) || 0.95));
    if (prob <= 0) return Infinity;
    if (prob >= 1) return 1;
    return Math.ceil(Math.log(1 - c) / Math.log(1 - prob));
  }

  var api = { successWithin: successWithin, expectedSteps: expectedSteps, loop: loop, withRetries: withRetries, breakdown: breakdown, stepsFor: stepsFor };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Agent = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

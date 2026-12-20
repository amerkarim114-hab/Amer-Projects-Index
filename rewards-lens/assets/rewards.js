/* Rewards Lens — proportional reward split and dilution maths. Eng Amer Karim. */
(function (root) {
  'use strict';

  /* Weight of one hotspot: base weight plus one unit per witness, capped. */
  function weight(witnesses, cap, base) {
    var w = Number(witnesses) || 0;
    var c = cap == null ? 14 : Number(cap);
    var b = base == null ? 1 : Number(base);
    return b + Math.min(Math.max(0, w), c);
  }

  /* Split a pool proportionally to weights. The last unit absorbs rounding so
     the parts always add back to the pool. */
  function split(pool, weights) {
    var total = weights.reduce(function (a, b) { return a + (Number(b) || 0); }, 0);
    var p = Number(pool) || 0;
    if (total <= 0) return weights.map(function () { return 0; });
    var parts = weights.map(function (w) { return (p * (Number(w) || 0)) / total; });
    return parts;
  }

  /* One hotspot against the rest of the network. */
  function hotspot(pool, ownWitnesses, others, cap, base) {
    var wOwn = weight(ownWitnesses, cap, base);
    var wOthers = (others || []).map(function (o) { return weight(o, cap, base); });
    var all = [wOwn].concat(wOthers);
    var parts = split(pool, all);
    var total = all.reduce(function (a, b) { return a + b; }, 0);
    return {
      weight: wOwn,
      share: Number((parts[0] / (Number(pool) || 1)).toFixed(6)),
      reward: Number(parts[0].toFixed(4)),
      networkWeight: total,
      othersWeight: total - wOwn
    };
  }

  /* Project a per-epoch reward into a period, at a price. */
  function project(rewardPerEpoch, epochsPerDay, days, priceUsd) {
    var perDay = (Number(rewardPerEpoch) || 0) * (Number(epochsPerDay) || 0);
    var total = perDay * (Number(days) || 0);
    var price = Number(priceUsd) || 0;
    return {
      perDay: Number(perDay.toFixed(4)),
      total: Number(total.toFixed(4)),
      usdPerDay: Number((perDay * price).toFixed(2)),
      usdTotal: Number((total * price).toFixed(2))
    };
  }

  /* Adding one more hotspot to the network: what it costs you in share. */
  function dilution(pool, ownWitnesses, others, cap, base) {
    var before = hotspot(pool, ownWitnesses, others, cap, base);
    var after = hotspot(pool, ownWitnesses, (others || []).concat([0]), cap, base);
    var drop = before.reward - after.reward;
    return {
      before: before.reward,
      after: after.reward,
      drop: Number(drop.toFixed(4)),
      dropPct: before.reward > 0 ? Number(((drop / before.reward) * 100).toFixed(3)) : 0
    };
  }

  /* What one more witness on your own hotspot is worth, in pool units. */
  function witnessValue(pool, ownWitnesses, others, cap, base) {
    var now = hotspot(pool, ownWitnesses, others, cap, base);
    var next = hotspot(pool, (Number(ownWitnesses) || 0) + 1, others, cap, base);
    return {
      now: now.reward,
      next: next.reward,
      gain: Number((next.reward - now.reward).toFixed(4)),
      atCap: (Number(ownWitnesses) || 0) >= (cap == null ? 14 : Number(cap))
    };
  }

  var api = { weight: weight, split: split, hotspot: hotspot, project: project, dilution: dilution, witnessValue: witnessValue };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Rewards = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

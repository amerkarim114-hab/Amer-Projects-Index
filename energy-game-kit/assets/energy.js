/* Energy Game Kit — game economy energy maths. Eng Amer Karim. */
(function (root) {
  'use strict';

  function regen(secondsElapsed, maxEnergy, secondsPerEnergy) {
    var max = Number(maxEnergy) || 0, spe = Number(secondsPerEnergy) || 0;
    var gained = spe > 0 ? Math.floor((Number(secondsElapsed) || 0) / spe) : 0;
    return { gained: gained, capped: gained > max, usable: Math.min(gained, max) };
  }

  /* Energy at the end of an offline window, given what you had when you left. */
  function afterOffline(current, maxEnergy, secondsPerEnergy, secondsElapsed) {
    var cur = Math.max(0, Number(current) || 0);
    var max = Number(maxEnergy) || 0;
    var room = Math.max(0, max - cur);
    var g = regen(secondsElapsed, max, secondsPerEnergy);
    var filled = Math.min(room, g.usable);
    var wasted = Math.max(0, g.usable - filled);
    var fullAt = g.gained >= room && Number(secondsPerEnergy) > 0 ? cur + room === max ? room * Number(secondsPerEnergy) : null : null;
    return {
      energy: cur + filled,
      filled: filled,
      wasted: wasted,
      capped: cur + filled >= max && room > 0,
      secondsToFull: room > 0 && Number(secondsPerEnergy) > 0 ? room * Number(secondsPerEnergy) : 0
    };
  }

  function timeToFull(current, maxEnergy, secondsPerEnergy) {
    var room = Math.max(0, (Number(maxEnergy) || 0) - (Number(current) || 0));
    return { seconds: room * (Number(secondsPerEnergy) || 0), energyNeeded: room };
  }

  function playable(current, costPerMatch) {
    var c = Number(costPerMatch) || 1;
    return { matches: Math.floor((Number(current) || 0) / c), leftover: (Number(current) || 0) % c };
  }

  /* How many matches a day the natural regen alone supports. */
  function dailyCapacity(secondsPerEnergy, costPerMatch, secondsPerDay) {
    var spe = Number(secondsPerEnergy) || 0, cost = Number(costPerMatch) || 1;
    var perDay = Number(secondsPerDay) || 86400;
    if (spe <= 0) return { energyPerDay: 0, matches: 0, hoursPerMatch: 0 };
    var energyPerDay = Math.floor(perDay / spe);
    return {
      energyPerDay: energyPerDay,
      matches: Math.floor(energyPerDay / cost),
      hoursPerMatch: Number(((spe * cost) / 3600).toFixed(3))
    };
  }

  /* Refills: cost per energy unit, and cost per match bought with a refill. */
  function refill(pricePerBar, maxEnergy, costPerMatch, secondsPerEnergy) {
    var max = Number(maxEnergy) || 1, price = Number(pricePerBar) || 0;
    var perEnergy = price / max;
    var cost = Number(costPerMatch) || 1;
    var costPerMatch = perEnergy * cost;
    var secondsBought = max * (Number(secondsPerEnergy) || 0);
    var freeCostPerMatch = 0;
    return {
      costPerEnergy: Number(perEnergy.toFixed(6)),
      costPerMatch: Number(costPerMatch.toFixed(6)),
      matchesPerBar: Math.floor(max / cost),
      secondsBought: secondsBought,
      premium: costPerMatch > 0 ? Number((secondsBought / 3600).toFixed(3)) : 0,
      breakEvenHours: costPerMatch > 0 ? Number((price / costPerMatch).toFixed(3)) : 0
    };
  }

  /* Net energy over a day: regen minus what you actually spend. */
  function day(current, maxEnergy, secondsPerEnergy, costPerMatch, matches) {
    var cap = dailyCapacity(secondsPerEnergy, costPerMatch);
    var spent = (Number(matches) || 0) * (Number(costPerMatch) || 0);
    var start = Math.max(0, Number(current) || 0);
    var end = Math.min(Number(maxEnergy) || 0, start + cap.energyPerDay - spent);
    return {
      startEnergy: start,
      regen: cap.energyPerDay,
      spent: spent,
      endEnergy: Math.max(0, end),
      deficit: Math.max(0, spent - (start + cap.energyPerDay)),
      sustainable: spent <= start + cap.energyPerDay
    };
  }

  var api = { regen: regen, afterOffline: afterOffline, timeToFull: timeToFull, playable: playable, dailyCapacity: dailyCapacity, refill: refill, day: day };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Energy = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

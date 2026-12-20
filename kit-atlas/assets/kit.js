/* Kit Atlas — bill of materials cost and lead-time maths. Eng Amer Karim. */
(function (root) {
  'use strict';

  function parse(text) {
    return String(text || '').split('\n').map(function (line) {
      var p = line.trim().split('|').map(function (x) { return x.trim(); });
      if (p.length < 4) return null;
      return {
        part: p[0],
        qty: Number(p[1]) || 0,
        price: Number(p[2]) || 0,
        leadDays: Number(p[3]) || 0
      };
    }).filter(Boolean);
  }

  function lineTotal(part) {
    return Number(((Number(part.qty) || 0) * (Number(part.price) || 0)).toFixed(2));
  }

  /* Kit total, plus the share each part takes of it. */
  function total(parts) {
    var sum = parts.reduce(function (a, p) { return a + lineTotal(p); }, 0);
    return {
      sum: Number(sum.toFixed(2)),
      count: parts.length,
      units: parts.reduce(function (a, p) { return a + (Number(p.qty) || 0); }, 0)
    };
  }

  /* The kit can only start when the slowest part lands. */
  function lead(parts) {
    var max = 0, blockers = [];
    parts.forEach(function (p) {
      var l = Number(p.leadDays) || 0;
      if (l > max) { max = l; blockers = [p.part]; }
      else if (l === max && max > 0) blockers.push(p.part);
    });
    return { days: max, blockers: blockers };
  }

  /* Order by lead time so the slow parts go first. */
  function order(parts) {
    return parts.slice().sort(function (a, b) {
      if (b.leadDays !== a.leadDays) return b.leadDays - a.leadDays;
      return lineTotal(b) - lineTotal(a);
    }).map(function (p) { return { part: p.part, leadDays: p.leadDays, cost: lineTotal(p) }; });
  }

  /* Cost of money tied up while waiting, at a monthly rate. */
  function holding(parts, monthlyRatePct, days) {
    var rate = (Number(monthlyRatePct) || 0) / 100;
    var d = Number(days) || 30;
    var tied = parts.reduce(function (a, p) { return a + lineTotal(p) * ((Number(p.leadDays) || 0) / d); }, 0);
    return { tiedCost: Number((tied * rate).toFixed(2)), tiedValue: Number(tied.toFixed(2)) };
  }

  /* What a cheaper substitute saves, and what it costs in waiting. */
  function substitute(part, newPrice, newLead) {
    var oldTotal = lineTotal(part);
    var newTotal = Number(((Number(part.qty) || 0) * (Number(newPrice) || 0)).toFixed(2));
    return {
      oldTotal: oldTotal,
      newTotal: newTotal,
      saved: Number((oldTotal - newTotal).toFixed(2)),
      savedPct: oldTotal > 0 ? Number((((oldTotal - newTotal) / oldTotal) * 100).toFixed(1)) : 0,
      extraDays: (Number(newLead) || 0) - (Number(part.leadDays) || 0)
    };
  }

  /* Parts that are a big share of the kit: worth negotiating first. */
  function biggest(parts, sharePct) {
    var t = total(parts).sum || 1;
    var threshold = Number(sharePct) || 25;
    return parts.map(function (p) {
      return { part: p.part, cost: lineTotal(p), share: Number(((lineTotal(p) / t) * 100).toFixed(1)) };
    }).filter(function (p) { return p.share >= threshold; })
      .sort(function (a, b) { return b.share - a.share; });
  }

  var api = { parse: parse, lineTotal: lineTotal, total: total, lead: lead, order: order, holding: holding, substitute: substitute, biggest: biggest };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Kit = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* Contract Lab — holder concentration, transfer tax and privilege risk. Eng Amer Karim. */
(function (root) {
  'use strict';

  var BPS = 10000;

  function parseHolders(text) {
    return String(text || '').split('\n').map(function (line) {
      var p = line.trim().split('|').map(function (x) { return x.trim(); });
      if (p.length < 2) return null;
      return { holder: p[0], pct: Number(p[1]) || 0 };
    }).filter(Boolean);
  }

  /* How many holders it takes to reach a threshold of supply. */
  function reach(holders, targetPct) {
    var target = Number(targetPct) || 50;
    var sorted = holders.slice().sort(function (a, b) { return b.pct - a.pct; });
    var acc = 0, n = 0;
    for (var i = 0; i < sorted.length; i++) {
      acc += sorted[i].pct;
      n++;
      if (acc >= target) break;
    }
    return { holders: n, reachedPct: Number(acc.toFixed(2)), enough: acc >= target };
  }

  /* Top N share, the classic concentration number. */
  function topShare(holders, n) {
    var sorted = holders.slice().sort(function (a, b) { return b.pct - a.pct; });
    var sum = sorted.slice(0, Number(n) || 10).reduce(function (a, b) { return a + b.pct; }, 0);
    return { top: Number(n) || 10, pct: Number(sum.toFixed(2)) };
  }

  /* Transfer tax: what actually arrives, and what a round trip costs. */
  function transfer(amount, taxBps) {
    var a = Number(amount) || 0;
    var fee = (a * (Number(taxBps) || 0)) / BPS;
    return {
      fee: Number(fee.toFixed(6)),
      received: Number((a - fee).toFixed(6)),
      roundTrip: Number((fee + ((a - fee) * (Number(taxBps) || 0)) / BPS).toFixed(6))
    };
  }

  /* Supply: how much is left to mint. */
  function supply(minted, cap) {
    var m = Number(minted) || 0;
    var c = Number(cap) || 0;
    return {
      minted: m,
      cap: c,
      remaining: Number(Math.max(0, c - m).toFixed(2)),
      usedPct: c > 0 ? Number(((m / c) * 100).toFixed(1)) : 0,
      unlimited: c === 0
    };
  }

  /* Privileges a contract can hold; each one adds to the risk score. */
  function risk(flags) {
    var weights = { mint: 25, pause: 20, blacklist: 20, taxChange: 20, ownerBurn: 15, upgrade: 30 };
    var score = 0, active = [];
    Object.keys(weights).forEach(function (k) {
      if (flags && flags[k]) { score += weights[k]; active.push(k); }
    });
    var level = score >= 70 ? 'عالي' : (score >= 35 ? 'متوسط' : 'منخفض');
    return { score: Math.min(100, score), level: level, active: active };
  }

  /* Combined verdict from concentration, tax and privileges. */
  function verdict(holders, taxBps, flags) {
    var t = topShare(holders, 10);
    var r = risk(flags);
    var problems = [];
    if (t.pct >= 50) problems.push('أعلى ١٠ محافظ بيملكوا ' + t.pct + '%');
    if (Number(taxBps) > 500) problems.push('ضريبة تحويل أعلى من 5%');
    if (r.score >= 35) problems.push('صلاحيات خطرة: ' + r.active.join('، '));
    return { ok: problems.length === 0, problems: problems, top10: t.pct, risk: r };
  }

  var api = { parseHolders: parseHolders, reach: reach, topShare: topShare, transfer: transfer, supply: supply, risk: risk, verdict: verdict };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Contract = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

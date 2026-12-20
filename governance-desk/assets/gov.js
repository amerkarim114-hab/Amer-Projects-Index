/* Governance Desk — weighted voting with transitive delegation, quorum and tally maths. Eng Amer Karim. */
(function (root) {
  'use strict';
  function resolvePower(voters) {
    var byId = {};
    voters.forEach(function (v) { byId[v.id] = v; });
    var cycles = [];
    var power = {};
    voters.forEach(function (v) { power[v.id] = 0; });
    voters.forEach(function (v) {
      var path = [v.id];
      var cur = v, guard = 0;
      while (cur && cur.delegate && guard++ < 64) {
        var next = byId[cur.delegate];
        if (!next) break;
        if (path.indexOf(next.id) >= 0) { cycles.push(path.concat(next.id)); return; }
        path.push(next.id);
        cur = next;
      }
      power[cur ? cur.id : v.id] += v.weight;
    });
    var seen = {};
    var unique = cycles.filter(function (c) {
      var key = Array.from(new Set(c)).sort().join('|');
      if (seen[key]) return false;
      seen[key] = 1; return true;
    });
    return { power: power, cycles: unique };
  }
  function tally(voters, options, votes, opts) {
    var o = opts || {};
    var res = resolvePower(voters);
    var totalWeight = voters.reduce(function (a, v) { return a + v.weight; }, 0);
    var counts = {};
    options.forEach(function (opt) { counts[opt] = 0; });
    var cast = 0;
    Object.keys(votes).forEach(function (voterId) {
      var choice = votes[voterId];
      if (!(choice in counts)) return;
      var w = res.power[voterId] || 0;
      if (!w) return;
      counts[choice] += w;
      cast += w;
    });
    var quorumPct = o.quorumPct == null ? 40 : o.quorumPct;
    var passPct = o.passPct == null ? 50 : o.passPct;
    var ranked = Object.keys(counts).map(function (k) { return { option: k, weight: Number(counts[k].toFixed(4)) }; })
      .sort(function (a, b) { return b.weight - a.weight; });
    var top = ranked[0] || { option: null, weight: 0 };
    var turnout = totalWeight ? (cast / totalWeight) * 100 : 0;
    var share = cast ? (top.weight / cast) * 100 : 0;
    return {
      counts: ranked, totalWeight: Number(totalWeight.toFixed(4)), castWeight: Number(cast.toFixed(4)),
      turnoutPct: Number(turnout.toFixed(2)), quorumPct: quorumPct, quorumMet: turnout >= quorumPct,
      passPct: passPct, topSharePct: Number(share.toFixed(2)),
      passed: turnout >= quorumPct && share > passPct, winner: top.option,
      cycles: res.cycles, power: res.power
    };
  }
  function parseVoters(text) {
    var voters = [], errors = [];
    String(text || '').split('\n').forEach(function (line, i) {
      var l = line.trim();
      if (!l) return;
      if (i === 0 && /id/i.test(l) && /weight/i.test(l)) return;
      var p = l.split(/[,\t;]/).map(function (s) { return s.trim(); });
      if (p.length < 2) { errors.push({ line: i + 1, reason: 'needs id,weight[,delegate]' }); return; }
      var weight = Number(p[1]);
      if (!p[0]) { errors.push({ line: i + 1, reason: 'empty id' }); return; }
      if (!isFinite(weight) || weight < 0) { errors.push({ line: i + 1, reason: 'weight must be a number >= 0' }); return; }
      voters.push({ id: p[0], weight: weight, delegate: p[2] || null });
    });
    var ids = {};
    voters.forEach(function (v) { ids[v.id] = (ids[v.id] || 0) + 1; });
    Object.keys(ids).forEach(function (k) { if (ids[k] > 1) errors.push({ reason: 'duplicate voter ' + k }); });
    return { voters: voters, errors: errors };
  }
  function parseVotes(text) {
    var votes = {};
    String(text || '').split('\n').forEach(function (line) {
      var l = line.trim();
      if (!l) return;
      var p = l.split(/[,\t;]/).map(function (s) { return s.trim(); });
      if (p.length >= 2) votes[p[0]] = p[1];
    });
    return votes;
  }
  var SAMPLE_VOTERS = [
    'id,weight,delegate',
    'whale-a,500,', 'whale-b,300,', 'holder-1,120,whale-a', 'holder-2,90,whale-a',
    'holder-3,80,whale-b', 'holder-4,60,holder-1', 'holder-5,40,', 'delegate-x,150,whale-b'
  ].join('\n');
  var SAMPLE_VOTES = 'whale-a,yes\nwhale-b,no\nholder-5,yes';
  var api = { resolvePower: resolvePower, tally: tally, parseVoters: parseVoters, parseVotes: parseVotes, SAMPLE_VOTERS: SAMPLE_VOTERS, SAMPLE_VOTES: SAMPLE_VOTES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Gov = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

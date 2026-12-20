/* AppDeck — suite versions, update payloads and rollout maths. Eng Amer Karim. */
(function (root) {
  'use strict';
  function parse(v) {
    var m = String(v || '').trim().replace(/^v/i, '').split('-')[0].split('.');
    return [Number(m[0]) || 0, Number(m[1]) || 0, Number(m[2]) || 0];
  }
  function compare(a, b) {
    var x = parse(a), y = parse(b);
    for (var i = 0; i < 3; i++) {
      if (x[i] > y[i]) return 1;
      if (x[i] < y[i]) return -1;
    }
    return 0;
  }
  function behind(rows) {
    return rows.filter(function (r) { return compare(r.installed, r.latest) < 0; }).map(function (r) {
      var a = parse(r.installed), b = parse(r.latest);
      var majors = b[0] - a[0];
      return { app: r.app, installed: r.installed, latest: r.latest, majorBehind: majors > 0, gap: majors > 0 ? 'major' : (b[1] - a[1] > 0 ? 'minor' : 'patch') };
    });
  }
  function payload(rows) {
    var names = behind(rows).map(function (b) { return b.app; });
    var bytes = rows.filter(function (r) { return names.indexOf(r.app) !== -1; })
      .reduce(function (a, r) { return a + (Number(r.deltaKb) || 0) * 1000; }, 0);
    return { apps: names.length, bytes: bytes, mb: Number((bytes / 1e6).toFixed(2)), majors: behind(rows).filter(function (b) { return b.majorBehind; }).length };
  }
  function downloadTime(bytes, mbits) {
    var bits = (Number(bytes) || 0) * 8;
    var rate = (Number(mbits) || 0) * 1e6;
    var seconds = rate > 0 ? bits / rate : 0;
    return { seconds: Number(seconds.toFixed(1)), minutes: Number((seconds / 60).toFixed(2)), at10: Number((bits / 10e6).toFixed(1)) };
  }
  function rollout(users, waves, firstPct) {
    var u = Number(users) || 0;
    var n = Math.max(1, Number(waves) || 1);
    var pct = Number(firstPct) || 1;
    var out = [], cumulative = 0;
    for (var i = 0; i < n; i++) {
      var p = Math.min(100, pct * Math.pow(2, i));
      var reach = Math.round((u * p) / 100);
      cumulative = reach;
      out.push({ wave: i + 1, pct: p, users: reach, remaining: Math.max(0, u - reach) });
      if (p >= 100) break;
    }
    return { waves: out, finalPct: out[out.length - 1].pct, covered: cumulative };
  }
  function disk(freeGB, payloadMB, keepOld) {
    var free = (Number(freeGB) || 0) * 1000;
    var need = Number(payloadMB) || 0;
    var after = free - need + (keepOld ? 0 : need * 0.6);
    return { enough: free >= need, afterMB: Number(after.toFixed(0)), needsMB: Number(need.toFixed(0)), shortageMB: Number(Math.max(0, need - free).toFixed(0)) };
  }
  var api = { parse: parse, compare: compare, behind: behind, payload: payload, downloadTime: downloadTime, rollout: rollout, disk: disk };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Deck = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

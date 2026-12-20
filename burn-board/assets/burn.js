/* Burn Board — burn-event analytics: rates, rolling averages, projections. Eng Amer Karim. */
(function (root) {
  'use strict';
  var DAY = 86400000;

  function parseEvents(text) {
    var rows = [], errors = [], seen = {};
    String(text || '').split('\n').forEach(function (line, i) {
      var l = line.trim();
      if (!l) return;
      if (i === 0 && /date/i.test(l) && /amount/i.test(l)) return;
      var parts = l.split(/[,\t;]/).map(function (s) { return s.trim(); });
      if (parts.length < 2) { errors.push({ line: i + 1, reason: 'needs date,amount' }); return; }
      var t = Date.parse(parts[0]);
      if (isNaN(t)) { errors.push({ line: i + 1, reason: 'date not understood' }); return; }
      var amount = Number(parts[1]);
      if (!isFinite(amount) || amount <= 0) { errors.push({ line: i + 1, reason: 'amount must be a positive number' }); return; }
      var sig = parts[2] || '';
      var key = sig || (t + ':' + amount);
      if (seen[key]) { errors.push({ line: i + 1, reason: 'duplicate event' }); return; }
      seen[key] = 1;
      rows.push({ date: new Date(t), amount: amount, signature: sig, label: parts[3] || '' });
    });
    rows.sort(function (a, b) { return a.date - b.date; });
    return { events: rows, errors: errors };
  }

  function analyze(events, opts) {
    var o = opts || {};
    var supply = Number(o.supply) || 0;
    var out = { count: events.length, total: 0, series: [], stats: {} };
    if (!events.length) return out;
    var running = 0;
    events.forEach(function (e) {
      running += e.amount;
      out.series.push({ date: e.date.toISOString().slice(0, 10), t: e.date.getTime(), amount: e.amount, cumulative: running });
    });
    out.total = running;
    var first = events[0].date.getTime(), last = events[events.length - 1].date.getTime();
    var spanDays = Math.max(1, (last - first) / DAY);
    var perDay = running / spanDays;

    /* last 7 and 30 days relative to the newest event, not to today, so a stale
       dataset does not read as zero activity. */
    var since7 = events.filter(function (e) { return (last - e.date.getTime()) / DAY <= 7; });
    var since30 = events.filter(function (e) { return (last - e.date.getTime()) / DAY <= 30; });
    var sum = function (a) { return a.reduce(function (x, e) { return x + e.amount; }, 0); };
    var rate7 = sum(since7) / 7, rate30 = sum(since30) / 30;

    var gaps = [];
    for (var i = 1; i < events.length; i++) gaps.push((events[i].date - events[i - 1].date) / DAY);
    var avgGap = gaps.length ? gaps.reduce(function (a, b) { return a + b; }, 0) / gaps.length : 0;
    var biggest = events.reduce(function (a, e) { return e.amount > a.amount ? e : a; }, events[0]);

    out.stats = {
      total: running,
      count: events.length,
      spanDays: Number(spanDays.toFixed(1)),
      perDay: Number(perDay.toFixed(2)),
      perHour: Number((perDay / 24).toFixed(4)),
      rate7: Number(rate7.toFixed(2)),
      rate30: Number(rate30.toFixed(2)),
      avgGapDays: Number(avgGap.toFixed(2)),
      biggest: { amount: biggest.amount, date: biggest.date.toISOString().slice(0, 10) },
      pctOfSupply: supply ? Number(((running / supply) * 100).toFixed(3)) : 0,
      events7: since7.length,
      events30: since30.length,
      daysToBurn1pct: supply && rate30 > 0 ? Number(((supply * 0.01) / rate30).toFixed(1)) : null,
      first: events[0].date.toISOString().slice(0, 10),
      last: events[events.length - 1].date.toISOString().slice(0, 10)
    };
    return out;
  }

  function project(analysis, days, rateKey) {
    var rate = analysis.stats[rateKey || 'rate30'] || 0;
    var out = [];
    for (var d = 0; d <= days; d += Math.max(1, Math.round(days / 12))) {
      out.push({ day: d, cumulative: Number((analysis.total + rate * d).toFixed(2)) });
    }
    return out;
  }

  var SAMPLE = [
    'date,amount,signature,label',
    '2026-10-02,125000,sig-a1,إحراق أول الشهر',
    '2026-10-09,98000,sig-a2,',
    '2026-10-16,141000,sig-a3,',
    '2026-10-23,87000,sig-a4,',
    '2026-10-30,156000,sig-a5,نهاية الشهر',
    '2026-11-06,112000,sig-b1,',
    '2026-11-13,134500,sig-b2,',
    '2026-11-20,99500,sig-b3,',
    '2026-11-27,168000,sig-b4,',
    '2026-12-04,121000,sig-c1,',
    '2026-12-11,143500,sig-c2,',
    '2026-12-18,187000,sig-c3,الأسبوع الحالي'
  ].join('\n');

  var api = { parseEvents: parseEvents, analyze: analyze, project: project, SAMPLE: SAMPLE };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Burn = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

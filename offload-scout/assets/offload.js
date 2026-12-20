/* Offload Scout — parse daily offload rows, aggregate, trend, anomalies, upsert diff. Eng Amer Karim. */
(function (root) {
  'use strict';
  var DAY = 86400000;

  function parse(text) {
    var rows = [], errors = [], seen = {};
    String(text || '').split('\n').forEach(function (line, i) {
      var l = line.trim();
      if (!l) return;
      if (i === 0 && /date/i.test(l)) return;
      var p = l.split(/[,\t;]/).map(function (s) { return s.trim(); });
      if (p.length < 3) { errors.push({ line: i + 1, reason: 'needs date,device,offload_gb' }); return; }
      var t = Date.parse(p[0]);
      if (isNaN(t)) { errors.push({ line: i + 1, reason: 'bad date' }); return; }
      var device = p[1];
      if (!device) { errors.push({ line: i + 1, reason: 'empty device' }); return; }
      var gb = Number(p[2]);
      if (!isFinite(gb) || gb < 0) { errors.push({ line: i + 1, reason: 'offload must be a number >= 0' }); return; }
      var iso = new Date(t).toISOString().slice(0, 10);
      var key = iso + '|' + device;
      if (seen[key]) { errors.push({ line: i + 1, reason: 'duplicate row for ' + key }); return; }
      seen[key] = 1;
      rows.push({ date: iso, t: t, device: device, gb: gb });
    });
    rows.sort(function (a, b) { return a.t - b.t; });
    return { rows: rows, errors: errors };
  }

  function linreg(points) {
    var n = points.length;
    if (n < 2) return { slope: 0, intercept: points[0] ? points[0].y : 0, r2: 0 };
    var sx = 0, sy = 0, sxx = 0, sxy = 0, syy = 0;
    points.forEach(function (p) { sx += p.x; sy += p.y; sxx += p.x * p.x; sxy += p.x * p.y; syy += p.y * p.y; });
    var denom = n * sxx - sx * sx;
    var slope = denom ? (n * sxy - sx * sy) / denom : 0;
    var intercept = (sy - slope * sx) / n;
    var ssTot = syy - (sy * sy) / n;
    var ssRes = 0;
    points.forEach(function (p) { var e = p.y - (slope * p.x + intercept); ssRes += e * e; });
    return { slope: slope, intercept: intercept, r2: ssTot ? Number((1 - ssRes / ssTot).toFixed(3)) : 0 };
  }

  function analyze(rows) {
    var byDevice = {};
    rows.forEach(function (r) { (byDevice[r.device] = byDevice[r.device] || []).push(r); });
    var devices = Object.keys(byDevice).map(function (d) {
      var list = byDevice[d];
      var total = list.reduce(function (a, r) { return a + r.gb; }, 0);
      var days = list.length;
      var mean = total / days;
      var variance = list.reduce(function (a, r) { return a + Math.pow(r.gb - mean, 2); }, 0) / Math.max(1, days);
      var sd = Math.sqrt(variance);
      var x0 = list[0].t;
      var reg = linreg(list.map(function (r) { return { x: (r.t - x0) / DAY, y: r.gb }; }));
      return {
        device: d, rows: days, total: Number(total.toFixed(3)),
        mean: Number(mean.toFixed(3)), sd: Number(sd.toFixed(3)),
        max: Number(Math.max.apply(null, list.map(function (r) { return r.gb; })).toFixed(3)),
        min: Number(Math.min.apply(null, list.map(function (r) { return r.gb; })).toFixed(3)),
        slopePerDay: Number(reg.slope.toFixed(4)), r2: reg.r2,
        first: list[0].date, last: list[days - 1].date
      };
    }).sort(function (a, b) { return b.total - a.total; });

    var anomalies = [];
    devices.forEach(function (d) {
      if (d.sd === 0) return;
      byDevice[d.device].forEach(function (r) {
        var z = (r.gb - d.mean) / d.sd;
        if (Math.abs(z) >= 2) anomalies.push({ device: d.device, date: r.date, gb: r.gb, z: Number(z.toFixed(2)) });
      });
    });

    var dates = Array.from(new Set(rows.map(function (r) { return r.date; }))).sort();
    var gaps = [];
    for (var i = 1; i < dates.length; i++) {
      var diffd = (Date.parse(dates[i]) - Date.parse(dates[i - 1])) / DAY;
      if (diffd > 1) gaps.push({ after: dates[i - 1], before: dates[i], missingDays: diffd - 1 });
    }
    var total = rows.reduce(function (a, r) { return a + r.gb; }, 0);
    return {
      devices: devices,
      anomalies: anomalies.sort(function (a, b) { return Math.abs(b.z) - Math.abs(a.z); }),
      gaps: gaps,
      stats: {
        rows: rows.length, devices: devices.length, days: dates.length,
        total: Number(total.toFixed(3)),
        avgPerRow: rows.length ? Number((total / rows.length).toFixed(3)) : 0,
        first: dates[0] || null, last: dates[dates.length - 1] || null,
        missingDays: gaps.reduce(function (a, g) { return a + g.missingDays; }, 0),
        anomalies: anomalies.length
      }
    };
  }

  function diff(previous, incoming) {
    var key = function (r) { return r.date + '|' + r.device; };
    var prev = {};
    (previous || []).forEach(function (r) { prev[key(r)] = r; });
    var out = { inserted: [], updated: [], unchanged: 0 };
    (incoming || []).forEach(function (r) {
      var old = prev[key(r)];
      if (!old) out.inserted.push(r);
      else if (Number(old.gb) !== Number(r.gb)) out.updated.push({ date: r.date, device: r.device, from: Number(old.gb), to: Number(r.gb) });
      else out.unchanged++;
    });
    return out;
  }

  var SAMPLE = [
    'date,device,offload_gb',
    '2026-12-08,AK-Base-01,12.4', '2026-12-08,AK-Relay-02,4.1',
    '2026-12-09,AK-Base-01,13.2', '2026-12-09,AK-Relay-02,4.4',
    '2026-12-10,AK-Base-01,11.9', '2026-12-10,AK-Relay-02,31.8',
    '2026-12-11,AK-Base-01,12.8', '2026-12-11,AK-Relay-02,4.2',
    '2026-12-12,AK-Base-01,14.1', '2026-12-12,AK-Relay-02,4.6',
    '2026-12-15,AK-Base-01,13.6', '2026-12-15,AK-Relay-02,4.9'
  ].join('\n');

  var api = { parse: parse, analyze: analyze, diff: diff, linreg: linreg, SAMPLE: SAMPLE };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Offload = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

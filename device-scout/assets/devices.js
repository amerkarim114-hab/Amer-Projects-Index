/* Device Scout — parent/child rollups, share, concentration (HHI), daily completeness. Eng Amer Karim. */
(function (root) {
  'use strict';
  function parse(text) {
    var rows = [], errors = [], seen = {};
    String(text || '').split('\n').forEach(function (line, i) {
      var l = line.trim();
      if (!l) return;
      if (i === 0 && /date/i.test(l)) return;
      var p = l.split(/[,\t;]/).map(function (s) { return s.trim(); });
      if (p.length < 4) { errors.push({ line: i + 1, reason: 'needs date,parent,device,gb' }); return; }
      var t = Date.parse(p[0]);
      if (isNaN(t)) { errors.push({ line: i + 1, reason: 'bad date' }); return; }
      var parent = p[1], device = p[2], gb = Number(p[3]);
      if (!parent || !device) { errors.push({ line: i + 1, reason: 'empty parent or device' }); return; }
      if (!isFinite(gb) || gb < 0) { errors.push({ line: i + 1, reason: 'gb must be a number >= 0' }); return; }
      var iso = new Date(t).toISOString().slice(0, 10);
      var key = iso + '|' + device;
      if (seen[key]) { errors.push({ line: i + 1, reason: 'duplicate for ' + key }); return; }
      seen[key] = 1;
      rows.push({ date: iso, t: t, parent: parent, device: device, gb: gb });
    });
    rows.sort(function (a, b) { return a.t - b.t; });
    return { rows: rows, errors: errors };
  }
  function hhi(values) {
    var total = values.reduce(function (a, b) { return a + b; }, 0);
    if (!total) return 0;
    return Math.round(values.reduce(function (a, v) { return a + Math.pow(v / total, 2); }, 0) * 10000);
  }
  function analyze(rows) {
    var byParent = {}, byDevice = {}, dates = {};
    rows.forEach(function (r) {
      byParent[r.parent] = (byParent[r.parent] || 0) + r.gb;
      var dk = r.parent + '|' + r.device;
      byDevice[dk] = byDevice[dk] || { parent: r.parent, device: r.device, total: 0, days: 0 };
      byDevice[dk].total += r.gb; byDevice[dk].days++;
      dates[r.date] = 1;
    });
    var dateList = Object.keys(dates).sort();
    var grand = rows.reduce(function (a, r) { return a + r.gb; }, 0);
    var parents = Object.keys(byParent).map(function (p) {
      var devices = Object.keys(byDevice).filter(function (k) { return byDevice[k].parent === p; })
        .map(function (k) { return byDevice[k]; }).sort(function (a, b) { return b.total - a.total; });
      var vals = devices.map(function (d) { return d.total; });
      return {
        parent: p, total: Number(byParent[p].toFixed(3)),
        shareOfAll: grand ? Number(((byParent[p] / grand) * 100).toFixed(2)) : 0,
        devices: devices.map(function (d) {
          return { device: d.device, total: Number(d.total.toFixed(3)), days: d.days,
            shareOfParent: byParent[p] ? Number(((d.total / byParent[p]) * 100).toFixed(2)) : 0,
            perDay: d.days ? Number((d.total / d.days).toFixed(3)) : 0 };
        }),
        hhi: hhi(vals),
        topDeviceShare: vals.length ? Number(((Math.max.apply(null, vals) / byParent[p]) * 100).toFixed(2)) : 0
      };
    }).sort(function (a, b) { return b.total - a.total; });
    var perDay = dateList.map(function (d) {
      var todays = rows.filter(function (r) { return r.date === d; });
      return { date: d, reports: todays.length, gb: Number(todays.reduce(function (a, r) { return a + r.gb; }, 0).toFixed(3)) };
    });
    var deviceCount = Object.keys(byDevice).length;
    var expected = deviceCount * dateList.length;
    return {
      parents: parents, perDay: perDay,
      stats: {
        rows: rows.length, parents: parents.length, devices: deviceCount, days: dateList.length,
        total: Number(grand.toFixed(3)),
        first: dateList[0] || null, last: dateList[dateList.length - 1] || null,
        expectedReports: expected,
        completeness: expected ? Number(((rows.length / expected) * 100).toFixed(1)) : 0,
        topParent: parents[0] ? parents[0].parent : null,
        concentration: parents.length ? hhi(parents.map(function (p) { return p.total; })) : 0
      }
    };
  }
  var SAMPLE = [
    'date,parent,device,gb',
    '2026-12-08,HUB-Cairo,AK-Base-01,12.4', '2026-12-08,HUB-Cairo,AK-Relay-02,4.1', '2026-12-08,HUB-Giza,AK-Edge-07,7.8',
    '2026-12-09,HUB-Cairo,AK-Base-01,13.2', '2026-12-09,HUB-Cairo,AK-Relay-02,4.4', '2026-12-09,HUB-Giza,AK-Edge-07,8.1',
    '2026-12-10,HUB-Cairo,AK-Base-01,11.9', '2026-12-10,HUB-Cairo,AK-Relay-02,31.8', '2026-12-10,HUB-Giza,AK-Edge-07,7.9',
    '2026-12-11,HUB-Cairo,AK-Base-01,12.8', '2026-12-11,HUB-Cairo,AK-Relay-02,4.2', '2026-12-11,HUB-Giza,AK-Edge-07,22.5',
    '2026-12-12,HUB-Cairo,AK-Base-01,14.1', '2026-12-12,HUB-Giza,AK-Edge-07,8.4'
  ].join('\n');
  var api = { parse: parse, analyze: analyze, hhi: hhi, SAMPLE: SAMPLE };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Devices = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

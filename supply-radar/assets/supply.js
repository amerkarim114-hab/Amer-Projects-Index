/* Supply Radar — circulating-supply model: emissions with halvings, vesting cliffs, burns. Eng Amer Karim. */
(function (root) {
  'use strict';
  function addMonths(dateISO, n) {
    var d = new Date(dateISO);
    var day = d.getUTCDate();
    d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth() + Math.round(n));
    var last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
    d.setUTCDate(Math.min(day, last));
    return d.toISOString().slice(0, 10);
  }
  function emittedBy(model, monthIndex) {
    if (monthIndex <= 0) return 0;
    var per = model.emissionPerMonth, half = model.halvingMonths, total = 0, era = 0, left = monthIndex;
    while (left > 0) {
      var take = Math.min(left, half);
      total += take * (per / Math.pow(2, era));
      left -= take; era++;
    }
    return total;
  }
  function nextHalvingMonth(model, monthIndex) {
    if (!(model.halvingMonths > 0)) return null;
    return (Math.floor(monthIndex / model.halvingMonths) + 1) * model.halvingMonths;
  }
  function vested(bucket, monthIndex) {
    if (monthIndex < bucket.cliffMonths) return 0;
    if (!(bucket.durationMonths > 0)) return bucket.amount;
    return bucket.amount * Math.min(1, (monthIndex - bucket.cliffMonths) / bucket.durationMonths);
  }
  function burnsBy(model, monthIndex) {
    return (model.burns || []).reduce(function (a, b) { return a + (b.month <= monthIndex ? b.amount : 0); }, 0);
  }
  function round(n, d) { var f = Math.pow(10, d == null ? 4 : d); return Math.round(n * f) / f; }
  function snapshot(model, monthIndex) {
    var float = model.initialFloat || 0;
    var emission = emittedBy(model, monthIndex);
    var vesting = (model.buckets || []).reduce(function (a, b) { return a + vested(b, monthIndex); }, 0);
    var burned = burnsBy(model, monthIndex);
    var circulating = Math.max(0, float + emission + vesting - burned);
    var max = model.maxSupply || 0;
    return {
      month: monthIndex, date: addMonths(model.genesis, monthIndex),
      emission: round(emission), vesting: round(vesting), burned: round(burned),
      circulating: round(circulating),
      pctOfMax: max ? round((circulating / max) * 100, 2) : 0,
      locked: round(Math.max(0, max - circulating))
    };
  }
  function series(model, months) {
    var out = [];
    for (var m = 0; m <= months; m++) out.push(snapshot(model, m));
    return out;
  }
  function analyze(model, months) {
    var s = series(model, months);
    var last = s[s.length - 1], first = s[0];
    var max = model.maxSupply || 0;
    var m1 = s.length > 1 ? last.circulating - s[s.length - 2].circulating : 0;
    var nh = nextHalvingMonth(model, months);
    return {
      series: s, now: last, firstMonth: first,
      nextHalving: nh == null ? null : { month: nh, date: addMonths(model.genesis, nh), era: Math.floor(nh / model.halvingMonths) + 1 },
      monthlyInflationPct: last.circulating ? round((m1 / last.circulating) * 100, 3) : 0,
      growthPct: first.circulating ? round(((last.circulating - first.circulating) / first.circulating) * 100, 1) : 0,
      fullyDiluted: max,
      floatPctOfMax: max ? round((last.circulating / max) * 100, 2) : 0
    };
  }
  function toCsv(rows) {
    var head = 'month,date,emission,vesting,burned,circulating,pct_of_max,locked';
    return head + '\n' + rows.map(function (r) {
      return [r.month, r.date, r.emission, r.vesting, r.burned, r.circulating, r.pctOfMax, r.locked].join(',');
    }).join('\n');
  }
  var DEFAULT_MODEL = {
    name: 'AK Token', genesis: '2024-01-01', maxSupply: 1000000000,
    initialFloat: 120000000, emissionPerMonth: 5000000, halvingMonths: 24,
    buckets: [
      { name: 'فريق', amount: 150000000, cliffMonths: 12, durationMonths: 36 },
      { name: 'مستثمرين', amount: 200000000, cliffMonths: 6, durationMonths: 24 },
      { name: 'خزينة', amount: 130000000, cliffMonths: 0, durationMonths: 60 }
    ],
    burns: [
      { month: 12, amount: 8000000, label: 'إحراق أول سنة' },
      { month: 24, amount: 15000000, label: 'إحراق تانية سنة' }
    ]
  };
  var api = { addMonths: addMonths, emittedBy: emittedBy, vested: vested, snapshot: snapshot, series: series, analyze: analyze, toCsv: toCsv, nextHalvingMonth: nextHalvingMonth, DEFAULT_MODEL: DEFAULT_MODEL };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Supply = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

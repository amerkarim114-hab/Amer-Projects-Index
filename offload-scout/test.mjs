import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const O = require('./assets/offload.js');
let fails = 0;
const ck = (n, c, x) => { if (!c) { fails++; console.log('FAIL', n, x === undefined ? '' : JSON.stringify(x)); } };

const p = O.parse(O.SAMPLE);
ck('rows', p.rows.length === 12, p.rows.length);
ck('no errors', p.errors.length === 0, p.errors);
const dup = O.parse('2026-01-01,A,1\n2026-01-01,A,2\n2026-01-02,B,x');
ck('duplicate flagged', dup.errors.some(e => /duplicate/.test(e.reason)), dup.errors);
ck('bad gb flagged', dup.errors.some(e => /number/.test(e.reason)), dup.errors);

const a = O.analyze(p.rows);
ck('2 devices', a.stats.devices === 2, a.stats.devices);
ck('6 days', a.stats.days === 6, a.stats.days);
ck('total 132', a.stats.total === 132, a.stats.total);
ck('gap detected', a.gaps.length === 1 && a.gaps[0].missingDays === 2, a.gaps);
ck('missing days', a.stats.missingDays === 2, a.stats.missingDays);
ck('anomaly on relay', a.anomalies.length >= 1 && a.anomalies[0].device === 'AK-Relay-02', a.anomalies);
ck('anomaly z', Math.abs(a.anomalies[0].z) >= 2, a.anomalies[0]);
ck('relay total 54', a.devices.filter(d => d.device === 'AK-Relay-02')[0].total === 54, a.devices);
ck('base slope positive', a.devices.filter(d => d.device === 'AK-Base-01')[0].slopePerDay > 0, a.devices);

const d = O.diff(p.rows, [
  { date: '2026-12-08', device: 'AK-Base-01', gb: 12.4 },
  { date: '2026-12-09', device: 'AK-Base-01', gb: 20 },
  { date: '2026-12-16', device: 'AK-Base-01', gb: 9 }
]);
ck('diff inserted', d.inserted.length === 1, d.inserted);
ck('diff updated', d.updated.length === 1 && d.updated[0].from === 13.2 && d.updated[0].to === 20, d.updated);
ck('diff unchanged', d.unchanged === 1, d.unchanged);

const reg = O.linreg([{x:0,y:1},{x:1,y:3},{x:2,y:5}]);
ck('linreg slope 2', reg.slope === 2, reg.slope);
ck('linreg r2 1', reg.r2 === 1, reg.r2);

console.log('rows', a.stats.rows, 'devices', a.stats.devices, 'total', a.stats.total, 'anomalies', a.anomalies.length, 'missing', a.stats.missingDays);
console.log(fails === 0 ? 'OK' : 'FAILURES ' + fails);
process.exit(fails === 0 ? 0 : 1);

import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const D = require('./assets/deck.js');
let fails = 0;
const ck = (n, c, x) => { if (!c) { fails++; console.log('FAIL', n, x === undefined ? '' : JSON.stringify(x)); } };
ck('parse v1.2.3', D.parse('v1.2.3').join('.') === '1.2.3', D.parse('v1.2.3'));
ck('parse suffix', D.parse('2.0.0-beta.1').join('.') === '2.0.0', D.parse('2.0.0-beta.1'));
ck('equal', D.compare('1.2.3', '1.2.3') === 0);
ck('newer', D.compare('1.3.0', '1.2.9') === 1);
ck('older', D.compare('1.2.3', '2.0.0') === -1);
const rows = [
  { app: 'Photo', installed: '1.2.0', latest: '1.3.0', deltaKb: 20000 },
  { app: 'Film', installed: '2.0.0', latest: '3.0.0', deltaKb: 60000 },
  { app: 'Sound', installed: '1.0.0', latest: '1.0.0', deltaKb: 10000 }
];
const b = D.behind(rows);
ck('2 behind', b.length === 2, b);
ck('film major', b[1].gap === 'major', b[1]);
ck('photo minor', b[0].gap === 'minor', b[0]);
const p = D.payload(rows);
ck('apps 2', p.apps === 2, p);
ck('mb 80', p.mb === 80, p);
ck('majors 1', p.majors === 1, p);
const t = D.downloadTime(80000000, 50);
ck('12.8s', t.seconds === 12.8, t);
ck('0.21 min', t.minutes === 0.21, t);
ck('at10 64s', t.at10 === 64, t);
const r = D.rollout(1000, 4, 5);
ck('4 waves', r.waves.length === 4, r.waves);
ck('wave1 50', r.waves[0].users === 50, r.waves[0]);
ck('wave3 200', r.waves[2].users === 200, r.waves[2]);
ck('final pct 40', r.finalPct === 40, r.finalPct);
const r2 = D.rollout(500, 3, 60);
ck('caps at 100', r2.waves.length === 2 && r2.waves[1].pct === 100, r2.waves);
ck('covered 500', r2.covered === 500, r2.covered);
const k = D.disk(0.1, 80, false);
ck('enough', k.enough === true, k);
ck('after 68', k.afterMB === 68, k);
const k2 = D.disk(0.05, 80, true);
ck('not enough', k2.enough === false, k2);
ck('shortage 30', k2.shortageMB === 30, k2);
console.log('payload', p.mb + 'MB', 'download', t.seconds + 's', 'rollout final', r.finalPct + '%', 'disk after', k.afterMB + 'MB');
console.log(fails === 0 ? 'OK' : 'FAILURES ' + fails);
process.exit(fails === 0 ? 0 : 1);

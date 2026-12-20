import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const R = require('./assets/rewards.js');
let fails = 0;
const ck = (n, c, x) => { if (!c) { fails++; console.log('FAIL', n, x === undefined ? '' : JSON.stringify(x)); } };

// weight = 1 + witnesses, capped
ck('w 5', R.weight(5, 14) === 6, R.weight(5, 14));
ck('w capped', R.weight(20, 14) === 15, R.weight(20, 14));
ck('w negative', R.weight(-3, 14) === 1, R.weight(-3, 14));

// split 100 over equal weights = 25 each
const s = R.split(100, [1, 1, 1, 1]);
ck('4x25', s.every(v => Math.abs(v - 25) < 1e-9), s);
ck('sum 100', Math.abs(s.reduce((a, b) => a + b, 0) - 100) < 1e-9, s);

// own 5 witnesses -> weight 6; others 1 and 2 witnesses -> 2 and 3; total 11
// own share 6/11 of 1100 = 600
const h = R.hotspot(1100, 5, [1, 2]);
ck('weight 6', h.weight === 6, h);
ck('network 11', h.networkWeight === 11, h);
ck('reward 600', Math.abs(h.reward - 600) < 1e-6, h.reward);
ck('share .545455', Math.abs(h.share - 0.545455) < 1e-6, h.share);

// projection: 3.5 per epoch, 24 epochs/day, 30 days, price 2 -> 84/day, 2520 total, 168/day usd
const p = R.project(3.5, 24, 30, 2);
ck('perDay 84', p.perDay === 84, p);
ck('total 2520', p.total === 2520, p);
ck('usdPerDay 168', p.usdPerDay === 168, p);
ck('usdTotal 5040', p.usdTotal === 5040, p);

// dilution: adding one 0-witness hotspot (weight 1) to network of 11 -> 12
const d = R.dilution(1100, 5, [1, 2]);
ck('before 600', Math.abs(d.before - 600) < 1e-6, d);
ck('after 550', Math.abs(d.after - 550) < 1e-6, d);
ck('drop 50', Math.abs(d.drop - 50) < 1e-6, d);
ck('dropPct 8.333', Math.abs(d.dropPct - 8.333) < 0.001, d);

// witness value: 6/11 -> 7/12 of 1100 = 641.6667, gain 41.6667
const wv = R.witnessValue(1100, 5, [1, 2]);
ck('gain 41.6667', Math.abs(wv.gain - 41.6667) < 0.001, wv);
ck('not at cap', wv.atCap === false, wv);
const wc = R.witnessValue(1100, 14, [1, 2]);
ck('at cap true', wc.atCap === true, wc);

// empty network
ck('empty split', R.split(100, []).length === 0);
ck('zero weights', R.split(100, [0, 0]).every(v => v === 0));

console.log('own reward', h.reward, 'share', h.share, 'dilution', d.drop, 'witness gain', wv.gain);
console.log(fails === 0 ? 'OK' : 'FAILURES ' + fails);
process.exit(fails === 0 ? 0 : 1);

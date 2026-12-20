import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const C = require('./assets/contract.js');
let fails = 0;
const ck = (n, c, x) => { if (!c) { fails++; console.log('FAIL', n, x === undefined ? '' : JSON.stringify(x)); } };

const holders = C.parseHolders('whale | 30\nteam | 20\nretail1 | 12\nretail2 | 8\nretail3 | 5\n');
ck('5 holders', holders.length === 5, holders.length);
ck('whale 30', holders[0].pct === 30, holders[0]);

// reach 50%: 30 + 20 = 50 -> 2 holders
const r = C.reach(holders, 50);
ck('2 holders', r.holders === 2, r);
ck('exactly 50', r.reachedPct === 50, r);
ck('enough', r.enough === true, r);
// reach 60% needs a third
ck('3 for 60', C.reach(holders, 60).holders === 3, C.reach(holders, 60));

// top 3 share = 30 + 20 + 12 = 62
ck('top3 62', C.topShare(holders, 3).pct === 62, C.topShare(holders, 3));
// top 10 (only 5 exist) = 75
ck('top10 75', C.topShare(holders, 10).pct === 75, C.topShare(holders, 10));

// transfer: 1000 at 500 bps (5%) -> fee 50, received 950
const t = C.transfer(1000, 500);
ck('fee 50', t.fee === 50, t);
ck('received 950', t.received === 950, t);
// round trip: second hop takes 5% of 950 = 47.5, so total lost = 97.5
ck('round trip 97.5', t.roundTrip === 97.5, t);

// supply: minted 700 of 1000 -> 300 left, 70% used
const s = C.supply(700, 1000);
ck('300 left', s.remaining === 300, s);
ck('70% used', s.usedPct === 70, s);
ck('not unlimited', s.unlimited === false, s);
ck('unlimited cap 0', C.supply(700, 0).unlimited === true);

// risk: mint + pause + upgrade = 25 + 20 + 30 = 75 -> high
const k = C.risk({ mint: true, pause: true, upgrade: true });
ck('score 75', k.score === 75, k);
ck('level high', k.level === 'عالي', k.level);
ck('3 active', k.active.length === 3, k.active);
ck('low risk', C.risk({}).level === 'منخفض');

// verdict: concentration + high tax + privileges -> not ok, 3 problems
const v = C.verdict(holders, 600, { mint: true, pause: true, upgrade: true });
ck('not ok', v.ok === false, v);
ck('3 problems', v.problems.length === 3, v.problems);
// clean case
const v2 = C.verdict([{ holder: 'a', pct: 10 }, { holder: 'b', pct: 5 }], 100, {});
ck('clean ok', v2.ok === true, v2.problems);

console.log('reach50', r.holders, 'top10', C.topShare(holders, 10).pct + '%', 'risk', k.score, 'verdict problems', v.problems.length);
console.log(fails === 0 ? 'OK' : 'FAILURES ' + fails);
process.exit(fails === 0 ? 0 : 1);

import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const E = require('./assets/energy.js');
let fails = 0;
const ck = (n, c, x) => { if (!c) { fails++; console.log('FAIL', n, x === undefined ? '' : JSON.stringify(x)); } };

// 1 energy per 6 min, cap 100: 2 hours offline = 20 energy
const r = E.regen(7200, 100, 360);
ck('20 gained', r.gained === 20, r);
ck('not capped', r.capped === false, r);

// 30 hours offline = 300 gained but cap 100
const r2 = E.regen(108000, 100, 360);
ck('300 raw', r2.gained === 300, r2.gained);
ck('capped flag', r2.capped === true, r2);
ck('usable 100', r2.usable === 100, r2);

// after offline from 40/100 with 2h: 60, filled 20, nothing wasted
const a = E.afterOffline(40, 100, 360, 7200);
ck('energy 60', a.energy === 60, a);
ck('filled 20', a.filled === 20, a);
ck('wasted 0', a.wasted === 0, a);
ck('to full 6h', a.secondsToFull === 21600, a.secondsToFull);

// after offline from 90/100 with 2h: fills 10, wastes 10
const b = E.afterOffline(90, 100, 360, 7200);
ck('capped at 100', b.energy === 100, b);
ck('wasted 10', b.wasted === 10, b);
ck('capped true', b.capped === true, b);

// time to full from 0/100 at 6min = 10h
ck('t2f 36000', E.timeToFull(0, 100, 360).seconds === 36000);
ck('t2f room 100', E.timeToFull(0, 100, 360).energyNeeded === 100);

// playable: 60 energy at 5 per match = 12 matches
ck('12 matches', E.playable(60, 5).matches === 12);
ck('leftover 2', E.playable(62, 5).leftover === 2);

// daily capacity: 6 min per energy = 240/day; 5 per match = 48 matches; 0.5h per match
const c = E.dailyCapacity(360, 5);
ck('240 energy/day', c.energyPerDay === 240, c);
ck('48 matches/day', c.matches === 48, c);
ck('0.5h per match', c.hoursPerMatch === 0.5, c);

// refill: 100 energy for 0.5 SOL, 5 per match -> 0.005 per energy, 0.025 per match
const f = E.refill(0.5, 100, 5, 360);
ck('0.005/energy', f.costPerEnergy === 0.005, f);
ck('0.025/match', f.costPerMatch === 0.025, f);
ck('20 matches per bar', f.matchesPerBar === 20, f);
ck('breakEven 20h', f.breakEvenHours === 20, f);

// day: start 0, regen 240, play 60 matches * 5 = 300 -> deficit 60
const d = E.day(0, 100, 360, 5, 60);
ck('deficit 60', d.deficit === 60, d);
ck('not sustainable', d.sustainable === false, d);
const d2 = E.day(0, 100, 360, 5, 40);
ck('sustainable at 40', d2.sustainable === true, d2);
ck('end 40', d2.endEnergy === 40, d2);

console.log('afterOffline 60/100', a.energy, 'wasted', b.wasted, 'matches/day', c.matches, 'cost/match', f.costPerMatch);
console.log(fails === 0 ? 'OK' : 'FAILURES ' + fails);
process.exit(fails === 0 ? 0 : 1);

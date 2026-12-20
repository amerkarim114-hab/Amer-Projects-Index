import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const K = require('./assets/kit.js');
let fails = 0;
const ck = (n, c, x) => { if (!c) { fails++; console.log('FAIL', n, x === undefined ? '' : JSON.stringify(x)); } };

const rows = K.parse('Board | 2 | 12.5 | 5\nSensor | 4 | 3 | 12\nCable | 10 | 0.5 | 2\n');
ck('3 parts', rows.length === 3, rows.length);
ck('sensor price 3', rows[1].price === 3, rows[1]);

// line totals: 2x12.5=25, 4x3=12, 10x0.5=5 -> 42
ck('board 25', K.lineTotal(rows[0]) === 25, K.lineTotal(rows[0]));
ck('cable 5', K.lineTotal(rows[2]) === 5, K.lineTotal(rows[2]));
const t = K.total(rows);
ck('sum 42', t.sum === 42, t);
ck('units 16', t.units === 16, t);

// lead: sensor 12 days is the blocker
const l = K.lead(rows);
ck('12 days', l.days === 12, l);
ck('blocker sensor', l.blockers.join(',') === 'Sensor', l.blockers);

// order: sensor (12), board (5), cable (2)
const o = K.order(rows);
ck('sensor first', o[0].part === 'Sensor', o[0]);
ck('cable last', o[2].part === 'Cable', o[2]);

// holding at 2% monthly over a 30 day month:
// board 25 * 5/30 = 4.1667, sensor 12 * 12/30 = 4.8, cable 5 * 2/30 = 0.3333 -> 9.3 tied -> 0.19
const h = K.holding(rows, 2, 30);
ck('tied 9.3', h.tiedValue === 9.3, h);
ck('cost 0.19', h.tiedCost === 0.19, h.tiedCost);

// substitute: sensor 4x3=12 -> 4x2.2=8.8 saves 3.2 (26.7%) but 3 days slower
const s = K.substitute(rows[1], 2.2, 15);
ck('saved 3.2', s.saved === 3.2, s);
ck('saved 26.7%', s.savedPct === 26.7, s.savedPct);
ck('extra 3 days', s.extraDays === 3, s);

// biggest at 25% share: board 25/42 = 59.5%, sensor 12/42 = 28.6%, cable 11.9%
const b = K.biggest(rows, 25);
ck('2 big', b.length === 2, b);
ck('board first', b[0].part === 'Board', b[0]);
ck('board 59.5', b[0].share === 59.5, b[0].share);

console.log('total', t.sum, 'lead', l.days + 'd', 'holding', h.tiedCost, 'big', b.map(x => x.part).join('+'));
console.log(fails === 0 ? 'OK' : 'FAILURES ' + fails);
process.exit(fails === 0 ? 0 : 1);

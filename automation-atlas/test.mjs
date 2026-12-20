import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const A = require('./assets/atlas.js');
let fails = 0;
const ck = (n, c, x) => { if (!c) { fails++; console.log('FAIL', n, x === undefined ? '' : JSON.stringify(x)); } };

const rows = A.parse('Leads | 40 | 3 | 6\nDigest | 1 | 45 | 12\nBackup | 4 | 120 | 5\n');
ck('3 rows', rows.length === 3, rows.length);
ck('leads runs 40', rows[0].runsPerDay === 40, rows[0]);
ck('digest nodes 12', rows[1].nodes === 12, rows[1]);

// Leads: 40 runs x 30 days = 1200 runs, 1200 x 3s = 3600s = 60 minutes = 1 hour
const m = A.monthly(rows[0], 30);
ck('1200 runs', m.runs === 1200, m);
ck('3600 s', m.seconds === 3600, m);
ck('60 minutes', m.minutes === 60, m);
ck('1 hour', m.hours === 1, m);

// cost: 1200 runs at 0.002 per 1000 = 0.0024; 1200 x 6 nodes x 0.0001 = 0.72
const c = A.cost(m, 0.002, 0.0001, 6);
ck('exec 0.0024', c.execCost === 0.0024, c);
ck('node 0.72', c.nodeCost === 0.72, c);
ck('total 0.7224', c.total === 0.7224, c);

// batch by 4: 40 runs -> 10 runs, each 12s, same total work
const b = A.batch(rows[0], 4);
ck('10 runs', b.runsPerDay === 10, b);
ck('12 seconds', b.seconds === 12, b);
ck('saved 30', b.savedRuns === 30, b);
ck('same work', b.sameWork === true, b);

// rank: Digest 1 x 45s x30 = 22.5 min; Backup 4 x 120 x30 = 240 min; Leads 60 min
const r = A.rank(rows, 30);
ck('top Backup', r[0].name === 'Backup', r[0]);
ck('second Leads', r[1].name === 'Leads', r[1]);
ck('backup 240', r[0].minutes === 240, r[0]);

// suite totals
const s = A.suite(rows, 30, 0.002, 0.0001);
ck('3 workflows', s.workflows === 3, s);
ck('runs 1350', s.runs === 1350, s);
ck('minutes 322.5', s.minutes === 322.5, s);
ck('hours 5.38', s.hours === 5.38, s);
ck('cost > 0', s.cost > 0, s.cost);

console.log('leads', m.runs + ' runs', m.minutes + ' min', 'cost', c.total, 'suite', s.runs + ' runs', s.cost);
console.log(fails === 0 ? 'OK' : 'FAILURES ' + fails);
process.exit(fails === 0 ? 0 : 1);

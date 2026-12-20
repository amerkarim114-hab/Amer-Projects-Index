import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const V = require('./assets/vault.js');
let fails = 0;
const ck = (n, c, x) => { if (!c) { fails++; console.log('FAIL', n, x === undefined ? '' : JSON.stringify(x)); } };

// parse: name | kb | priority | enabled
const rows = V.parse('Analytics | 40 | 10 | yes\nCache | 12 | 5 | yes\nOld Widget | 80 | 20 | no\nForms | 8 | 10 | yes\n');
ck('4 rows', rows.length === 4, rows.length);
ck('disabled parsed', rows[2].enabled === false, rows[2]);
ck('priority 5', rows[1].priority === 5, rows[1]);

// order: priority asc, ties by name (Cache 5, then Analytics/Forms at 10 alphabetical)
const o = V.order(rows);
ck('3 enabled', o.length === 3, o.map(r => r.name));
ck('first Cache', o[0].name === 'Cache', o[0].name);
ck('second Analytics', o[1].name === 'Analytics', o[1].name);
ck('third Forms', o[2].name === 'Forms', o[2].name);

// weight: enabled kb = 40 + 12 + 8 = 60 -> 60 * 0.12 = 7.2 ms
const w = V.weight(rows);
ck('count 3', w.count === 3, w);
ck('kb 60', w.kb === 60, w);
ck('ms 7.2', w.ms === 7.2, w);

// custom msPerKb: 0.25 -> 15 ms
ck('ms 15', V.weight(rows, 0.25).ms === 15, V.weight(rows, 0.25).ms);

// daily at 10,000 views: 7.2ms * 10000 = 72 seconds
const d = V.daily(w, 10000);
ck('72 seconds', d.seconds === 72, d);
ck('1.2 minutes', d.minutes === 1.2, d);
ck('0.02 hours', d.hours === 0.02, d);

// budget: target 5 ms, used 7.2 -> over, headroom -2.2, 144%
const b = V.budget(w, 5);
ck('over', b.over === true, b);
ck('headroom -2.2', b.headroomMs === -2.2, b);
ck('used 144%', b.usedPct === 144, b.usedPct);
const b2 = V.budget(w, 10);
ck('fits under 10', b2.over === false, b2);

// heaviest: Analytics 40, Cache 12, Forms 8 (disabled excluded)
const h = V.heaviest(rows, 2);
ck('2 heaviest', h.length === 2, h);
ck('top Analytics', h[0].name === 'Analytics', h[0].name);
ck('second Cache', h[1].name === 'Cache', h[1].name);

// trim 2: removes 52 kb -> 6.24 ms
const t = V.trim(rows, 2);
ck('removed 2', t.removed.length === 2, t.removed);
ck('kb 52', t.kb === 52, t);
ck('ms 6.24', t.ms === 6.24, t.ms);

console.log('order', o.map(r => r.name).join(' > '), 'ms', w.ms, 'daily', d.seconds + 's', 'trim saves', t.ms + 'ms');
console.log(fails === 0 ? 'OK' : 'FAILURES ' + fails);
process.exit(fails === 0 ? 0 : 1);

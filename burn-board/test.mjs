import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const B = require('./assets/burn.js');
let fails = 0;
const ck = (n, c, x) => { if (!c) { fails++; console.log('FAIL', n, x === undefined ? '' : JSON.stringify(x)); } };

const p = B.parseEvents(B.SAMPLE);
ck('events parsed', p.events.length === 12, p.events.length);
ck('no errors', p.errors.length === 0, p.errors);
ck('sorted', p.events[0].date <= p.events[1].date);

const dup = B.parseEvents('2026-01-01,10,sig1\n2026-01-02,20,sig1\nbad-date,5\n2026-01-03,-4');
ck('duplicate sig', dup.errors.some(e => /duplicate/.test(e.reason)), dup.errors);
ck('bad date', dup.errors.some(e => /date not understood/.test(e.reason)), dup.errors);
ck('bad amount', dup.errors.some(e => /positive/.test(e.reason)), dup.errors);

const a = B.analyze(p.events, { supply: 100000000 });
ck('total', a.total === 1572500, a.total);
ck('span 77 days', a.stats.spanDays === 77, a.stats.spanDays);
ck('perDay', a.stats.perDay === 20422.08, a.stats.perDay);
ck('pct of supply', a.stats.pctOfSupply === 1.573, a.stats.pctOfSupply);
ck('biggest', a.stats.biggest.amount === 187000, a.stats.biggest);
ck('events in last 7d', a.stats.events7 === 2, a.stats.events7);
ck('events in last 30d', a.stats.events30 === 5, a.stats.events30);
ck('rate30 positive', a.stats.rate30 > 0, a.stats.rate30);
ck('daysToBurn1pct', a.stats.daysToBurn1pct > 0, a.stats.daysToBurn1pct);
ck('cumulative last equals total', a.series[a.series.length - 1].cumulative === a.total);

const proj = B.project(a, 30, 'rate30');
ck('projection points', proj.length === 11, proj.length);
ck('projection increasing', proj[proj.length - 1].cumulative > proj[0].cumulative);
const empty = B.analyze([], { supply: 1000 });
ck('empty analysis', empty.count === 0 && empty.total === 0);

console.log('total', a.total, 'perDay', a.stats.perDay, 'rate30', a.stats.rate30, 'pct', a.stats.pctOfSupply, 'daysTo1pct', a.stats.daysToBurn1pct);
console.log(fails === 0 ? 'OK' : 'FAILURES ' + fails);
process.exit(fails === 0 ? 0 : 1);

import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const S = require('./assets/supply.js');
let fails = 0;
const ck = (n, c, x) => { if (!c) { fails++; console.log('FAIL', n, x === undefined ? '' : JSON.stringify(x)); } };

ck('emit month 0', S.emittedBy({emissionPerMonth:1000,halvingMonths:24},0) === 0);
ck('emit month 1', S.emittedBy({emissionPerMonth:1000,halvingMonths:24},1) === 1000);
ck('emit month 24', S.emittedBy({emissionPerMonth:1000,halvingMonths:24},24) === 24000);
ck('emit month 25 halved', S.emittedBy({emissionPerMonth:1000,halvingMonths:24},25) === 24500, S.emittedBy({emissionPerMonth:1000,halvingMonths:24},25));
ck('emit month 48', S.emittedBy({emissionPerMonth:1000,halvingMonths:24},48) === 36000, S.emittedBy({emissionPerMonth:1000,halvingMonths:24},48));

const b = {amount:120, cliffMonths:6, durationMonths:12};
ck('vest before cliff', S.vested(b,5) === 0);
ck('vest at cliff', S.vested(b,6) === 0);
ck('vest half', S.vested(b,12) === 60, S.vested(b,12));
ck('vest full', S.vested(b,18) === 120);
ck('vest capped', S.vested(b,40) === 120);

const model = { genesis: '2024-01-01', maxSupply: 1000, initialFloat: 100, emissionPerMonth: 10, halvingMonths: 12,
  buckets: [{name:'t', amount: 200, cliffMonths: 2, durationMonths: 4}], burns: [{month: 3, amount: 50}] };
const s0 = S.snapshot(model, 0);
ck('snapshot m0', s0.circulating === 100 && s0.date === '2024-01-01', s0);
const s3 = S.snapshot(model, 3);
ck('snapshot m3', s3.circulating === 130, s3);
ck('pct of max', s3.pctOfMax === 13, s3.pctOfMax);
ck('locked', s3.locked === 870, s3.locked);

const an = S.analyze(model, 12);
ck('series length', an.series.length === 13, an.series.length);
ck('next halving at m12 is m24', an.nextHalving && an.nextHalving.month === 24, an.nextHalving);
const an11 = S.analyze(model, 11);
ck('next halving at m11 is m12', an11.nextHalving.month === 12, an11.nextHalving);
const an2 = S.analyze(model, 13);
ck('next halving after era', an2.nextHalving.month === 24, an2.nextHalving);

ck('addMonths leap', S.addMonths('2024-01-31', 1) === '2024-02-29', S.addMonths('2024-01-31', 1));
ck('addMonths 12', S.addMonths('2024-01-15', 12) === '2025-01-15', S.addMonths('2024-01-15', 12));

const csv = S.toCsv(S.series(model, 3));
ck('csv rows', csv.split('\n').length === 5, csv.split('\n').length);
ck('csv header', csv.split('\n')[0].indexOf('circulating') > 0);

const d = S.analyze(S.DEFAULT_MODEL, 60);
ck('default runs', d.series.length === 61 && d.now.circulating > 0, d.now);
ck('never over max', d.series.every(r => r.circulating <= S.DEFAULT_MODEL.maxSupply), 'over max');
console.log('default m60', JSON.stringify(d.now), 'growth', d.growthPct, 'infl', d.monthlyInflationPct);
console.log(fails === 0 ? 'OK' : 'FAILURES ' + fails);
process.exit(fails === 0 ? 0 : 1);

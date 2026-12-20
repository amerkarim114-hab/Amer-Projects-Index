import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const P = require('./assets/profile.js');
let fails = 0;
const ck = (n, c, x) => { if (!c) { fails++; console.log('FAIL', n, x === undefined ? '' : JSON.stringify(x)); } };

const rows = P.parse('api | 40 | js | 5\nweb | 10 | js | 20\nkit | 5 | python | 200\nnotes | 0 | md | 3\n');
ck('4 repos', rows.length === 4, rows.length);
ck('stars 40', rows[0].stars === 40, rows[0]);
ck('lang lowered', rows[2].lang === 'python', rows[2].lang);

// languages: js 2 (50%), python 1 (25%), md 1 (25%)
const l = P.languages(rows);
ck('3 langs', l.length === 3, l);
ck('js 50%', l[0].pct === 50, l[0]);
ck('js top', l[0].lang === 'js', l[0].lang);

// activity: 40 stars 5 days back at 90-day half life = 41 * 0.5^(5/90) = 39.44
const a = P.activity(rows[0], 90);
ck('39.45', a === 39.45, a);
// 0 stars 3 days back = 1 * 0.5^(3/90) = 0.98
const a2 = P.activity(rows[3], 90);
ck('0.98', a2 === 0.98, a2);
// 5 stars 200 days back = 6 * 0.5^(200/90) = 1.29
const a3 = P.activity(rows[2], 90);
ck('1.29', a3 === 1.29, a3);

// total = 39.44 + 9.58 + 1.29 + 0.98 = 51.3
const t = P.total(rows, 90);
ck('total 51.1', t === 51.1, t);

// rank: api first, notes last
const r = P.rank(rows, 90);
ck('api top', r[0].name === 'api', r[0]);
ck('notes last', r[3].name === 'notes', r[3]);

// pins: one per language first -> api (js), kit (python), notes (md)
const pin = P.pins(rows, 90, 3);
ck('3 pins', pin.length === 3, pin.length);
ck('api first', pin[0].name === 'api', pin[0]);
ck('kit second', pin[1].name === 'kit', pin[1]);
ck('notes third', pin[2].name === 'notes', pin[2]);

// quiet: kit at 200 days
ck('1 quiet', P.quiet(rows, 180).join(',') === 'kit', P.quiet(rows, 180));

// concentration: js 50% -> not a single-language profile
const c = P.concentration(rows);
ck('top js', c.top === 'js', c);
ck('50%', c.pct === 50, c);
ck('not single', c.singleLanguage === false, c);
const single = P.concentration([{ lang: 'js' }, { lang: 'js' }, { lang: 'js' }, { lang: 'python' }]);
ck('75% not single', single.singleLanguage === false, single);
ck('80% single', P.concentration([{ lang: 'js' }, { lang: 'js' }, { lang: 'js' }, { lang: 'js' }, { lang: 'go' }]).singleLanguage === true);

console.log('langs', l.map(x => x.lang + ':' + x.pct + '%').join(' '), 'total', t, 'pins', pin.map(p => p.name).join(','));
console.log(fails === 0 ? 'OK' : 'FAILURES ' + fails);
process.exit(fails === 0 ? 0 : 1);

import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const T = require('./assets/ticker.js');
let fails = 0;
const ck = (n, c, x) => { if (!c) { fails++; console.log('FAIL', n, x === undefined ? '' : JSON.stringify(x)); } };

// decimals by magnitude
ck('1000 -> 2', T.decimals(65000) === 2, T.decimals(65000));
ck('1.5 -> 3', T.decimals(1.5) === 3, T.decimals(1.5));
ck('0.42 -> 4', T.decimals(0.42) === 4, T.decimals(0.42));
ck('0.00042 -> 6', T.decimals(0.00042) === 6, T.decimals(0.00042));
ck('tiny -> 8', T.decimals(0.00000012) === 8, T.decimals(0.00000012));

// formatting
ck('65000 -> 65,000.00', T.formatPrice(65000) === '65,000.00', T.formatPrice(65000));
ck('0.42 -> 0.4200', T.formatPrice(0.42) === '0.4200', T.formatPrice(0.42));
ck('+2.5', T.formatChange(2.5) === '+2.50%', T.formatChange(2.5));
ck('-1.234', T.formatChange(-1.234) === '-1.23%', T.formatChange(-1.234));

// line width: "BTC 65,000.00 +2.50%" = 20 chars * 6 + 10 = 130
const lw = T.lineWidth('BTC', 65000, 2.5, 6, 10);
ck('chars 20', lw.chars === 20, lw);
ck('width 130', lw.width === 130, lw);

// scroll: 130px at 40px/s = 3.25s
ck('scroll 3.25', T.scrollSeconds(130, 40) === 3.25, T.scrollSeconds(130, 40));

// rotation of two pairs with hold 1s
const pairs = [{ symbol: 'BTC', price: 65000, pct: 2.5 }, { symbol: 'ETH', price: 3200, pct: -1.25 }];
const r = T.rotation(pairs, 6, 10, 40, 1);
ck('2 lines', r.lines.length === 2, r.lines.length);
ck('btc total 4.25', r.lines[0].total === 4.25, r.lines[0]);
ck('total width', r.totalWidth > 200 && r.totalWidth < 300, r.totalWidth);
ck('cycle 8.35', Math.abs(r.cycleSeconds - 8.35) < 0.001, r.cycleSeconds);
ck('eth line 124px', r.lines[1].width === 124, r.lines[1].width);
ck('eth total 4.1', Math.abs(r.lines[1].total - 4.1) < 1e-9, r.lines[1]);
ck('perHour > 800', r.perHour > 800, r.perHour);

// fit: 100px display at 6px/glyph fits only the first line (130 too wide)
const f = T.fitCount(pairs, 100, 6, 10);
ck('fits 0', f.count === 0, f);
const f2 = T.fitCount(pairs, 400, 6, 10);
ck('fits 2', f2.count === 2, f2);
ck('overflow 0', f2.overflow === 0, f2);

// move: price 102.5 at +2.5% came from 100, delta 2.5
const m = T.move(102.5, 2.5);
ck('prev 100', Math.abs(m.previous - 100) < 1e-6, m);
ck('delta 2.5', Math.abs(m.delta - 2.5) < 1e-6, m);
// negative move
const m2 = T.move(97.5, -2.5);
ck('prev 100 neg', Math.abs(m2.previous - 100) < 1e-6, m2);

console.log('btc line', lw.text, lw.width + 'px', 'cycle', r.cycleSeconds + 's', 'perHour', r.perHour);
console.log(fails === 0 ? 'OK' : 'FAILURES ' + fails);
process.exit(fails === 0 ? 0 : 1);

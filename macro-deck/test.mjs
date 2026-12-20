import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const M = require('./assets/macro.js');
let fails = 0;
const ck = (n, c, x) => { if (!c) { fails++; console.log('FAIL', n, x === undefined ? '' : JSON.stringify(x)); } };

// normalisation: order and aliases do not matter
ck('norm order', M.parseChord('shift+cmd+k').norm === 'cmd+shift+k', M.parseChord('shift+cmd+k').norm);
ck('command alias', M.parseChord('command+shift+k').norm === 'cmd+shift+k', M.parseChord('command+shift+k').norm);
ck('option alias', M.parseChord('option+a').norm === 'alt+a', M.parseChord('option+a').norm);
ck('single key', M.parseChord('f5').norm === 'f5', M.parseChord('f5').norm);
ck('dedupe mods', M.parseChord('cmd+cmd+k').norm === 'cmd+k', M.parseChord('cmd+cmd+k').norm);
ck('keys 3', M.parseChord('cmd+shift+k').mods.length === 2, M.parseChord('cmd+shift+k'));

// parse macros
const ms = M.parseMacros('cmd+k => Hello there\nctrl+alt+t => Terminal\n\n');
ck('2 macros', ms.length === 2, ms.length);
ck('chars 11', ms[0].chars === 11, ms[0].chars);

// conflicts
const c = M.conflicts([{ chord: M.parseChord('cmd+k') }, { chord: M.parseChord('shift+cmd+k') }, { chord: M.parseChord('k+cmd') }]);
ck('1 conflict', c.length === 1 && c[0] === 'cmd+k', c);

// savings: 11 chars at 200 cpm = 3.3s typed, macro 200ms = 0.2s -> saved 3.1s
const s = M.savings(ms[0], 200, 200);
ck('typed 3.3', s.typedSeconds === 3.3, s);
ck('macro 0.2', s.macroSeconds === 0.2, s);
ck('saved 3.1', s.savedSeconds === 3.1, s);
ck('keys 2', s.keys === 2, s);
ck('ratio 16.5', s.ratio === 16.5, s);

// duration: 4 steps 150ms = 600ms
ck('600ms', M.duration(4, 150).ms === 600, M.duration(4, 150));
ck('0.6s', M.duration(4, 150).seconds === 0.6, M.duration(4, 150));

// rank: the longer expansion wins
const r = M.rank(ms, 200, 200, 20);
ck('ranked 2', r.length === 2, r.length);
ck('top is cmd+k', r[0].chord === 'cmd+k', r[0].chord);
ck('per day 62', r[0].savedPerDay === 62, r[0].savedPerDay);
ck('per day min 1.03', r[0].savedPerDayMin === 1.03, r[0].savedPerDayMin);

console.log('saved', s.savedSeconds + 's', 'top', r[0].chord, r[0].savedPerDay + 's/day');
console.log(fails === 0 ? 'OK' : 'FAILURES ' + fails);
process.exit(fails === 0 ? 0 : 1);

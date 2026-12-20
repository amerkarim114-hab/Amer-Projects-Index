import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const C = require('./assets/check.js');
let fails = 0;
const ck = (n, c, x) => { if (!c) { fails++; console.log('FAIL', n, x === undefined ? '' : JSON.stringify(x)); } };

// published FNV-1a 32-bit reference values
ck('fnv empty', C.fnv1a('') === 0x811c9dc5, C.fnv1a(''));
ck('fnv a', C.fnv1a('a') === 0xe40c292c, C.hex32(C.fnv1a('a')));
ck('fnv foobar', C.fnv1a('foobar') === 0xbf9cf968, C.hex32(C.fnv1a('foobar')));
ck('hex pad', C.hex32(255) === '000000ff', C.hex32(255));

// parse
const p = C.parse('BOOTx64.efi 512 a1b2c3d4\nOpenCore.efi 1024 deadbeef\n\n');
ck('2 entries', p.length === 2, p.length);
ck('first kb', p[0].kb === 512, p[0]);

// duplicates
const dup = C.duplicates([{ name: 'a.efi' }, { name: 'A.efi' }, { name: 'b.efi' }]);
ck('dup found', dup.length === 1, dup);

// missing
const miss = C.missing([{ name: 'a.efi' }, { name: 'b.efi' }], 'a.efi c.efi');
ck('one missing', miss.length === 1 && miss[0] === 'c.efi', miss);

// coverage
const cov = C.hashCoverage([{ name: 'a', hash: 'a1b2c3d4' }, { name: 'b', hash: '' }, { name: 'c', hash: 'deadbeef' }]);
ck('2 of 3', cov.withHash === 2 && cov.total === 3, cov);
ck('66.67%', cov.pct === 66.67, cov.pct);

// size
const sz = C.totalSize([{ kb: 1024 }, { kb: 1024 }, { kb: 512 }]);
ck('kb 2560', sz.kb === 2560, sz);
ck('mb 2.5', sz.mb === 2.5, sz);

// digest is order independent
const d1 = C.digest([{ name: 'b', kb: 2, hash: 'bb' }, { name: 'a', kb: 1, hash: 'aa' }]);
const d2 = C.digest([{ name: 'a', kb: 1, hash: 'aa' }, { name: 'b', kb: 2, hash: 'bb' }]);
ck('digest stable', d1.hex === d2.hex, [d1.hex, d2.hex]);
ck('digest 8 hex', /^[0-9a-f]{8}$/.test(d1.hex), d1.hex);
const d3 = C.digest([{ name: 'a', kb: 1, hash: 'aa' }]);
ck('digest changes with content', d3.hex !== d1.hex, [d3.hex, d1.hex]);

// verdict: clean build
const good = C.verdict([{ name: 'BOOTx64.efi', kb: 512, hash: 'a1b2c3d4' }, { name: 'OpenCore.efi', kb: 1024, hash: 'deadbeef' }], 'BOOTx64.efi OpenCore.efi', 4096);
ck('clean ok', good.ok === true, good.problems);
ck('clean no problems', good.problems.length === 0, good.problems);

// verdict: broken build
const bad = C.verdict([{ name: 'BOOTx64.efi', kb: 9000, hash: '' }, { name: 'bootx64.efi', kb: 10, hash: 'zz' }], 'BOOTx64.efi OpenCore.efi', 4096);
ck('bad not ok', bad.ok === false, bad);
ck('bad missing 1', bad.missing.length === 1, bad.missing);
ck('bad over 1', bad.over.length === 1, bad.over);
ck('bad problems 4', bad.problems.length === 4, bad.problems);

console.log('digest', d1.hex, 'clean', good.ok, 'bad problems', bad.problems.length);
console.log(fails === 0 ? 'OK' : 'FAILURES ' + fails);
process.exit(fails === 0 ? 0 : 1);

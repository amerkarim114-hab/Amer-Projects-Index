import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const P = require('./assets/pda.js');
let fails = 0;
const ck = (n, c, x) => { if (!c) { fails++; console.log('FAIL', n, x === undefined ? '' : JSON.stringify(x)); } };

// published FNV-1a reference values
ck('fnv empty', P.hex(P.hash([])) === '811c9dc5', P.hex(P.hash([])));
ck('fnv a', P.hex(P.hash(['a'])) === 'e40c292c', P.hex(P.hash(['a'])));

// derive is deterministic and lands on the first allowed bump
const d = P.derive(['user', 'vault'], 2);
ck('bump 255', d.bump === 255, d.bump);
ck('one try', d.tries === 1, d.tries);
ck('address 8 hex', /^[0-9a-f]{8}$/.test(d.address), d.address);
const d2 = P.derive(['user', 'vault'], 2);
ck('deterministic', d.address === d2.address, [d.address, d2.address]);
// different seeds give a different address
ck('different seeds', P.derive(['user', 'other'], 2).address !== d.address);
// a stricter modulus needs more tries
const strict = P.derive(['user', 'vault'], 7);
ck('stricter more tries', strict.tries > d.tries, strict.tries);

// expected tries: 50% chance -> 2
ck('expected 2', P.expectedTries(0.5) === 2, P.expectedTries(0.5));
ck('expected 4', P.expectedTries(0.25) === 4, P.expectedTries(0.25));

// at least one in 4 tries at 50% = 0.9375
ck('0.9375', P.atLeastOne(0.5, 4) === 0.9375, P.atLeastOne(0.5, 4));
ck('0 tries', P.atLeastOne(0.5, 0) === 0, P.atLeastOne(0.5, 0));

// collision: 100,000 addresses in 2^32 is already 68.8% likely
const c = P.collision(100000);
ck('0.687809', c.probability === 0.687809, c);
ck('likely', c.likely === true, c);
ck('small not likely', P.collision(1000).likely === false, P.collision(1000));

// birthday bound for 32 bits is about 77,163
ck('77163', P.birthdayBound(32) === 77163, P.birthdayBound(32));

// seed cost
ck('9 bytes', P.seedCost(['user', 'vault']).bytes === 9, P.seedCost(['user', 'vault']));
ck('over 32', P.seedCost(['x'.repeat(40)]).overLimit === true, P.seedCost(['x'.repeat(40)]));

console.log('bump', d.bump, 'addr', d.address, 'collision 100k', c.probability, 'birthday', P.birthdayBound(32));
console.log(fails === 0 ? 'OK' : 'FAILURES ' + fails);
process.exit(fails === 0 ? 0 : 1);

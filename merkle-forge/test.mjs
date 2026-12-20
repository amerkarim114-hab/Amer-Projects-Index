import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { sha256Hex } = require('./assets/sha256.js');
const M = require('./assets/merkle.js');
let fails = 0;
const ck = (n, c, x) => { if (!c) { fails++; console.log('FAIL', n, x === undefined ? '' : JSON.stringify(x)); } };

ck('sha empty', sha256Hex('') === 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', sha256Hex(''));
ck('sha abc', sha256Hex('abc') === 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad', sha256Hex('abc'));
ck('sha 448bit', sha256Hex('abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq') === '248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1');
ck('sha unicode len', sha256Hex('عامر').length === 64);

const parsed = M.parseCsv('address,amount\nA1,100\nA2,250\nA3,50\nA4,25');
ck('recipients', parsed.stats.recipients === 4, parsed.stats);
ck('total', parsed.stats.total === 425, parsed.stats.total);
ck('max', parsed.stats.max === 250, parsed.stats.max);
ck('no errors', parsed.errors.length === 0, parsed.errors);

const dup = M.parseCsv('A1,10\nA1,20\nB2,x');
ck('duplicate flagged', dup.stats.duplicates === 1, dup.stats);
ck('bad amount flagged', dup.errors.some(e => /not a positive number/.test(e.reason)), dup.errors);

const tree = M.build(parsed.entries);
ck('root 64 hex', /^[0-9a-f]{64}$/.test(tree.root), tree.root);
ck('depth 2', tree.depth === 2, tree.depth);
ck('nodes', tree.nodes === 7, tree.nodes);
ck('deterministic', tree.root === M.build(parsed.entries).root);

let allOk = true;
for (let i = 0; i < parsed.entries.length; i++) {
  const leaf = M.leafHash(i, parsed.entries[i].address, parsed.entries[i].amount);
  if (!M.verify(leaf, M.proof(tree, i), tree.root)) { allOk = false; console.log('proof failed', i); }
}
ck('all proofs verify', allOk);
ck('tampered fails', M.verify(M.leafHash(0, 'A1', 999), M.proof(tree, 0), tree.root) === false);

const odd = M.build([{address:'X',amount:1},{address:'Y',amount:2},{address:'Z',amount:3}]);
ck('odd root', /^[0-9a-f]{64}$/.test(odd.root), odd.root);
ck('odd proof verifies', M.verify(M.leafHash(2,'Z',3), M.proof(odd,2), odd.root));

const ex = JSON.parse(M.exportJson(tree));
ck('export claims', ex.claims.length === 4 && ex.claims[1].proof.length === 2, ex.claims[1]);

console.log('root', tree.root.slice(0,16), 'depth', tree.depth, 'nodes', tree.nodes, 'total', parsed.stats.total);
console.log(fails === 0 ? 'OK' : 'FAILURES ' + fails);
process.exit(fails === 0 ? 0 : 1);

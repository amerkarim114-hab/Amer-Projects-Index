import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const I = require('./assets/image.js');
let fails = 0;
const ck = (n, c, x) => { if (!c) { fails++; console.log('FAIL', n, x === undefined ? '' : JSON.stringify(x)); } };

// half the width = a quarter of the pixels
ck('half width', I.scale(400000, 1600, 800) === 100000, I.scale(400000, 1600, 800));
ck('same width', I.scale(400000, 1600, 1600) === 400000);
ck('double width', I.scale(400000, 800, 1600) === 1600000, I.scale(400000, 800, 1600));

// ladder for a 400px slot from a 1600px original: 400, 800, 1600
const l = I.ladder(400, 1600, 4);
ck('ladder 3 steps', l.length === 3, l);
ck('ladder values', l.join(',') === '400,800,1600', l.join(','));
ck('ladder capped', I.ladder(1200, 1600, 4).join(',') === '1200', I.ladder(1200, 1600, 4).join(','));

// saving: 400KB at 1600 served at 800 = 100KB, saves 300KB = 75%
const s = I.saving(400000, 1600, 800);
ck('served 100000', s.served === 100000, s);
ck('saved 300000', s.saved === 300000, s);
ck('saved 75%', s.savedPct === 75, s.savedPct);

// format factors: webp 0.62 of the base
ck('webp cost', I.formatCost(400000, 0.62) === 248000, I.formatCost(400000, 0.62));

// page weight: two images, both served at half width -> 25% of the original
const p = I.pageWeight([
  { baseBytes: 400000, baseWidth: 1600, servedWidth: 800 },
  { baseBytes: 200000, baseWidth: 1200, servedWidth: 600 }
]);
ck('original 600000', p.originalBytes === 600000, p);
ck('served 150000', p.servedBytes === 150000, p);
ck('saved 450000', p.savedBytes === 450000, p);
ck('saved 75%', p.savedPct === 75, p);

// human readable
ck('human kb', I.human(150000) === '150 KB', I.human(150000));
ck('human mb', I.human(2500000) === '2.5 MB', I.human(2500000));
ck('human b', I.human(900) === '900 B', I.human(900));

console.log('half', I.human(s.served), 'saved', s.savedPct + '%', 'page', I.human(p.servedBytes));
console.log(fails === 0 ? 'OK' : 'FAILURES ' + fails);
process.exit(fails === 0 ? 0 : 1);

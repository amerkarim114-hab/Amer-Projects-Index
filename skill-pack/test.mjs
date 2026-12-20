import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const S = require('./assets/skill.js');
let fails = 0;
const ck = (n, c, x) => { if (!c) { fails++; console.log('FAIL', n, x === undefined ? '' : JSON.stringify(x)); } };

const rows = S.parse('Deploy | ops | 20 | 3\nBackup | ops | 2 | 120\nNotes | writing | 12 | 10\nOutline | writing | 1 | 200\nPoster | design | 6 | 30\n');
ck('5 skills', rows.length === 5, rows.length);
ck('category lowercased', rows[0].category === 'ops', rows[0].category);
ck('uses 20', rows[0].uses === 20, rows[0]);

// coverage: ops 2 (40%), writing 2 (40%), design 1 (20%)
const c = S.coverage(rows);
ck('3 categories', c.categories === 3, c);
ck('ops 2', c.byCategory[0].count === 2, c.byCategory[0]);
ck('design 20%', c.byCategory[2].pct === 20, c.byCategory[2]);

// stale at 90 days and <=1 uses: Outline (200 days, 1 use)
const st = S.stale(rows, 90, 1);
ck('1 stale', st.length === 1, st);
ck('outline stale', st[0].name === 'Outline', st[0]);

// score: 20 uses 3 days ago at 45-day half life = 20 * 0.5^(3/45) = 19.11
const s1 = S.score(rows[0], 45);
ck('19.1', s1 === 19.1, s1);
// 2 uses 120 days ago = 2 * 0.5^(120/45) = 0.31
const s2 = S.score(rows[1], 45);
ck('0.31', s2 === 0.31, s2);

// verdict with archive below 1
ck('deploy keep', S.verdict(rows[0], 45, 1).keep === true);
ck('backup archive', S.verdict(rows[1], 45, 1).keep === false, S.verdict(rows[1], 45, 1));
ck('outline archive', S.verdict(rows[3], 45, 1).keep === false);

// rank: deploy first, outline last
const r = S.rank(rows, 45);
ck('deploy top', r[0].name === 'Deploy', r[0]);
ck('outline last', r[4].name === 'Outline', r[4]);

// thin categories: design has one skill
ck('design thin', S.thin(rows).join(',') === 'design', S.thin(rows));

// archive plan: backup and outline go, 3 kept of 5 = 60%
const p = S.archivePlan(rows, 45, 1);
ck('2 archived', p.count === 2, p);
ck('kept 3', p.kept === 3, p);
ck('kept 60%', p.keptPct === 60, p.keptPct);

console.log('cats', c.categories, 'stale', st.length, 'top score', r[0].score, 'archive', p.archive.join('+'));
console.log(fails === 0 ? 'OK' : 'FAILURES ' + fails);
process.exit(fails === 0 ? 0 : 1);

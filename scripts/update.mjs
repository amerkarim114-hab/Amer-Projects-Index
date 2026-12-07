#!/usr/bin/env node
// Amer Karim — projects index builder and nightly checker.
// Reads data/projects.json, discovers GitHub repos, checks every live URL,
// rewrites data/projects.json, INDEX.md and the counts block in README.md,
// and records what changed in data/last-run.json.
// No dependencies. Node 18+ (uses global fetch).

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const OWNER = 'amerkarim114-hab';
const ROOT = path.resolve(new URL('..', import.meta.url).pathname);
const DATA = path.join(ROOT, 'data');
const PROJECTS = path.join(DATA, 'projects.json');
const EXTRA = path.join(DATA, 'extra-sites.json');
const LAST_RUN = path.join(DATA, 'last-run.json');
const CONCURRENCY = 12;
const TIMEOUT_MS = 25000;
const now = () => new Date().toISOString();

// ---------- categories ----------

const ORDER = [
  'منصات ومواقع شخصية',
  'الفضاء والكون',
  'مختبرات الفيزياء',
  'حاسبات الفيزياء',
  'الرياضيات',
  'الكيمياء والأحياء',
  'محاكاة ثلاثية الأبعاد',
  'عالم الصور',
  'أدوات',
  'قوالب',
  'أكواد ومكتبات',
  'أخرى',
];

const OVERRIDES = {
  'amerkarim114-hab': 'منصات ومواقع شخصية',
  'AMER-KARIM': 'منصات ومواقع شخصية',
  'senior-2027': 'منصات ومواقع شخصية',
  'Amer-Karim-CV': 'منصات ومواقع شخصية',
  'DevDeck': 'أدوات',
  'Thanawiya-Lab': 'منصات ومواقع شخصية',
  'Orbit-Solar-System': 'الفضاء والكون',
  'Endless-Labs': 'مختبرات الفيزياء',
  'Projectile-Lab': 'مختبرات الفيزياء',
  'Kasper-Template': 'قوالب',
  'Leon-Template': 'قوالب',
  'Quiz-App': 'أدوات',
  'Codewithayansh-Rebuilds': 'عالم الصور',
  'chem-quiz-lab': 'الكيمياء والأحياء',
  'Ripple-Tank': 'مختبرات الفيزياء',
  'Double-Pendulum': 'محاكاة ثلاثية الأبعاد',
  'Cloth-Simulation': 'محاكاة ثلاثية الأبعاد',
  'Murmuration': 'محاكاة ثلاثية الأبعاد',
  'Molecular-Geometry': 'الكيمياء والأحياء',
  'DNA-Helix': 'الكيمياء والأحياء',
  'Body-Lab': 'الكيمياء والأحياء',
  'Atom-Orbitals': 'محاكاة ثلاثية الأبعاد',
  'Chladni-Plate': 'محاكاة ثلاثية الأبعاد',
  'Clock-3D': 'محاكاة ثلاثية الأبعاد',
  'Tesseract-4D': 'محاكاة ثلاثية الأبعاد',
  'Fractal-Explorer': 'محاكاة ثلاثية الأبعاد',
  'Knot-Explorer': 'محاكاة ثلاثية الأبعاد',
  'Maze-3D': 'محاكاة ثلاثية الأبعاد',
  'Procedural-Terrain': 'محاكاة ثلاثية الأبعاد',
  'Effects-3D-Studio': 'محاكاة ثلاثية الأبعاد',
  'Particle-Text-Morph': 'محاكاة ثلاثية الأبعاد',
  'Particle-Text-Lab': 'محاكاة ثلاثية الأبعاد',
  'Flow-Field-Studio': 'محاكاة ثلاثية الأبعاد',
  'Fourier-Sketch': 'محاكاة ثلاثية الأبعاد',
  'World-Explorer': 'محاكاة ثلاثية الأبعاد',
  'Gravity-Sandbox': 'الفضاء والكون',
  'Kepler-Lab': 'الفضاء والكون',
  'Orrery-3D': 'الفضاء والكون',
  'Amer-Karim-Space': 'الفضاء والكون',
  'Amer-Karim-Memory-Flight': 'عالم الصور',
  'Amer-Karim-Broken-Mirror': 'عالم الصور',
  'Amer-Karim-Light-Portrait': 'عالم الصور',
  'Amer-Karim-Film-8mm': 'عالم الصور',
  'Amer-Karim-Particle-Memory': 'عالم الصور',
  'Amer-Karim-Rain-Memory': 'عالم الصور',
  'Amer-Karim-Wall-Shadow': 'عالم الصور',
  'Amer-Karim-Cold-Cup': 'عالم الصور',
  'Amer-Karim-Unread-Message': 'عالم الصور',
  'Amer-Karim-Missed-Call': 'عالم الصور',
  'Amer-Karim-Streetlight': 'عالم الصور',
  'Amer-Karim-Salt-Window': 'عالم الصور',
  'Amer-Karim-Night-Train': 'عالم الصور',
  'Amer-Karim-Empty-Chair': 'عالم الصور',
  'Amer-Karim-Last-Rain': 'عالم الصور',
  'Amer-Karim-Dust-In-Light': 'عالم الصور',
  'Amer-Karim-Motion-Graph-Reader': 'حاسبات الفيزياء',
  'Amer-Karim-Function-Analyzer': 'الرياضيات',
  'Amer-Karim-Physics-Formula-Sheet': 'حاسبات الفيزياء',
  'Amer-Karim-Lab-Graph-Plotter': 'حاسبات الفيزياء',
  'Amer-Karim-Formula-Unit-Checker': 'حاسبات الفيزياء',
  'Amer-Karim-Units-Prefixes-Lab': 'حاسبات الفيزياء',
  'Amer-Karim-Trigonometry-Practice': 'الرياضيات',
  'Amer-Karim-Study-Tools-Health-Check': 'أكواد ومكتبات',
  'Amer-Karim-Vector-Library': 'أكواد ومكتبات',
  'Amer-Karim-Study-Log-Analytics': 'أكواد ومكتبات',
  'selfie-frame': 'عالم الصور',
  'pov-studio': 'أدوات',
  'arabic-text-scene': 'أدوات',
  'orange-skies-study': 'عالم الصور',
  'cairo-sunrise-study': 'عالم الصور',
  'last-minute-pov': 'عالم الصور',
  'terminal-typing-lab': 'أدوات',
  'Heart-Star-Pattern': 'عالم الصور',
  'Radium-Analog-Clock': 'أدوات',
  'Valentine-Yes-No': 'عالم الصور',
  'Flower-Animation': 'عالم الصور',
  'Neon-Heart': 'عالم الصور',
  'Amer-Karim-Circular-Motion-Calculator': 'حاسبات الفيزياء',
  'Amer-Karim-Error-Propagation': 'حاسبات الفيزياء',
  'Amer-Karim-Lab-Data-Analyzer': 'حاسبات الفيزياء',
  'Amer-Karim-Maths-Lab': 'الرياضيات',
  'Amer-Karim-Sig-Fig-Rounder': 'حاسبات الفيزياء',
  'Amer-Karim-Statistics-Calculator': 'الرياضيات',
  'Bezier-Easing-Lab': 'أدوات',
  'Loader-Lab': 'أدوات',
  'particle-text-lab': 'محاكاة ثلاثية الأبعاد',
  'Amer-Karim-Truth-Tables': 'الرياضيات',
  'Amer-Karim-Vectors-Calculator': 'الرياضيات',
  'Amer-Karim-Vernier-Micrometer': 'حاسبات الفيزياء',
  'Amer-Karim-Work-Energy-Power-Calculator': 'حاسبات الفيزياء',
  'Glowing-Flower': 'عالم الصور',
  'Prime-Spiral-Explorer': 'الرياضيات',
  'Pulse': 'أدوات',
};

const has = (s, ...words) => words.some((w) => s.includes(w));

function classify(name, desc = '', language = '') {
  if (OVERRIDES[name]) return OVERRIDES[name];
  const s = `${name} ${desc}`.toLowerCase();
  const nonWeb = language && !['HTML', 'CSS', 'JavaScript', 'TypeScript', ''].includes(language);
  if (nonWeb) return 'أكواد ومكتبات';
  if (has(s, 'template', 'قالب')) return 'قوالب';
  if (has(s, 'chemistry', 'chemical', 'acid', 'titration', 'electrochem', 'galvanic', 'equilibrium-lab', 'molecular', 'dna', 'biology', 'skeleton', 'organ')) return 'الكيمياء والأحياء';
  if (has(s, 'orrery', 'kepler', 'orbit', 'solar system', 'planet', 'gravitation', 'satellite', 'escape speed')) return 'الفضاء والكون';
  if (has(s, '3d fractal', 'polytope', 'tesseract', 'torus-knot', 'maze', 'terrain', 'chladni', 'orbital', 'four dimensions', 'flow field', 'curl-noise', 'fourier')) return 'محاكاة ثلاثية الأبعاد';
  if (has(s, 'lab', 'simulation', 'sandbox', 'pendulum', 'flocking', 'cloth', 'ripple', 'interference')) return 'مختبرات الفيزياء';
  if (has(s, 'quadratic', 'matrix', 'trigonometr', 'sequence', 'complex number', 'polynomial', 'logarithm', 'binomial', 'inequalit', 'circle', 'number base', 'venn', 'partial fraction', 'linear programming', 'sigma', 'coordinate geometry', 'statistic', 'probabilit', 'triangle', 'function analyz', 'calculus', 'algebra', 'geometry', 'maths', 'math ')) return 'الرياضيات';
  if (has(s, 'physics', 'mechanics', 'electric', 'magnet', 'waves', 'optic', 'thermal', 'fluid', 'collision', 'rotational', 'kinematic', 'projectile', 'significant figure', 'error propagation', 'dimensional', 'beam', 'resistor', 'circuit', 'units and prefixes', 'moments')) return 'حاسبات الفيزياء';
  if (has(s, 'romantic', 'love', 'heart', 'mariam', 'valentine', 'rose', 'letters')) return 'عالم الصور';
  if (has(s, 'cv', 'planner', 'streak', 'habit', 'flashcard', 'split', 'sprint', 'notebook', 'ayah', 'salah', 'dimensio', 'csv', 'cron', 'loader', 'glass', 'bezier', 'login', 'button', 'cursor', 'typing', 'pov', 'quiz', 'deck', 'study')) return 'أدوات';
  return 'أخرى';
}

// ---------- helpers ----------

const cleanDesc = (d) =>
  (d || '')
    .replace(/\s*Idea by Code ?With ?Ayansh\.?\s*/gi, '')
    .replace(/\s*Code by Amer Karim\.?\s*/gi, '')
    .replace(/\s*By Amer Karim\.?\s*/gi, '')
    .replace(/\s*\(Amer Karim\)\s*/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

async function ghRepos() {
  const out = [];
  for (let page = 1; page <= 4; page++) {
    const url = `https://api.github.com/users/${OWNER}/repos?per_page=100&page=${page}&sort=updated&type=owner`;
    const headers = { 'User-Agent': 'amer-projects-index', Accept: 'application/vnd.github+json' };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    let res = await fetch(url, { headers });
    if (!res.ok && headers.Authorization) {
      delete headers.Authorization;
      res = await fetch(url, { headers });
    }
    if (!res.ok) throw new Error(`GitHub API ${res.status} on page ${page}`);
    const batch = await res.json();
    if (!Array.isArray(batch) || batch.length === 0) break;
    out.push(...batch);
    if (batch.length < 100) break;
  }
  return out;
}

async function checkUrl(url) {
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; amer-projects-index)' },
    });
    const body = await res.text().catch(() => '');
    const title = (body.match(/<title[^>]*>([^<]*)<\/title>/i) || [, ''])[1].trim().slice(0, 120);
    return { http: res.status, final: res.url, title, ok: res.status >= 200 && res.status < 400 };
  } catch (err) {
    return { http: 0, final: url, title: '', ok: false, error: String(err && err.message ? err.message : err).slice(0, 160) };
  }
}

async function pool(items, size, fn) {
  const out = new Array(items.length);
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (i < items.length) {
        const idx = i++;
        out[idx] = await fn(items[idx], idx);
      }
    })
  );
  return out;
}

// ---------- main ----------

const existing = existsSync(PROJECTS) ? JSON.parse(await readFile(PROJECTS, 'utf8')) : { projects: [] };
const prev = new Map((existing.projects || []).map((p) => [p.id, p]));
const extra = existsSync(EXTRA) ? JSON.parse(await readFile(EXTRA, 'utf8')) : { sites: [] };

const repos = await ghRepos();
const stamp = now();
const projects = [];
const seen = new Set();

for (const r of repos) {
  const id = `gh:${r.name}`;
  if (r.private) continue;
  seen.add(id);
  const old = prev.get(id);
  const live = r.has_pages ? `https://${OWNER}.github.io/${r.name}/` : null;
  projects.push({
    id,
    name: r.name,
    desc: cleanDesc(r.description),
    category: (old && old.category) || classify(r.name, r.description || '', r.language || ''),
    host: 'GitHub Pages',
    live,
    repo: r.html_url,
    language: r.language || '',
    repo_updated: r.updated_at,
    first_seen: (old && old.first_seen) || stamp,
    status: old ? old.status : live ? 'pending' : 'code',
    http: old ? old.http : null,
    final: old ? old.final : null,
    title: old ? old.title : '',
    last_checked: old ? old.last_checked : null,
  });
}

// repos that disappeared from the public list stay in the index, marked missing
for (const [id, p] of prev) {
  if (p.id.startsWith('gh:') && !seen.has(id)) {
    projects.push({ ...p, status: 'missing', http: 0, last_checked: stamp, note: 'الريبو مش ظاهر في الحساب' });
  }
}

for (const s of extra.sites || []) {
  const id = s.id || `site:${s.name}`;
  const old = prev.get(id);
  projects.push({
    id,
    name: s.name,
    desc: s.desc || '',
    category: s.category || 'منصات ومواقع شخصية',
    host: s.host || 'Cloudflare Pages',
    live: s.live || null,
    repo: s.repo || null,
    language: '',
    repo_updated: null,
    first_seen: (old && old.first_seen) || stamp,
    status: old ? old.status : s.live ? 'pending' : 'code',
    http: old ? old.http : null,
    final: old ? old.final : null,
    title: old ? old.title : '',
    last_checked: old ? old.last_checked : null,
    mirror_of: s.mirror_of || null,
  });
}

// verify every live URL
const withLive = projects.filter((p) => p.live);
const results = await pool(withLive, CONCURRENCY, (p) => checkUrl(p.live));
withLive.forEach((p, i) => {
  const r = results[i];
  p.http = r.http;
  p.final = r.final;
  p.title = r.title || '';
  p.status = r.ok ? 'ok' : 'broken';
  p.last_checked = stamp;
  if (r.error) p.error = r.error;
  else delete p.error;
});

// merge mirrors into their primary project so one project is one card
const byId = new Map(projects.map((p) => [p.id, p]));
const mirrors = projects.filter((p) => p.mirror_of && byId.has(p.mirror_of) && p.mirror_of !== p.id);
for (const m of mirrors) {
  const host = byId.get(m.mirror_of);
  host.mirrors = host.mirrors || [];
  host.mirrors.push({ host: m.host, live: m.live, status: m.status, http: m.http, last_checked: m.last_checked });
}
const primary = projects.filter((p) => !mirrors.includes(p));
// a repo with no Pages of its own gets its mirror as the main link
for (const p of primary) {
  if (!p.live && p.mirrors && p.mirrors.length) {
    const m = p.mirrors.find((x) => x.status === 'ok') || p.mirrors[0];
    p.live = m.live; p.status = m.status; p.http = m.http; p.host = m.host; p.last_checked = m.last_checked;
    p.mirrors = p.mirrors.filter((x) => x.live !== m.live);
  }
}

projects.length = 0;
projects.push(...primary);

// sort: category order, then name
projects.sort((a, b) => {
  const ca = ORDER.indexOf(a.category);
  const cb = ORDER.indexOf(b.category);
  if (ca !== cb) return ca - cb;
  return a.name.localeCompare(b.name);
});

const counts = {
  total: projects.length,
  ok: projects.filter((p) => p.status === 'ok').length,
  broken: projects.filter((p) => p.status === 'broken').length,
  code: projects.filter((p) => p.status === 'code').length,
  missing: projects.filter((p) => p.status === 'missing').length,
  by_category: {},
};
for (const c of ORDER) counts.by_category[c] = projects.filter((p) => p.category === c).length;

// what changed
const changes = { added: [], broken: [], recovered: [], missing: [] };
for (const p of projects) {
  const o = prev.get(p.id);
  if (!o) changes.added.push({ name: p.name, live: p.live });
  else if (o.status !== p.status) {
    if (p.status === 'broken') changes.broken.push({ name: p.name, live: p.live, http: p.http });
    if (p.status === 'ok' && o.status === 'broken') changes.recovered.push({ name: p.name, live: p.live });
    if (p.status === 'missing') changes.missing.push({ name: p.name });
  }
}

await mkdir(DATA, { recursive: true });
await writeFile(PROJECTS, JSON.stringify({ generated_at: stamp, owner: OWNER, counts, projects }, null, 2) + '\n');
await writeFile(LAST_RUN, JSON.stringify({ run_at: stamp, counts, changes, changed: Object.values(changes).some((v) => v.length) }, null, 2) + '\n');

// INDEX.md
const lines = [
  '# فهرس مشاريع عامر كريم',
  '',
  `آخر تحديث: ${stamp.slice(0, 16).replace('T', ' ')} UTC`,
  '',
  `${counts.total} مشروع · ${counts.ok} شغال · ${counts.broken} واقف · ${counts.code} كود بس · ${counts.missing} مش موجود`,
  '',
];
for (const c of ORDER) {
  const list = projects.filter((p) => p.category === c);
  if (!list.length) continue;
  lines.push(`## ${c} (${list.length})`, '', '| المشروع | الوصف | اللينك | الحالة |', '| --- | --- | --- | --- |');
  for (const p of list) {
    const link = p.live ? `[${p.host}](${p.live})` : p.repo ? `[الكود](${p.repo})` : '—';
    const badge = p.status === 'ok' ? 'شغال' : p.status === 'broken' ? `واقف (${p.http || 'خطأ'})` : p.status === 'missing' ? 'مش موجود' : 'كود بس';
    lines.push(`| ${p.name} | ${(p.desc || '').replace(/\|/g, '/')} | ${link} | ${badge} |`);
  }
  lines.push('');
}
await writeFile(path.join(ROOT, 'INDEX.md'), lines.join('\n'));

// README counts block
const readmePath = path.join(ROOT, 'README.md');
if (existsSync(readmePath)) {
  const readme = await readFile(readmePath, 'utf8');
  const block = [
    '<!-- counts:start -->',
    `| إجمالي | شغال | واقف | كود بس |`,
    `| --- | --- | --- | --- |`,
    `| ${counts.total} | ${counts.ok} | ${counts.broken} | ${counts.code} |`,
    '',
    `آخر فحص: ${stamp.slice(0, 16).replace('T', ' ')} UTC`,
    '<!-- counts:end -->',
  ].join('\n');
  const updated = readme.includes('<!-- counts:start -->')
    ? readme.replace(/<!-- counts:start -->[\s\S]*<!-- counts:end -->/, block)
    : readme;
  await writeFile(readmePath, updated);
}

console.log(JSON.stringify({ counts, changes }, null, 2));

/* HackCheck — build manifest checks and digest maths. Eng Amer Karim. */
(function (root) {
  'use strict';

  /* FNV-1a, 32-bit. Deterministic, dependency free, good enough to spot a
     manifest that changed between two runs. */
  function fnv1a(str) {
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i) & 0xff;
      h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
    }
    return h >>> 0;
  }

  function hex32(n) {
    return ('00000000' + (n >>> 0).toString(16)).slice(-8);
  }

  /* Parse "name sizeKB hash" lines into entries. */
  function parse(text) {
    return String(text || '').split('\n').map(function (line) {
      var p = line.trim().split(/[\s,]+/).filter(Boolean);
      if (!p.length) return null;
      return { name: p[0], kb: Number(p[1]) || 0, hash: (p[2] || '').toLowerCase() };
    }).filter(Boolean);
  }

  /* A stable digest over the manifest: sorted by name, so the order the user
     typed them in does not change the answer. */
  function digest(entries) {
    var sorted = entries.slice().sort(function (a, b) { return a.name < b.name ? -1 : a.name > b.name ? 1 : 0; });
    var canonical = sorted.map(function (e) { return e.name + ':' + e.kb + ':' + e.hash; }).join('\n');
    return { hex: hex32(fnv1a(canonical)), count: sorted.length, bytes: canonical.length };
  }

  function duplicates(entries) {
    var seen = {}, dup = [];
    entries.forEach(function (e) {
      var k = e.name.toLowerCase();
      if (seen[k]) { if (dup.indexOf(e.name) === -1) dup.push(e.name); }
      else seen[k] = true;
    });
    return dup;
  }

  function missing(entries, required) {
    var have = {};
    entries.forEach(function (e) { have[e.name.toLowerCase()] = true; });
    return String(required || '').split(/[\s,]+/).filter(Boolean).filter(function (r) {
      return !have[r.toLowerCase()];
    });
  }

  /* Files that carry a hash vs files that don't: an unhashed file can't be
     verified, so it counts against the build. */
  function hashCoverage(entries) {
    var withHash = entries.filter(function (e) { return /^[0-9a-f]{8,}$/.test(e.hash); }).length;
    var total = entries.length;
    return { withHash: withHash, total: total, pct: total ? Number(((withHash / total) * 100).toFixed(2)) : 0 };
  }

  function totalSize(entries) {
    var kb = entries.reduce(function (a, e) { return a + (Number(e.kb) || 0); }, 0);
    return { kb: Number(kb.toFixed(2)), mb: Number((kb / 1024).toFixed(3)) };
  }

  /* The verdict: every required file present, no duplicate names, every file
     hashed, and nothing over the size ceiling. */
  function verdict(entries, required, maxKb) {
    var dup = duplicates(entries);
    var miss = missing(entries, required);
    var cov = hashCoverage(entries);
    var over = entries.filter(function (e) { return Number(e.kb) > Number(maxKb); }).map(function (e) { return e.name; });
    var problems = [];
    if (miss.length) problems.push(miss.length + ' ملف مطلوب ناقص');
    if (dup.length) problems.push(dup.length + ' اسم مكرر');
    if (cov.withHash < cov.total) problems.push((cov.total - cov.withHash) + ' ملف من غير بصمة');
    if (over.length) problems.push(over.length + ' ملف أكبر من السقف');
    return {
      ok: problems.length === 0,
      problems: problems,
      missing: miss,
      duplicates: dup,
      unhashed: entries.filter(function (e) { return !/^[0-9a-f]{8,}$/.test(e.hash); }).map(function (e) { return e.name; }),
      over: over,
      coverage: cov,
      size: totalSize(entries),
      digest: digest(entries)
    };
  }

  var api = { fnv1a: fnv1a, hex32: hex32, parse: parse, digest: digest, duplicates: duplicates, missing: missing, hashCoverage: hashCoverage, totalSize: totalSize, verdict: verdict };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Check = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* Skill Pack — inventory coverage, staleness and a keep-or-archive score. Eng Amer Karim. */
(function (root) {
  'use strict';

  function parse(text) {
    return String(text || '').split('\n').map(function (line) {
      var p = line.trim().split('|').map(function (x) { return x.trim(); });
      if (p.length < 4) return null;
      return {
        name: p[0],
        category: (p[1] || 'عام').toLowerCase(),
        uses: Number(p[2]) || 0,
        daysSince: Number(p[3]) || 0
      };
    }).filter(Boolean);
  }

  /* Coverage: how many categories exist and how many skills each holds. */
  function coverage(skills) {
    var byCat = {}, total = skills.length;
    skills.forEach(function (s) { byCat[s.category] = (byCat[s.category] || 0) + 1; });
    var cats = Object.keys(byCat).map(function (k) {
      return { category: k, count: byCat[k], pct: total ? Number(((byCat[k] / total) * 100).toFixed(1)) : 0 };
    }).sort(function (a, b) { return b.count - a.count; });
    return { categories: cats.length, total: total, byCategory: cats };
  }

  /* A skill is stale when it has not run for a while and never ran much. */
  function stale(skills, daysLimit, minUses) {
    var d = Number(daysLimit) || 90;
    var m = Number(minUses) || 1;
    return skills.filter(function (s) { return s.daysSince >= d && s.uses <= m; })
      .map(function (s) { return { name: s.name, daysSince: s.daysSince, uses: s.uses }; });
  }

  /* Keep score: usage decays with time since last run. */
  function score(skill, halfLifeDays) {
    var hl = Number(halfLifeDays) || 45;
    var decay = Math.pow(0.5, skill.daysSince / hl);
    return Number(((skill.uses || 0) * decay).toFixed(2));
  }

  function verdict(skill, halfLifeDays, archiveBelow) {
    var s = score(skill, halfLifeDays);
    var cut = Number(archiveBelow) || 1;
    return { name: skill.name, score: s, keep: s >= cut };
  }

  /* Rank every skill by score, keeping the categories visible. */
  function rank(skills, halfLifeDays) {
    return skills.map(function (s) {
      return { name: s.name, category: s.category, uses: s.uses, daysSince: s.daysSince, score: score(s, halfLifeDays) };
    }).sort(function (a, b) { return b.score - a.score; });
  }

  /* Categories with only one skill are a single point of failure. */
  function thin(skills) {
    var c = coverage(skills);
    return c.byCategory.filter(function (x) { return x.count === 1; }).map(function (x) { return x.category; });
  }

  /* What archiving the dead weight removes. */
  function archivePlan(skills, halfLifeDays, archiveBelow) {
    var cut = skills.filter(function (s) { return !verdict(s, halfLifeDays, archiveBelow).keep; });
    var kept = skills.length - cut.length;
    return {
      archive: cut.map(function (s) { return s.name; }),
      count: cut.length,
      kept: kept,
      keptPct: skills.length ? Number(((kept / skills.length) * 100).toFixed(1)) : 0
    };
  }

  var api = { parse: parse, coverage: coverage, stale: stale, score: score, verdict: verdict, rank: rank, thin: thin, archivePlan: archivePlan };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Skill = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

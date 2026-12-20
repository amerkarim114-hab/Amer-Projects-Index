/* Profile Card — portfolio language mix, activity and what to pin first. Eng Amer Karim. */
(function (root) {
  'use strict';

  function parse(text) {
    return String(text || '').split('\n').map(function (line) {
      var p = line.trim().split('|').map(function (x) { return x.trim(); });
      if (p.length < 4) return null;
      return {
        name: p[0],
        stars: Number(p[1]) || 0,
        lang: (p[2] || 'other').toLowerCase(),
        daysSince: Number(p[3]) || 0
      };
    }).filter(Boolean);
  }

  /* Language mix by repository count. */
  function languages(repos) {
    var by = {}, total = repos.length;
    repos.forEach(function (r) { by[r.lang] = (by[r.lang] || 0) + 1; });
    return Object.keys(by).map(function (k) {
      return { lang: k, count: by[k], pct: total ? Number(((by[k] / total) * 100).toFixed(1)) : 0 };
    }).sort(function (a, b) { return b.count - a.count; });
  }

  /* Activity: stars weighted by recency, halving every half-life. */
  function activity(repo, halfLife) {
    var hl = Number(halfLife) || 90;
    var decay = Math.pow(0.5, repo.daysSince / hl);
    return Number(((1 + repo.stars) * decay).toFixed(2));
  }

  function total(repos, halfLife) {
    var sum = repos.reduce(function (a, r) { return a + activity(r, halfLife); }, 0);
    return Number(sum.toFixed(1));
  }

  function rank(repos, halfLife) {
    return repos.map(function (r) {
      return { name: r.name, lang: r.lang, stars: r.stars, daysSince: r.daysSince, score: activity(r, halfLife) };
    }).sort(function (a, b) { return b.score - a.score; });
  }

  /* Pins: the best of each language first, then the rest by score, so the card
     shows range rather than five repositories in the same language. */
  function pins(repos, halfLife, count) {
    var n = Number(count) || 6;
    var ranked = rank(repos, halfLife);
    var seen = {}, out = [];
    ranked.forEach(function (r) {
      if (out.length < n && !seen[r.lang]) { seen[r.lang] = true; out.push(r); }
    });
    ranked.forEach(function (r) {
      if (out.length < n && out.indexOf(r) === -1) out.push(r);
    });
    return out.slice(0, n);
  }

  /* Repositories that have gone quiet. */
  function quiet(repos, days) {
    var d = Number(days) || 365;
    return repos.filter(function (r) { return r.daysSince >= d; }).map(function (r) { return r.name; });
  }

  /* How much of the profile is one language. */
  function concentration(repos) {
    var l = languages(repos);
    return l.length ? { top: l[0].lang, pct: l[0].pct, singleLanguage: l[0].pct >= 80 } : { top: null, pct: 0, singleLanguage: false };
  }

  var api = { parse: parse, languages: languages, activity: activity, total: total, rank: rank, pins: pins, quiet: quiet, concentration: concentration };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Profile = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

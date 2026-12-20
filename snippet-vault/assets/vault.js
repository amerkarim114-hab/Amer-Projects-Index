/* Snippet Vault — snippet weight, execution order and page-load budget. Eng Amer Karim. */
(function (root) {
  'use strict';

  /* Each kilobyte of PHP costs a fixed parse time; the constant is the knob a
     site owner tunes once they know their server. */
  var MS_PER_KB = 0.12;

  function parse(text) {
    return String(text || '').split('\n').map(function (line) {
      var p = line.trim().split('|').map(function (x) { return x.trim(); });
      if (p.length < 4) return null;
      return {
        name: p[0],
        kb: Number(p[1]) || 0,
        priority: Number(p[2]) || 10,
        enabled: !/^(no|off|0|false)$/i.test(p[3] || 'yes')
      };
    }).filter(Boolean);
  }

  /* Execution order: lower priority number runs first, ties by name so the
     order is stable between runs. */
  function order(snippets) {
    return snippets.filter(function (s) { return s.enabled; })
      .slice()
      .sort(function (a, b) {
        if (a.priority !== b.priority) return a.priority - b.priority;
        return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
      });
  }

  function weight(snippets, msPerKb) {
    var k = msPerKb == null ? MS_PER_KB : Number(msPerKb);
    var enabled = snippets.filter(function (s) { return s.enabled; });
    var kb = enabled.reduce(function (a, s) { return a + s.kb; }, 0);
    return {
      count: enabled.length,
      kb: Number(kb.toFixed(2)),
      ms: Number((kb * k).toFixed(2))
    };
  }

  /* Daily cost of that parse time, per thousand page views. */
  function daily(w, viewsPerDay, msPerKb) {
    var views = Number(viewsPerDay) || 0;
    var seconds = (w.ms / 1000) * views;
    return {
      seconds: Number(seconds.toFixed(2)),
      minutes: Number((seconds / 60).toFixed(2)),
      hours: Number((seconds / 3600).toFixed(3))
    };
  }

  function budget(w, targetMs) {
    var target = Number(targetMs) || 0;
    return {
      over: w.ms > target,
      headroomMs: Number((target - w.ms).toFixed(2)),
      usedPct: target > 0 ? Number(((w.ms / target) * 100).toFixed(1)) : 0
    };
  }

  /* The snippets worth removing first: the heaviest enabled ones. */
  function heaviest(snippets, limit) {
    return snippets.filter(function (s) { return s.enabled; })
      .slice()
      .sort(function (a, b) { return b.kb - a.kb; })
      .slice(0, Number(limit) || 3)
      .map(function (s) { return { name: s.name, kb: s.kb, priority: s.priority }; });
  }

  /* What you get back if the heaviest N are switched off. */
  function trim(snippets, count, msPerKb) {
    var k = msPerKb == null ? MS_PER_KB : Number(msPerKb);
    var pick = heaviest(snippets, count);
    var kb = pick.reduce(function (a, s) { return a + s.kb; }, 0);
    return {
      removed: pick.map(function (p) { return p.name; }),
      kb: Number(kb.toFixed(2)),
      ms: Number((kb * k).toFixed(2))
    };
  }

  var api = { MS_PER_KB: MS_PER_KB, parse: parse, order: order, weight: weight, daily: daily, budget: budget, heaviest: heaviest, trim: trim };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Vault = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* Automation Atlas — workflow run volume, time and cost. Eng Amer Karim. */
(function (root) {
  'use strict';

  function parse(text) {
    return String(text || '').split('\n').map(function (line) {
      var p = line.trim().split('|').map(function (x) { return x.trim(); });
      if (p.length < 4) return null;
      return {
        name: p[0],
        runsPerDay: Number(p[1]) || 0,
        seconds: Number(p[2]) || 0,
        nodes: Number(p[3]) || 0
      };
    }).filter(Boolean);
  }

  /* Monthly run count and execution seconds for one workflow. */
  function monthly(wf, days) {
    var d = Number(days) || 30;
    var runs = wf.runsPerDay * d;
    return {
      runs: runs,
      seconds: Number((runs * wf.seconds).toFixed(1)),
      minutes: Number(((runs * wf.seconds) / 60).toFixed(1)),
      hours: Number(((runs * wf.seconds) / 3600).toFixed(2))
    };
  }

  /* Cost at a price per 1,000 executions, plus a per-node surcharge. */
  function cost(m, perThousand, perNode, nodes) {
    var pt = Number(perThousand) || 0;
    var pn = Number(perNode) || 0;
    var execCost = (m.runs / 1000) * pt;
    var nodeCost = m.runs * (Number(nodes) || 0) * pn;
    return {
      execCost: Number(execCost.toFixed(4)),
      nodeCost: Number(nodeCost.toFixed(4)),
      total: Number((execCost + nodeCost).toFixed(4))
    };
  }

  /* Batching: the same work in fewer runs, each proportionally longer. */
  function batch(wf, factor) {
    var f = Math.max(1, Number(factor) || 1);
    var runs = Math.ceil(wf.runsPerDay / f);
    var seconds = wf.seconds * f;
    return {
      runsPerDay: runs,
      seconds: Number(seconds.toFixed(1)),
      savedRuns: wf.runsPerDay - runs,
      sameWork: Number((runs * seconds).toFixed(1)) === Number((wf.runsPerDay * wf.seconds).toFixed(1))
    };
  }

  /* Rank workflows by monthly execution minutes. */
  function rank(list, days) {
    return list.map(function (wf) {
      var m = monthly(wf, days);
      return { name: wf.name, runs: m.runs, minutes: m.minutes, nodes: wf.nodes };
    }).sort(function (a, b) { return b.minutes - a.minutes; });
  }

  /* Whole-suite totals. */
  function suite(list, days, perThousand, perNode) {
    var runs = 0, minutes = 0, total = 0;
    list.forEach(function (wf) {
      var m = monthly(wf, days);
      runs += m.runs;
      minutes += m.minutes;
      total += cost(m, perThousand, perNode, wf.nodes).total;
    });
    return {
      workflows: list.length,
      runs: runs,
      minutes: Number(minutes.toFixed(1)),
      hours: Number((minutes / 60).toFixed(2)),
      cost: Number(total.toFixed(4))
    };
  }

  var api = { parse: parse, monthly: monthly, cost: cost, batch: batch, rank: rank, suite: suite };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Atlas = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

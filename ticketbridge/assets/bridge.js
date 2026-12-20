/* TicketBridge — ticket routing, SLA and load maths. Eng Amer Karim. */
(function (root) {
  'use strict';

  /* Rules look like: label=#channel:priority:minutes, one per line. */
  function parseRules(text) {
    return String(text || '').split('\n').map(function (line) {
      var t = line.trim();
      if (!t) return null;
      var m = t.match(/^([^=]+)=([^:]+):([0-9]+):([0-9]+)$/);
      if (!m) return null;
      return { label: m[1].trim().toLowerCase(), channel: m[2].trim(), priority: Number(m[3]), minutes: Number(m[4]) };
    }).filter(Boolean);
  }

  /* First matching rule wins; anything unmatched goes to the fallback channel
     with the lowest priority number (5) and a 24h window. */
  function route(labels, rules, fallbackChannel) {
    var ls = (labels || []).map(function (l) { return String(l).trim().toLowerCase(); }).filter(Boolean);
    for (var i = 0; i < rules.length; i++) {
      if (ls.indexOf(rules[i].label) !== -1) {
        return { matched: true, channel: rules[i].channel, priority: rules[i].priority, minutes: rules[i].minutes, by: rules[i].label };
      }
    }
    return { matched: false, channel: fallbackChannel || '#triage', priority: 5, minutes: 1440, by: null };
  }

  /* Priority score: lower number is more urgent, and each extra day of age
     makes a ticket heavier. Used to order a queue. */
  function score(priority, ageMinutes) {
    var p = (priority === 0 || priority) ? Number(priority) : 5;
    var a = Number(ageMinutes) || 0;
    return Number(((6 - p) * 100 + a / 10).toFixed(2));
  }

  function sla(openedMinutesAgo, windowMinutes) {
    var used = Number(openedMinutesAgo) || 0;
    var win = Number(windowMinutes) || 0;
    var remaining = win - used;
    return {
      remaining: Number(remaining.toFixed(0)),
      usedPct: win > 0 ? Number(((used / win) * 100).toFixed(1)) : 0,
      breached: remaining < 0,
      atRisk: remaining >= 0 && win > 0 && used / win >= 0.8
    };
  }

  /* Least-loaded assignee: the one with the fewest open tickets, ties go to
     the earlier name so the answer is stable. */
  function assign(assignees, openCounts) {
    var best = null;
    (assignees || []).forEach(function (a, i) {
      var load = Number((openCounts || [])[i]) || 0;
      if (!best || load < best.load || (load === best.load && a < best.name)) best = { name: a, load: load };
    });
    return best || { name: null, load: 0 };
  }

  /* Aggregate a ticket list into per-channel and per-priority counts. */
  function summarize(tickets) {
    var byChannel = {}, byPriority = {}, breached = 0, atRisk = 0;
    tickets.forEach(function (t) {
      byChannel[t.channel] = (byChannel[t.channel] || 0) + 1;
      byPriority[t.priority] = (byPriority[t.priority] || 0) + 1;
      var s = sla(t.ageMinutes, t.minutes);
      if (s.breached) breached++;
      else if (s.atRisk) atRisk++;
    });
    return { total: tickets.length, byChannel: byChannel, byPriority: byPriority, breached: breached, atRisk: atRisk, healthy: tickets.length - breached - atRisk };
  }

  /* Order the queue: breached first, then by score. */
  function queue(tickets) {
    return tickets.slice().sort(function (a, b) {
      var sa = sla(a.ageMinutes, a.minutes), sb = sla(b.ageMinutes, b.minutes);
      if (sa.breached !== sb.breached) return sa.breached ? -1 : 1;
      return score(b.priority, b.ageMinutes) - score(a.priority, a.ageMinutes);
    });
  }

  var api = { parseRules: parseRules, route: route, score: score, sla: sla, assign: assign, summarize: summarize, queue: queue };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Bridge = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

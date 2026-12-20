/* MacroDeck — key chord normalisation, conflicts and time saved. Eng Amer Karim. */
(function (root) {
  'use strict';
  var MODS = ['cmd', 'ctrl', 'alt', 'shift', 'fn'];
  var ALIAS = { command: 'cmd', meta: 'cmd', super: 'cmd', control: 'ctrl', option: 'alt', opt: 'alt' };

  function parseChord(text) {
    var parts = String(text || '').toLowerCase().split('+').map(function (p) { return p.trim(); }).filter(Boolean);
    var mods = [], key = '';
    parts.forEach(function (p) {
      var m = ALIAS[p] || p;
      if (MODS.indexOf(m) !== -1) { if (mods.indexOf(m) === -1) mods.push(m); }
      else key = m;
    });
    mods.sort(function (a, b) { return MODS.indexOf(a) - MODS.indexOf(b); });
    return { mods: mods, key: key, norm: mods.concat(key ? [key] : []).join('+') };
  }

  function parseMacros(text) {
    return String(text || '').split('\n').map(function (line) {
      var t = line.trim();
      if (!t) return null;
      var m = t.split('=>');
      if (m.length < 2) return null;
      var chord = parseChord(m[0]);
      var expansion = m[1].trim();
      return { chord: chord, expansion: expansion, chars: expansion.length };
    }).filter(Boolean);
  }

  /* Two macros collide when their normalised chords match. */
  function conflicts(macros) {
    var seen = {}, out = [];
    macros.forEach(function (m) {
      if (seen[m.chord.norm]) out.push(m.chord.norm);
      else seen[m.chord.norm] = true;
    });
    return out;
  }

  /* Time to type the expansion by hand vs the time the macro takes. */
  function savings(macro, charsPerMinute, macroMs) {
    var cpm = Number(charsPerMinute) || 200;
    var typedSeconds = (macro.chars / cpm) * 60;
    var macroSeconds = (Number(macroMs) || 0) / 1000;
    var keys = macro.chord.mods.length + (macro.chord.key ? 1 : 0);
    return {
      keys: keys,
      typedSeconds: Number(typedSeconds.toFixed(2)),
      macroSeconds: Number(macroSeconds.toFixed(2)),
      savedSeconds: Number((typedSeconds - macroSeconds).toFixed(2)),
      ratio: macroSeconds > 0 ? Number((typedSeconds / macroSeconds).toFixed(2)) : 0
    };
  }

  /* Total macro time: the keys pressed plus the delay between steps. */
  function duration(steps, delayMs) {
    var n = Number(steps) || 0;
    var d = Number(delayMs) || 0;
    return { ms: n * d, seconds: Number(((n * d) / 1000).toFixed(2)) };
  }

  /* Rank macros by what they save over a day of use. */
  function rank(macros, charsPerMinute, macroMs, usesPerDay) {
    var uses = Number(usesPerDay) || 1;
    return macros.map(function (m) {
      var s = savings(m, charsPerMinute, macroMs);
      return {
        chord: m.chord.norm,
        chars: m.chars,
        savedSeconds: s.savedSeconds,
        savedPerDay: Number((s.savedSeconds * uses).toFixed(1)),
        savedPerDayMin: Number(((s.savedSeconds * uses) / 60).toFixed(2))
      };
    }).sort(function (a, b) { return b.savedPerDay - a.savedPerDay; });
  }

  var api = { parseChord: parseChord, parseMacros: parseMacros, conflicts: conflicts, savings: savings, duration: duration, rank: rank };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Macro = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

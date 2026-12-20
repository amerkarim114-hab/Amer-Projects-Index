/* VoiceBits — speech duration, file size and chunk planning maths. Eng Amer Karim. */
(function (root) {
  'use strict';
  function words(text) {
    var t = String(text || '').trim();
    if (!t) return 0;
    return t.split(/\s+/).length;
  }
  function chars(text) { return String(text || '').length; }
  function duration(text, wpm) {
    var w = words(text);
    var rate = Number(wpm) || 150;
    var seconds = (w / rate) * 60;
    return { words: w, seconds: Number(seconds.toFixed(2)), minutes: Number((seconds / 60).toFixed(3)) };
  }
  function size(seconds, kbps) {
    var s = Number(seconds) || 0, b = Number(kbps) || 0;
    var bytes = (s * b * 1000) / 8;
    return { bytes: Math.round(bytes), kb: Number((bytes / 1000).toFixed(2)), mb: Number((bytes / 1e6).toFixed(3)) };
  }
  function chunks(text, maxChars) {
    var max = Number(maxChars) || 100;
    var ws = String(text || '').trim().split(/\s+/).filter(Boolean);
    var out = [], cur = '';
    ws.forEach(function (w) {
      if (w.length > max) {
        if (cur) { out.push(cur); cur = ''; }
        for (var i = 0; i < w.length; i += max) out.push(w.slice(i, i + max));
        return;
      }
      var next = cur ? cur + ' ' + w : w;
      if (next.length > max) { out.push(cur); cur = w; }
      else cur = next;
    });
    if (cur) out.push(cur);
    return out.map(function (c, i) {
      return { index: i + 1, text: c, chars: c.length, words: words(c) };
    });
  }
  function cuePlan(text, charsPerSecond, pauseSec) {
    var cps = Number(charsPerSecond) || 15;
    var pause = Number(pauseSec) || 0;
    var sentences = String(text || '').split(/(?<=[.!?؟])\s+/).filter(Boolean);
    var total = 0;
    var rows = sentences.map(function (s) {
      var c = chars(s);
      var d = c / cps + pause;
      total += d;
      return { sentence: s, chars: c, seconds: Number(d.toFixed(2)) };
    });
    return { rows: rows, totalSeconds: Number(total.toFixed(2)), sentences: rows.length };
  }
  function budget(mb, kbps) {
    var bytes = (Number(mb) || 0) * 1e6;
    var perSec = ((Number(kbps) || 0) * 1000) / 8;
    var seconds = perSec > 0 ? bytes / perSec : 0;
    return { seconds: Math.round(seconds), minutes: Number((seconds / 60).toFixed(1)) };
  }
  var api = { words: words, chars: chars, duration: duration, size: size, chunks: chunks, cuePlan: cuePlan, budget: budget };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Voice = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* Key PDA Lab — seed derivation, bump search and collision maths. Eng Amer Karim. */
(function (root) {
  'use strict';

  /* FNV-1a over the seed parts plus the bump, used as a stand-in for the
     off-curve test so the derivation is reproducible in the browser. */
  function hash(parts) {
    var h = 0x811c9dc5;
    var s = parts.join('|');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i) & 0xff;
      h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
    }
    return h >>> 0;
  }

  function hex(n) {
    return ('00000000' + (n >>> 0).toString(16)).slice(-8);
  }

  /* Search bumps from 255 down until the hash lands on an allowed value. */
  function derive(seeds, onCurveMod) {
    var mod = Number(onCurveMod) || 2;
    var attempts = [];
    for (var bump = 255; bump >= 0; bump--) {
      var h = hash(seeds.concat([String(bump)]));
      var offCurve = h % mod === 0;
      attempts.push({ bump: bump, hex: hex(h), offCurve: offCurve });
      if (offCurve) {
        return { seeds: seeds, bump: bump, address: hex(h), tries: attempts.length, attempts: attempts };
      }
    }
    return { seeds: seeds, bump: null, address: null, tries: attempts.length, attempts: attempts };
  }

  function expectedTries(chancePerTry) {
    var c = Number(chancePerTry) || 0;
    if (c <= 0) return Infinity;
    return Number((1 / c).toFixed(2));
  }

  function atLeastOne(chancePerTry, tries) {
    var c = Math.min(1, Math.max(0, Number(chancePerTry) || 0));
    var n = Math.max(0, Number(tries) || 0);
    return Number((1 - Math.pow(1 - c, n)).toFixed(4));
  }

  /* Birthday bound: the chance of a collision among n addresses in 2^32. */
  function collision(n) {
    var count = Number(n) || 0;
    var space = Math.pow(2, 32);
    var p = 1 - Math.exp(-(count * (count - 1)) / (2 * space));
    return { probability: Number(p.toFixed(6)), likely: p >= 0.5 };
  }

  function birthdayBound(bits) {
    var b = Number(bits) || 32;
    return Math.round(Math.sqrt(2 * Math.pow(2, b) * Math.LN2));
  }

  function seedCost(seeds) {
    var bytes = seeds.reduce(function (a, s) { return a + String(s).length; }, 0);
    return { bytes: bytes, overLimit: bytes > 32 };
  }

  var api = { hash: hash, hex: hex, derive: derive, expectedTries: expectedTries, atLeastOne: atLeastOne, collision: collision, birthdayBound: birthdayBound, seedCost: seedCost };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Pda = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

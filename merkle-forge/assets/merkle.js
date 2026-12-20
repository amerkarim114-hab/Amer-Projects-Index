/* Merkle Forge — tree build, proofs, verification and distribution parsing. Eng Amer Karim. */
(function (root) {
  'use strict';
  var sha = (typeof require === 'function' && typeof module !== 'undefined') ? require('./sha256.js').sha256Hex : root.SHA256.sha256Hex;

  function leafHash(index, address, amount) { return sha('0x' + index + ':' + address + ':' + amount); }
  function pairHash(a, b) { return a <= b ? sha(a + b) : sha(b + a); }

  function build(entries) {
    var leaves = entries.map(function (e, i) { return { index: i, address: e.address, amount: e.amount, hash: leafHash(i, e.address, e.amount) }; });
    var levels = [leaves.map(function (l) { return l.hash; })];
    var cur = levels[0];
    while (cur.length > 1) {
      var next = [];
      for (var i = 0; i < cur.length; i += 2) {
        next.push(i + 1 < cur.length ? pairHash(cur[i], cur[i + 1]) : cur[i]);
      }
      levels.push(next);
      cur = next;
    }
    return { entries: leaves, levels: levels, root: cur[0] || null, depth: levels.length - 1, nodes: levels.reduce(function (a, l) { return a + l.length; }, 0) };
  }

  function proof(tree, index) {
    var out = [];
    var idx = index;
    for (var l = 0; l < tree.levels.length - 1; l++) {
      var level = tree.levels[l];
      var sib = idx % 2 === 0 ? idx + 1 : idx - 1;
      if (sib < level.length) out.push(level[sib]);
      idx = Math.floor(idx / 2);
    }
    return out;
  }

  function verify(leaf, proofArr, root) {
    var h = leaf;
    for (var i = 0; i < proofArr.length; i++) h = pairHash(h, proofArr[i]);
    return h === root;
  }

  function parseCsv(text) {
    var rows = [], errors = [], seen = {};
    String(text || '').split('\n').forEach(function (line, n) {
      var l = line.trim();
      if (!l) return;
      if (n === 0 && /address/i.test(l) && /amount/i.test(l)) return;
      var parts = l.split(/[,\t;]/).map(function (s) { return s.trim(); });
      if (parts.length < 2) { errors.push({ line: n + 1, reason: 'needs address,amount' }); return; }
      var address = parts[0], amount = Number(parts[1]);
      if (!address) { errors.push({ line: n + 1, reason: 'empty address' }); return; }
      if (!isFinite(amount) || amount < 0) { errors.push({ line: n + 1, reason: 'amount is not a positive number' }); return; }
      if (seen[address]) { errors.push({ line: n + 1, reason: 'duplicate address of line ' + seen[address] }); return; }
      seen[address] = n + 1;
      rows.push({ address: address, amount: amount });
    });
    var total = rows.reduce(function (a, r) { return a + r.amount; }, 0);
    return {
      entries: rows, errors: errors,
      stats: {
        recipients: rows.length, total: Number(total.toFixed(6)),
        average: rows.length ? Number((total / rows.length).toFixed(6)) : 0,
        max: rows.length ? Math.max.apply(null, rows.map(function (r) { return r.amount; })) : 0,
        min: rows.length ? Math.min.apply(null, rows.map(function (r) { return r.amount; })) : 0,
        dust: rows.filter(function (r) { return r.amount === 0; }).length,
        duplicates: errors.filter(function (e) { return /duplicate/.test(e.reason); }).length
      }
    };
  }

  function exportJson(tree) {
    return JSON.stringify({
      root: tree.root, depth: tree.depth, count: tree.entries.length,
      claims: tree.entries.map(function (e) {
        return { index: e.index, address: e.address, amount: e.amount, proof: proof(tree, e.index) };
      })
    }, null, 2);
  }

  var api = { leafHash: leafHash, pairHash: pairHash, build: build, proof: proof, verify: verify, parseCsv: parseCsv, exportJson: exportJson };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Merkle = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

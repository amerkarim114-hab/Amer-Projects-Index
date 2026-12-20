# Merkle Forge

A real Merkle tree and airdrop distribution tool in the browser, by **Eng Amer Karim**.

Paste `address,amount` lines, get one root that commits to the whole list, a proof per address, and a verifier you can break on purpose.

## What it computes

- **SHA-256 from scratch** (FIPS 180-4): message padding, 64 rounds, no library. Checked against the official vectors for `""`, `"abc"` and the 448-bit string.
- **Leaves**: `SHA256("0x" + index + ":" + address + ":" + amount)`.
- **Pairs**: `SHA256(sorted(a, b))` so the tree is second-preimage resistant.
- **Proofs**: the sibling hash at every level, `log₂(n)` of them, verified by folding back to the root.
- **List hygiene**: header row skipped, duplicate addresses rejected with the line number, non-numeric or negative amounts rejected, totals/average/min/max/dust computed.
- **Export**: JSON with the root, depth and every claim with its proof.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | CSV input, tree view, proof panel, numbers |
| `docs.html` | The hashing and proof rules |
| `assets/sha256.js` | SHA-256 implementation |
| `assets/merkle.js` | Tree, proofs, verification, CSV parsing |
| `assets/motion.js` | Shared reveal + count-up helpers |
| `test.mjs` | `node test.mjs` |

## Tests

```bash
node test.mjs
```

Covers the three FIPS vectors, list parsing (totals, duplicates, bad amounts), a 4-leaf tree (depth 2, 7 nodes, deterministic root), all four proofs verifying, a tampered amount failing, an odd leaf count, and the exported claim shape.

## Live

- GitHub Pages: https://amerkarim114-hab.github.io/Merkle-Forge/
- Vercel: https://merkle-forge.vercel.app/

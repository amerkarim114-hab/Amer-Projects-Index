# Governance Desk

Weighted governance voting with real delegation maths, by **Eng Amer Karim**.

Paste voters (`id,weight,delegate`) and votes (`id,choice`); the page resolves delegation chains to their end, detects cycles instead of hanging, tallies by effective weight, and reports turnout, quorum and the verdict.

## What it computes

- **Delegation resolution**: each voter's weight walks the chain to the last voter with no delegate. A missing delegate leaves the weight where it is instead of losing it.
- **Cycle detection**: `a → b → a` is caught, reported, and excluded from the tally.
- **Tally** by effective power, with turnout, top-option share, quorum and a strict pass threshold (`share > pass`, not `≥`).
- **Rejections**: duplicate voter ids, negative or non-numeric weights.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Voters, votes, verdict, bars, effective-power table |
| `docs.html` | The delegation algorithm |
| `assets/gov.js` | Resolution and tally (runs in Node too) |
| `assets/motion.js` | Shared reveal + count-up helpers |
| `test.mjs` | `node test.mjs` |

## Tests

```bash
node test.mjs
```

Covers a three-step chain (10 → 5 → 1 = 16 at the end), a two-node cycle being caught, a missing delegate keeping its weight, 8 parsed voters, weight rejection, the sample tally (yes 810, no 530, total 1340, 100% turnout, 60.45% share, passed) and a low-turnout case failing quorum.

## Live

- GitHub Pages: https://amerkarim114-hab.github.io/Governance-Desk/
- Vercel: pending the daily deployment limit reset

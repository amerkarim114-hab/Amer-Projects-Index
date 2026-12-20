# Key PDA Lab

Seed derivation, bump search and collision odds, by **Eng Amer Karim**.

Write your seeds, pick the acceptance condition and see the derived address, the bump it landed on and how many tries that took. The page also shows the expected tries, the chance of a hit within eight tries, the collision odds as the address count grows, the birthday bound for a space size, and the seed byte cost.

## What it computes

- **Hash**: FNV-1a over the seeds plus the bump.
- **Bump search**: from 255 down until the hash satisfies the condition.
- **Tries**: the chance per try, the expected tries, and the chance within n tries.
- **Collision**: `1 - e^(-(n(n-1))/(2 x space))`, plus the birthday bound.
- **Seeds**: total bytes against the 32-byte limit.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Seeds, condition, attempts table, collision panel |
| `docs.html` | Every formula, and what the model does not do |
| `assets/pda.js` | The maths (runs in Node too) |
| `test.mjs` | `node test.mjs` |

## Tests

```bash
node test.mjs
```

Covers the published FNV-1a values for an empty input and `a`, a deterministic derivation landing on bump 255 in one try, different seeds giving a different address, a stricter condition taking more tries, expected tries of 2 and 4, 0.9375 for four tries at 50%, a 68.8% collision at 100,000 addresses in 2^32, the 77,163 birthday bound, and seed bytes with the 32-byte limit.

## Live

https://amerkarim114-hab.github.io/Amer-Projects-Index/key-pda-lab/

## Idea

Derived from the key-to-asset-key mapping idea; the code, UI and maths were written from scratch. This is a teaching model: the hash is FNV-1a, not ed25519, so the addresses are not real network addresses.

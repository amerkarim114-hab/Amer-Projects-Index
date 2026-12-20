# TokenWrap Lab

Token-2022 transfer fees and interest-bearing maths, by **Eng Amer Karim**.

Set an amount, a fee in basis points and an optional absolute cap; the page computes the fee the way the runtime does (truncated, not rounded), shows the balance decaying across repeated transfers, and computes interest on the same token.

## What it computes

- **Transfer fee**: `raw = amount x bps / 10000`, capped by the maximum fee, then truncated to the token's decimals.
- **Decay series**: each transfer charges on the previous net, so the balance falls faster than a straight line, charted and tabulated.
- **Interest**: simple, monthly-compounded and daily-compounded accrual, plus the effective annual rate derived from the result.
- **The truncation detail**: 333 tokens at 30 bps is 0.999, which truncates to 0.99 at two decimals.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Fee inputs, decay chart, interest panel, series table |
| `docs.html` | Every formula |
| `assets/wrap.js` | The maths (runs in Node too) |
| `assets/motion.js` | Shared reveal + count-up helpers |
| `test.mjs` | `node test.mjs` |

## Tests

```bash
node test.mjs
```

Covers a 50 bps fee on 1,000 (5 fee, 995 net), the cap kicking in at 2, truncation instead of rounding, zero basis points, simple vs daily interest over a year, a half-year case, and a five-step decay series.

## Live

- GitHub Pages: https://amerkarim114-hab.github.io/TokenWrap-Lab/
- Vercel: pending the daily deployment limit reset

## Idea

Derived from the token-2022 wrapper idea; the code, UI and maths here were written from scratch.

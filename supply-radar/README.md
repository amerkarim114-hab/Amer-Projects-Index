# Supply Radar

A circulating-supply model you can argue with, by **Eng Amer Karim**.

Set the emission schedule, the vesting cliffs and the burns; the page computes circulating supply month by month, draws the curve, and reports monthly inflation and the next halving.

## What it computes

- `circulating(m) = max(0, float + emitted(m) + vested(m) − burned(m))`
- **Emissions with halvings**: each era pays `perMonth / 2^era`, and the boundary month is split correctly instead of rounded.
- **Vesting**: nothing before the cliff, then linear to full.
- **Burns**: applied once, subtracted from that month onward.
- **Monthly inflation**: `(circ(m) − circ(m−1)) / circ(m−1) × 100` — the number that matters, not a share of max supply.
- **Dates**: month arithmetic that clamps to the end of short months (31 Jan + 1 month = 29 Feb 2024).
- **Export**: CSV of every month.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Controls, curve, monthly table, readings |
| `docs.html` | Every formula |
| `assets/supply.js` | The model (no dependencies, runs in Node) |
| `assets/motion.js` | Shared reveal + count-up helpers |
| `test.mjs` | `node test.mjs` |

## Tests

```bash
node test.mjs
```

Covers emission across three halvings, vesting at the cliff and beyond, a hand-computed snapshot (float 100 + emission 30 + vesting 50 − burn 50 = 130), halving boundaries, leap-month date arithmetic, CSV shape, and a 60-month run of the default model that never exceeds max supply.

## Live

- GitHub Pages: https://amerkarim114-hab.github.io/Supply-Radar/
- Vercel: pending the daily deployment limit reset

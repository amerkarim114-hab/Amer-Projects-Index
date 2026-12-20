# Rewards Lens

A proportional reward-split calculator, by **Eng Amer Karim**.

Set the epoch pool, how many epochs a day, your witness count and the rest of the network's witnesses. The page computes your weight, your share of the pool, your per-epoch and monthly reward, what one more hotspot in the network costs you, and what one more witness is worth.

## What it computes

- **Weight**: `base + min(witnesses, cap)`.
- **Share**: your weight over the network's total weight; the split always adds back to the pool.
- **Income**: per epoch, per day, per period, in pool units and in USD.
- **Dilution**: the drop in your reward when one more hotspot joins.
- **Witness value**: the gain from one more witness, and zero once you are at the cap.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Pool settings, your hotspot, dilution card, share chart, scenarios |
| `docs.html` | Every formula |
| `assets/rewards.js` | The maths (runs in Node too) |
| `test.mjs` | `node test.mjs` |

## Tests

```bash
node test.mjs
```

Covers the weight cap, an even four-way split summing to the pool, a 6-of-11 hotspot taking 600 of 1,100, the projection to 84 a day and 5,040 USD over 30 days, a dilution of 50 units at 8.333%, a witness gain of 41.6667, and the cap case.

## Live

- GitHub Pages: https://amerkarim114-hab.github.io/Rewards-Lens/
- Vercel: see the deployment link reported to the user

## Idea

Derived from the rewards-API idea; the code, UI and maths were written from scratch.

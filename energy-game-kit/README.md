# Energy Game Kit

A game-economy energy simulator, by **Eng Amer Karim**.

Set the energy cap, the regen speed, the match cost and the refill price. The page shows what your bar looks like when you come back, how much energy burned against a full bar while you were away, how many matches a day regen alone supports, and what a match really costs if you buy refills.

## What it computes

- **Regen**: `floor(seconds / secondsPerEnergy)`, capped at the bar.
- **Waste**: energy that regenerated while the bar was already full — the number most games hide.
- **Daily capacity**: energy per day from 86,400 seconds, matches per day, hours per match.
- **Refill economics**: cost per energy unit, cost per match bought, matches per bar, and the break-even time against waiting.
- **Sustainability**: whether a given daily match count is covered by regen or leaves a deficit.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Game settings, return panel, day curve, purchase decision table |
| `docs.html` | Every formula |
| `assets/energy.js` | The maths (runs in Node too) |
| `test.mjs` | `node test.mjs` |

## Tests

```bash
node test.mjs
```

Covers regen over 2 and 30 hours, capping and waste from a nearly full bar, time-to-full, matches and leftovers, a 240-energy day at 6 minutes per energy, refill cost per match (0.5 over 100 energy at 5 per match = 0.025), a 20-hour break-even, and a deficit case at 60 matches.

## Live

- GitHub Pages: https://amerkarim114-hab.github.io/Energy-Game-Kit/
- Vercel: pending the daily deployment limit reset

## Idea

Derived from the game-preset idea; the code, UI and maths were written from scratch.

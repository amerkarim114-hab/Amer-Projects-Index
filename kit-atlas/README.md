# Kit Atlas

Bill of materials cost and lead time, by **Eng Amer Karim**.

List each part with its quantity, unit price and lead days. The page totals the kit, names the part that gates the build, orders the purchase by lead time, prices the money tied up while waiting, and shows what a cheaper but slower substitute costs you in time.

## What it computes

- **Line and kit totals**: quantity times price, summed.
- **Lead**: the longest lead time, which is what the build waits for, with the blocking parts named.
- **Order**: parts sorted by lead time, then by cost.
- **Holding**: `sum(cost x leadDays / monthDays) x monthlyRate`.
- **Substitute**: the saving and the extra days.
- **Biggest**: parts at or above a share of the kit, the ones worth negotiating.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Parts, totals, lead order, holding cost, big parts and substitutes |
| `docs.html` | Every formula |
| `assets/kit.js` | The maths (runs in Node too) |
| `test.mjs` | `node test.mjs` |

## Tests

```bash
node test.mjs
```

Covers parsing, line totals of 25 and 5, a kit total of 42 across 16 units, a 12-day lead with the sensor as the blocker, ordering sensor then board then cable, a holding cost of 0.19 on 9.3 tied value at 2% monthly, a substitute saving 3.2 (26.7%) for three extra days, and two parts above a 25% share.

## Live

https://amerkarim114-hab.github.io/Amer-Projects-Index/kit-atlas/

## Idea

Derived from the component kit idea; the code, UI and maths were written from scratch.

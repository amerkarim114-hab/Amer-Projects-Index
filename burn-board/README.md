# Burn Board

Burn-event analytics with honest rates, by **Eng Amer Karim**.

Paste `date,amount,signature,label` lines and the page computes the burn rate per hour and per day, the 7-day and 30-day rates, the share of supply burned, and how long 1% more would take at the current pace.

## What it computes

- **Parsing** with duplicate protection by signature, date validation and positive-amount checks; events sorted before any maths.
- `span = last − first`, `perDay = total / span`, `perHour = perDay / 24`.
- **Rolling rates** anchored to the newest event, not to today, so stale data does not read as zero activity.
- `pctOfSupply`, `daysToBurn1pct = supply × 0.01 / rate30`, and a 90-day linear projection from the 30-day rate.
- **CSV export** of the cumulative series.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Input, curve with projection, table, readings |
| `docs.html` | Every rate and its formula |
| `assets/burn.js` | Parsing and analytics (runs in Node too) |
| `assets/motion.js` | Shared reveal + count-up helpers |
| `test.mjs` | `node test.mjs` |

## Tests

```bash
node test.mjs
```

Covers 12 parsed events, duplicate/date/amount rejection, a hand-checked total (1,572,500 over 77 days = 20,422.08 per day), the 1.573% supply share, 7-day and 30-day event windows, the largest event, projection monotonicity and the empty case.

## Live

- GitHub Pages: https://amerkarim114-hab.github.io/Burn-Board/
- Vercel: pending the daily deployment limit reset

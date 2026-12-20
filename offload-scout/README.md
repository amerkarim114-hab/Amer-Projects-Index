# Offload Scout

Reads a daily offload file instead of just storing it, by **Eng Amer Karim**.

Paste `date,device,offload_gb` rows and the page aggregates per device, fits a trend, flags anomalies, finds missing days, and previews the exact upsert diff before anything is written.

## What it computes

- **Parsing** that rejects bad dates, empty devices, non-numeric or negative values, and duplicate `(date, device)` pairs.
- Per device: `total`, `mean`, standard deviation, min/max, and a least-squares trend with `R²` so you can tell a real trend from noise.
- **Anomalies** by z-score, `|z| ≥ 2`, skipped when the deviation is zero.
- **Missing days** from gaps between consecutive unique dates — the signature of a scraper run that never happened.
- **Upsert diff**: inserted / updated (with old → new) / unchanged against a previous snapshot.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Input, per-device cards, flags, upsert diff |
| `docs.html` | Every formula |
| `assets/offload.js` | Parsing and analysis (runs in Node too) |
| `assets/motion.js` | Shared reveal + count-up helpers |
| `test.mjs` | `node test.mjs` |

## Tests

```bash
node test.mjs
```

Covers 12 parsed rows with no errors, duplicate and bad-value rejection, two devices with a 132 GB total, a 2-day gap, a z-score anomaly on the relay device, a positive base trend, and the diff (1 insert, 1 update, 1 unchanged) plus a clean linear-regression check.

## Live

- GitHub Pages: https://amerkarim114-hab.github.io/Offload-Scout/
- Vercel: pending the daily deployment limit reset

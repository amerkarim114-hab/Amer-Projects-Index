# Ticker Board

A ticker planner, by **Eng Amer Karim**.

Enter the display width, glyph width, gap, scroll speed and hold time, plus your pairs. The page computes each line's width in pixels, its scroll time, the full rotation, how many lines a static display holds, the real average speed, and the price move behind every percent. A live preview runs with the same numbers.

## What it computes

- **Decimals by magnitude**, so a cheap coin shows its real move without a wall of zeros.
- **Line width**: character count times glyph width plus the gap.
- **Scroll and rotation**: `width / speed`, plus hold time, summed over every pair.
- **Fit**: how many lines a static display of a given width holds, and the overflow.
- **Move**: previous price from `price / (1 + pct/100)` and the absolute delta.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Display settings, pairs, live ticker preview, rotation table |
| `docs.html` | Every formula |
| `assets/ticker.js` | The maths (runs in Node too) |
| `test.mjs` | `node test.mjs` |

## Tests

```bash
node test.mjs
```

Covers decimals at each magnitude, price and percent formatting, a 20-character line at 130px, a 3.25s scroll, a two-pair rotation of 8.35s (130px and 124px lines), fit counts of 0 and 2, and the move maths at plus and minus 2.5%.

## Live

- GitHub Pages: https://amerkarim114-hab.github.io/Ticker-Board/
- Vercel: see the deployment link reported to the user

## Idea

Derived from the ESP32 crypto ticker idea; the code, UI and maths were written from scratch.

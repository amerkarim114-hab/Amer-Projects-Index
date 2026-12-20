# Asset Bay

A responsive image budget calculator, by **Eng Amer Karim**.

Set the slot width, the original's width and size, and the width you actually serve. The page builds a srcset ladder, shows each step's estimated size, computes the bytes saved against the original, compares formats, and totals the weight of a whole page of images.

## What it computes

- **Scaled size**: `base x (target / baseWidth)^2`, because pixels scale with the square of the width.
- **Ladder**: 1x, 2x, 4x of the slot, stopping at the original.
- **Saving**: served bytes and percent saved.
- **Formats**: JPEG 1.0, WebP 0.62, AVIF 0.45, PNG 1.6 as factors on the served size.
- **Page weight**: original against served across a list of images.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Slot and original inputs, ladder table, format bars, page weight |
| `docs.html` | Every formula |
| `assets/image.js` | The maths (runs in Node too) |
| `test.mjs` | `node test.mjs` |

## Tests

```bash
node test.mjs
```

Covers a half-width image being a quarter of the bytes, a double-width one being four times, a three-step ladder capped at the original, 400 KB at 1600 served at 800 giving 100 KB and 75% saved, the WebP factor, a two-image page weight of 150 KB from 600 KB (75% saved), and the human-readable formatter.

## Live

https://amerkarim114-hab.github.io/Amer-Projects-Index/asset-bay/

## Idea

Derived from the public image repository idea; the code, UI and maths were written from scratch.

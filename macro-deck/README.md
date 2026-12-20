# MacroDeck

Key chord normalisation, conflict detection and time saved, by **Eng Amer Karim**.

Write macros as `chord => text`. The page normalises each chord (modifier order and aliases like `command` or `option`), flags two macros that end up on the same chord, computes how long typing the text by hand takes against how long the macro takes, and ranks macros by seconds saved per day.

## What it computes

- **Normalisation**: aliases to `cmd/ctrl/alt/shift/fn`, sorted, de-duplicated.
- **Conflicts**: identical normalised chords, reported as a warning.
- **Savings**: `(chars / charsPerMinute) x 60` against the macro duration in seconds.
- **Per day**: savings times uses, in seconds and minutes, plus the monthly total in hours.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Macros, typing speed, ranking table, conflict panel |
| `docs.html` | Every formula |
| `assets/macro.js` | The maths (runs in Node too) |
| `test.mjs` | `node test.mjs` |

## Tests

```bash
node test.mjs
```

Covers modifier order, the `command` and `option` aliases, de-duplication, parsing `=>` lines, a conflict between `cmd+k` and `k+cmd`, savings of 3.1 seconds on an 11-character expansion at 200 cpm with a 200 ms macro (ratio 16.5), a 600 ms four-step macro, and ranking where `cmd+k` leads at 62 seconds a day.

## Live

https://amerkarim114-hab.github.io/Amer-Projects-Index/macro-deck/

## Idea

Derived from the vibe-key macro idea; the code, UI and maths were written from scratch.

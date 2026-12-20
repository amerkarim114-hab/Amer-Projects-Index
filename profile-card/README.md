# Profile Card

Portfolio analysis and pin selection, by **Eng Amer Karim**.

List your repositories with stars, language and days since the last push. The page shows the language mix, a recency-weighted activity score, the ranking, the pins that show range instead of five repositories in one language, and which repositories have gone quiet.

## What it computes

- **Language mix**: repositories per language and each share.
- **Activity**: `(1 + stars) x 0.5^(daysSince / halfLife)`, summed for the profile.
- **Rank**: repositories by that score.
- **Pins**: the best of each language first, then the rest by score.
- **Quiet**: repositories untouched for the limit.
- **Concentration**: whether one language holds 80% or more.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Repository list, pins, ranking table, language bars |
| `docs.html` | Every formula |
| `assets/profile.js` | The maths (runs in Node too) |
| `test.mjs` | `node test.mjs` |

## Tests

```bash
node test.mjs
```

Covers parsing and lowercased languages, a 50% JavaScript share, activity of 39.45 for 40 stars five days back, 0.98 for a fresh empty repository, 1.29 for five stars at 200 days, a profile total of 51.1, a ranking led by api, pins of api then kit then notes, the quiet list, and the concentration flag at 75% and 80%.

## Live

https://amerkarim114-hab.github.io/Amer-Projects-Index/profile-card/

## Idea

Derived from the profile README idea; the code, UI and maths were written from scratch.

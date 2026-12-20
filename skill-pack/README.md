# Skill Pack

Skill inventory coverage and an archive decision, by **Eng Amer Karim**.

List each skill with its category, how many times it ran and how many days since it last ran. The page reports category coverage, which skills are dead weight, a keep score that halves every half-life, the categories resting on a single skill, and what archiving the rest would leave you.

## What it computes

- **Coverage**: skills per category and each category's share.
- **Stale**: last used at or beyond the limit with one use or fewer.
- **Score**: `uses x 0.5^(days / halfLife)`, so a skill decays the longer it sits.
- **Verdict**: keep at or above the archive threshold.
- **Thin**: categories with a single skill, a single point of failure.
- **Archive plan**: what goes, what stays, and the share that stays.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Skill list, coverage, ranked table with verdicts, category bars |
| `docs.html` | Every formula |
| `assets/skill.js` | The maths (runs in Node too) |
| `test.mjs` | `node test.mjs` |

## Tests

```bash
node test.mjs
```

Covers parsing and lowercased categories, three categories with ops at 40%, one stale skill, a score of 19.1 for 20 uses three days back at a 45-day half life and 0.31 for two uses at 120 days, keep and archive verdicts, a ranking led by Deploy, the design category as the thin one, and an archive plan of two out of six leaving 60%.

## Live

https://amerkarim114-hab.github.io/Amer-Projects-Index/skill-pack/

## Idea

Derived from the custom skills collection idea; the code, UI and maths were written from scratch.

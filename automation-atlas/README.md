# Automation Atlas

Workflow run volume, execution time and cost, by **Eng Amer Karim**.

List each workflow with its daily runs, seconds per run and node count. The page computes the monthly runs, execution minutes and cost, ranks workflows by execution minutes, shows what batching the runs saves, and totals the whole suite for the month and the year.

## What it computes

- **Monthly**: `runsPerDay x days`, and the seconds, minutes and hours that adds up to.
- **Cost**: a price per 1,000 executions plus a per-node surcharge per run.
- **Batching**: fewer, longer runs (`ceil(runs / factor)`, duration times the factor) with the runs saved.
- **Rank**: workflows by monthly execution minutes, because the minutes are what costs.
- **Suite**: runs, minutes, hours and cost for everything together.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Workflow list, suite totals, ranked table, batching |
| `docs.html` | Every formula |
| `assets/atlas.js` | The maths (runs in Node too) |
| `test.mjs` | `node test.mjs` |

## Tests

```bash
node test.mjs
```

Covers parsing, 1,200 monthly runs at 3 seconds each being 60 minutes, a cost of $0.0024 execution plus $0.72 nodes, batching 40 runs by four into 10 runs of 12 seconds with the same total work, a ranking led by Backup at 240 minutes, and suite totals of 1,350 runs and 322.5 minutes.

## Live

https://amerkarim114-hab.github.io/Amer-Projects-Index/automation-atlas/

## Idea

Derived from the automation template collection idea; the code, UI and maths were written from scratch.

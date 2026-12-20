# Device Scout

Turns a daily device offload file into a parent/child picture of the network, by **Eng Amer Karim**.

Paste `date,parent,device,gb` rows and the page rolls devices up into their parents, gives each device its share, measures how concentrated each parent is (HHI), and shows how complete the daily reporting really is.

## What it computes

- **Parsing** that rejects bad dates, empty parent or device names, non-numeric or negative values, and duplicate `(date, device)` pairs.
- **Parent rollup**: total per parent, its share of the whole network, and its devices sorted by size with `shareOfParent` each.
- **Concentration** with the Herfindahl-Hirschman index, `Σ(share)² × 10000`: one device carrying everything = 10000, two equal devices = 5000. Computed inside each parent and across parents.
- **Completeness**: `expected = devices × days`, `completeness = accepted rows ÷ expected × 100`, so a silent device shows up as a gap instead of a smaller total that looks fine.
- **Daily totals** that sum exactly to the grand total, checked by the tests.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Input, stat cards, parent cards, daily table |
| `docs.html` | Every formula |
| `assets/devices.js` | Parser, rollup, HHI, completeness |
| `test.mjs` | 17 assertions, all hand-checked |

## Run the tests

```bash
node test.mjs
```

Sample data: 2 parents, 3 devices, 5 days, 163.6 GB, completeness 93.3%, HHI 5167 for HUB-Cairo.

Built from scratch by Eng Amer Karim. The idea for a device-offload dashboard came from a public repo; the code, the maths and the design here are our own.

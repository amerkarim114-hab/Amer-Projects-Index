# Snippet Vault

Snippet weight, execution order and page-load budget, by **Eng Amer Karim**.

List each snippet with its size, its hook priority and whether it is on. The page computes the total weight per page load in milliseconds, the execution order, the daily cost in seconds at your traffic, whether the budget is blown, and what removing the heaviest snippets gives back.

## What it computes

- **Weight**: enabled kilobytes times a milliseconds-per-kilobyte constant you set from your own server.
- **Order**: priority ascending, ties broken by name so the order is stable.
- **Daily cost**: `(ms / 1000) x views`.
- **Budget**: over or under the target, with headroom and percent used.
- **Trim**: the heaviest enabled snippets and the milliseconds they cost.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Snippet list, weights, execution order, budget, heaviest |
| `docs.html` | Every formula |
| `assets/vault.js` | The maths (runs in Node too) |
| `test.mjs` | `node test.mjs` |

## Tests

```bash
node test.mjs
```

Covers parsing the enabled flag, an order of Cache then Analytics then Forms, a 60 KB weight of 7.2 ms, a custom 0.25 ms/KB giving 15 ms, 72 seconds a day at 10,000 views, a budget at 144% that is over and one at 10 ms that fits, the two heaviest snippets, and a trim of 52 KB worth 6.24 ms.

## Live

https://amerkarim114-hab.github.io/Amer-Projects-Index/snippet-vault/

## Idea

Derived from the snippet vault idea; the code, UI and maths were written from scratch.

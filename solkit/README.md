# SolKit

Rent, fees and affordability for Solana, computed properly. By **Eng Amer Karim**.

Set a balance, an account size and a priority level; the page shows the rent-exempt reserve, the exact fee per transaction in lamports, and how many transactions the balance can actually afford.

## What it computes

- **Rent-exempt reserve**: `ceil((128 + bytes) × 3480 × 2)` lamports — a 165-byte token account comes out at the well-known 2,039,280.
- **Base fee**: 5,000 lamports per signature, minimum one.
- **Priority fee**: `ceil(microLamportsPerCU × CU / 1,000,000)` — the unit that trips people up: 1,000 micro-lamports × 200,000 CU is 200 lamports, not 200,000.
- **Affordability**: `spendable = balance − reserve`, `maxTx = floor(spendable / fee)`, with an explicit warning when the balance is already below the reserve.
- **Priority ladder** across five levels so the trade-off is visible in numbers.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Inputs, computed cards, priority ladder |
| `docs.html` | Every formula and unit |
| `assets/sol.js` | The maths (runs in Node too) |
| `assets/motion.js` | Shared reveal + count-up helpers |
| `test.mjs` | `node test.mjs` |

## Tests

```bash
node test.mjs
```

Checks the 165-byte reserve (2,039,280), linear scaling, base fees for 1 and 2 signatures, the micro-lamport conversion, a full 1 SOL plan (5,200 lamports per transaction, 191,915 transactions, 0.00052% of balance each), the below-reserve case and the priority ladder ordering.

## Live

- GitHub Pages: https://amerkarim114-hab.github.io/SolKit/
- Vercel: pending the daily deployment limit reset

# Contract Lab

Holder concentration, transfer tax and privilege risk, by **Eng Amer Karim**.

Enter the holder distribution, the minted supply and cap, the transfer amount and tax, and tick the privileges the contract holds. The page reports how many wallets reach half the supply, the top-10 share, what actually arrives after tax both ways, how much is left to mint, and a privilege risk score with a verdict.

## What it computes

- **Reach**: wallets needed to cross 50% of supply.
- **Top share**: the share held by the largest holders.
- **Transfer tax**: fee and net on the way in, plus the total lost on a round trip.
- **Supply**: remaining against the cap, or open when the cap is zero.
- **Risk**: weighted privileges (mint 25, pause 20, blacklist 20, tax change 20, owner burn 15, upgrade 30).
- **Verdict**: concentration at 50% or more, tax above 5%, or risk at 35 or more.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Holders, supply, tax, privilege checkboxes, verdict |
| `docs.html` | Every formula |
| `assets/contract.js` | The maths (runs in Node too) |
| `test.mjs` | `node test.mjs` |

## Tests

```bash
node test.mjs
```

Covers parsing, two wallets reaching 50% and three reaching 60%, a top-3 share of 62% and a top-10 of 75%, a 5% fee leaving 950 with 97.5 lost on a round trip, 300,000 left of a 1,000,000 cap at 70% used, an open cap, a risk of 75 for mint plus pause plus upgrade, and a verdict with three problems against a clean one.

## Live

https://amerkarim114-hab.github.io/Amer-Projects-Index/contract-lab/

## Idea

Derived from the smart contract library idea; the code, UI and maths were written from scratch.

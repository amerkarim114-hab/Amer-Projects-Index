# Agent Playground

Agent loop probability and cost, by **Eng Amer Karim**.

Set the per-step success chance, the tokens a step costs, the step cap and the price per million. The page gives the chance the loop succeeds within the cap, the expected steps, the tokens and money, the chance of running into the cap, what retries buy, and the steps needed for a confidence level.

## What it computes

- **Success within n**: `1 - (1 - p)^n`, with the complement as the cap-hit chance.
- **Expected steps**: `1 / p`, clipped at the cap.
- **Tokens and cost**: steps times tokens per step, at a price per million.
- **Retries**: `1 - (1 - p)^r`, with the token cost multiplied by the retries.
- **Steps for confidence**: `ceil(ln(1 - c) / ln(1 - p))`.
- **Breakdown**: how much of the spend lands on failed attempts.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Loop settings, results, success curve |
| `docs.html` | Every formula |
| `assets/agent.js` | The maths (runs in Node too) |
| `test.mjs` | `node test.mjs` |

## Tests

```bash
node test.mjs
```

Covers 0.6723 success within five steps at p 0.2, the edge cases at zero steps and p equal to one, expected steps of 5 and 1.43, a loop costing 10,000 tokens and $0.03 with 0.8926 success and 0.1074 cap hit, a capped low-probability loop, retries at 0.488 for three tries, a breakdown of $0.024 wasted against $0.006 useful, and 14 steps for 95% against 21 for 99%.

## Live

https://amerkarim114-hab.github.io/Amer-Projects-Index/agent-playground/

## Idea

Derived from the agent framework idea; the code, UI and maths were written from scratch.

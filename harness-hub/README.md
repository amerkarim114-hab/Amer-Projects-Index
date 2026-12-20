# Harness Hub

A model memory budget calculator, by **Eng Amer Karim**.

Set the model size and precision, the machine's memory and what you reserve for the system, plus the attention shape and context length. The page computes the weights, the KV cache, whether it fits, the largest parameter count that still fits, the longest context that fits, and what quantising saves.

## What it computes

- **Weights**: `params x 1e9 x bytesPerParam x (1 + overhead) / 1e9`; fp32 4, fp16 2, int8 1, int4 0.5 bytes.
- **KV cache**: `2 x layers x heads x headDim x bytes x tokens`.
- **Fit**: weights plus cache against machine memory minus the reserve, with headroom and fill percent.
- **Max parameters**: what fits at a chosen precision.
- **Max context**: tokens that fit in the memory left after the weights.
- **Quantising**: the weights drop, the cache does not.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Model, machine, context inputs and the fit report |
| `docs.html` | Every formula |
| `assets/harness.js` | The maths (runs in Node too) |
| `test.mjs` | `node test.mjs` |

## Tests

```bash
node test.mjs
```

Covers 7B at fp16 (14 GB), int8 (7) and int4 (3.5), 10% overhead, a KV cache of 2.147 GB for 32x32x128 at 4,096 tokens, a fit with 14.5 GB headroom, a 114.3% fill that does not fit, max parameters of 40B at int4 and 10B at fp16, 31,471 tokens of context, and a quantisation that saves 75% of the weights while leaving the cache alone.

## Live

https://amerkarim114-hab.github.io/Harness-Hub/

## Idea

Derived from the AI harness manager idea; the code, UI and maths were written from scratch.

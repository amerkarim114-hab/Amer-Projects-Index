# PromptDeck

Prompt token budget and cache savings, by **Eng Amer Karim**.

List your prompts with how often each one runs and whether it can be cached. The page estimates the tokens, the daily and monthly cost at your prices, how much of the input a cache discount covers, which prompts cost the most, and how much of the context window each one takes.

## What it computes

- **Tokens**: `ceil(chars / 4)` with a word-count floor.
- **Daily input**: prompt tokens times uses, plus the output tokens per call.
- **Cache coverage**: the share of input tokens that come from cacheable prompts.
- **Cost**: fresh input at full price, cached input at the discount, output at its own price; plus the saving against no caching.
- **Context share**: prompt tokens against the window size.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Prompt library, prices, cache discount, ranked table |
| `docs.html` | Every formula |
| `assets/prompt.js` | The maths (runs in Node too) |
| `test.mjs` | `node test.mjs` |

## Tests

```bash
node test.mjs
```

Covers the character estimate, library parsing with the cacheable flag, a budget of 110 input and 1,500 output tokens over 15 calls, 81.8% cacheable input, a cost of $0.022587 against $0.02283 without caching (a $0.000243 saving), ranking by daily spend, and context shares that fit and do not fit.

## Live

https://amerkarim114-hab.github.io/Amer-Projects-Index/prompt-deck/

## Idea

Derived from the prompt directory idea; the code, UI and maths were written from scratch.

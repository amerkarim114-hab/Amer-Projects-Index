# VoiceBits

Speech duration, file size and chunk planning, by **Eng Amer Karim**.

Paste the text, set the speaking rate, the bitrate and the per-request character limit. The page estimates the duration, the audio size, how many chunks the text needs without splitting a word, a subtitle cue plan per sentence, and how many minutes a 10 MB budget buys.

## What it computes

- **Duration**: `(words / wpm) x 60`.
- **Size**: `(seconds x kbps x 1000) / 8` bytes, in MB at 10^6.
- **Chunks**: word-boundary packing up to the limit; a single word longer than the limit is hard-split.
- **Cue plan**: characters per second plus a pause per sentence, split on `. ! ? ؟`.
- **Budget**: how many seconds a storage budget buys at a bitrate.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Text, settings, result panel, chunk and sentence tables |
| `docs.html` | Every formula |
| `assets/voice.js` | The maths (runs in Node too) |
| `test.mjs` | `node test.mjs` |

## Tests

```bash
node test.mjs
```

Covers word counting, 150 words at 150 wpm being exactly 60 seconds, 60 seconds at 128 kbps being 960,000 bytes (0.96 MB), chunk packing without splitting words, the hard split of an over-long word, a cue of 31 characters at 15 cps with a 0.5s pause, sentence splitting, and a 10 MB budget at 128 kbps being 625 seconds.

## Live

- GitHub Pages: https://amerkarim114-hab.github.io/VoiceBits/
- Vercel: pending the daily deployment limit reset

## Idea

Derived from the tiny-voice idea; the code, UI and maths were written from scratch.

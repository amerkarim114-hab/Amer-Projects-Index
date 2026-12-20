# HackCheck

A build manifest checker, by **Eng Amer Karim**.

Paste the manifest (`name sizeKB hash` per line), the required files and a per-file size ceiling. The page reports missing required files, duplicate names, files without a hash, files over the ceiling, the total size, and a stable digest of the whole manifest you can compare between two runs.

## What it computes

- **FNV-1a 32-bit digest** over the manifest sorted by name, so line order does not change the answer.
- **Missing**: required files not present, case-insensitive.
- **Duplicates**: the same name twice, case-insensitive.
- **Hash coverage**: files carrying at least 8 hex characters, as a count and a percent.
- **Size**: total KB and MB at 1024.
- **Verdict**: clean only when all four checks pass.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Manifest, required list, ceiling, report, digest, file table |
| `docs.html` | Every formula and the reference digest values |
| `assets/check.js` | The maths (runs in Node too) |
| `test.mjs` | `node test.mjs` |

## Tests

```bash
node test.mjs
```

Asserts the published FNV-1a values for the empty string, `a` and `foobar`, the 8-character hex padding, parsing, case-insensitive duplicates, missing files, hash coverage at 2 of 3 (66.67%), size at 2.5 MB, digest stability across input order, digest change on content change, and both a clean and a broken verdict.

## Live

- GitHub Pages: https://amerkarim114-hab.github.io/HackCheck/
- Vercel: pending the daily deployment limit reset

## Idea

Derived from the OpenCore build-checker idea; the code, UI and maths were written from scratch.

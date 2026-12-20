# AppDeck

Suite version, update payload and rollout maths, by **Eng Amer Karim**.

List each app with its installed and latest version and the update size. The page reports which apps are behind and by what kind of release, the total payload, the download time at your link speed, a staged rollout plan, and whether the disk has room.

## What it computes

- **Semver compare** on major.minor.patch, ignoring suffixes like `-beta.1`.
- **Behind**: apps where installed is older than latest, labelled major, minor or patch.
- **Payload**: the update size of the apps that are behind, in MB.
- **Download**: `bytes x 8 / (Mbit/s x 1e6)`.
- **Rollout**: doubling percentages per wave, capped at 100%, with user counts.
- **Disk**: free space against the payload, with 60% of the payload reclaimed when the old build is removed.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Suite table, payload, rollout table, disk verdict |
| `docs.html` | Every formula |
| `assets/deck.js` | The maths (runs in Node too) |
| `test.mjs` | `node test.mjs` |

## Tests

```bash
node test.mjs
```

Covers parsing `v1.2.3` and a `-beta` suffix, three compare cases, two apps behind with a major and a minor gap, an 80 MB payload with one major update, 12.8 seconds at 50 Mbit/s and 64 seconds at 10, a four-wave rollout reaching 40% and one that caps at 100%, and a disk check that passes with 68 MB left and fails 30 MB short.

## Live

https://amerkarim114-hab.github.io/Amer-Projects-Index/app-deck/

## Idea

Derived from the launcher idea; the code, UI and maths were written from scratch.

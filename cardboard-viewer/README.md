# Cardboard Viewer

Field of view, pixels per degree and IPD matching for a cardboard viewer, by **Eng Amer Karim**.

Enter the phone's screen height in millimetres and pixels, the lens focal length, your target sharpness and the lens spacing against your own IPD. The page computes the field of view, pixels per degree, the resolution needed for the target, the per-eye width, and whether the lenses match your eyes.

## What it computes

- **Field of view**: `2 x atan((height / 2) / focal)` in degrees.
- **Pixels per degree**: screen height in pixels over the field of view.
- **Needed resolution**: target pixels per degree times the field of view.
- **Per eye**: half the screen width.
- **IPD**: the gap between lens spacing and your own, with a comfort verdict.
- **Sharpness bands**: acceptable at 12, sharp at 20, very sharp at 30.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Screen, lens and eye inputs, results, sharpness chart |
| `docs.html` | Every formula |
| `assets/viewer.js` | The maths (runs in Node too) |
| `test.mjs` | `node test.mjs` |

## Tests

```bash
node test.mjs
```

Covers a 110.6 degree field of view for a 130 mm screen with a 45 mm focal length, the narrower view at 60 mm, 13.02 pixels per degree at 1440 pixels, the 3,318 pixels needed for 30 per degree, half-width per eye, IPD at 0.5 mm matching and 7 mm not, the screen distance coming back as the focal length, and the sharpness bands.

## Live

https://amerkarim114-hab.github.io/Amer-Projects-Index/cardboard-viewer/

## Idea

Derived from the cardboard template idea; the code, UI and maths were written from scratch.

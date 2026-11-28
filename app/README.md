# pixel-lab

Make animated dot-matrix loaders, small UI icons and repeating pixel patterns, then copy them as
React, plain SVG + CSS, an HTML web component, or a SwiftUI view. A labs project from digitalunknown.com.

Vite + React 19 + TypeScript, Untitled UI React components (Tailwind v4, React Aria), purple brand.

```
npm install
npm run dev      # http://localhost:5173
npm run build
```

## How it works

* `src/lib/pixel/arts.ts` – shape masks (loader shapes, 26 icons, 18 patterns), rasterised on a grid.
* `src/lib/pixel/rhythms.ts` – 8 rhythms as keyframe tables (breathe, pulse, wave, scan, orbit, ripple, sparkle, typewriter).
* `src/lib/pixel/model.ts` – turns a `Config` into dots with per-dot phase (seeded randomness).
* `src/lib/pixel/svg.ts` – the single renderer. The canvas preview *is* the "SVG + CSS" export.
* `src/lib/pixel/export.ts` – React / HTML / SwiftUI generators using the same dots + keyframes.
* `src/lib/pixel/library.ts` – browser-only library (localStorage).

Test harness (Chrome headless, pixel diffs, Swift data check) lives in `../tools`.

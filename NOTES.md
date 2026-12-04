# pixel-lab (LB-10)
- Source: /workspace/pixel-lab/app  (Vite + React + TS + Untitled UI)
- Tests: /workspace/pixel-lab/tools  (verify.cjs = export round-trip, ui-test.cjs = UI/library/clipboard, sheet.cjs = loader contact sheet). Rebuild lib bundle first: npx esbuild lib-entry.ts --bundle --platform=node --format=cjs --outfile=lib.cjs
- Screenshots: /workspace/pixel-lab/screenshots
- Deployed (static upload of app/dist via Vercel MCP): https://pixel-lab-taupe.vercel.app  (project pixel-lab, prj_MKnW9HgejaOpy9DXl00ttvk4XkT7, team piotrosmenda-gmailcoms-projects, dpl_FNs7eA6Agq5vEVNmEtaARnM2Cq6J)
- Redeploy: npm run build in app/, then create_deployment with $file: refs (max 4 symbolic args per call; inline vercel.json rewrite).
- GitHub: private repo https://github.com/digitalunknown/pixel-lab (main). Vercel Git is not connected yet (Peter still needs to click Connect on the project Git settings).





## Pixel Lab Next — WebGL rebuild (branch `rebuild-webgl`, Peter t351u/t353u). NOT on prod.
- Why: v2.55 still felt buggy next to dotsengine.dev. Rebuild on Dots-Engine-style tech, port only Peter's picks.
- Peter's 14, in his order (`app/src/next/examples.ts` NEXT_IDS), plus Pac-Man (t360u, more:pacman, 9×9), Marquee (t363u, more:marquee, 43×9) and UFO (t373u/t374u, more:ufo, 9×9): Rocket (more:rocket), US Flag (more:usflag), Local time (more:clock), Lava lamp (more:lava 9x9), Sparkle (loader:sparkle 13x13), Heartbeat, Equalizer, Wave, Breathe, Rain, Typewriter (loader:type), Fireworks, Ripple (loader:pond), Aventador, Pac-Man, Marquee, UFO. Any GALLERY_EXAMPLES id works; `?ids=all` / `?ids=a,b` override for tests.
- Gallery chrome (t359u/t361u): 1 column on phone, 3 from md (tablet) up; no inner well (animation sits on the card); card fill is color-mix(55% bg-secondary, 45% bg-primary) — a touch darker than bg-secondary, still lighter than the page. Titles are regular weight (`font-normal`) in a slightly dimmer gray (`text-secondary`). The card button uses Settings04 ("Open in Builder") instead of the edit pencil.
- Aventador (t364u): the 11-wide motif put the right chevron's arms on the last column, so its middle-row tip (one column past the arms) was missing. Motif is now 12×5, centered on the 16×9 bake with even 2-col margins; all three chevrons point. Shared `arts.ts`, so /classic on this branch also gets the tip.
- Fireworks (t361u): same yellow palette, no cfg.glow change (gallery footprint stays). The halo fill is a less-darkened yellow with a wider, brighter falloff, and the pre-blurred glow texels are lifted 1.85× (clamped) so the burst and launch trail read at gallery size.
- Hex (t361u): shader + Canvas2D path now draw a regular flat-top hexagon (width 2h, height √3 h) instead of a hex stretched to fill the square.
- Builder (t361u–t363u, t365u, t366u): play/pause, seek bar and loop toggle sit at the bottom of the preview stage (not in the controls panel). Renderer owns timeBase/syncAt; loop-off stops on the last frame. Controls that don't apply are hidden, not shown disabled: Color is omitted for fixed-palette examples (Rocket, US Flag, Pac-Man); transport and Speed are omitted for the live clock; Display text only appears for Marquee; Glow intensity only when glow is on. Size slider is the actual dot pitch in CSS px (2–24, default 5). "Colour" → "Color". No export/save placeholder. Transport (t368u): video-style seek bar (thin track, filled played portion, thumb that grows on hover/drag, current/total time); loop is an icon-only Repeat toggle with a pressed state; play/pause is a solid monochrome fill with no outline, 44px on phone.
- Routes: `/` Gallery, `/builder` Builder (example, Color when it applies, display text, size, dot shape, glow on/intensity, speed when it applies, playback on the preview), `/classic` + `/classic/builder` = the v2.55 app, `/compare?t=` old vs new at a frozen time, `/sheet?frames=8` frame sheet. `?t=1.2` freezes time, `?renderer=2d` forces the fallback.
- Engine (`app/src/next/`):
  - `bake.ts` — generic: runs the existing model (buildModel/buildScene/groupOpacity, same draw order as canvas-scene.ts) once per example, 60 frames/s over one loop (LCM of speed multipliers, max 720 frames) → per cell per frame a colour texel + glow texel, plus the glow blurred ONCE into a 3-samples-per-cell grid (separable box⊗gaussian, sigma = 2×glowRadius = the Chrome blur-filter look). Clock is "live": recomputed when the second changes.
  - `bake-worker.ts` — baking runs in a worker (main-thread fallback), visible cards first.
  - `renderer.ts` — ONE WebGL2 context on ONE offscreen canvas. Each frame: shelf-pack every visible card that needs a new frame, one viewport/scissor + one draw per card (fragment shader: dot SDF for square/rounded/round/diamond/hex/plus, AA, colour texel, one bilinear glow fetch, off-dot-under-glow order), then one drawImage per card into its own DOM 2D canvas. One rAF loop; IntersectionObserver (120px margin) + visibilitychange; no cap. Card canvases are ≥132 device px a side so Chrome keeps them GPU-backed (Chrome renders <128×129 2D canvases in software → readback).
  - Why per-card canvases + copy, not one fixed overlay canvas: Safari/Chrome scroll on the compositor, so an overlay drawn from getBoundingClientRect lags a frame and art swims against its card (worse with our desktop inner scroller); per-card canvases scroll natively.
  - Canvas2D fallback (no WebGL2): same baked data, dots as Path2D, glow from pre-blurred sprites (shadowBlur once per colour/scale).
- Tests/tools: `tools/ui-test-next.cjs` (order/names, webgl2, every visible card redraws, off-screen not drawn, keeps drawing while scrolling + fps, visibility pause, chrome rules, Builder controls change the preview, old-vs-new visual match <10/255 incl. 2D fallback, /classic intact, and pixel-diff check-playing-next for 14 + all 78 at iPhone/iPhone-reduced/iPad/1440/2560 Chromium+WebKit, scrolled), `tools/perf-next.cjs` (old vs new fps/main-thread), `tools/next-compare.cjs`, `tools/next-shot.cjs`, `tools/next-launch.cjs` (GPU=1 default: Chrome on SwiftShader with accelerated canvas, like a real GPU machine).
- Known gaps: no Export / Save / Library / Remix-to-full-Builder yet; Builder has no grid/shape params; header logo still the old renderer; no real Mac/iPhone hardware test.

## v3.0.18 — Thinking orb renamed to Marble (Peter t408u)
- Label only: gallery, builder and /classic now say "Marble". The id stays `more:orb` so links saved in the last hour keep working. Visuals unchanged.

## v3.0.17 — Thinking orb (Peter t407u)
- New `more:orb` example after Subway: a 17×17 round orb, 3.6 s seamless loop. A two-armed violet → electric blue → cyan swirl turns once per loop (ping-pong blend, no hard seam), a near-white hot core drifts on a small circle, and the whole orb breathes in radius and brightness once per loop. Darker rim dots give an anti-aliased edge; empty background.
- Colour-locked (Color hidden like Subway/batteries), round dots, glow 60% emissive everywhere, Speed applies. Also in /classic via the shared catalog (81 cards).

## v3.0.16 — Subway glow only on the window light (Peter t404u)
- A reusable per-cell `emissive` flag on the shared model (`undefined`/`true` emits glow, `false` does not). The WebGL bake, Canvas2D fallback, classic canvas renderer and SVG export all honour it, so other examples can mask glow the same way later. Existing examples omit the flag and are visually unchanged.
- On Subway, only the gold window cells emit glow. The silver highlight, mid steel, belly, doors, slits, trucks, coupler, red stripe/bullet/marker and the headlight stay crisp. The Glow slider still defaults to 60% and scales the window glow; 0 (or Glow off) turns it off.

## v3.0.15 — Subway contrast (Peter t403u)
- Keep the two-car 33×7 subway and the empty-to-empty 6s loop. The greys were muddy: roof (`#5a5f66`) and belly (`#5c626a`) were almost the same value, the highlight (`#c8ccd4`) was only mid-light, and the trucks (`#1a1a1c`) sat on top of the off pixels (`#16161a`).
- New steel spread, slightly cool: near-white highlight `#f4f7fb`, mid body/roof `#97a2b0`, dark belly and nose `#4a5462`, doors and coupler `#6a7380`, door slits `#262a32`, trucks `#3a404c`. Windows are a saturated warm `#ffd45c` (was cream-gray `#f0e2b8`). The route stripe, nose bullet and rear marker share a clean red `#ff3a32` (the marker had been a darker muddy `#a01c28`). Headlight `#fff8d6`.
- Glow stays at the 60% gallery default. The wider value gaps keep the tiers separate even with bloom; dropping glow wasn't needed.

## v3.0.14 — Subway going by (Peter t402u)
- New gallery example, Subway, sits just after Marquee. It uses the same 33×7 strip. Colour is locked (the Color control is hidden), and glow defaults to 60%.
- A two-car gray metallic NYC subway (R142/R160-ish stainless) rolls through: brushed highlight, mid and shadow body, a warm-lit window band, door slits, a thin NYCT red route stripe, a red route bullet and headlight on the nose, a red marker on the rear, trucks on the bottom row, and a one-dot coupler on the belly so the two cars stay clearly separate.
- The loop starts fully empty, the train enters from the left at a constant speed (6s, with a short empty hold at each end), crosses, exits to the right, and the grid is empty again before it repeats, so the loop is seamless. The gallery still frame is the centered train (t=0.5).

## v3.0.13 — Gallery defaults, coloured glow, fireworks peaks (Peter t400u, t401u)
- Default glow is 60% for every gallery card and its Builder defaults, except Marquee and Local time, which load with glow off (0%). The glow clamp now allows 0 (it used to snap 0 up to 5%). Turning Glow back on in the Builder from 0 jumps the amount to 60%. The slider still goes to 150%.
- Glow stays the colour of the pixel that emits it. The flag's muddy white haze came from additively blurring premultiplied RGB and clamping each channel at 255, so red + white (or blue + white) clipped toward white. The blur now sums in float and packs with unpremultiplied chroma, so overlapping glows keep their hue. Soft bleed at stripe edges remains, but it no longer washes out to white.
- The header title is just "Pixel Lab"; the "Animated dot-matrix…" tagline is gone.
- Local time uses the Marquee yellow (`#ffd000`). Typewriter and Wave use Breathe's white. Sparkle is white. Aventador defaults to the hex dot shape.
- Fireworks peaks were dim because a dark halo overlay sat on the burst core, and the gold body (`#ffd000`) never reached a hot highlight. The halo now only sits around emitters, a near-white overlay lights the high-occupancy cores, and the fireworks glow lift is applied in float with the same chroma-preserving pack.
- The gallery "Open in Builder" button appears on card hover and on keyboard focus-within. On touch devices with no hover, it stays visible (44px hit target). Cards get a super-subtle lighter tint on hover, mixing a little more `bg-secondary` with a short 150ms transition.

## v3.0.12 — Marquee N is a full-height lowercase n (Peter t399u)
- The Marquee stays all caps, but the 3×5 N is now a full bar across the top with both legs down (`### / #.# / #.# / #.# / #.#`), like a lowercase n at full letter height. The diagonal from v3.0.11 is gone. This shape does not collide with any other clock-font glyph (the closest are O/0, which close the bottom, and A, which has a crossbar).

## v3.0.11 — Marquee N no longer reads as a K (Peter t397u)
- The 3×5 clock-font N used by Marquee was `#.# / ##. / #.# / #.# / #.#`, which shared its top with K and looked like a K missing the lower arm. It is now `#.# / ##. / #.# / .## / #.#`, so the diagonal runs through and N stays distinct from K, H, M and U. Lowercase input is still uppercased to this glyph. Other letters were checked and left alone.

## v3.0.10 — Centered battery, 2-dot terminal, 2-tall low blink (Peter t396u)
- Battery full and Battery low stay on the 9×9 grid with the near-white outline and contained energy. The 6×4 body is centered horizontally, counting the terminal. A 4-tall body can't sit on the exact middle of 9 rows, so the leftover row goes below (body rows 2–5, two rows of air above and three below).
- The terminal nub is now 2 dots tall, vertically centered on the body so it lines up with the 2-tall interior. Battery low's flashing red is 1×2, filling the left interior column.

## v3.0.9 — Battery energy stays inside the case (Peter t395u)
- Battery full and Battery low keep the 9×9 horizontal 6×4 cell, the 1-dot nub on the right, and the near-white outline. Every particle and spark outside the case is gone; energy only moves in the interior cells.
- Full still fills left to right, then a charge wave shimmers through the green cells, with brighter sparkle cells flickering inside the well. Low still blinks its single red cell, and the red glow pulse stays inside the case. Soft shader glow may bloom through the outline, but no extra lit dots sit outside it.

## v3.0.8 — Horizontal, smaller batteries with a near-white outline (Peter t394u)
- Battery full and Battery low stay on the 9×9 grid but are now a smaller horizontal cell: a 6×4 outlined body with a 1-dot terminal nub on the right, centered so there is air around it for particles.
- Battery full fills left to right, then holds with a charge shimmer and the same rising energy particles. Battery low still blinks a single red cell (now the leftmost interior cell, in line with the nub), with a slightly stronger red glow so it reads against the brighter case.
- The outline is near-white (`#f0f1f5`) instead of mid-gray. Color stays locked.

## v3.0.7 — Battery full and Battery low (Peter t391u–t393u)
- Two new gallery examples, appended after UFO: Battery full and Battery low. Both use the same 9×9 grid as Rocket, Breathe and Ripple. The motif is a vertical battery with a 3-dot terminal nub on top, a 7×7 outlined body, and a 5×5 interior.
- Battery full fills green cells from the bottom up (left to right within each rising row), then holds full with a subtle upward charge shimmer, and loops. A bright green glow stays tight around the charge, and a few small energy particles drift up and out along the sides and above the nub, then fade.
- Battery low keeps a dim empty interior and a single red cell at the bottom that blinks, with a red glow pulse and a few faint, sputtering particles. The case stays a readable gray so the signal colour is the fill, not a mush of glow.
- Both palettes are locked (Color is hidden in the Builder). Off pixels stay on, so the empty interior reads as a dim grid.

## v3.0.6 — 9×9 Ripple, clock-style Marquee, smaller color swatches (Peter t382u–t384u)
- Ripple (`loader:pond`) moves from 17×17 to the same 9×9 grid as Rocket and Breathe. Rings still expand from the centre as Euclidean circles, using the inscribed radius, and fade before the mid-sides so the motif does not read as a square. Colour (blue) and glow are unchanged.
- Marquee uses the Local time 3×5 clock font: 3-dot-wide letters, 5-tall glyphs, and the same 7-row height as the clock (33 columns so the opening phrase fits). A matching 3-wide alphabet, digits and basic punctuation cover the Display text field. The right-to-left scroll is unchanged.
- Builder color swatches are smaller (20px faces). On the phone the hit target stays 44px via padding around the face.

## v3.0.5 — Off pixels toggle in the Builder (Peter t381u)
- The Builder has an "Off pixels" switch that shows or hides the dim unlit background-grid dots. It defaults to each example's current look (on for Rocket, UFO, Flag, and the others that already showed a grid; off for Sparkle, Heartbeat, and the others that already hid it). Turning it off makes unlit cells fully transparent, so only lit dots and glow remain.
- The control is hidden when an example has no off cells to show, even if the switch is forced on.
- Hide/show happens at draw time in the WebGL shader (`uShowOff`) and in the Canvas2D fallback, without a rebake.

## v3.0.4 — UFO left-to-right rim sweep and cone beam (Peter t380u)
- Rim lights sweep left to right across all seven hull-rim cells, with a short fading trail, then loop (three sweeps per cycle). Lime, cyan and magenta still cycle along the rim. The v3.0.3 ghostly teal hull and solid silhouette are unchanged.
- The tractor beam keeps a bright center column, separated from the hull by an empty row, and now has dim halo dots on both sides that widen slightly and fade downward, so it reads as a cone of light. The flicker stays gentle.

## v3.0.3 — Ghostly UFO hull, brighter rim lights (Peter t379u)
- The 9×9 UFO keeps the v3.0.2 silhouette (solid dome, rim and hull, no hover bob, no mid-tone smear). The hull and dome are a dim teal-gray instead of stark white, so the lime, cyan and magenta rim lights read clearly against them.
- All three rim lights stay visibly colored; the chasing light is fully bright. A moderate two-layer glow sits around the lights — more than v3.0.2, less haze than v3.0.1. The dome and the sparse beam get a soft, local glow.

## v3.0.2 — Sharper UFO, compact play button, 4px seeker and gallery gap (Peter t375u–t378u)
- UFO (`more:ufo`) keeps the 9×9 grid but is redrawn as a solid silhouette: a bright dome, a defined rim, and a solid saucer row, with no hover bob or partial-brightness smear. Glow is limited to a tight halo on the chasing rim lights. The tractor beam is a sparse center column, separated from the hull by an empty row, with cells fully on or off.
- The Builder play/pause control is a compact 28–32px filled face with a 12–14px glyph. On the phone the hit target stays 44px via invisible padding around the face.
- The seek track and fill are 4px tall and rounded; the thumb is scaled to match (10px).
- The Gallery card grid uses 4px row and column gaps on every breakpoint (the space between cards, not the dots).

## v3.0.1 — Filled play/pause, wider gallery, muted looping seeker, UFO (Peter t369u–t374u)
- Play and pause glyphs are solid filled shapes (not stroke icons). The divider line above the Builder transport is removed.
- Gallery max width is 1600px (was 72rem / 1152px) so the 3-column cards read larger on big screens. The Gallery/Builder toggle is centered in the header.
- When loop is on, the seek fill and time readout wrap back to 0 at the end of each cycle (no reverse tween). The seek bar uses low-contrast grays: a 1px track, a muted fill, and a small thumb — no bright white or brand color.
- UFO (`more:ufo`) is a 9×9 saucer — same grid as the Flag and Rocket — with a dome, three chasing rim lights (lime, electric blue, magenta), a hot glow halo, a hovering bob, and a flickering downward tractor beam. Color is locked like Rocket.

## v3.0 — Pixel Lab Next becomes the live site (Peter t351u–t366u)
- The shared WebGL2 rebuild (pre-baked frames, one rAF, per-card canvases) is now the production app at https://pixel-lab-taupe.vercel.app. Version jumps to 3.0 because this is a new engine, not another 2.x gallery fix.
- `/classic` and `/classic/builder` keep the v2.55 app for side-by-side comparison. `/compare` and `/sheet` stay as review routes.
- Rollback: production v2.55 was `dpl_1kTRWsb8EFroBQwQrty5PUTbJMcc` (commit `09f07ee`, same artifact as `dpl_A9ryDdWRZVx5ycKTnt59oFH3nWEP`).
- See the Pixel Lab Next section above for engine and chrome notes.

## v2.55 — Every on-screen gallery card plays on desktop (Peter t348u/t349u)
- Root cause: the Gallery let only 8 cards animate at once (MAX_LIVE_CARDS=8). A Mac screen shows 12 cards (1440x900) to 20 (2560x1440), so everything after the first 8 in feed order (Lava Lamp, Earth, Thinking, Upload, ... i.e. "everything after Plasma") stayed a frozen still. Phones/iPads fit <=8 so they looked fine; that's why the v2.53/v2.54 iOS fixes didn't help. Prod v2.54: 1440x900 12 on screen / 8 live; 2560x1440 20 on screen / 8 live.
- Fix: MAX_LIVE_CARDS 8 -> 40 (safety ceiling only; off-screen cards are still released and scroll-in still waits for settle). Visuals unchanged.
- Also: icon:stop baked at grid 7 rendered blank (9->7 floor resample dropped the outline cols); bake grid now 9.
- Not the cause (checked): prod caching (index no-store, hashed immutable assets, no SW), reduced motion (Gallery always plays, verified under emulated reduce), IO/visibility, WebKit OffscreenCanvas worker path.
- Tests: tools/check-playing-v255.cjs (screenshot pixel-diff of every card >=60% on screen; iphone, iphone-reduced, ipad, desktop 1440, desktop-xl 2560; Chromium + WebKit; scroll 0/2000/9000), tools/ui-test-v255.cjs (v2.54 suite + those + Stop has lit dots; spurious-scroll sample window 700ms -> 1.3s because Clock ticks once a second), tools/perf-v255-desktop.cjs.
- Perf (2560x1440): 1x CPU fling 59.7-59.8fps, max 33ms (v2.54: 59.6-59.9, max 33-50) with 21 live vs 9. 4x CPU heavier: 1440 fling 47.9 vs 55.5fps; 2560 24 vs 5 frames >20ms. Follow-up if needed: worker pool / shared worker.

## v2.54 — Visible gallery cards play after scroll (Peter t347u)
- After v2.53 some cards stayed still. Root cause: the "wait until scroll settles" gate reset its 140ms timer on every `scroll` event, even when the page wasn't moving. iOS Safari keeps firing those (URL bar, bounce) after you stop, so cards that scrolled into view never started. Already-playing cards kept playing (`liveRef`).
- Fix: settle when the *scroll position* has been unchanged for 180ms, ignoring extra events at the same position. Also listen on the gallery scroller (desktop/iPad use `lg:h-dvh` + overflow, not the window). IntersectionObserver is backed by a layout check on scroll/resize.
- Safety nets (identical look): if a worker never posts `ready` (Safari OffscreenCanvas), hide the still underlay after 500ms and remount the canvas on the main thread after 800ms. Worker `set` applies on a microtask, not worker rAF, so the first frame and `ready` can't get stuck.
- `MAX_LIVE_CARDS` 6 → 8, and the in-view margin is tighter (8px / 15%), so a tablet row of visible cards can all play. A phone still only has 3–4 on screen. Live canvases still start only after the scroll settles, so a fast fling doesn't spawn workers.
- Tests: `tools/ui-test-v254.cjs` (pixel-diff of on-screen cards; spurious scroll events at a fixed position must not freeze new cards).

## v2.53 — Gallery smoothness (Peter t346u)
- Compared with dotsengine.dev/examples (their shipped JS): one shared WebGL2 canvas, a fragment shader per card with an analytic gaussian halo, animation precomputed into frame textures, IntersectionObserver / visibility pausing, one rAF pump. We keep the Canvas2D + OffscreenCanvas-worker renderer (a WebGL port is a proposal, not shipped).
- Measured (headless Chromium, 390×844 @3x, 4x CPU): the lag was scroll-time churn, not steady-state drawing. Each card entering view booted a worker + GPU canvas + React re-render (56 swaps per fling), costing ~3.4s of main thread per 6.4s fling and 35 frames >20ms.
- Fixes (visuals identical; 71/71 stills byte-identical, models identical): (1) cards scrolling INTO view stay stills until scroll settles (`useScrolling`, 140ms idle); cards already live keep playing. (2) `marqueeTape` is cached per text (Marquee drew in 20.8ms/frame, now 0.9ms). (3) Fireworks halo builds its occupancy grid once per sample time (model build 178ms → 44ms). (4) `rasterStill` reuses the card's model (was built 3x per card) and Gallery stills are drawn from a queue (≤6ms per task) via `PixelImg smooth`. (5) With `smooth`, the still stays under a live canvas until the worker's first frame (no blank flash). (6) Gallery workers skip frame-gap telemetry (`init.stats:false`).
- Tools: `tools/perf-v253-gallery.cjs` (load/idle/scroll/fling profile, worker CPU via CDP), `tools/bench-v253.cjs` (+`v253-bench-entry.ts`, per-example drawScene cost, MODES=B,A for ctx.filter vs shadowBlur), `tools/trace-v253.cjs`, `tools/ui-test-v253.cjs`.
- Not shipped (proposals): worker pool / one shared worker, content-visibility on cards, WebGL2 shared canvas, 60fps cap on 120Hz screens, precomputed frame sheets, virtualised feed. Safari/iOS has no ctx.filter (disabled by default) so it takes the per-group shadowBlur glow path; not measurable here.

## v2.52 — Hex and Plus dot shapes (Peter t344u, t345u)
- The Builder **Dot shape** picker (`controls-panel` → "Dot shape") now has six options: Square, Rounded, Round, Diamond, **Hex** and **Plus**. Each option has a small filled icon. Hex is a flat-top hexagon that fills the cell (square grid layout is unchanged). Plus is a + whose arms are one third of the cell.
- Every renderer draws the new shapes from a shared helper (`app/src/lib/pixel/dot-shape.ts`): the live canvas and worker (via Path2D / `dotPathD`), PNG stills, glow layers, and all four exports (React, SVG+CSS, HTML, SwiftUI Path). Clock exports now honor the chosen shape too; the gallery clock itself stays square.
- Save, Remix and the library round-trip `dotShape`. `clampConfig` keeps hex and plus, and falls unknown/missing shapes back to the existing default (`round`). Old saves are unchanged. Gallery examples keep their baked shapes.
- Chrome gallery perf (1440×900 DPR 2, 3s): unthrottled 60.6 fps, TaskDuration 63ms, no long tasks. At 4× CPU: 60.1 fps, TaskDuration 2346ms, no long tasks. Profile: review/v252/profile-v252-local.json.
- Tests: tools/ui-test-v252.cjs (all passed), including node-side checks for hex/plus geometry, all four exports, clock exports, clamp/normalize, and unchanged gallery defaults, plus Builder picker / preview / Save / Remix. Sheet: /workspace/pixel-lab/review/v252/shapes.png (Halo + Checker, every shape, glow on/off, gallery 5px pitch and 12px pitch).
- Deployed dpl_5aTmZ2kDFX71fUafGyKHUhdCyfSv (READY 9:27:53 AM America/Chicago) -> https://pixel-lab-taupe.vercel.app  assets index-_jyxFH4P.js / index-Cq7UlnqZ.css / preview-worker-KUflXXSE.js
- Honest weak spots: at the 5px gallery pitch, Hex is close to Round and can be hard to tell apart on a thin ring; Plus stays more distinct. The difference is clear at a larger pitch. Glow around Plus is a soft rounded halo, not a plus-shaped bloom (same drop-shadow glow as the other shapes).

## v2.51 — beefed-up Plasma, halos on Flame/Fireworks/Heartbeat, 9×9 Earth and Weather (Peter t343u)
- Plasma stays 9×9 and Pulse, but now fills the square: a hot ~3×3 core, a clearly visible 2-cell darker Pulse halo, and forking bolts that reach the grid edges. Overlapping bolts keep it from reading as a plain plus or T. Glow 1, floor 0, Export/Save/Remix unchanged except the new look.
- Flame, Fireworks and Heartbeat now use the shared `haloDots` helper (`app/src/lib/pixel/halo.ts`). Flame gets an orange-red falloff around the teardrop, flickering tip and embers (embers kept). Fireworks gets a dim yellow falloff around the burst and crackle, plus a faint glow on the climbing launch dot. Heartbeat gets a red glow that swells at the peak of each beat. The bright shapes stay crisp on top of the halo.
- Earth is rebaked from 17×17 to **9×9**. It is redrawn as a spinning orthographic globe with earth colours, ice caps, and a soft camera-fixed day/night terminator (dusk band ~2 cells). Land is slightly thickened so continents still read at this size. Glow is 1. Export, Save and Remix carry 9×9.
- Weather is rebaked from 15×15 to **9×9**. The sun→rain→snow morph stays readable: a 3×3 sun with 8 rays and a warm gold halo, a compact cloud with denser rain streaks and a faint cool halo, and clearly visible white snowflakes with a cooler, fainter halo. Export, Save and Remix carry 9×9.
- Chrome gallery perf (1440×900 DPR 2, 3s): unthrottled 60.4 fps, TaskDuration 54ms, no long tasks. At 4× CPU: 60.3 fps, TaskDuration 2098ms, no long tasks. Profile: review/v251/profile-v251-local.json. 4× TaskDuration is higher than v2.50 because of the extra halo overlays, but it stays at 60 fps with no long tasks.
- Tests: tools/ui-test-v251.cjs (all passed), including node-side checks for the beefed-up Plasma, Flame/Fireworks/Heartbeat halos, and 9×9 Earth and Weather (including Remix). Shots: /workspace/pixel-lab/review/v251/plasma-frames.png, flame-frames.png, fireworks-frames.png, heartbeat-frames.png, earth-frames.png, weather-frames.png, plus *-compare.png against v2.50 (Earth 17×17 / Weather 15×15), and desktop-gallery.png.
- Deployed dpl_EtvKyRHJw9HDQZvC54D5qyZWejYi (READY 8:30:42 AM America/Chicago) -> https://pixel-lab-taupe.vercel.app  assets index-BVr6D2ED.js / index-Cq7UlnqZ.css / preview-worker-CmLQUj72.js
- Honest weak spots: some Plasma frames still get chunky where bolts overlap the 3×3 core. The Fireworks launch glow is faint next to the burst halo, and the lower half of the 11×15 well is still empty after the rocket climbs. Earth continents are necessarily blocky on 9×9. The Weather rain/snow cool halo is subtler than the sun's gold corona. The stylized clock "1" still has a small base bar; the SVG+CSS clock export is still a still of the time at export.

## v2.50 — 9×9 Plasma orb with shared hot-core falloff (Peter t342u)
- Plasma is rebaked at **9×9**, the same size as Lava (and Rocket, Pac-Man, Flame). It is redrawn as a compact crackling orb: a bright Pulse core, a few flickering 1-dot bolts that reach outward (pink near the core, violet mid-bolt, electric blue tips), and no glass ring — on 9×9 the ring would have competed with the lightning. Duration 2.4s, glow 1, floor 0, `showOff` false, Pulse palette and off colour `#3a2458` are unchanged. Export, Save and Remix carry 9×9 and Pulse.
- The Lava-style lighting is in: dimmer, darker Pulse shades radiate a cell or two around the core and along the bolts so the orb lights the scene. The bright layer is tightly thresholded so the halo does not thicken the bolts into blobs.
- The falloff is a shared helper, `app/src/lib/pixel/halo.ts` (`haloDots`). Lava now uses it with the same four colour layers as v2.49, so the lava look is unchanged. Other examples are not changed in this round.
- Other candidates that would benefit most from the same helper (not changed):
  - **Flame** — a darker orange/red falloff around the teardrop and flickering tip would make the fire light its neighbours.
  - **Fireworks** — a dimmer yellow halo around the burst and crackle sparkles would sell the explosion lighting the sky.
  - **Heartbeat** — a darker red glow at the peak of each beat would make the heart feel like it is pulsing light, not just occupancy.
  - **Sun** (the 9×9 icon) — a dimmer gold corona around the disk and rays is the most literal "lights the scene" case.
  - **Earth** — a soft falloff along the sunlit terminator (and maybe a thinner atmosphere) would stop the dayside from cutting off so sharply.
  - **Weather** — the sun chapter would gain the same corona; rain and snow could keep a cooler, fainter halo so the three weathers stay distinct.
- Tests: tools/ui-test-v250.cjs (all passed), including a node-side check that Plasma is 9×9, keeps Pulse, has darker halo fills, a bright core, thin (not blobbed) bolts that reach the outer ring, and that Lava still has its four falloff fills. Shots: /workspace/pixel-lab/review/v250/plasma-frames.png, plasma-compare.png (v2.47–v2.49 15×15 vs v2.50 9×9; Plasma was unchanged in v2.48–v2.49, so the before sheet is the v2.47 capture), desktop-gallery.png.
- Deployed dpl_F7AMsCpcWFgbSUSjuLsLrNNDWexE (production) -> https://pixel-lab-taupe.vercel.app  assets index-CurT2UFh.js / index-Cq7UlnqZ.css / preview-worker-YSKyacni.js
- Honest weak spots: 9×9 cannot keep the long branching tendrils of the 15×15 orb, and some frames are quieter (a short bolt or a tight diamond) between bigger cracks. A bolt that runs through the core can read as a plus or T for a moment. A few tips sit one cell off the spine and look slightly 2-wide. The stylized clock "1" still has a small base bar; the SVG+CSS clock export is still a still of the time at export.

## v2.49 — circular Ripple, Fireworks launch + crackle, 9×9 Lava blobs (Peter t340u, t341u)
- Ripple is the gallery card `loader:pond` (17×17, blue, 2.8s). Rings were growing out to the corner hypot (~11.3) and flattening into a square against the box sides. They now use the inscribed radius, fade before they hit the sides, and use a wider Euclidean anti-aliased band so the ring reads as a circle at every radius. Export, Save and Remix keep 17×17, blue, 2.8s, glow, and floor 0.
- Fireworks (`loader:fireworks`) is now 11×15 so a single yellow dot can climb from the bottom centre to the burst point (with a short faint trail), then explode, then crackle. The original 8-ray plus/X mask (from v2.3) never had off-axis sparkles — there was no older crackle implementation to restore. The mask is now the full grid; unused cells stay dark. After the burst, hashed off-axis twinkles flicker around the rays. `stillPhase` is 0.48 so the thumbnail shows the burst. Duration 2.4s. Export, Save and Remix carry 11×15.
- Lava lamp is now 9×9, the same grid as Rocket, Pac-Man and Flame. The glass vase, base pool and dark glass fill are gone — just the moving lava blobs. Around the hottest pixels, dimmer darker red/orange falloff dots radiate out a few cells (four overlay layers: glow `#6a0c08`, blob `#ff4a12`, hot `#ffb000`, core `#fff1a0`) so the lava looks like it's lighting the scene. `floor` is 0, glow 1, `showOff` false. The card name is still "Lava lamp."
- The same halo-around-hot-cores idea could later apply to Plasma's bolts, but it isn't a trivial drop-in: Plasma already maps the Pulse gradient along each tendril, and adding a neighbourhood halo would risk muting the lightning or thickening the bolts. Plasma was left unchanged.
- Tests: tools/ui-test-v249.cjs (all passed), including a node-side check that Ripple rings are more circular than Chebyshev/Manhattan, that Fireworks launches up the centre column then shows off-axis sparkles, and that Lava is 9×9 with no glass fill and a dark-red falloff. Shots: /workspace/pixel-lab/review/v249/ripple-frames.png, fireworks-frames.png (full cycle including the launch), lava-frames.png, lava-compare.png (v2.48 11×19 lamp vs v2.49 9×9 blobs; lava was unchanged in v2.46–v2.48, so the before sheet is the v2.45 capture), desktop-gallery.png.
- Deployed dpl_5ZnuVNyAfY46vMeMkTMT59aSijgn (production) -> https://pixel-lab-taupe.vercel.app  assets index-R_AL7kk0.js / index-Cq7UlnqZ.css / preview-worker-Cc0QN2-1.js
- Honest weak spots: late Ripple rings still show a little stair-step on the 17×17 grid (inherent to the dots). Fireworks' first burst frame is a tight cluster before the rays open; the crackle is hashed twinkles, not a dense shower; after the launch the lower half of the 11×15 well is empty. On 9×9 the three lava blobs often merge into one mass, and the dark halo can fill a lot of the square. The card is still titled "Lava lamp" even though the lamp is gone. The stylized clock "1" still has a small base bar; the SVG+CSS clock export is still a still of the time at export.

## v2.48 — Aventador right chevron no longer tight against the top (Peter t338u)
- Aventador moves from 15×7 to **16×9**. The 11×5 motif (three identical 5-tall chevrons joined by a middle-row spine) is unchanged and already had every arm, point and tip in the bitmap. On 15×7 it only had 1 empty row above the top arms and 2 columns after the right tip, so the top of the right chevron — the top-right peak and the upper point of the tip, the top-right of the motif — still sat tight against the edge. v2.45's width-only bump fixed the right tip's column count, not the tight top margin. 16×9 centres the motif with even **3-column and 2-row** margins (L3 R3 T2 B2). Export, Save and Remix carry 16×9.
- The gallery card well, glow padding and tiled-bitmap cap were checked and are not what was clipping it: the 16×9 art is 90×55 at the 5px pitch, centred in the 176px well with plenty of room and no overflow crop. Other examples that hug the grid edge (Earth, Rain, patterns, the clock matrix, etc.) do so on purpose and are not the same bug; they were left alone.
- Tests: tools/ui-test-v248.cjs (all passed), including a node-side check that the three chevrons are identical complete 2×5 `>` shapes, that no lit cell lands outside the grid, and that margins stay at least 2/3. Shots: /workspace/pixel-lab/review/v248/aventador-frames.png (16 phases of the taillight cycle), aventador-mobile-card.png, aventador-mobile-well.png, desktop-gallery.png.
- Deployed dpl_9J4x2CsJ2sadkS9wNYvZB68kqKNQ (production) -> https://pixel-lab-taupe.vercel.app  assets index-DEcm20ki.js / index-Cq7UlnqZ.css / preview-worker-CUfdB8ha.js
- Honest weak spots: the chevrons are still the compact 5-tall, 2-column outline with a shared spine, so they stay a small mark in the tall 176px well. During the early sweep the right chevron is still lighting up (that's the taillight cycle, not a clip). The stylized clock "1" still has a small base bar (unchanged).

## v2.47 — brighter Plasma lightning (Peter t337u)
- Plasma stays 15×15, Pulse (`#f92edc` → `#811fee` → `#001af5`, off `#3a2458`), and 100% glow. The tendrils now sit at near-full intensity (about 0.88–1.0) all the way to the tip, with only a slight edge falloff. Flicker dips to 0.8 instead of 0.18, and bolt envelopes are snappier, so mid-bolt and tip cells no longer look like a dim glowing ball next to the core.
- The example `floor` is 0 (was the inherited BASE 0.25), so glow lift and overlay alpha match occupancy instead of crushing mid/tip/glass cells. Off-dot colour is unchanged — showOff is already off, so raising it would not help.
- Tips still use the full Pulse map out to electric blue `#001af5`. They read brighter because occupancy is high, not because the gradient was shortened. The core is slightly smaller and hotter so the orb is less of a blob.
- The glass rim is thinner (`|r−R| ≤ 0.4`) and brighter at occupancy 0.45 (was 0.28 on a wider ring). It stays clearly under the bolts at ~1.0. Export, Save and Remix carry Pulse, glow 1, and floor 0.
- Chrome gallery perf (1440×900 DPR 2, 3s): unthrottled 60.6 fps, TaskDuration 50ms, no long tasks. At 4× CPU: 60.0 fps, TaskDuration 1181ms, no long tasks. Profile: review/v247/profile-v247-local.json. 4× TaskDuration is higher than v2.46's 817ms but still 60 fps with no long tasks.
- Tests: tools/ui-test-v247.cjs (all passed). Shots: /workspace/pixel-lab/review/v247/plasma-frames.png, plasma-compare.png (side-by-side with v2.46), desktop-gallery.png.
- Deployed dpl_Gaaas9zm4LNVsirC6X93jWBnXnmb (production) -> https://pixel-lab-taupe.vercel.app  assets index-T8q4QPD9.js / index-Cq7UlnqZ.css / preview-worker-CUfdB8ha.js
- Honest weak spots: the dotted glass ring is thinner than v2.46 but still a fairly complete circle, so some frames keep a radial, orb-like silhouette. On 15×15 the forks stay coarse, and a few tendrils are only one dot wide. Electric-blue tips are brighter than before but still darker than the pink core — that is the Pulse map, not leftover occupancy falloff. Short bolts can still be read against the rim. The clock's stylized 3×5 "1" still has a small base bar (unchanged). The SVG+CSS clock export is still a still of the time at export.

## v2.46 — Plasma lightning + Pulse gradient, tight 3×5 clock (Peter t335u, t336u)
- Plasma is redrawn as a crackling orb instead of a rotating star. A bright core holds the centre; jagged, branching tendrils flicker irregularly and fork out to a faint glass rim; tendril tips jump from frame to frame; short-lived arcs flash and die. It stays 15×15 at 100% glow, and is much brighter than the v2.45 version.
- Colour is the Builder **Pulse** gradient (`#f92edc` → `#811fee` → `#001af5`, off `#3a2458`). Mapping is along the tendril from core to tip (radial distance from the centre): hot pink at the core, violet mid-bolt, electric blue at the tips and glass. Pulse was the pick because it is the existing purple-pink-blue electric palette and reads as plasma without inventing a new one. Export, Save and Remix carry the full three-colour palette.
- Local time uses a 3×5 digit font (every digit is exactly 3 columns) with 1-column gaps and single-dot colons (one dot for each pip, not a 2×2 or tall block). The strip is a tight 29×7 (27 columns of HH:MM:SS plus 1 column of margin on each side, 1 row of margin above and below), centred. React / HTML / SwiftUI exports tick live; the SVG is still a still of the time at export. Save and Remix keep 29×7.
- Chrome gallery perf (1440×900 DPR 2, 3s): unthrottled 60.4 fps, TaskDuration 39ms, no long tasks. At 4× CPU: 60.1 fps, TaskDuration 817ms, no long tasks. Profile: review/v246/profile-v246-local.json.
- Tests: tools/ui-test-v246.cjs (all passed). Shots: /workspace/pixel-lab/review/v246/plasma-frames.png, time-frames.png, desktop-gallery.png, mobile-gallery.png.
- Deployed dpl_Ao62frMVwbTTgsjoLfaq39NMnz3e (production) -> https://pixel-lab-taupe.vercel.app  assets index-Di0mJenc.js / index-Cq7UlnqZ.css / preview-worker-BKZYgRY5.js

## v2.45 — overnight batch (Peter t334u): typography, smaller More scenes, new arts, Earth, seconds, perf
- Pac-Man, US Flag, Rocket and Flame are back to the v2.43 9×9-era size. Pac-Man keeps the v2.44 travel fix (the ghost fully exits before the loop, no pellets behind it). Flame is a connected 9×9 teardrop: the body never sprouts side arms, a single tip cell flickers on and off to change height, and the ember tracks are unchanged.
- 5×7 font glyphs were checked by eye (A–Z, 0–9). C, G and S are properly open-sided; Y is a standard Y; O is a closed O. A phase/stop bug that could drop a column (so O read as C, and "YORK" as "YCRK") is fixed: the live marquee samples the tape the same way as the clock, and stops now start each column on time. Atlas: review/v245/font-atlas.png. "NEW YORK" and "TOKYO" read correctly. The clock uses a compact 4×7 digit font so HH:MM:SS fits a 41×9 strip at the 5px pitch (205–215px including glow reserve) on both a ~390px phone and a desktop 4-col well (~234px). Colons stay on (seconds already tick).
- Aventador is baked on a 15×7 grid so all three chevrons have margin and the right tip is no longer clipped.
- New Gallery examples, after Marquee and Local time: **Weather** (15×15, 9s) morphs sun → rain cloud → snow with crossfades and weather colours; **Plasma** (15×15, 2.4s) is a glowing orb with electric tendrils in purple-pink and electric blue (Peter left the colour to the example); **Lava lamp** (11×19, 5s) is a tall glass with rising/merging/falling metaball blobs in warm oranges; **Earth** replaces the line-art Globe — a 17×17 orthographic spinning globe with blue ocean, green and brown continents, white poles and foreshortening, colour-locked, showOff off, 8s. Then the loaders open with **Thinking** (7×5, three pulsing dots, glow 0.4 so it stays crisp) and **Upload** (9×9, acid lime), a tray that fills from the bottom and morphs into a check. Upload is the surprise: it's a compact file/send confirmation that an app or chat UI can drop in as-is. Every new example exports in React / SVG+CSS / HTML / SwiftUI, and Save / Remix carry its baked size, colour, speed, shape and off-dots (Thinking keeps 40% glow).
- Chrome gallery cost is back under the v2.43 bar. Live thumbs now draw in OffscreenCanvas workers so the main thread is not doing eight glowing blurs. Glow is a half-resolution layered `ctx.filter` pass on one reusable canvas (no per-card realloc, no per-dot `shadowBlur`). Gallery DPR is capped at 1 for arts ≥72px (1.25 for smaller). `MAX_LIVE_CARDS` is 6. Chromium 1440×900 DPR 2, 3s: unthrottled 60.4 fps, TaskDuration 39ms, no long tasks; at 4× CPU 60.3 fps, TaskDuration 452ms, no long tasks (v2.43 was 591ms / 2348ms at 4× and 60.2 fps; v2.44 was 31.6 fps at 4× with 2 long tasks). Profile: review/v245/profile-v245-local.json.
- Tests: tools/ui-test-v245.cjs (all passed). Shots: /workspace/pixel-lab/review/v245/{desktop,mobile}-gallery.png, {weather,plasma,lava,earth,ai-thinking,surprise,aventador,marquee,time}-frames.png, more-scenes.png, font-atlas.png.
- Deployed dpl_ApxVXFLeautxaKyadR5tYqy13mFC (production) -> https://pixel-lab-taupe.vercel.app  assets index-a51Csjsa.js / index-Cq7UlnqZ.css / preview-worker-DZcRyoiP.js
- Honest weak spots: Weather's snow and rain share the same cloud, so the third state is a bit subtle. Plasma tendrils read more like a rotary star than crackling lightning. Lava blobs merge only loosely. Thinking is a very small mark in a tall 176px well. Half-res glow is slightly softer than a full-res blur. Remix of an example still replaces the open Builder draft (unchanged leftover). Cards are still tall relative to the 5px art. Earth is a compact 32×16 map, not a cartographic globe. The SVG+CSS clock export is still a still of the time at export (React/HTML/SwiftUI tick live, including seconds).

## v2.44 — bigger More scenes, Marquee + Local time, gallery polish (Peter t331u, t332u, t333u)
- More scenes at the top of the feed are redrawn at a 5px pitch so they read clearly: Pac-Man 21×11, US Flag a wide 21×15 (13 stripes, official-ish 2/5 × 7/13 canton), Rocket 21×11 (2× ship in a starfield), Flame a tall 15×17. Locked palettes stay locked; old 9×9 drafts are unchanged.
- New Gallery examples, placed right after those four: **Marquee**, a 43×9 departures-board strip that scrolls `NEW YORK  LOS ANGELES  TORONTO  TOKYO` right-to-left on a seamless 16s loop (safety yellow, square dots, off dots on, 100% glow); and **Local time**, a matching 43×9 strip with the viewer's live 24-hour HH:MM and a blinking colon (acid lime). 43 cols keeps the 5px pitch crisp on both a ~390px phone (well ≈326px) and a desktop 4-col well (≈234px; the art is 225px). Seconds / AM-PM were skipped so the clock wouldn't have to shrink on desktop.
- A 5×7 bitmap font (A–Z, 0–9, space, colon, basic punctuation) lives in `pixel-font.ts`. Remix of Marquee opens a Text field in the Builder (Untitled UI Input). Loop duration can go to 20s. Marquee exports work in React, HTML, SVG+CSS and SwiftUI via stepped occupancy. Local time is live in React/HTML (JS interval) and SwiftUI (`TimelineView.periodic`); the SVG+CSS export is a still of the time at export, with a blinking colon and a note about the limitation.
- Gallery tweaks from t332u: Arcs is removed. Aventador has three chevrons joined by the middle spine, still palette-following with the sweep / hold / breathe / fade. Pac-Man's ghost now fully exits before the loop restarts, and pellets exist only ahead of Pac-Man (none trailing the ghost). The whole Flame body and tip flicker irregularly (height, forks, dips); embers are unchanged. Sonar is acid lime on an 11×11 scope, with a clockwise sweep, a faint ring, and pings that light as the beam passes and fade. Heartbeat is 1.4s per beat (was 1.15s). Breathe is 9×9 again.
- Gallery card chrome (t333u): the title/actions row has an extra 4px of left and right padding (`px-1`). Action icons use Untitled UI `ButtonUtility` `size="xs"` (16px icons, was 20px) with `gap-1.5` between them. Mobile hit targets stay at least 44px (`min-h-11 min-w-11`).
- Chrome gallery perf (1440×900 DPR 2, 3s, 9 live cards, 71 total): unthrottled 60.2 fps, TaskDuration 1315ms, no long tasks. At 4× CPU: 31.6 fps, TaskDuration 3316ms, 2 long tasks (max 139ms). v2.43 was 591ms / 2348ms at 4× and 60.2 fps with no long tasks. The first row of live cards is heavier now (larger More scenes, two 43-wide glowing boards). Profile: review/v244/profile-v244-local.json.
- Tests: tools/ui-test-v244.cjs (all passed). Shots: /workspace/pixel-lab/review/v244/desktop-gallery.png, mobile-gallery.png, marquee-frames.png, aventador-frames.png, pacman-frames.png, flame-frames.png, sonar-frames.png.
- Deployed dpl_CbQKF9M9Xpu8GGyeCjSvutry6c5o (production) -> https://pixel-lab-taupe.vercel.app  assets index-pW2IuMpj.js / index-Cq7UlnqZ.css / preview-worker-jHK8VPDE.js

## v2.43 — one feed, 100% glow, shorter cards (Peter t327u, t328u, t329u, t330u)
- Gallery is one continuous feed: the All / Loaders / Icons / Patterns / More tabs and the section headings are gone. Pac-Man, US Flag, Rocket and Flame lead, then loaders, icons and patterns in their previous order. The Builder's preset picker still has its category tabs.
- Every baked example has Glow on at 100% (`glowOn: true`, `glow: 1` — 100% on the Builder slider, which still goes to 1.5 / 150%). Export, Save and Remix carry it. Live Gallery thumbs stay on the canvas `shadowBlur` path (these arts are well under the 512² `ctx.filter` cutoff) with no SVG filters in the DOM.
- Card height only: the preview well is a fixed `h-44` (176 CSS px) on every card, enough for the tallest 21×21 (115px) with room around it. Art stays centred at the 5px pitch and is not stretched. Width and columns are unchanged: one full-width card per row on a phone, `sm:2` / `lg:3` / `xl:4` on desktop. Radii and padding stay as in v2.41 (`rounded-3xl` / concentric well).
- Chrome gallery perf (1440×900 DPR 2, 3s, 9 live cards): TaskDuration 591ms unthrottled / 2348ms at 4× CPU, 60.2 fps, no long tasks. v2.41 was not profiled with this harness; the last comparable run is v2.40 at 603ms / 2380ms. Full glow did not regress it. Profile: review/v243/profile-v243-local.json.
- Tests: tools/ui-test-v243.cjs (all passed). Shots: /workspace/pixel-lab/review/v243/desktop-gallery.png, mobile-gallery.png, contact-sheet.png.
- Deployed dpl_BBZTkU91c1sLhJdxcawLA4gPF1Pq (production) -> https://pixel-lab-taupe.vercel.app  assets index-DWINkndO.js / index-DsAUDHpn.css / preview-worker-CCMrczDY.js

## v2.42 — 5px gallery pitch (Peter t326u)
- Gallery pitch is now 5 CSS px per cell, centre to centre (was 4). The model fill ratio is unchanged (dot 6 / cell 8), so each visible dot is 3.75 CSS px across with a 1.25 CSS px gap. At DPR 2 the cell pitch is a whole 10 device px; the dots and gaps land on 7.5 / 2.5 device px, which keeps the exact ratio rather than snapping to a 4/1 CSS split. Baked `config.size` follows, so Export and Remix keep it. A 5×5 Orbit is 35px wide, a 3×3 Breathe or Dot is 25px, a 9×9 is 55px, a 15-wide strip is 85px, a 21×21 is 115px. Card size, height and radii are unchanged.
- Tests: tools/ui-test-v242.cjs (all passed). Shots: /workspace/pixel-lab/review/v242/desktop-gallery.png, mobile-gallery.png, contact-sheet.png.
- Deployed dpl_955x7bntQEHziTFJccTKK1RoSoiu (production) -> https://pixel-lab-taupe.vercel.app  assets index-DqURPy5k.js / index-OUAJN0lT.css / preview-worker-CCMrczDY.js

## v2.41 — rounder gallery cards, 4px pitch (Peter t323u, t324u, t325u)
- Gallery card corners use the Untitled UI / Tailwind `rounded-3xl` token (24px / 1.5rem), up from `rounded-xl` (12px). Padding is unchanged (`p-3` / 12px on a phone, `sm:p-4` / 16px from `sm` up). The inner preview well is concentric: `rounded-xl` (12px) on a phone (24 − 12) and `sm:rounded-lg` (8px) on desktop (24 − 16). No custom radius CSS.
- Gallery pitch is now a fixed 4 CSS px per cell, centre to centre (was ≈ 8.73 px, the 96px / 9×9 Builder preview). The model fill ratio is unchanged (dot 6 / cell 8), so each visible dot is 3 CSS px across with a 1 CSS px gap. Gallery canvases render at DPR 2, which lands on whole device pixels (8 px pitch, 6 px dots, 2 px gaps). Baked `config.size` follows the new pitch, so Export and Remix keep it. A 5×5 Orbit is 28px wide, a 3×3 Breathe or Dot is 20px, a 9×9 is 44px, a 21×21 is 92px.
- Tests: tools/ui-test-v241.cjs (all passed, including concentric radii on desktop and phone, and Orbit's 4px-pitch size). Shots: /workspace/pixel-lab/review/v241/desktop-gallery.png, mobile-gallery.png, contact-sheet.png.
- Deployed dpl_C8rRpU5iTA3Aybuwdhpo8rhX4YVR (production) -> https://pixel-lab-taupe.vercel.app  assets index-zc26YptQ.js / index-OUAJN0lT.css / preview-worker-CCMrczDY.js

## v2.40 — natural pitch, non-square grids, optional off dots (Peter t320u, t321u, t322u)
- Gallery cards no longer scale the grid to fill the well. Dots use a fixed pitch that matches a default 9×9 artwork in the Builder's 96px preview (96 / 11 ≈ 8.73 CSS px per cell). A 3×3 loader is a tiny mark centered in a uniform card; a 21×21 pattern is larger, up to the well. `config.size` is baked to that natural width so Export and Remix keep the same pitch.
- Baked grids can be non-square. Wide bars: Typing 9×3, Equalizer and Wave 9×5, Corner scan 9×5, Rain 15×7, Typewriter and Monitor 15×5, Aventador 13×7. Tall: DNA 7×15. Square for spinners, icons, Globe, and most scenes. Patterns stay square so they tile. The engine, canvas renderer, and all four export formats already treated `cols` and `rows` independently; Remix carries both, and Builder already had separate Columns and Rows sliders (Shape section).
- Tiny loaders go down to 3×3 (Breathe, the Dot icon) and 5×5 (Orbit, Sonar). Globe is back on the thin-line 9×9. Arrows, chevrons, Check and Close are 9×9 so they read as arrows, not scattered dots. Plus grid and Crosshatch are 15×15 (a multiple of their period-3 motif) so they no longer look sparse.
- Off (unlit) dots can be hidden per example. Loaders and icons that are a lit shape — Orbit, Halo, Sparkle, Sonar, Seek, Typing, Heartbeat, Spokes, Breathe, Bullseye, DNA, Arcs, Triangle, Fireworks, Ripple, Aventador, Globe, and all icons — bake `showOff: false`. Equalizer, Wave, Rain, Typewriter, Monitor, Corner scan, every pattern, and the colour-locked More scenes keep the matrix. The canvas renderer, SVG/React/HTML/SwiftUI exports, Save and Remix all honour `showOff`. Builder already had the control; the switch is now labelled "Off dots".
- Still frames: Typing 20% (two dots lit), Breathe and Triangle at the start of the loop, Fireworks at the burst (55%), Ripple at a full ring (50%), Corner scan at 20%.
- Chrome, same 1440×900 DPR 2 / 3s idle as v2.39: TaskDuration 734ms → 603ms unthrottled, 2656ms → 2380ms at 4× CPU. Unthrottled stays at 60fps; 4× is 58.7fps (v2.39 was 58.8). Smaller natural-size canvases, plus DPR 2 only for arts ≤128px and 1× for larger patterns, are the reason. 8 live gallery cards + the header logo.
- Tests: tools/ui-test-v240.cjs (all passed). Shots: /workspace/pixel-lab/review/v240/desktop-gallery.png, mobile-gallery.png, contact-sheet.png (true gallery pitch, true aspect, uniform cards). Profile: review/v240/profile-v240-local.json.
- Deployed dpl_FNs7eA6Agq5vEVNmEtaARnM2Cq6J (production) -> https://pixel-lab-taupe.vercel.app  assets index-CEHnDg7C.js / index-BdAAV6ja.css / preview-worker-CCMrczDY.js

## v2.39 — gallery cards, baked size/colour/speed (Peter t317u, t318u, t319u)
- Gallery is a scrolling grid again, not a carousel. On a phone there is one card per row and you scroll down the list. On desktop it is 2 / 3 / 4 columns from `sm` / `lg` / `xl`. Filter tabs (All / Loaders / Icons / Patterns / More) are unchanged.
- Cards use a filled `bg-secondary` surface, no outline. The colour picker is gone. Export, Save and Remix in Builder are Untitled UI icon buttons with tooltips and aria-labels. Export still opens the four-format dialog (copy or download). Save and Remix still write the baked config, including grid, colour and speed.
- Each baked example now has its own tuned grid, colour and timing, in the spirit of dotsengine.dev/examples. Tiny loaders and icons sit on 5×5 or 7×7; most icons stay at 7 or 9 so the 1-cell outlines still read; patterns and some scenes go up to 13–21 where the motif fills the tile. Colours are a small signal set (electric blue, acid lime, safety yellow, red, white) — the UI chrome stays monochrome. Pac-Man, US Flag, Flame and Rocket keep their locked 9×9 palettes and timing. Squares, Rings and Fireworks were tried larger and put back to 9 or 11 because the motif shrank into a sparse field. A contact sheet of all 70, labelled with grid / duration / colour, is at review/v239/contact-sheet.png.
- Chrome: still PNG thumbs, a shared animation loop, IntersectionObserver, a cap of 8 live cards, pause when off-screen or the tab is hidden, card bitmaps at 160px (or up to 260px on a tall one-column phone card, where only one or two are live) and 1× DPR. No SVG filters in the UI. Idle TaskDuration at 1440×900 DPR 2 over 3s is 734ms unthrottled / 2656ms at 4× CPU (v2.38 was 615ms / 2150ms). Frames stay at 60fps unthrottled and 58.8fps at 4×. The bump is mostly denser 13–21 grids in the baked examples, not more live canvases.
- Tests: tools/ui-test-v239.cjs. Shots: /workspace/pixel-lab/review/v239/desktop-gallery.png, mobile-gallery.png, contact-sheet.png. Profile: review/v239/profile-v239-local.json.
- Deployed dpl_YYqdWE2cyzxp9iMEHhArQ5iPy86u (production) -> https://pixel-lab-taupe.vercel.app  assets index-DEtD2gUY.js / index-BdAAV6ja.css / preview-worker-CCMrczDY.js

## v2.38 — baked Gallery + separate Builder (Peter t316u)
- Pixel Lab now opens on a Gallery of finished examples, with a separate Builder for customizing. Inspired by dotsengine.dev/examples, and by Peter's answers: browse cards one by one instead of sending a preset to a central preview; examples are baked (customizing them in place mostly broke them); the builder is its own view.
- Gallery (`/`, the default): all 70 current presets — 23 Loaders, 25 Icons, 18 Patterns, and 4 More (Pac-Man, US Flag, Flame, Rocket) — as live cards in those sections. Filter tabs (All / Loaders / Icons / Patterns / More) sit under the header. Each card plays in place. Actions on the card: Export (React, SVG+CSS, HTML, SwiftUI — copy or download), Save to the existing browser library, and Remix in Builder. Safe tweaks only: a palette colour swatch (hidden on colour-locked More examples) and export size in the Export dialog. Those tweaks stay on the card; the baked example is never mutated.
- Builder (`/builder`) is the previous screen: central preview, parameter controls (including the Presets picker as building blocks), Export pane, library, and the Patterns “Preview tile” switch. Remix navigates here with a cloned config under the example's name; the gallery original stays untouched. The previous builder draft is replaced (then autosaved as usual). Header tabs switch Gallery / Builder; the logo returns to the Gallery. The app stays dark-only, Untitled UI, monochrome.
- Library storage is unchanged (`pixel-lab:library:v1`). No migration was needed, so nothing was backed up. Saves from the Gallery use the same key and show up in the Builder library.
- Chrome performance: still thumbs stay as PNGs; only visible cards animate, through the same canvas renderer, on one shared animation loop, paused when off-screen or the tab is hidden. At most 12 cards run live at once (visible gallery cards on a 1440 desktop are usually 8 + the logo). Card bitmaps are capped at 160 CSS px and 1× DPR so many live canvases stay at 60 fps. No SVG color-mix / drop-shadow filters in the UI. New effects (marquee text, sand, etc.) are still parked.
- Chromium 1440×900 DPR 2, TaskDuration over 3s: Gallery 615ms unthrottled / 2150ms at 4× CPU, both still 60 fps (v2.37 idle was 67ms / 189ms, but only 1–2 thumbs were live). Builder unthrottled is 63ms (matches v2.37); at 4× it was 459ms / 57 fps, with one long task — higher than v2.37's 189ms. Safari was not re-measured in this box.
- Tests: tools/ui-test-v238.cjs. Shots: /workspace/pixel-lab/review/v238/desktop-gallery.png, desktop-builder.png, mobile-gallery.png, mobile-builder.png. Profile: review/v238/profile-v238-local.json.
- Deployed dpl_AR41651vMtpNToVbmH79fpiE68J8 (production) -> https://pixel-lab-taupe.vercel.app  assets index-C90GT9kj.js / index-Aw8r4n52.css / preview-worker-CCMrczDY.js

## v2.37 — Chrome smoothness (Peter t314u)
- Chrome felt laggy; Safari was fine. Profiling at 1440×900 / DPR 2 showed the main 96px preview canvas was cheap (198×198, worker). The cost was the sidebar: 58 live SVG `<img>`s, 57 of them with `color-mix()` fills and `filter: drop-shadow()`, plus two with running CSS keyframes (the header logo and the selected motion tile). Hiding those thumbs cut Chromium main-thread TaskDuration at 4× CPU from ~709ms / 3s to ~97ms. Safari handles those SVG filters cheaply; Blink does not.
- Still thumbs are now rasterized once through the same canvas renderer as the preview and shown as PNGs (no live SVG filters in the UI). Only the few playing thumbs (logo + selected / hovered motion tile) use a small main-thread canvas. Exports are unchanged (SVG+CSS still uses color-mix and keyframes). Visuals match the previous thumbs.
- Also fixed the retina Preview tile blank field: Chrome composites a blank OffscreenCanvas at 2048px or wider. The tiled bitmap now caps each side at 2047 and stays on the worker, so a 1440@2x well still paints (a ~6% scale-up) at 60 fps. A one-pass `ctx.filter` blur is used only on large glow frames; the default 96px preview still uses the original per-group `shadowBlur` (export parity).
- Idle TaskDuration (3s, Chromium 1440×900 DPR 2): 258ms → 67ms unthrottled; 709ms → 189ms at 4× CPU. Tiled preview at that size now paints (max channel 253) at 60.2 fps / 81ms task in 3s (v2.36's worker canvas was 2048×1304 and composited blank).
- Tests: tools/ui-test-v237.cjs. Shots: /workspace/pixel-lab/review/v237/ (before/after presets, motion, header, desktop, tiled). Profile: review/v237/profile-v236-prod.json, profile-v237-local.json.
- Deployed dpl_4gK5XuPacLFGJXukZDnXr2QzVend (production) -> https://pixel-lab-taupe.vercel.app  assets index-BxB_6wns.js / index-jqqMsGvo.css / preview-worker-CCMrczDY.js

## v2.36 — Always dark; no theme toggle (Peter t313u)
- Pixel Lab is always dark. It no longer follows the OS theme (`prefers-color-scheme`) or a saved `ui-theme` preference. The Untitled UI `dark-mode` class is on `<html>` from the first byte, with a head script that also forces it and clears any leftover preference, so a previous "light" setting cannot flash a light frame. `color-scheme` is dark only (meta + CSS). The favicon is always white dots; it no longer flips with the system theme.
- The light/dark toggle is gone from the header. ThemeProvider no longer reads or writes localStorage and ignores the OS.
- While checking mobile, I also fixed a pre-existing collapse: turning on Preview tile on a phone made the preview height 0 (the tiled well used `h-full` in a scrolling column with no definite height). The tiled well now has a mobile min-height of `min(100vw, 100dvh - 11rem)`, so the pattern fills a full-width square. Desktop layout is unchanged.
- Tests: tools/ui-test-v236.cjs (forced dark under a light OS + leftover light preference, no toggle, preview / thumbs / export / library / Preview tile on desktop and mobile). Sheets: /workspace/pixel-lab/review/v236/desktop-dark.png, desktop-patterns-tiled.png, mobile-dark.png, mobile-patterns-tiled.png.
- Deployed dpl_H1nsEMjEo4X7njCxw7satTo2uTxR (production) -> https://pixel-lab-taupe.vercel.app  assets index-C3j3-XAE.js / index-jqqMsGvo.css / preview-worker-BRVqvl1h.js

## v2.35 — Globe as line art (Peter t312u)
- The Globe loader is now a wireframe: a 1-dot circular outline, a 1-dot equator, and two meridians. The dim continent fill and any interior fill are gone — those cells stay as off dots, so the lines read clearly against the grid.
- The two meridians are great circles 90° apart. They scroll around the sphere, foreshortened toward the limbs. When one sits on the outline, the other is a diameter through the centre, so no frame collapses into a circle with only a line through it. At the in-between poses, both meridians sit clearly inside the disc.
- I tried a tropic in each hemisphere, but at 9×9 those read as solid bars and filled the disc back in, so they stayed out. Motion and colour stay customisable (default is the Globe spin, linear, 2.8s). Occupancy only, five shared curves, compact exports (~10–13 KB).
- Tests: tools/ui-test-v235.cjs. Sheet: /workspace/pixel-lab/review/v235/globe-frames.png.
- Deployed dpl_5kiKryZFPoGuxXzv6pY4eCa7HySw (production) -> https://pixel-lab-taupe.vercel.app  assets index-Cn-2jtVq.js / index-CueYFXz-.css / preview-worker-BRVqvl1h.js

## v2.34 — Pattern wrap at 9×9, Globe loader (Peter t310u, t311u)
- Every pattern now tiles seamlessly at the default 9×9 (and is periodic in the current grid size, so other sizes wrap when possible). Dot lattice and Noise were already wrapping and were left unchanged. Animations wrap too: the tiled preview uses a periodic phase so a wave continues across the 9-cell boundary.
- What changed per pattern (at default scale 2 / density 0.5 / weight 1):
  - Checker: a 2-colour block checker cannot wrap on an odd grid, so this is a period-3 2-on 1-off diagonal checker (`(x+y) mod 3 ≠ 1`). On even grids where 2×scale divides both axes, the classic block checker is kept.
  - Stripes H/V: period snapped from 4 to 3 (2 on, 1 off).
  - Stripes diagonal: slope 1, period 3, wraps mod 9.
  - Hex dots: period-3 staggered rows (shifts 0, 1, 2) instead of an even period-6 offset.
  - Dither: 3×3 ordered dither when 4 does not divide the grid (was a 4×4 Bayer).
  - Plus grid: period 5 snapped to 3, a plus through the middle of each 3-cell.
  - Zigzag / Waves: period 6/12 snapped to 9 (one motif per tile, centred so the stroke is visible). The stroke steps one row at the wrap because 9 is odd.
  - Bricks: mortar period 7 snapped to 9; three courses use a third-bond offset (0, 3, 6) so the running bond closes on an odd number of courses.
  - Crosshatch: period 4 snapped to 3.
  - Dither gradient: left-to-right ramp replaced by a periodic cosine (dark at both edges, bright in the middle) plus a wrapping dither, so edges match.
  - Vignette: separable cosine window, dark at every edge, so a tiled copy is a repeating vignette unit with matching edges.
  - Squares / Diamonds / Rings: distance to centre is now toroidal (wraps), so the motif continues across the tile edge as a repeating unit.
- Globe is a new loader on the Loaders tab (not More). A 9×9 circular outline with an equator and three meridians that scroll around the sphere, foreshortened at the limbs, plus dim continent bands. Occupancy only, three shared curves, customisable palette and motion (default is the Globe spin, linear, 2.8s). Switching motion to Breathe (etc.) keeps the still disc.
- Tests: tools/ui-test-v234.cjs. Sheets: /workspace/pixel-lab/review/v234/patterns-wrap-contact.png, globe-frames.png.
- Deployed dpl_9cQMRyKGFN8tMGayXgUk6nvKsDVb (production) -> https://pixel-lab-taupe.vercel.app  assets index-C-zDjMf2.js / index-CueYFXz-.css / preview-worker-Bhx_59Ws.js

## v2.33 — Full-bleed tiled preview, seamless pitch (Peter t306u, t307u)
- Preview tile now fills the entire preview area edge to edge on desktop and mobile (a wide rectangle on a 1440 layout, not a padded centered square). Partial tiles clip at the edges.
- Repeat is a single continuous dot grid at the same cell pitch as the single-tile preview. The gap between the last dot of one tile and the first of the next is the normal gap; the view padding is not repeated. Glow is drawn across tile boundaries, and the animation of each copy stays in sync. Export is still one 9×9 tile.
- Wrap audit at the default 9×9 / scale 2 (Peter t307u: fix only the ones that don't wrap, leave the ones that already do):
  - Already wrapped, left unchanged: Dot lattice (period 3 divides 9).
  - Fixed: Noise (the hash is now periodic in the current grid; the 9×9 tile itself looks the same).
  - Not changed — lattice period does not divide 9: Checker (a 2-colour checker cannot wrap on an odd grid), Stripes H (wraps in X only), Stripes V (wraps in Y only), Stripes diagonal, Hex dots (wraps in X only; the row offset has even period 6), Dither (period 4), Plus grid (period 5), Zigzag, Waves, Bricks (Y wraps, X mortar period 7), Crosshatch (period 4).
  - Not changed — centered or ramp motifs, so a tiled 9×9 is a grid of that motif, not a continuation of the infinite formula: Dither gradient, Vignette, Squares, Diamonds, Rings.
- Tests: tools/ui-test-v233.cjs. Sheets: /workspace/pixel-lab/review/v233/tiled-desktop.png, seams-contact.png.
- Deployed dpl_3a8KXcjY2M5uPMD1fdE3m894aZMN (production) -> https://pixel-lab-taupe.vercel.app  assets index-r5AOPXcL.js / index-CueYFXz-.css / preview-worker-CQXz-qP-.js

## v2.32 — Smile removed, library tiles, pattern Preview tile (Peter t304u, t305u)
- Smile is no longer a loader preset (or on any other tab). The smile art stays in the app so existing library items and drafts that use it still render; unknown art ids fall back to the kind default (ring / arrow-right / checker) instead of crashing.
- The first pane title is the static "Presets" on every tab, at 1440 and on mobile. What was still wrong: production since v2.28 already showed "Presets" — there is no other "Preset" label in the UI, and there is no service worker. Peter was almost certainly looking at a tab or cache from before v2.28, when the title was the singular "Preset" and changed with the tab. HTML is now served with Cache-Control: no-cache, no-store, must-revalidate so a reload can't keep a stale document; hashed assets stay immutable.
- The saved library is a grid of the same PresetTile component as the picker (same size, still-frame thumbnail, label, selected state and spacing). Rename, duplicate and delete sit on a small menu on each tile. Still browser localStorage only; item data is unchanged.
- On the Patterns tab only, a "Preview tile" switch at the bottom of the Presets pane (Untitled UI toggle, off by default). When it's on, the preview well is filled with the current pattern repeated seamlessly in both directions (the inner grid, not the padding margin), with the animation in sync across every copy. Export stays a single tile. The switch is hidden on Loaders, Icons and More, and tiling turns off when you leave Patterns.
- Tests: tools/ui-test-v232.cjs. Sheets: /workspace/pixel-lab/review/v232/library-tiles.png, presets-label-desktop.png, pattern-tiled.png.
- Deployed dpl_Am4N92m5fAiChBhiLFPPzrHoHH9s (production) -> https://pixel-lab-taupe.vercel.app  assets index-Dz69W2wX.js / index-B8tdgssR.css / preview-worker-DlK199z0.js

## v2.31 — Flame tips rise, fall and sway (Peter t303u)
- The Flame on the More tab keeps its locked fire palette, 9×9 grid, embers and steady base. The forked tips now move more: they rise a row, fall back, and sway into neighbouring columns on a 12-frame irregular loop (11 distinct top silhouettes — not a two-frame blink). Heights alternate so the outline at the top keeps changing. Occupancy only; no transforms. Shared curves stay compact (~14–31 KB exports). Ember tracks sit on the shoulders so they don’t collide with the new peak cells.
- Tests: tools/ui-test-v231.cjs. Sheet: /workspace/pixel-lab/review/v231/flame-frames.png.
- Deployed dpl_D18yaDYSzVWAWuxA2Toa2CAUE7fB (production) -> https://pixel-lab-taupe.vercel.app  assets index-DWq4_ovf.js / index-DFNBM873.css / preview-worker-D-h38uo-.js

## v2.30 — Aventador spine; palette follows other loaders (Peter t302u)
- The two Aventador chevrons are now joined by a horizontal spine on the middle row, from the left edge of the shape through both tips (the Y-light bar). The arms still have a one-column gap above and below the spine, so the two chevrons stay readable. Centered on the shared 9×9. The sweep includes the spine.
- The forced taillight-red default is gone. Aventador now uses the current palette like every other loader (Neutral white on a fresh pick; dirty user colours are kept).
- Tests: tools/ui-test-v230.cjs. Sheet: /workspace/pixel-lab/review/v230/aventador-frames.png.
- Deployed dpl_6a22EUHwYESYWXiHQXXCpJKnkkQu (production) -> https://pixel-lab-taupe.vercel.app  assets index-IF8O8Hn4.js / index-DFNBM873.css / preview-worker-B5ruyfgf.js

## v2.29 — Aventador with two separated chevrons (Peter t301u)
- The Aventador loader is now two 5-tall chevrons pointing right, with a one-column gap between them so they read as separate `> >` instead of a tight three-chevron lattice. The pair is 7 wide and centered on the shared 9×9 (one empty column on each side, plus the gap in the middle). Sweep, hold, breathe, fade, default taillight red, occupancy-only motion, compact curves, and customisable colour/motion are unchanged.
- Tests: tools/ui-test-v229.cjs. Sheet: /workspace/pixel-lab/review/v229/aventador-frames.png.
- Deployed dpl_7ACZ8iCyaNCQwrzaysb3AxMoZxsY (production) -> https://pixel-lab-taupe.vercel.app  assets index-CSFvuj0K.js / index-DFNBM873.css / preview-worker-BOkEI14j.js

## v2.28 — Aventador loader; static Presets label (Peter t300u)
- **Aventador:** a new loader on the Loaders tab (not More). It is a single Aventador taillight: three tightly stacked chevrons pointing right (`>>>`), 5 tall and 7 wide, centered on the shared 9×9 with visible off dots. The light sweeps along the arrow, holds, breathes as one, then fades, all on a fixed grid (brightness only, no transforms) using a handful of shared “taillight” curves (~11–25 KB exports). Default colour is a hot taillight red (`#ff2e00`); colour and motion stay customisable — picking Aventador does not lock the palette, and you can switch the motion tile. If you have already dirty-edited colours, those are kept.
- **Presets label:** the first pane is now titled “Presets” on every tab (Loaders, Icons, Patterns, More) and does not change with the tab or the selected preset.
- Tests: tools/ui-test-v228.cjs (shape, sweep-then-breathe, compact exports, customisable colour/motion, label is static on all four tabs, iPhone UA). Sheets: /workspace/pixel-lab/review/v228/aventador-frames.png, presets-label.png, aventador-mobile.png.
- Deployed dpl_6NrjjDq4TCjAmsfjXTkqLLGUZ5EH (production) -> https://pixel-lab-taupe.vercel.app  assets index-DzG6fpNt.js / index-DFNBM873.css / preview-worker-Blnfn828.js

## v2.27 — pointed Rocket nose (Peter t299u)
- The Rocket’s red nose is no longer a blunt 3-cell column. It is a stepped point: 3 cells tall at the body, then a single-cell tip on the middle row (the body’s centre line). Body, window, fins and exhaust stay where they were and still read on 9×9. The tip uses the free column at x=7, so the ship did not need to shift left and still has one empty column for stars on the right.
- Tests: tools/ui-test-v227.cjs (nose geometry, plus the v2.26 Rocket/More/export regressions). Sheet: /workspace/pixel-lab/review/v227/rocket-frames.png.
- Deployed dpl_GMjA3ieuLkzcRvi58t9i5XYSEUTA (production) -> https://pixel-lab-taupe.vercel.app  assets index-DUQyHtDQ.js / index-DFNBM873.css / preview-worker-CmSa74GL.js

## v2.26 — Rocket replaces Sunset; Preview-as-button removed (Peter t296u, t297u, t298u)
- **Sunset removed:** the 80s sunset scene is gone from the More tab and from the preset list. The “Sunset” colour palette in the picker is unchanged. Saved drafts and library items that still point at Sunset migrate to Rocket, pick up the locked Rocket colours, and clamp to the shared 9×9 grid.
- **Rocket:** a new More-tab scene on the shared 9×9 grid with visible off dots. Side-view ship flying right (light body, red nose and fins, blue window) stays still so the motion comes from the stars. Exhaust and tip flicker on a compact 8-frame curve. Single-cell stars streak left at two speeds with a dimmer set, skipping the window row, and never cover the ship. Palette is locked (`#e8e8ee` / `#ff3b30` / `#4da3ff`, off `#0b1020`). Exports stay compact on a handful of shared curves (~15–28 KB). Thumbs stay still so occupancy keyframes never inflate the picker.
- **Preview-as-button removed:** the Button section and all its controls are gone (label, position, fill, opacity, match pixels, radius, padding, gap, label colour). The preview is the graphic only. React, SVG+CSS, HTML and SwiftUI exports no longer wrap the graphic in button chrome. `button-chrome.ts`, `button-match.ts` and `pixel-label.tsx` are deleted. Retired button fields are stripped from drafts and library items on load (`normalize` / `clampConfig` / `isLegacy`); the library is rewritten if any item still had them, so existing saves are not broken.
- **Pane order** is now Preset → Color → Motion → Dots → Shape → Export.
- Tests: tools/ui-test-v226.cjs (no Sunset, Rocket on More, locked colours, still ship, flickering exhaust, leftward parallax stars, compact button-free exports, sunset/button draft migration). Sheets: /workspace/pixel-lab/review/v226/rocket-frames.png (plus rocket-mobile.png, more-mobile.png).
- Deployed dpl_8pXQkLkTwDEVWi7L8Zufrp5xfrVc (production) -> https://pixel-lab-taupe.vercel.app  assets index-Do8IaTEQ.js / index-DFNBM873.css / preview-worker-B5Yu1eCv.js

## v2.25 — shared 9×9 grid, defined Flame on More, still Sunset sun, icon fixes (Peter t293u)
- **Grid:** every preset now uses the shared 9×9 grid with the same dot size, gap and pitch, and visible off dots. Flag and Sunset no longer sit on a 13×13 grid. Per-preset 13×13 / 13×9 paths are gone; old 13-wide drafts clamp to 9×9.
- **Flag:** redesigned as a 9×7 flag (4×3 canton, seven stripes, red at the top and bottom) centered in the 9×9 grid with one spare row above and below for the occupancy wave. Off dots fill the rest of the grid.
- **Sunset:** the sun is completely still, with one fixed stripe cut in the lower half. Only the floor’s horizontal line scrolls toward the viewer; verticals stay put, and a few stars may twinkle. Palette stays locked.
- **Flame:** moved to the More tab with a locked fire palette (like Pac-Man). Redrawn with a narrower body, forked tips and licking tongues with dark gaps between them (not a solid blob), plus 1–2 single-cell embers that rise from the tip and fade off the top. Motion stays locked; exports stay compact on eight shared role curves (~11–17 KB).
- **Icons:** all four arrows are complete and symmetric (the missing head/shaft cell is filled). The outline heart now traces the same silhouette as the filled Heartbeat heart, including both top lobes. Check is a clean continuous mark with 1:1 stairs, a short left leg and a long right leg. Bolt is a clean continuous zig-zag. The star icon and the Filled switch are gone; icons are outline only. Heartbeat still uses the filled heart.
- Tests: tools/ui-test-v225.cjs, tools/icon-mask-test.cjs (star removed, new bitmaps). Sheets: /workspace/pixel-lab/review/v225/.
- Deployed dpl_4NbcrVaDqMz7BSmEapWTF3A7hL6q (production) -> https://pixel-lab-taupe.vercel.app  assets index-Cc0AuQ3t.js / index-DFNBM873.css / preview-worker-DT8Aic-d.js


## v2.24 — upright Flame redraw (review of v2.23)
- The Flame loader was reading upside-down: it pinched to a single cell at the bottom like an inverted drop, with the hottest colour at the tip. It is now an upright candle on the 9×9 grid.
- **Shape:** a wide rounded base sits on the bottom rows (7 wide at row 7, 5 wide at row 8 with inset corners). The body narrows to a pointed tip at the top.
- **Colour:** the near-white/yellow core sits low-centre inside the base, with bright orange around it and saturated red (`#ff2a00` / `#ff9a00` / `#fff1a0`) on the outer edges and tip. The old orange was muddy; this palette is hotter and more saturated, and is still customisable.
- **Flicker:** the base stays stable (core and mid only shimmer). The tip sways left and right on a seamless 8-frame loop; side tongues lick up irregularly, desynced by phase. Exports stay compact on seven shared role curves (~11–15 KB).
- Tests: tools/ui-test-v224.cjs (base width, low core, tip sway, stable base, tongues, colours, compact exports). tools/ui-test-v223.cjs colour/flicker asserts updated. Sheet: /workspace/pixel-lab/review/v224/flame-frames-96.png, flame-mobile.png.
- Deployed dpl_GdTdUKNTxQ8Kv6UJtnBpdH4txXco (production) -> https://pixel-lab-taupe.vercel.app  assets index-Dgaz8Mxu.js / index-DFNBM873.css / preview-worker-C3DAPQMv.js

## v2.23 — square flag, Flame loader, 80s Sunset (Peter t289u, t290u, t291u, t292u)
- The US Flag keeps its 13×7 waving shape but now sits in a **13×13 square grid**, vertically centered (3 spare rows above and below). Off dots fill the padding; the occupancy wave uses the inner spare rows (2–10) so export size does not grow. 96px is a square preview like the other presets. Old 9×9 and 13×9 drafts clamp to 13×13. Locked colors and motion are unchanged.
- New **Flame** loader on the Loaders tab (not an icon, not More): a 9×9 teardrop of fire rising from the bottom centre. The core stays bright; the tip and edges flicker on a seamless 8-frame loop. Default palette is deep red / orange / near-white and is still customisable. Motion is fixed; duration, easing, dots, and glow stay editable. Exports use four shared role curves (~9–13 KB).
- New **Sunset** preset on the More tab, with locked colors like Pac-Man and the flag. A 13×13 80s synthwave scene: yellow-to-orange-to-pink half-sun on the horizon, scanline cuts that drift down the lower half (with short side flares), a neon magenta perspective floor whose horizontals scroll toward the viewer, and a few twinkling stars on a dark purple sky. 3.2s seamless loop. Thumbs are still frames; exports stay compact (~24–45 KB) on 13 shared curves. Grid is fixed at 13×13.
- Tests: tools/ui-test-v216.cjs, v217.cjs, v218.cjs updated for the square flag; tools/ui-test-v219.cjs (Sunset in More); tools/ui-test-v223.cjs (13×13 flag, Flame on Loaders, Sunset on More, compact exports). Sheets: /workspace/pixel-lab/review/v223/ (flag-square-frames-96.png, flag-mobile-square.png, flag-mobile.png, flame-frames-96.png, flame-mobile.png, flame-loaders-mobile.png, sunset-frames-96.png, sunset-mobile.png, sunset-more-mobile.png).
- Deployed dpl_D8xuKvLtqRb6dYbPjY3DupBfSm5p (production) -> https://pixel-lab-taupe.vercel.app  assets index-Ct_BtT4U.js / index-DFNBM873.css / preview-worker-5Hybpyi8.js

## v2.22 — play, star and search outline redraws (Peter t285u–t288u review)
- Play outline was a handful of disconnected dots. It is now a closed 5×3 right-pointing triangle with continuous 1-cell stairs, bbox-centered (pad 3/2). The filled variant is the solid 5×3 of the same silhouette.
- Star outline was a jumble of interior noise. It is now the 1-cell silhouette of the filled 5-point star: continuous perimeter, open bottom notch, no interior decoration. The filled star is unchanged.
- Search had lost its handle and read as a square. It is now a rounded 5×5 lens (corners removed, same construction as Circle, 3-cell top flat) plus a 2-cell 45° handle to the bottom-right, bbox-centered as 7×7 (pad 1). Filled mode fills the lens and keeps the handle.
- Heart outline was rechecked against its filled silhouette; it already reads as a heart (lobes, notch, point) and was left as-is.
- All other v2.21 icons, the Filled switch, the More tab, and the Wave loader are unchanged.
- Tests: tools/icon-mask-test.cjs (updated star/search/play snapshots, 2-cell search handle). Sheets: /workspace/pixel-lab/review/v222/icons-centered-96.png, icons-filled-96.png.
- Deployed dpl_BreATf7AxadLLvxAXkQw47kEdxTC (production) -> https://pixel-lab-taupe.vercel.app  assets index-0WV3SU0H.js / index-DFNBM873.css / preview-worker-BcsMgl9H.js

## v2.21 — centered outline icons, Filled switch, More tab, Wave loader (Peter t285u, t286u, t287u, t288u)
- Every icon is bbox-centered on the 9×9 grid (equal empty columns L/R and rows T/B) with an odd-sized glyph so it can sit in the middle. Smaller icons keep their natural size and no longer stretch to fill 7×7: arrows and check are 5×5, chevrons are 3×5 (1:1 stairs, rotated), pause/stop/play/heart/search/menu/download are 5 tall or smaller, plus/close/star/sparkle/sun/circle stay 7×7. Minus width still matches the plus bar.
- All icons are outline by default (1-cell stroke). A **Filled** switch on the Icons tab turns closed shapes solid together (play, pause, stop, heart, star, bolt, sparkle, search lens, sun, circle). Stroke-only glyphs (arrows, chevrons, check, close, plus, minus, menu, download, ellipsis, dot) look the same either way. Loaders that reuse an icon art (Heartbeat) stay filled.
- Pac-Man and US Flag moved out of the Loaders list onto a top-level **More** tab (Loaders / Icons / Patterns / More). Locked colors and motion are unchanged. Clicking More shows those two thumbs; picking one keeps the locks.
- New **Wave** loader, after Equalizer, recreates the [loading.dev Wave](https://loading.dev/spinners/wave) motion on the 9×9 grid: five bars, 900ms loop, CSS ease-in-out (`cubic-bezier(0.42, 0, 0.58, 1)`), height 30%→100%→30%, stagger of 1/5 of the loop (phases 0, 0.2, 0.4, 0.6, 0.8), default origin center (bars grow from the middle). Direction Up/Down switches origin to the baseline or the top; Left reverses the stagger. Duration, easing, stagger, colors, dots, and glow stay editable — motion is not locked. All four exports use the same baked height curves.
- Bounding boxes that could not be optically (center-of-mass) centered, even though the bbox is exact: play (right-pointing triangle sits left), download (mass in the bottom bar), heart (mass in the upper lobes), arrows (mass toward the tip), bolt (slight right lean of the zigzag), search (slight SE bias from the handle stub). Search’s handle is a one-cell stub in the SE of a 5×5 lens so the glyph stays perfectly bbox-centered; a longer 45° handle would make an even box.
- Tests: tools/icon-mask-test.cjs (outline + filled snapshots, 3×5 chevrons, equal L/R T/B centering, odd bbox, loader heart stays filled). tools/ui-test-v219.cjs (More is a tab). tools/ui-test-v221.cjs (Filled switch, Wave timing/stagger/exports, More tab). Sheets: /workspace/pixel-lab/review/v221/icons-centered-96.png, icons-filled-96.png, wave-frames-96.png, wave-preview-mobile.png, wave-mobile.png, more-tab-mobile.png, icons-outline-mobile.png, icons-filled-mobile.png.
- Deployed dpl_9c6Rc9a5nsuf9YtqXkHpa6aBA1yk (production) -> https://pixel-lab-taupe.vercel.app  assets index-D0BG26vO.js / index-DFNBM873.css / preview-worker-BJJ1uJp4.js

## v2.20 — star, sparkle and search redraws (Peter t284u review)
- Star was ragged, with a hole in the lower body. It is now a clean, mirror-symmetric filled 5-point star in the 7×7 live area: clear top point, two arms, two feet, solid center, open bottom notch, no stray cells.
- Sparkle was an outlined diamond. It is now a filled 4-point sparkle with concave sides — long vertical and horizontal points tapering to a solid center — and still distinct from Plus.
- Search read as a square (4-wide flat top). It is now a 5×5 1-cell-stroke circle (same construction as Circle, smaller) with a 45° handle stepping to the bottom-right.
- The rest of the v2.19 set was scanned and left as-is (1-cell strokes, 7×7 live area, rotated arrows/chevrons).
- Tests: tools/icon-mask-test.cjs (updated star/sparkle/search snapshots, solid star center, filled sparkle, 3-cell search lens flat). Contact sheet: /workspace/pixel-lab/review/v220/icons-after-96.png.
- Deployed dpl_G4j417mCV6oBakDhJh9TQtVgPQQZ (production) -> https://pixel-lab-taupe.vercel.app  assets index-X534zO-Z.js / index-DFNBM873.css / preview-worker-CuBD7StJ.js

## v2.19 — cohesive 9×9 icons + More group (Peter t284u)
- Icon presets were redrawn as hand-authored 9×9 bitmaps inspired by Raster (https://raster.saran13raj.com/icons) — their 14×14 / 16-pitch filled-cell system was used as a guide, not copied. Rules we settled on: **1-cell stroke** for outline icons; **1-cell padding / 7×7 live area** for every icon (star and bolt no longer bleed to the edges); **45° 1:1 stair-step diagonals**; arrows and chevrons are rotations of one glyph; **outline** for arrows, chevrons, check, close, plus, minus, search, menu, sun, download, circle; **filled** for play, pause, stop, heart, star, bolt, sparkle, ellipsis, dot. Weight still dilates the bitmap on other grids.
- All 26 icon presets changed. The biggest fixes: up/down arrows and chevrons match their left/right counterparts (no more fat heads); sparkle is a 4-point star instead of a plus; close matches plus in size; search/ellipsis are clean 1-cell glyphs.
- Pac-Man and US Flag moved out of the main Loaders grid into a **More** group at the bottom of the Preset picker. Locked colors/motion are unchanged.
- Tests: tools/icon-mask-test.cjs (padding, 1-cell outlines, snapshots, rotations); tools/ui-test-v219.cjs (More group, lock behavior, Icons tab). Screenshots: /workspace/pixel-lab/review/v219/ (icons-before-96.png, icons-after-96.png, icons-before-after-96.png, plus mobile). Raster notes: /workspace/pixel-lab/review/feedback/t284-raster/NOTES.md.
- Deployed dpl_8fLouEz5pXDwSGNk3gNJTGtf4NAf (production) -> https://pixel-lab-taupe.vercel.app  assets index-DWzySrml.js / index-DFNBM873.css / preview-worker-BTf2RpN_.js

## v2.18 — stop the iPhone crash when picking US Flag (Peter t282u, t283u)
- Root cause: selecting US Flag built 128 occupancy curves × 97 stops (~1.6MB of CSS `@keyframes` per SVG). The export panel generated that eagerly even when collapsed visually (children still mounted), and every color-preset thumb inherited the flag config and injected a full animated/paused 1.6MB SVG into the DOM. Mobile Safari killed the tab immediately on pick.
- Fix: columns share compact delay=0 curves via `Dot.p` (12 unique curves, ≤17 stops). Still-frame thumbs (`freeze`) paint static fills with no `@keyframes`. US Flag `PixelImg` thumbs always stay still. Export code is generated only when the Export section is open (or on Copy/Download), after idle. An error boundary offers Reload / Reset draft (library is kept). Persisted flag drafts load safely — Peter does not need to clear site data.
- Occupancy wave, locked colours, 13×9 grid, glow, button mode, and transform-free exports are unchanged. Export sizes dropped from ~1.6MB to 30–57KB.
- Tests: tools/ui-test-v218.cjs (compact curves, still-frame size, four exports, iPhone-sized Chromium stress: select flag, button, glow, switch presets, reload draft). Screenshots: /workspace/pixel-lab/review/v218/.
- Deployed dpl_94AjnBnVvMm1pEM1oHALQefNRVJE (production) -> https://pixel-lab-taupe.vercel.app  assets index-Bp1irNHL.js / index-DFNBM873.css / preview-worker-BRq_i7El.js

## v2.17 — flag wave is on/off on a fixed grid (Peter t280u, t281u)
- The US Flag no longer moves dots. Every cell stays on the 13×9 grid. The 13×7 flag image is sampled with a quantized (whole-row) vertical sine offset per column, so the shape appears to wave by lighting cells on and off. Spare rows absorb the ±1 cell shift. Cells outside the flag frame show the off-dot colour (show-off is on for this preset; overlays sit on a full 13×9 underlay).
- Fold shading stays in phase with the sine (0.60–1.00). Locked colours, glow, button mode, 96px width, and the 13×9 / 6×4 layout are unchanged. Other presets stay 9×9.
- All four exports animate per-cell colour/opacity keyframes only. The v2.16 `translateY` / Swift `y` offset path is gone.
- Tests: tools/ui-test-v217.cjs (asserts no transforms). Screenshots: /workspace/pixel-lab/review/v217/.
- Deployed dpl_ALeiWDyCmLohUQkd9Si4YgjFfiS9 (production) -> https://pixel-lab-taupe.vercel.app  assets index-YvCzIm4X.js / index-DFNBM873.css / preview-worker-BzG29VpX.js

## v2.16 — rectangular US Flag with a physical wave (Peter t278u, t279u)
- The US Flag preset now has its own 13×9 grid: 13 columns × 7 stripe rows (red on top and bottom, ~1.86:1, close to the real 1.9:1 flag) plus one empty spare row above and below so the wave never clips. Canton is 6×4 with a staggered white star field on blue. Other presets stay 9×9; switching away from the flag restores 9×9. Columns/Rows sliders are hidden while the flag is selected, and clamp always forces 13×9 (including older 9×9 flag drafts).
- `size` (default 96px) is the width — the longer side. Height follows the 13×9 view including padding and spare rows (~70px at 96). This matches the export `size` prop (width, height from aspect) and keeps flag thumbs fitting the square tiles. Pitch is `size / cellsX`.
- “Make it wave”: each column physically shifts vertically on a traveling sine (phase delay 0.6 of a cycle across the fly, amplitude 1 cell). A subtle brightness ripple stays in phase with the fold (0.60–1.00) so crests read brighter than troughs. 2.8s seamless loop. Preview, React, SVG, HTML (`translateY` in view-box units) and SwiftUI (`y` offset on each cell) all play the same motion. Glow, locked colours, button mode and typographic RWB label are unchanged.
- Tests: tools/ui-test-v216.cjs. Screenshots: /workspace/pixel-lab/review/v216/.
- Deployed dpl_9y1jaTiMFFrpQTLDwkHGdy5WWHna (production) -> https://pixel-lab-taupe.vercel.app  assets index-CsBBGRFM.js / index-DFNBM873.css / preview-worker-CLeBKEQQ.js

## v2.15 — US Flag preset with locked colours (Peter t277u)
- New US Flag loader preset on the shared 9×9 grid. A 5×4 blue canton sits top-left with a staggered field of white star dots (3-2-3-2, 10 white / 10 blue). The rest of the grid is nine red/white stripes, red on the top and bottom rows, so the flag still reads clearly at the 96px default.
- Colours are fixed and locked like Pac-Man: flag red `#B22234`, white `#FFFFFF`, blue `#3C3B6E`, off `#1C1C32`. Colour presets, palette, off colour and mapping are disabled with the note “Colors are fixed for the US Flag”. The preset tile always shows the locked colours. Switching away restores the user’s colours. Dirty or stored palette values cannot override the flag fills.
- Motion is choreographed and locked (motion tiles hidden). A brightness ripple travels across columns like a wave of fabric: the same column shares one curve, neighbouring columns are half a cycle apart, and brightness stays in a readable 0.58–1.00 range so red, white and blue never wash out. Loop is 2.8s, seamless. Glow, duration, easing, density and dot shape still apply (preset starts with glow on at 60% and rounded dots).
- Button mode works with the flag: Match pixels uses a typographic red→white→blue label gradient (no glow on the type), a dark navy pill fill, and the waving flag graphic. All four exports (React, SVG, HTML, SwiftUI) include the locked colours, the wave, and the button chrome.
- Tests: tools/ui-test-v215.cjs. Screenshots: /workspace/pixel-lab/review/v215/.
- Deployed dpl_EyqnjgKJnUkRLUkuiXyBX9uoXAyo (production) -> https://pixel-lab-taupe.vercel.app  assets index-EZYlUz8Y.js / index-DFNBM873.css / preview-worker-B83uJnE6.js

## v2.14 — button gap in px, no glow on the label (Peter t276u)
- Gap and Inner padding are always in pixels, in both Match pixels and manual modes. The sliders show px (defaults 8px gap, 12px padding; ranges 0–32 and 2–40). Preview and all four exports use those px values directly; they no longer scale with cell pitch in match mode.
- The typographic button label never gets glow. Glow stays on the pixel graphic only. Preview, SVG, HTML, React and SwiftUI no longer apply a text-shadow, drop-shadow, SVG filter or Swift `.shadow` to the label.
- Tests: tools/ui-test-v214.cjs. Screenshots: /workspace/pixel-lab/review/v214/.
- Deployed dpl_CR126CuPKJ3bgeF7mriSchweVRhe (production) -> https://pixel-lab-taupe.vercel.app  assets index-Bz-EK1za.js / index-DFNBM873.css / preview-worker-CIIUe671.js

## v2.13 — default preview size is 96px (Peter t275u)
- The default preview size is 96px on first load and after Reset to defaults (`DEFAULT_PREVIEW_SIZE` on BASE, loader/icon/pattern defaults, and clamp when size is missing).
- Existing drafts still at the old 24px default are bumped to 96px once (`pixel-lab:default-size-v213`). Any other saved size is kept, and choosing 24px later is not overwritten. Library items are not migrated.
- A 96px graphic is true-size in the mobile well. If Preview as button would overflow (the typographic label at 96px is wider than a phone well), the preview scales down to fit.
- Tests: tools/ui-test-v213.cjs. Screenshots: /workspace/pixel-lab/review/v213/.
- Deployed dpl_EH6mX3mnUwumfJWJcYnaQxxE9PYn (production) -> https://pixel-lab-taupe.vercel.app  assets index-eIIFNyPN.js / index-DFNBM873.css / preview-worker-CIIUe671.js

## v2.12 — quieter button fill, typographic matched label (Peter t273u, t274u)
- Interpreted “Bg should be lower opacity by default” as the button fill (not the content Background swatch). Default fill opacity is 30%. Missing values in older drafts/library items clamp to 30, so the new default applies without wiping storage. A Fill opacity slider (0–100%) sits in the Button section and is visible in both Match pixels and manual modes.
- Preview and all four exports honour the opacity: CSS/HTML/React use `rgba(...)`, SVG uses `fill-opacity` on the chrome rect only, SwiftUI uses `Color.opacity` on the background (not the whole button).
- “No pixel font”: the 5×7 dot-matrix label is gone. With Match pixels on, the label is the UI typeface (Inter, medium, sized at 14/24 of the graphic — 14px at 24px, scaling with size), coloured from the first lit colour, or a horizontal palette gradient (`background-clip` / SVG `linearGradient` / SwiftUI `LinearGradient`). Pac-Man stays solid yellow. When Glow is on, the type gets a subtle text-shadow / drop-shadow / Swift shadow. The pill, off-colour fill, and dot-unit padding are unchanged.
- 30% was checked on Neutral, Magma and Ocean in dark, and Neutral in light. On dark, the graphic and type stay clear against a soft pill. Neutral on a light app surface is still a white-on-light palette issue; the 30% off-colour fill reads as a mid-grey pill.
- Tests: tools/ui-test-v212.cjs. Screenshots: /workspace/pixel-lab/review/v212/.
- Deployed dpl_3Y7pBBRKb1z389mZNnAAELDixu9t (production) -> https://pixel-lab-taupe.vercel.app  assets index-DRMgj9Yn.js / index-DFNBM873.css / preview-worker-CIIUe671.js

## v2.11 — matched button is a true pill (Peter t272u)
- The Match pixels button rendered as an ellipse because a percentage `border-radius` (48% from the old round-dot mapping) is axis-relative: the horizontal radius is a percentage of width, so a wide button became a stadium/ellipse. The default Match pixels shape is now always a pill, regardless of dot shape. The round-vs-square radius mapping is gone.
- Preview and all four exports use a pixel radius, never a percentage, for the pill: CSS `border-radius: 9999px`, SVG `rx = height/2`, React `borderRadius: 9999`, SwiftUI `Capsule()`. In manual mode, the radius slider's 100% (Pill) uses the same px value. Mid-range manual radii still use a percentage.
- Horizontal padding is at least 1.5× vertical, and a pill also gets capsule clearance (`innerH/2 + padY`) so the label stays off the curved ends. Match mode has a 4px floor on vertical padding. At 24px this is 4px / 16px.
- Tests: tools/ui-test-v211.cjs (unit + mobile 24px / 64px / manual 100%). Screenshots: /workspace/pixel-lab/review/v211/.
- Deployed dpl_CTead6MUcK1Bv5wXqRBAsFDyUEBU (production) -> https://pixel-lab-taupe.vercel.app  assets index-DEuATgPO.js / index-DFNBM873.css / preview-worker-CIIUe671.js

## v2.10 — section order, Density slider, visual motion tiles, Match pixels (Peter t268s1474, t269u–t271u)
- Pane order is now Preset → Color → Motion → Dots → Shape → Button → Export. Library stays under the preview on desktop (last on mobile). The toolbar is unchanged, and no controls moved between sections.
- Shape and Button start collapsed. Dots starts open so the new Density slider is visible (Density is the everyday control; Shape and Button stay occasional). Section state is stored in `pixel-lab-sections-v3` so v2.9 open/closed values are not reused.
- New Density slider at the top of Dots, from Airy (small dots, wide gaps) through Balanced (the default 6 / 2) to Chunky (big dots, no gap). It sets Dot size and Gap together along that curve. The manual sliders stay underneath for fine-tuning; moving them marks Density as Custom. The pattern-only fill parameter was renamed Fill density so the two are not confused.
- The Rhythm dropdown is replaced by a 3-column grid of motion tiles (None, Breathe, Pulse, Wave, Scan, Orbit, Ripple, Sparkle, Typewriter, Meter, and Fly out on icons). Each tile shows a sample glyph (a ring, or a plus for Fly out) using the current colours and pack. Tiles are still until hovered or focused; the selected tile also plays; on mobile (no hover), tiles that are on screen play. Fireworks, Pac-Man and Ripple lock motion with a short note and hide the grid. Easing, Direction and the duration sliders stay as rows below.
- New Match pixels switch in the Button section, on by default (`buttonMatch !== false` in clampConfig, so older library items pick it up). When it is on, the label is a 5×7 pixel font made of the same dots (shape, size/gap ratio, palette, glow), scaled to the graphic’s cell pitch. The button fill comes from the off colour (darkened if it would be too light), the corner radius follows the dot shape (round → 48%, square → 12%), and padding/gap are in dot units. Manual fill, label colour and radius are hidden behind a short note; label text, position, padding and gap stay. Pac-Man’s locked yellow / white / red spread across the word. Turning Match pixels off restores the typographic label and the manual fill controls. All four exports reproduce the matched style (SVG rects/circles, a React `PixelLabel`, inline SVG in HTML, a Swift Canvas of cells).
- Tests: tools/ui-test-v210.cjs (pack curve, font, four exports, section order and defaults, Density / Custom, motion tiles and locks, Match pixels). Screenshots: /workspace/pixel-lab/review/v210/.
- Deployed dpl_CouZ3WsYordwfvfq1ngZa46j3Arv (production) -> https://pixel-lab-taupe.vercel.app  assets index-DLvKUGs9.js / index-DFNBM873.css / preview-worker-CIIUe671.js

## v2.9 — collapsible sections, button preview, Pac-Man, Ripple (Peter t265u–t267u)
- Every panel section (Preset, Color, Shape, Dots, Motion, Button, Export, Library) has a caret header that expands and collapses. All start open; the state is stored in localStorage (`pixel-lab-sections`). The header is a real button with `aria-expanded`. Height animates with `grid-template-rows`; `prefers-reduced-motion` disables the transition.
- New Button section: “Preview as button” switch. When on, the main preview (and all four exports) wrap the graphic in a button with a typable label (default “Loading”), graphic position Left / Right / Top / Bottom, fill swatches + custom hex, auto-contrast or pickable label color, Button radius (0–100, 100 = pill), Inner padding, and Gap.
- New Pac-Man loader: Pac-Man chomps left-to-right across a middle row of white pellets, a red ghost follows, then the loop resets. Colors are locked to Pac-Man `#FFD800`, pellets `#FFFFFF`, ghost `#FF0000`. Color presets, palette, off color and mapping are disabled with the note “Colors are fixed for Pac-Man”. The preset tile always shows the locked colors. Size, duration, background, glow and dot shape still apply. Other presets remain color-agnostic; switching away restores the user’s colors. Exports reproduce the fixed colors and motion.
- New Ripple loader: a drop falls down the centre column, hits, and 2–3 circular (Euclidean) rings expand with a trailing falloff, fade at the edge, pause, and loop. Color-agnostic; gradients map centre to edge. Scales with the grid.
- Tests: tools/ui-test-v29.cjs, tools/pacman-pond-test.cjs. Screenshots and strips: /workspace/pixel-lab/review/v29/.
- Deployed dpl_BymdWrVbqbq7ZKm33RG1BP5F1Mmp (production) -> https://pixel-lab-taupe.vercel.app  assets index-ByeiFNwq.js / index-DFNBM873.css / preview-worker-CIIUe671.js

## v2.8 — tighter grouped fields, no slider ticks (Peter t263u–t264u)
- Consecutive slider, switch and dropdown pill rows in the same group now have a 4px gap (`FieldGroup` with `gap-1`), so the pills nearly touch, like the bencho reference. Different groups stay 16px apart (`Section` still uses `gap-4`). Section heading spacing and padding are unchanged. Same on desktop and mobile.
- Slider tick/notch marks are gone entirely, at rest and while dragging. Step snapping, the typable value, and the handle (still brighter while dragging) are unchanged.
- Tests: tools/ui-test-v28.cjs (Chromium desktop+mobile, intra-group 4px / inter-group 16px, no ticks, snap and typable value). Screenshots: /workspace/pixel-lab/review/v28/.
- Deployed dpl_9U6tGJfdTGd7AVJFreS2DC7iztpj (production) -> https://pixel-lab-taupe.vercel.app  assets index-03lfueW2.js / index-DIP2G6fE.css / preview-worker-DeT-MMtw.js

## v2.7 — switch rows, slider feel, glow on, new gradients, no iOS zoom (Peter t259u–t262u)
- Switches are full-width 40px pills like the sliders and dropdowns: label on the left at the same inset, switch on the right. The whole row toggles. Flip X / Flip Y / Invert stack instead of sitting in a wrap row.
- The typable slider value field (while editing) uses `bg-secondary`, the same fill as the unfilled/darker track.
- Mobile slider dragging uses pointer events with `setPointerCapture` and `touch-action: pan-y`. Vertical scroll still works; a horizontal drag takes over after a 6px threshold. The value tracks relative movement (no jump on touch-down); a tap still sets the value. Updates are rAF-throttled and snap to the step.
- Notches while dragging sit on real snap points. If there are more than ~20 steps, marks use a stride that is a multiple of the step (and still include min and max).
- Glow is on by default (Orbit starts at 0.7 intensity; other kind defaults use 0.5). Reset to defaults turns it back on. Preset thumbnails and exports follow the current glow.
- 12 new color presets from Peter’s t261u refs, each with a matched off colour, skipping near-duplicates of Voltage / Safety / Violet / Sunset / Ocean / Mint / Magma / Aurora:
  - Dawn `#2f5bea #e24fb0 #ff9a1f` off `#3d3558`
  - Prism `#ff4a4a #ff8a3d #2fe3f0` off `#453a3c`
  - Pulse `#f92edc #811fee #001af5` off `#3a2458`
  - Reef `#12f55d #079ba5 #1320ac` off `#243e44`
  - Citrus `#fbe240 #8ff090 #0ffcef` off `#3a4a32`
  - Hotline `#0ad3fa #c74d97 #e20c75` off `#3a2e44`
  - Ion `#0de7fa #079ba5 #1203fa` off `#24344e`
  - Candy `#fffbc8 #df3d4d #ec0958` off `#4a3034`
  - Attitude `#ff5a57 #e02f75 #6700a3` off `#4a2a44`
  - Black Pearl `#64dbe8 #ff6d04` off `#04141e`
  - Peach `#ffb199 #ff0844` off `#552832`
  - Electric `#7f00ff #e100ff` off `#3a2458`
- On mobile, every typable input, textarea and select is at least 16px so iOS Safari does not zoom when the keyboard opens. Viewport meta is `width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover, interactive-widget=resizes-content`. The page has no horizontal overflow.
- Tests: tools/ui-test-v27.cjs (Chromium desktop+mobile). Screenshots: /workspace/pixel-lab/review/v27/.
- Deployed dpl_56DS4CY84zwDKfk4AwTfyLnkDCUu (production) -> https://pixel-lab-taupe.vercel.app  assets index-CPBoMEN9.js / index-iJqCp8Q8.css / preview-worker-DeT-MMtw.js

## v2.6 — label alignment, seed shuffle, empty library, grouped controls (Peter t255u–t258u)
- Dropdown values and slider labels share the same left inset (the pill Select no longer adds a second `pl-3` on top of the button padding), so Orbit / Smooth / etc. line up with Loop duration and the other slider labels.
- The Seed shuffle button is a 40×40 square, same height and radius as the slider pill, borderless `bg-secondary`, vertically aligned with the Seed row.
- The Library empty state no longer shows “Nothing saved…” text. When there are no saves, only the heading, count, and “Stored in this browser only” line remain. Saved items still render as before.
- Controls are grouped by type within each section, swatches → switches → dropdowns → sliders, with conditionals staying in their group:
  - Color: color presets, lit palette, Off swatch (when Show off dots is on), Background swatches; then Show off dots and Glow; then Color mapping (when there is more than one lit color); then Off opacity, Glow intensity, Corner radius, and Padding (each when applicable).
  - Shape: Flip X / Flip Y / Invert, then Columns, Rows, and any stroke/scale/density sliders.
  - Dots: Dot shape, then Dot size and Gap (unchanged order).
  - Motion: Rhythm, Easing, Direction (Direction hidden for Fireworks); then Loop duration, Stagger/Randomness, Dim level, and Seed + shuffle (the last three hidden for Fly out and Fireworks).
- Tests: tools/ui-test-v26.cjs (label inset, 40×40 shuffle, no empty-library text, group order; Chromium desktop+mobile). Screenshots: /workspace/pixel-lab/review/v26/ — panel-{desktop,mobile}-{dark,light}-{color,shape,dots,motion-rest,motion-dragging,library}.png plus pane/full context shots.
- Deployed dpl_tzMofBxncfLpQCzdiGamVi1Luwiu (production) -> https://pixel-lab-taupe.vercel.app  assets index-Ds9mFwhi.js / index-DS-PhlYU.css / preview-worker-DeT-MMtw.js

## v2.5 — borderless stacked sliders, matching dropdowns (Peter t253u, t254u)
- Slider pills no longer have an outer ring or shadow. They are borderless `bg-secondary` fills (`h-10`, `rounded-lg`), like the bencho reference. The value fill and handle are unchanged; notches still appear only while dragging.
- Columns / Rows and Dot size / Gap are no longer two-up. Every slider is a full-width row, on desktop and mobile.
- Panel dropdowns (Rhythm, Easing, Direction, Dot shape, Color mapping) use the same pill: 40px tall, same radius, no outer stroke, same secondary fill. A focus ring still appears while the menu is open or focused.
- Tests: tools/ui-test-v25.cjs (no rest stroke on every slider, stacked full-width Columns/Rows and Dot size/Gap, dropdown height/radius/stroke match the slider row; Chromium desktop+mobile). Screenshots: /workspace/pixel-lab/review/v25/ — sliders-{desktop,mobile}-{dark,light}-{motion-rest,motion-dragging,shape,dots}.png plus pane/full context shots.
- Deployed dpl_122mHxhbCMYCRWKxiixFYoHNFtPh (production) -> https://pixel-lab-taupe.vercel.app  assets index-B_00wYp8.js / index-D8oTuVn_.css / preview-worker-DeT-MMtw.js

## v2.4 — Star and Bolt redraw + pill sliders (Peter t251u, t252u)
- Star is a classic 5-point bitmap on the shared 9×9 grid (left-right symmetric, solid body, clear top/side/feet points, open bottom notch). On larger grids it is a filled 5-point polygon that keeps the same silhouette. Bolt is a crisp 2–3 cell lightning zig-zag (28 cells on 9×9, no orphans), scaling with a filled polygon. Both work with every motion, including Fly out.
- Numeric sliders are full-width pill rows matching the dropdown height and radius (`h-10`, `rounded-lg`). The label sits on the left in muted text, the value (with units) on the right in primary text. A slightly lighter rounded fill runs from the left to the value, ending in a thin vertical handle. Evenly spaced notch ticks and a taller, brighter handle appear only while dragging (or using the keyboard). The whole row is the drag target (pointer, touch, arrow keys). Click or double-click the value to type a number in place (0–1 sliders still treat 80 as 80%). Monochrome, light and dark tokens. Helper descriptions skipped (we have no per-slider hints).
- Tests: tools/icon-mask-test.cjs (star/bolt 9×9 snapshots, 5 points, bolt connectivity and thickness, 16×16/24×24 scale). tools/ui-test-v24.cjs (pill layout, units, notches only while dragging, typable value, keyboard; Chromium desktop+mobile). typable checks in ui-test-v21.cjs click the value to open the field first. Screenshots: /workspace/pixel-lab/review/v24/ — closeup-star-bolt.png, closeup-{star,bolt}-{9,16}.png, strip-{star,bolt}-{breathe,pulse,flyout-right,flyout-down}.png, sliders-{desktop,mobile}-{dark,light}-{rest,dragging}.png.
- Deployed dpl_AppLSnM1pmLYPq7wj3iL5Hh7R3sG (production) -> https://pixel-lab-taupe.vercel.app  assets index-BBX5XEef.js / index-D8oTuVn_.css / preview-worker-DeT-MMtw.js

## v2.3 — Fireworks loader (Peter t250u)
- New Fireworks loader (art + rhythm + preset): a seamless loop on the shared square grid — centre spark → plus → hollow x/diamond → hollow 8-point star → 8-ray starburst that travels out, detaches and fades, then dark. Single layer, brightness-only with a fading tail, colour-agnostic. The mask is the eight rays plus centre (1-wide on odd grids); it scales by expanding radius on larger cols×rows.
- Palette mapping uses `colorMap: "motion"` along radius, so a gradient like Magma or Safety reads as a firework (core → sparks). Dirty user params (duration, grid, colours, …) stick when the preset is chosen. Direction / stagger / seed / dim are hidden for this rhythm. All four exports (SVG, React, HTML, SwiftUI) use the same per-cell curves as the preview. Curves start and end at 0 (fully dark between bursts; Dim is not baked in).
- Tests: tools/v23-test.cjs (sequence, 9×9 square, 16×16/24×24 scale, 4-way symmetry, seamlessness, Magma radius colours, dirty params, four exports). v22-test.cjs still passes. Frame strips: /workspace/pixel-lab/review/v23/strip-fireworks.png and strip-fireworks-magma.png.
- Deployed dpl_3v95M3S7BMEz1FHgCeHG7ZhzvQAZ (production) -> https://pixel-lab-taupe.vercel.app  assets index-BjAdRrMj.js / index-CpTua6x2.css / preview-worker-D7Utna0B.js

## v2.2 — Fly out occupancy, new loaders, Sparkle fills the grid (Peter t248u–t249u)
- Fly out lights only the shifted icon: off cells stay at the exact off level (Dim-level floor is not baked into unoccupied cells). Brightness is step/hold per cell (canvas, SVG/CSS, React, HTML and SwiftUI all use step-end), so there is no mid-grey trail or crossfade outside the shape.
- New loader presets, all on the shared 9×9 grid, single-layer, seamless, colour-agnostic, dirty-param aware: Bullseye (concentric rings, ripple out), Monitor (ECG line with a left-to-right blip and fading trail), DNA (two strands twisting out of phase), Arcs (centre dot with two opposing half-circles orbiting), Triangle (outline traced around). Shapes scale when columns/rows change.
- Sparkle (and Typewriter) now use the full grid, not the inset “block” shape. Every cell of the current cols×rows gets its own twinkle phase, loops in lockstep, and on 16×16 and 24×24 every cell lights at least once per loop. Patterns still tile across the whole grid.
- Tests: tools/flyout-test.cjs (binary occupancy + shifted bitmap, floor 0.35), tools/v22-test.cjs (new presets, Sparkle 16×16/24×24, pattern tiling). Screenshots / frame strips: /workspace/pixel-lab/review/v22/.
- Deployed dpl_BSGNSKJE31uZZdoaUasm9j2U1oR8 (production) -> https://pixel-lab-taupe.vercel.app  assets index-BiHbG9xG.js / index-CpTua6x2.css / preview-worker-C8PXj4D9.js

## v2.1 — preview surface, 25% off dots, typable sliders, 350px desktop pane (Peter t244u–t247u)
- Default preview well has no fill and no stroke, so the square sits directly on the app background in light and dark. The Background menu still offers App (default, transparent), Dark, Light and Checker; Dark/Light/Checker paint a fill when chosen. Preset and color tiles use the app background (`bg-primary`).
- Off (background) dots default to 25% opacity on every tab, color preset and first load. Picking a color preset resets off opacity to 25% unless the user has changed it; Reset to defaults also restores 25%.
- Every numeric slider has a compact typable field (Enter/blur commits, clamped to min/max/step). For 0–1 sliders, typing `80` means 80%.
- On desktop (lg+), all parameters (Presets with Loaders/Icons/Patterns, Color, Shape, Dots, Motion, Export) live in a fixed 350px-wide scrollable side pane; the square preview takes the remaining width, and the library sits below the preview. Mobile keeps the stacked order: Stage → Controls → Export → Library.
- Tests: tools/density-test.cjs (25% off opacity), tools/ui-test-v21.cjs (preview surface, typable sliders, 350px pane; Chromium+WebKit, mobile+desktop). ui-test-v20.cjs still passes. Screenshots: /workspace/pixel-lab/review/v21/ — {mobile,desktop}-{dark,light}-{chromium,webkit}-top.png plus chromium full-page shots.
- Deployed dpl_74TWP7sNxR7SQHZf9KzQuXwwh9ys (production) -> https://pixel-lab-taupe.vercel.app  assets index-hcch8Rf6.js / index-CpTua6x2.css / preview-worker-AEgbjvv9.js

## v2.0 — density, glyphs, export UX, presets, Fly out (Peter t226u–t243u)
- Shared 9×9 grid density for loaders, icons and patterns (dot 6, gap 2, padding 1). Background off (None) by default; bg lives in Color swatches with a None option. Size menu adds 96 / 128 / 256px. Preset tiles follow the content background (transparent when off).
- Glyphs: chevron arms no longer clip the top pixel; heart notch is one cell deep and symmetric; Smile is a symmetric 9×9 bitmap with a breathe loop. Raster center is the true grid midpoint, so even grids stay left-right symmetric.
- Export: format tabs are full-width; a pinned Copy button sits on the code block (checkmark confirmation). Utility/icon button text uses `fg-secondary` so it stays readable in light and dark. Primary buttons already use `text-primary_on-brand`.
- Kind tabs (Loaders / Icons / Patterns) sit at the top of the Presets section. Dirty user params (speed, shape, gap, colors, size, …) persist when you pick another preset; only the preset’s shape/bitmap/rhythm is applied. The top-row reset is now “Reset to defaults” (current preset + Neutral colors + bg None).
- Header title is “Pixel Lab” (also the document title). The logo is a live Orbit mark with no background and no off pixels, white or black with the theme. Favicon is the same transparent ring and follows `prefers-color-scheme`.
- Corner scan traces the full square perimeter clockwise (frame + scan + cw), even one-cell steps including corners, seamless loop. Every preset including Typing is square (Typing is three centered dots on the 9×9 grid).
- New Icons-only rhythm “Fly out”: the bitmap steps on-grid into frame, holds, then steps out the far side (Right = in from the left, out to the right). Direction is limited to Up / Down / Left / Right. All four exports share the preview’s per-cell curves.
- Tests: tools/density-test.cjs (square presets, dirty apply, corner scan), tools/flyout-test.cjs (all four directions + exports), tools/icon-mask-test.cjs, tools/ui-test-v20.cjs (Chromium+WebKit, mobile+desktop). Screenshots: /workspace/pixel-lab/review/v20/.
- Deployed dpl_Fzd2BtxhUs44k4nPNVAMivk9tFvi (production) -> https://pixel-lab-taupe.vercel.app  assets index-DZE0ict_.js / index-RwSQnqMe.css / preview-worker-AEgbjvv9.js

## v2 (size sync, 1-3 color palette, alignment fix)
- Deployed dpl_Pg4qsiMMki236p6gb4mT9rw61tfi (production) -> https://pixel-lab-taupe.vercel.app
- Root cause of off-grid dots: `wave` rhythm keyframes translated dots on Y (Typing, Equalizer). Translation removed; dots now only fade/scale about their own centre.
- Tests: align-test.cjs (lib), verify.cjs (exports), ui-test.cjs + ui-test-v2.cjs (UI; arg = URL).
- Palette: colors[1..3] + colorMap motion|grid|scatter. Legacy saves (colorOn/colorOn2/gradient) migrate on load.

## v1.2 (animation + off-grid + glow toggle)
- Deployed dpl_9pWmgFNxpxLGwtz9xuKPRAAcXNGs (production) -> https://pixel-lab-taupe.vercel.app
- Dots are opacity-only now (no scale/translate). Glow is a separate blurred layer UNDER crisp dots (crisp dots never filtered). View = whole cells; glow reserve independent of toggle.
- Rhythms = single cyclic brightness curves baked to 30+ linear keyframes (monotone cubic); easing = smooth|linear|steps. Phases evenly spaced (dense rank).
- New config: glowOn (+glow intensity). Legacy saves migrate (glow 0 -> off, old easing -> smooth).
- Tests: align-test, motion-test, wk-test (webkit+chromium raster), verify, ui-test(+v2), wk-app. Review assets in /workspace/pixel-lab/review.

## v1.3 — stutter fix (Peter t217u)
Root cause: the preview is an <img> of the exported SVG, whose CSS animation is driven by the main thread. Every state change
(slider tick, keystroke, preset) re-rendered ~25 PixelImgs (fresh config objects defeated memo -> 25x renderSvg+encodeURIComponent),
regenerated the export code and did a synchronous localStorage write, freezing all animations; 25 simultaneously animated SVGs
also kept the main thread/compositor busy at idle (WebKit ~30-50 fps idle).
Fixes: value-keyed SVG cache (size excluded) · thumbnails/library are still frames until hover/focus/active · glow layer dropped < 48px
· one animated <g> per phase group instead of per dot (SVG/React/HTML exports) · React.memo + stable callbacks · useDeferredValue for
secondary tiles/thumbs/export code · export name debounced 300ms · draft autosave debounced 400ms + idle callback, flushed on pagehide.
Perf data: review/perf/{before,after,after2,after3,final,live}-*.json, before-after-summary.txt; harness tools/perf.cjs, tools/perfcmp.py.
Tests: tools/ui-test-v3.cjs (thumb freeze/hover, draft flush). verify.cjs/align-test updated for grouped dots.

## v1.4 — one layer of pixels + worker canvas preview (Peter t218u, t219u)
- ONE layer: every cell is a single shape. Lit cells animate their FILL between the off colour and their on colour:
  `fill: color-mix(in srgb, var(--on) B%, var(--off))` (keyframes shared; per-group --on for palettes). No off grid under lit dots, no
  lit layer over it, no `.glow` layer / <filter>. Cells never lit are static shapes in a separate non-overlapping group. Count = rows*cols.
- Glow is OFF by default and is a drop-shadow of the cells' own group (CSS), a canvas shadowBlur of the same cell, and a SwiftUI per-cell shadow.
  WebKit does not render CSS filters on SVG children, so SVG-export glow shows in Chromium/Firefox only (cells identical everywhere).
- Main preview = <canvas> drawn by a worker (OffscreenCanvas); main-thread fallback. Scene built + swapped atomically in the worker, `set`s coalesced per frame,
  bitmap capped at 1536px. Everything else is a still frame until hovered/focused (one at a time).
- Tests: tools/single-layer-test.cjs, tools/canvas-parity.cjs; updated verify.cjs, wk-test.cjs, ui-test-v2.cjs. Perf: review/perf/v13-*.json vs v14-*.json, v13-vs-v14-summary.txt.
- Screenshots: review/v14/rain-before-after-webkit.png (Rain/Scan preset, v1.3 vs v1.4), headed-webkit-worker-canvas.png.

## v1.5 — mobile layout (Peter t220u)
Reworked the tool chrome; v1.4 single-layer rendering and the worker canvas preview are unchanged.
- Removed the canvas size slider, zoom (1×–8× / Fit), the "24px × 8 = 192px" label, the actual-size inset, and the In context box.
- Top toolbar is icon buttons: Size dropdown (16/24/32/48/64px, plus any custom export size) — the main preview renders at the selected size; Background dropdown (Dark / Light / Checker); Save to library; Restart.
- Page order is preview, then all presets, then all parameters, then export. Library sits in a right column on large screens and below on mobile.
- Color swatches are 32×32 perfect circles (`rounded-full`, overflow hidden).
- Screenshots: review/v15/{chromium,webkit}-{mobile,desktop}-{top,full,swatches,...}.png. Tests: tools/ui-test-v15.cjs (and updated ui-test / ui-test-v2).

## v1.6 — equalizer meter + gradient presets (Peter t221u)
- Equalizer is now `bars` + a new `meter` rhythm (not `wave`). Each even column is a full-height bar anchored at the bottom; height rises and falls independently (hashed per-column phase, two pulse shapes) like an audio level meter — peaks and valleys, not a left-to-right sweep. Cells only change brightness (single layer, no translation/overlap). Speed stays 1× so the loop is exactly `duration`.
- Per-cell brightness curves (`model.curves` / `Dot.ci`) flow through the canvas preview and every export (SVG+CSS, React, HTML, SwiftUI). One `@keyframes` set per unique row/shape; groups set `--k`.
- Gradient palettes (2–3 stops) sit above the lit-dot color picker as 32×32 circular swatches and only write `colors` (off/bg and mapping stay as set): Voltage, Safety, Violet, Sunset, Ocean, Mint, Magma, Aurora.
- Deployed dpl_FMTJSbZSxpDo5xuJ9bMn92m3GH4Q (production) -> https://pixel-lab-taupe.vercel.app  assets index-Mxml1xhe.js / index-DTMY4QDc.css / preview-worker-Ci70c8Cc.js
- Tests: tools/meter-test.cjs (column monotone, seamless loop, non-monotonic phases, export curves); updated motion-test, verify, single-layer. UI: tools/ui-test-v16.cjs. Layout tests (ui-test-v15) still pass.
- Screenshots: /workspace/pixel-lab/review/v16/ — equalizer-strip.png, equalizer-loop.gif, equalizer-frame-01..08.png, chromium-mobile-top.png, chromium-mobile-palette.png, chromium-mobile-gradients.png, chromium-mobile-sunset.png, mobile-voltage-applied.png, plus desktop/webkit variants.
- Caveats: saved library items that still have Equalizer as `rhythm: "wave"` keep the old sweep until the preset is clicked again. Default preview is still the selected size (24px looks small; pick 48/64). WebKit does not paint SVG-export glow (CSS filters on SVG children). SwiftUI is not compiled in Xcode. On 3× mobile some sizes snap slightly within 8% (48px ≈ 51px).

## v1.7 — monochrome chrome + color-agnostic presets (Peter t222u, t223u)
- Untitled UI brand scale (`--color-brand-50`…`950`) is now a black/white/neutral gray ramp (actions use near-black in light mode). Semantic tokens (buttons, focus rings, sliders, toggles, selected tabs/presets, menu highlights, links) all follow from that. No per-component restyle.
- Dark mode inverts solid brand fills to white with near-black type so buttons, sliders and toggles stay visible and contrast-safe on a dark background.
- Favicon, `theme-color`, and the header logo mark are monochrome (white on black).
- Icon and pattern *tab defaults* are white on black. The Violet/Aurora gradient presets remain as *content* palettes (not UI chrome).
- Motion presets no longer carry their own colours. Clicking Orbit / Equalizer / Rain / etc. only applies shape, motion and grid; the current picker (including gradient presets, off, bg, mapping) stays put. Thumbnails use the current palette so every preset preview matches the colours set below. Default first-load palette is white on black (`BASE`).
- Controls order is now Preset, Color (gradients + picker), Shape, Dots, Motion, then Export.
- Built CSS contains none of the old brand purple hexes (`#7f56d9`, `#9e77ed`, `#6941c6`).
- Deployed dpl_9xHtGJfjJ4nt1UPbcbynkaCJvCiB (production) -> https://pixel-lab-taupe.vercel.app  assets index-BSZMk6tY.js / index-TW5h4J23.css / preview-worker-Ci70c8Cc.js
- Tests: tools/ui-test-v17.cjs (monochrome chrome in light+dark, Chromium+WebKit, mobile+desktop; presets then color; switching Equalizer/Orbit/Rain keeps Sunset then Voltage). meter-test.cjs color-agnostic applyLoaderPreset checks. ui-test-v15 and ui-test-v16 still pass.
- Screenshots: /workspace/pixel-lab/review/v17/{chromium,webkit}-{mobile,desktop}-{light,dark}-{top,full,params,palette}.png plus chromium-{mobile,desktop}-light-sunset-presets.png and …-sunset-thumbs.png (all thumbs in one palette).

## v1.8 — matched off colours on color presets + distinct toggle on-track (Peter t224u)
- Color presets now set both the lit-dot colours and a matched off colour (a dim, low-contrast tint of the on palette, visible on black). Motion presets still never change colours or off.
- Neutral is the first swatch and the default (first load, BASE / icon / pattern / logo): lit `#ffffff`, off `#4a4a4a`, on black. Manual hex edits still change only the lit colours.
- Off colours: Neutral `#4a4a4a`; Voltage `#3d4e63`; Safety `#534422`; Violet `#46385a`; Sunset `#553426`; Ocean `#2c4e58`; Mint `#2c4e46`; Magma `#542830`; Aurora `#324a40`.
- Toggle on-track uses a dedicated `--color-bg-toggle-on` token (`bg-toggle-on`), not `--color-bg-brand-solid`, so primary buttons and slider fills stay unchanged. Light: near-black track (`brand-600` / `#171717`) with a white knob (~17.9:1). Dark: mid-gray track (`neutral-500` / `#737373`) with a white knob (~4.7:1) — no longer a solid white pill. Off-track is unchanged (`bg-tertiary`). Slider handle in dark remains `fg-brand-primary` (neutral-200) on a white fill, already distinct.
- Deployed dpl_JAYDTFtyoqaiDivRMJhnC2uEaehQ (production) -> https://pixel-lab-taupe.vercel.app  assets index-Cs-lAA0z.js / index-BvKakYWc.css / preview-worker-Ci70c8Cc.js
- Tests: tools/ui-test-v18.cjs (Neutral default, Sunset sets matched off, toggle on-track ≠ knob in light+dark, Chromium+WebKit, mobile+desktop). Updated ui-test-v16 (9 presets, Neutral first), ui-test-v17 (Sunset/Voltage off persistence across Rain), meter-test.cjs (offs + Neutral/BASE). Live alias re-ran v16+v17+v18 after deploy.
- Screenshots: /workspace/pixel-lab/review/v18/ — mobile-default-neutral-{chromium,webkit}.png, mobile-{sunset,voltage,violet}-off-{chromium,webkit}.png, toggle-{on,off}-{light,dark}-{chromium,webkit}.png, desktop-{light,dark}-{chromium,webkit}.png.
- Caveats: the default preview is still the selected size (24px looks small; pick 48/64). WebKit does not paint SVG-export glow. SwiftUI is not compiled in Xcode. On 3× mobile some sizes snap slightly within 8% (48px ≈ 51px). Nine colour swatches may wrap to a second row at 390px. Saved library items keep their previous off colour until a colour preset is clicked. Motion presets still do not change off. Manual hex edits do not auto-update off. Content palettes Violet and Aurora still exist.

## v1.9 — square preview, named color tiles, size value, theme toggle fix (Peter t225u)
- The main preview window is a 1:1 square at every viewport (`aspect-ratio: 1 / 1`, width capped at `min(100%, calc(100dvh - 11rem))` so it stays square on tall desktop columns). The icon inside is still true-size.
- Off color (show / hex / opacity) and Glow (toggle + intensity) sit in the Color section, grouped after the lit-dot picker and before Background / Padding. (They were already in Color as of v1.8; this keeps them there and groups them together.)
- The Size toolbar control is a labeled Untitled UI button that shows the selected value (`24px`, `48px`, …) instead of a bare icon.
- Color presets use the same tile style as motion presets: a thumbnail of the current motion rendered in that palette (including its matched off colour) with the name underneath. Neutral is still first.
- Theme bug root cause: the header toggle derived `isDark` from `document.documentElement.classList` during render, but the `dark-mode` class was only applied in a `useEffect` after paint. After switching to light, React did not re-render, so the next click still thought the page was dark and called `setTheme("light")` again — stuck in light mode. Fix: resolve light/dark from theme state (`resolvedTheme`), apply the class and localStorage synchronously inside `setTheme`, and only let the system-preference listener run when theme is `"system"`.
- Deployed dpl_JAxGH1aMjaTnZefkDg6ttXBirf3p (production) -> https://pixel-lab-taupe.vercel.app  assets index-Ca2bHgSm.js / index-BwSK9LF3.css / preview-worker-Ci70c8Cc.js
- Tests: tools/ui-test-v19.cjs (square preview, size button value, off/glow in Color, named color tiles, theme cycle light↔dark ×2 + persist on reload; Chromium + WebKit, mobile 390×844 + desktop). ui-test-v15…v18 still pass (v16 now expects named tiles, not circles).
- Screenshots: /workspace/pixel-lab/review/v19/ — {mobile,desktop}-{dark,light}-{chromium,webkit}-top.png, mobile-dark-{chromium,webkit}-{color,full}.png, desktop-dark-{chromium,webkit}-color.png, theme-{dark,light,dark-again}-header.png.
- Caveats: the icon in the square is still the selected size (24px looks small; pick 48/64). WebKit does not paint SVG-export glow. SwiftUI is not compiled in Xcode. On 3× mobile some sizes snap slightly within 8% (48px ≈ 51px). Saved library items keep their previous off colour until a colour preset is clicked. Motion presets still do not change colours. Manual hex edits do not auto-update off.

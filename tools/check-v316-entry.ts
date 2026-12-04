// bakeConfig builds a Scene, which constructs Path2D; Node has no Path2D.
const g = globalThis as unknown as { Path2D?: new (d?: string) => unknown };
if (typeof g.Path2D === "undefined") g.Path2D = class Path2D { constructor(_d?: string) {} };

import { GALLERY_EXAMPLES, GALLERY_GLOW } from "../app/src/lib/pixel/catalog";
import { buildModel, isEmissive } from "../app/src/lib/pixel/model";
import { SUBWAY_LIGHT, SUBWAY_WINDOW, isColorLocked } from "../app/src/lib/pixel/special";
import { NEXT_IDS } from "../app/src/next/examples";
import { bakeConfig } from "../app/src/next/bake";
import { clampConfig } from "../app/src/lib/pixel/presets";

function fail(msg: string, extra?: unknown): never {
    console.error("FAIL", msg, extra ?? "");
    process.exit(1);
}

const ex = GALLERY_EXAMPLES.find((e) => e.id === "more:subway");
if (!ex) fail("missing more:subway");
if (!isColorLocked(ex.config)) fail("Subway should stay colour-locked");
if (ex.config.glowOn !== true || Math.abs(ex.config.glow - GALLERY_GLOW) > 1e-9) {
    fail("Subway glow default should stay 60%, scaling the window glow", { glow: ex.config.glow, glowOn: ex.config.glowOn });
}

const m = buildModel(ex.config);
let windows = 0, body = 0, lights = 0;
for (const d of m.lit) {
    if (d.fill === SUBWAY_WINDOW) {
        windows++;
        if (!isEmissive(d)) fail("window cells must emit glow", d);
    } else {
        body++;
        if (d.fill === SUBWAY_LIGHT) lights++;
        if (isEmissive(d)) fail("non-window subway cells must not emit glow", { fill: d.fill, x: d.x, y: d.y });
    }
}
if (windows < 16) fail("expected lit windows", windows);
if (lights < 1) fail("expected a headlight, which should not emit glow", lights);

for (const id of NEXT_IDS) {
    if (id === "more:subway") continue;
    const other = GALLERY_EXAMPLES.find((e) => e.id === id);
    if (!other) fail(`missing ${id}`);
    const om = buildModel(other.config);
    const bad = om.lit.filter((d) => !isEmissive(d));
    if (bad.length) fail(`${id} should be unchanged: every lit cell stays emissive`, { n: bad.length, fill: bad[0]?.fill });
}

const baked = bakeConfig(ex.config);
const mid = Math.round((baked.frames - 1) * (ex.stillPhase ?? 0.5));
const base = mid * baked.cellsX * baked.cellsY * 8;
const wr = 255, wg = 212, wb = 92; // #ffd45c
let winGlow = 0, winN = 0, bodyFarGlow = 0;
const glowAt = (i: number) => baked.data[base + i * 8 + 7];
const col = (i: number) => [baked.data[base + i * 8], baked.data[base + i * 8 + 1], baked.data[base + i * 8 + 2], baked.data[base + i * 8 + 3]] as const;
const nCells = baked.cellsX * baked.cellsY;
const windowCells: number[] = [];
for (let i = 0; i < nCells; i++) {
    const [r, g, b, a] = col(i);
    if (a < 20) continue;
    const win = Math.abs(r - wr) + Math.abs(g - wg) + Math.abs(b - wb) < 40;
    if (win) {
        winN++;
        const ga = glowAt(i);
        if (ga > winGlow) winGlow = ga;
        windowCells.push(i);
    }
}
for (let i = 0; i < nCells; i++) {
    const [r, g, b, a] = col(i);
    if (a < 20) continue;
    const win = Math.abs(r - wr) + Math.abs(g - wg) + Math.abs(b - wb) < 40;
    if (win) continue;
    const x = i % baked.cellsX, y = Math.floor(i / baked.cellsX);
    const near = windowCells.some((w) => Math.abs((w % baked.cellsX) - x) + Math.abs(Math.floor(w / baked.cellsX) - y) <= 2);
    if (near) continue;
    const ga = glowAt(i);
    if (ga > bodyFarGlow) bodyFarGlow = ga;
}
if (winN < 8) fail("expected visible gold windows at mid-train", { winN });
if (winGlow < 40) fail("window cells should emit glow in the bake at 60%", { winGlow, winN });
if (bodyFarGlow > 8) fail("steel far from windows should not glow after the blur", { bodyFarGlow });

const off = bakeConfig(clampConfig({ ...ex.config, glow: 0, glowOn: true }));
let any = 0;
for (let i = 7; i < off.data.length; i += 8) if (off.data[i] > any) any = off.data[i];
if (any !== 0) fail("glow 0 should emit no subway glow", any);
if (off.glow) fail("glow 0 should not bake a glow texture", { glow: off.glow, sigma: off.sigma });

console.log("PASS", JSON.stringify({
    glow: ex.config.glow,
    windows,
    body,
    lights,
    winGlow,
    bodyFarGlow,
    sliderZero: true,
}));

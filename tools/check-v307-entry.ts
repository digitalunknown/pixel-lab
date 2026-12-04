import { GALLERY_EXAMPLES } from "../app/src/lib/pixel/catalog";
import { buildModel } from "../app/src/lib/pixel/model";
import { isColorLocked } from "../app/src/lib/pixel/special";
import { batteryGeom, isBatteryBlink, isBatteryInterior, isBatteryNub, isBatteryOutline } from "../app/src/lib/pixel/scene-arts";

function occ(m: any, tNorm: number, d: any) {
    const stops = m.curves[d.ci] ?? m.stops ?? [];
    if (!stops.length) return 0;
    const t = ((tNorm % 1) + 1) % 1;
    if (t <= stops[0].t) return stops[0].o;
    for (let i = 1; i < stops.length; i++) {
        if (t <= stops[i].t) {
            const a = stops[i - 1], b = stops[i];
            const f = (t - a.t) / Math.max(1e-9, b.t - a.t);
            return a.o + (b.o - a.o) * f;
        }
    }
    return stops[stops.length - 1].o;
}

function gridOcc(exId: string, tNorm: number, overlay = false) {
    const ex = GALLERY_EXAMPLES.find((e) => e.id === exId)!;
    const m = buildModel(ex.config);
    const { cols, rows } = ex.config;
    const g = Array.from({ length: rows }, () => Array(cols).fill(0));
    for (const d of m.lit) {
        if (!overlay && d.overlay) continue;
        const gx = Math.round((d.x - m.padPx - m.inset) / m.cell);
        const gy = Math.round((d.y - m.padPx - m.inset) / m.cell);
        if (gx < 0 || gy < 0 || gx >= cols || gy >= rows) continue;
        const o = occ(m, tNorm, d);
        if (o > g[gy][gx]) g[gy][gx] = o;
    }
    return { ex, cols, rows, g };
}

function dump(label: string, g: number[][], thresh = 0.15) {
    const lines = g.map((row) => row.map((o) => (o < thresh ? "." : o > 0.6 ? "#" : "o")).join(""));
    console.log(label);
    console.log(lines.join("\n"));
}

function fail(msg: string, extra?: unknown): never {
    console.error("FAIL", msg, extra ?? "");
    process.exit(1);
}

for (const id of ["more:battery-full", "more:battery-low"] as const) {
    const ex = GALLERY_EXAMPLES.find((e) => e.id === id);
    if (!ex) fail(`missing ${id}`);
    if (ex.config.cols !== 9 || ex.config.rows !== 9) fail(`${id} is not 9x9`, [ex.config.cols, ex.config.rows]);
    if (!isColorLocked(ex.config)) fail(`${id} should lock its colours`);
}

const full = GALLERY_EXAMPLES.find((e) => e.id === "more:battery-full")!;
const low = GALLERY_EXAMPLES.find((e) => e.id === "more:battery-low")!;
if (full.name !== "Battery full" || low.name !== "Battery low") fail("names", [full.name, low.name]);
if (full.config.colors[0] !== "#14e85a") fail("full green", full.config.colors);
if (low.config.colors[0] !== "#ff2a2a") fail("low red", low.config.colors);
if (full.config.colors[2] !== "#f0f1f5" || low.config.colors[2] !== "#f0f1f5") fail("case should be near-white", [full.config.colors, low.config.colors]);

const g = batteryGeom(9, 9);
if (g.nubX0 !== 7 || g.nubX1 !== 7 || g.nubY0 !== 3 || g.nubY1 !== 4) fail("nub should be 2 dots tall on the right, aligned with the interior", g);
if (g.bodyX0 !== 1 || g.bodyX1 !== 6 || g.bodyY0 !== 2 || g.bodyY1 !== 5) fail("body should be 6x4, horizontally centered, leftover row below", g);
if (g.inCols !== 4 || g.inRows !== 2) fail("interior 4x2", g);
if (g.nubY0 !== g.inY0 || g.nubY1 !== g.inY1) fail("nub should line up with the interior rows", g);

const full0 = gridOcc("more:battery-full", 0);
const fullHold = gridOcc("more:battery-full", 0.72);
let nub0 = 0, outline0 = 0, interior0 = 0, inCount0 = 0;
let nubH = 0, interiorH = 0, inCountH = 0, missingHold = 0;
for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
    const o0 = full0.g[y][x], oH = fullHold.g[y][x];
    if (isBatteryNub(g, x, y)) nub0 = Math.max(nub0, o0);
    if (isBatteryOutline(g, x, y)) outline0 = Math.max(outline0, o0);
    if (isBatteryInterior(g, x, y)) {
        inCount0++;
        interior0 = Math.max(interior0, o0);
        inCountH++;
        if (oH > 0.6) interiorH++;
        else missingHold++;
    }
}
if (nub0 < 0.9) fail("nub should be solid at t=0", nub0);
if (outline0 < 0.9) fail("outline should be solid at t=0", outline0);
if (interior0 > 0.15) fail("interior should be empty at t=0", interior0);
if (inCount0 !== 8) fail("expected 8 interior cells", inCount0);
if (missingHold !== 0 || interiorH !== 8) fail("interior should be full at t=0.72", { interiorH, missingHold });

// Mid fill: some interior on, some off, left-heavy
const mid = gridOcc("more:battery-full", 0.28);
let midOn = 0, midLeft = 0, midRight = 0;
for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
    if (!isBatteryInterior(g, x, y)) continue;
    if (mid.g[y][x] > 0.6) {
        midOn++;
        if (x <= g.inX0 + 1) midLeft++;
        if (x >= g.inX1 - 1) midRight++;
    }
}
if (midOn < 2 || midOn > 6) fail("mid fill should be partial", midOn);
if (midLeft < 1) fail("fill should start at the left", { midOn, midLeft, midRight });
if (midRight > midLeft) fail("fill should be left-to-right, not right-to-left", { midOn, midLeft, midRight });

const lowOn = gridOcc("more:battery-low", 0.1);
const lowOff = gridOcc("more:battery-low", 0.35);
let litInteriorOn = 0, litInteriorOff = 0, outlineOn = 0, outlineOff = 0, blinkOn = 0, blinkOffHot = 0, blinkH = 0;
for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
    if (isBatteryOutline(g, x, y)) {
        outlineOn = Math.max(outlineOn, lowOn.g[y][x]);
        outlineOff = Math.max(outlineOff, lowOff.g[y][x]);
    }
    if (isBatteryBlink(g, x, y)) {
        blinkH++;
        if (lowOn.g[y][x] > 0.8) blinkOn++;
        if (lowOff.g[y][x] > 0.2) blinkOffHot++;
    } else if (isBatteryInterior(g, x, y)) {
        if (lowOn.g[y][x] > 0.4) litInteriorOn++;
        if (lowOff.g[y][x] > 0.4) litInteriorOff++;
    }
}
if (blinkH !== 2) fail("low blink should be 1x2, filling the interior height", blinkH);
if (blinkOn !== 2) fail("both blink cells should be on at t=0.1", blinkOn);
if (blinkOffHot !== 0) fail("both blink cells should be off at t=0.35", blinkOffHot);
if (litInteriorOn !== 0 || litInteriorOff !== 0) fail("only the left interior column should light on low", { litInteriorOn, litInteriorOff });
if (outlineOn < 0.9 || outlineOff < 0.9) fail("low outline should stay on while blinking", { outlineOn, outlineOff });

// Energy must stay inside the case: no lit (including overlay) dots outside outline+interior.
let leaks = 0;
for (const id of ["more:battery-full", "more:battery-low"] as const) {
    for (const ph of [0, 0.14, 0.28, 0.42, 0.55, 0.72, 0.9]) {
        const all = gridOcc(id, ph, true);
        for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
            if (isBatteryOutline(g, x, y) || isBatteryInterior(g, x, y)) continue;
            if (all.g[y][x] > 0.08) leaks++;
        }
    }
}
if (leaks) fail("energy lit dots leaked outside the case", leaks);

if (process.env.DUMP) {
    dump("full t=0", full0.g);
    dump("full t=0.28", mid.g);
    dump("full t=0.72", fullHold.g);
    dump("low t=0.1", lowOn.g);
    dump("low t=0.35", lowOff.g);
}

console.log("PASS", JSON.stringify({
    grid: "9x9",
    nub: `rows ${g.nubY0}-${g.nubY1} col ${g.nubX0}`,
    body: `cols ${g.bodyX0}-${g.bodyX1} rows ${g.bodyY0}-${g.bodyY1}`,
    interior: `${g.inCols}x${g.inRows}`,
    midOn,
    midLeft,
    midRight,
    hold: interiorH,
    blink: `${g.inX0},${g.inY0}-${g.inY1}`,
}));

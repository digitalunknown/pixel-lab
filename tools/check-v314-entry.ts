import { GALLERY_EXAMPLES, GALLERY_GLOW } from "../app/src/lib/pixel/catalog";
import { buildModel } from "../app/src/lib/pixel/model";
import { isColorLocked, SUBWAY_STRIPE, SUBWAY_WINDOW } from "../app/src/lib/pixel/special";
import { NEXT_IDS } from "../app/src/next/examples";
import { SUBWAY_HOLD, SUBWAY_TRAIN_W, subwayPixel, subwayTrainLeft } from "../app/src/lib/pixel/scene-arts";

function occ(m: { curves: { t: number; o: number }[][] }, tNorm: number, d: { ci?: number }) {
    const stops = m.curves[d.ci ?? 0] ?? [];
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

function gridOcc(tNorm: number) {
    const ex = GALLERY_EXAMPLES.find((e) => e.id === "more:subway")!;
    const m = buildModel(ex.config);
    const { cols, rows } = ex.config;
    const g = Array.from({ length: rows }, () => Array(cols).fill(0));
    const fill = Array.from({ length: rows }, () => Array<string | null>(cols).fill(null));
    for (const d of m.lit) {
        if ((d as { overlay?: boolean }).overlay) continue;
        const gx = Math.round((d.x - m.padPx - m.inset) / m.cell);
        const gy = Math.round((d.y - m.padPx - m.inset) / m.cell);
        if (gx < 0 || gy < 0 || gx >= cols || gy >= rows) continue;
        const o = occ(m, tNorm, d);
        if (o > g[gy][gx]) {
            g[gy][gx] = o;
            fill[gy][gx] = d.fill ?? null;
        }
    }
    return { ex, cols, rows, g, fill, m };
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

const ids = [...NEXT_IDS];
const mq = ids.indexOf("more:marquee");
const sub = ids.indexOf("more:subway");
if (mq < 0 || sub !== mq + 1) fail("Subway should sit immediately after Marquee", { mq, sub, ids });

const ex = GALLERY_EXAMPLES.find((e) => e.id === "more:subway");
if (!ex) fail("missing more:subway");
if (ex.name !== "Subway") fail("name", ex.name);
if (ex.config.cols !== 33 || ex.config.rows !== 7) fail("grid should be 33x7 like Marquee", [ex.config.cols, ex.config.rows]);
if (!isColorLocked(ex.config)) fail("Subway should lock its colours");
if (ex.config.glowOn !== true || Math.abs(ex.config.glow - GALLERY_GLOW) > 1e-9) fail("Subway should default to 60% glow", { glow: ex.config.glow, glowOn: ex.config.glowOn });
if (ex.config.duration !== 6) fail("duration should be 6s", ex.config.duration);
if (ex.stillPhase !== 0.5) fail("stillPhase should be the centered train", ex.stillPhase);
if (SUBWAY_TRAIN_W !== 31) fail("two 15-wide cars plus a 1-col coupler should be 31", SUBWAY_TRAIN_W);
if (subwayTrainLeft(0, 33) !== -31 || subwayTrainLeft(1, 33) !== -31) fail("t=0 and t=1 wrap to the same off-left pose", [subwayTrainLeft(0, 33), subwayTrainLeft(1, 33)]);
 if (subwayTrainLeft(1 - 1e-6, 33) !== 33) fail("just before the loop the train should be fully off to the right", subwayTrainLeft(1 - 1e-6, 33));
if (subwayTrainLeft(SUBWAY_HOLD, 33) !== -31) fail("hold end should still be fully off");
if (Math.abs(subwayTrainLeft(0.5, 33) - 1) > 1e-9) fail("t=0.5 should center the 31-wide train (left=1)", subwayTrainLeft(0.5, 33));

// Sprite: two cars, a coupler gap, windows, a nose light, a rear light.
let windows = 0, stripe = 0, coupler = 0, body = 0;
for (let y = 0; y < 7; y++) {
    if (subwayPixel(15, y) !== null) {
        coupler++;
        if (y !== 5) fail("coupler should only sit on the belly row", { y, c: subwayPixel(15, y) });
    }
    for (let x = 0; x < 31; x++) {
        const c = subwayPixel(x, y);
        if (!c) continue;
        body++;
        if (c === SUBWAY_WINDOW) windows++;
        if (c === SUBWAY_STRIPE) stripe++;
    }
}
if (windows < 16) fail("expected a row of lit windows", windows);
if (stripe < 8) fail("expected a route stripe", stripe);
if (coupler !== 1) fail("coupler should be a short gap bar", coupler);
if (subwayPixel(30, 2) !== "#fff6d0" && subwayPixel(30, 2) !== subwayPixel(30, 3)) fail("lead nose should have a headlight", subwayPixel(30, 2));

const empty0 = gridOcc(0);
const empty1 = gridOcc(1);
const mid = gridOcc(0.5);
const enter = gridOcc(0.18);
const exit = gridOcc(0.82);

const maxOf = (g: number[][]) => Math.max(0, ...g.flat());
const litCount = (g: number[][], thresh = 0.2) => g.flat().filter((o) => o > thresh).length;
if (maxOf(empty0.g) > 0.05) fail("t=0 should be fully empty", maxOf(empty0.g));
if (maxOf(empty1.g) > 0.05) fail("t=1 should be fully empty", maxOf(empty1.g));
if (litCount(mid.g) < 80) fail("centered train should fill most of the 31-wide body", litCount(mid.g));
// Coupler column at t=0.5, left=1, sprite 15 → grid 16. Top rows empty, lower bar present.
const couplerCol = mid.g.map((row) => row[16]);
if (couplerCol.slice(0, 4).some((o) => o > 0.2)) fail("coupler gap should be open on the upper rows", couplerCol);
if (couplerCol[4] > 0.2) fail("stripe should stay broken at the coupler", couplerCol);
if (couplerCol[5] < 0.5) fail("coupler bar should light the belly", couplerCol);
if (litCount(enter.g) <= 0 || litCount(enter.g) >= litCount(mid.g)) fail("entering frame should be partly filled", { enter: litCount(enter.g), mid: litCount(mid.g) });
if (litCount(exit.g) <= 0 || litCount(exit.g) >= litCount(mid.g)) fail("exiting frame should be partly filled", { exit: litCount(exit.g), mid: litCount(mid.g) });
// Seamless: first and last occupancy curves should be 0.
dump("t=0", empty0.g);
dump("t=0.18 enter", enter.g);
dump("t=0.5 full", mid.g);
dump("t=0.82 exit", exit.g);
dump("t=1", empty1.g);

console.log("PASS", JSON.stringify({
    grid: "33x7",
    trainW: SUBWAY_TRAIN_W,
    glow: ex.config.glow,
    duration: ex.config.duration,
    empty0: maxOf(empty0.g),
    empty1: maxOf(empty1.g),
    midLit: litCount(mid.g),
    enterLit: litCount(enter.g),
    exitLit: litCount(exit.g),
    windows,
    stripe,
    coupler,
}));

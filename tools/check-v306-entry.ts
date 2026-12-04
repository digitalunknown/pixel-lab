import { GALLERY_EXAMPLES } from "../app/src/lib/pixel/catalog";
import { buildModel } from "../app/src/lib/pixel/model";
import { CLOCK_H, CLOCK_W, layoutMarquee, CLOCK_GLYPHS } from "../app/src/lib/pixel/pixel-font";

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

function gridOcc(exId: string, tNorm: number) {
    const ex = GALLERY_EXAMPLES.find((e) => e.id === exId)!;
    const m = buildModel(ex.config);
    const { cols, rows } = ex.config;
    const g = Array.from({ length: rows }, () => Array(cols).fill(0));
    for (const d of m.lit) {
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

const pond = GALLERY_EXAMPLES.find((e) => e.id === "loader:pond")!;
if (pond.config.cols !== 9 || pond.config.rows !== 9) {
    console.error("FAIL Ripple is not 9x9", pond.config.cols, pond.config.rows);
    process.exit(1);
}
const colorsOk = pond.config.colors[0] === "#2f9bff";
if (!colorsOk) { console.error("FAIL Ripple color changed", pond.config.colors); process.exit(1); }

for (const t of [0, 0.12, 0.18, 0.28, 0.38, 0.5, 0.62, 0.74, 0.86]) {
    if (process.env.DUMP) dump(`t=${t.toFixed(2)}`, gridOcc("loader:pond", t).g);
}

// Circularity at a mid ring, fade before edges
const ring = gridOcc("loader:pond", 0.62);
const cx = 4, cy = 4;
const cells: { r: number; rc: number; rm: number; o: number }[] = [];
let edge = 0, corner = 0;
for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
    const o = ring.g[y][x];
    if (o >= 0.15) {
        const dx = x - cx, dy = y - cy;
        cells.push({ r: Math.hypot(dx, dy), rc: Math.max(Math.abs(dx), Math.abs(dy)), rm: Math.abs(dx) + Math.abs(dy), o });
    }
    const midSide = (x === 0 || x === 8) && y === 4 || (y === 0 || y === 8) && x === 4;
    const isCorner = (x === 0 || x === 8) && (y === 0 || y === 8);
    if (midSide) edge = Math.max(edge, o);
    if (isCorner) corner = Math.max(corner, o);
}
const rs = cells.map((c) => c.r);
const span = Math.max(...rs) - Math.min(...rs);
const muR = rs.reduce((s, v) => s + v, 0) / rs.length;
const hasCardinal = cells.some((c) => c.r > 0 && (c.rm === Math.abs(c.r) || Math.abs(c.rm - c.r) < 1e-9));
const hasDiagonal = cells.some((c) => {
    const dx = Math.round(c.r) ; // dummy
    return c.rc < c.rm && c.rc > 0 && Math.abs(c.rm - c.r) > 0.2;
});
// Cardinals have one axis 0: hypot == max(|dx|,|dy|) when the other is 0, and manhattan == hypot.
const card = cells.some((c) => Math.abs(c.rm - c.r) < 1e-9 && c.r > 0);
const diag = cells.some((c) => Math.abs(c.rm - c.r) > 0.2);
console.log(JSON.stringify({ n: cells.length, muR, span, edge, corner, card, diag }));
if (cells.length < 8) { console.error("FAIL ring too sparse"); process.exit(1); }
if (span > 1.3) { console.error("FAIL ring radius span too wide (not a tight circle)", span); process.exit(1); }
if (!card || !diag) { console.error("FAIL ring is a plus or a diamond, not a circle"); process.exit(1); }
if (edge > 0.35) { console.error("FAIL mid-side edge still lit", edge); process.exit(1); }
if (corner > 0.15) { console.error("FAIL corner lit", corner); process.exit(1); }

const mq = GALLERY_EXAMPLES.find((e) => e.id === "more:marquee")!;
const ck = GALLERY_EXAMPLES.find((e) => e.id === "more:clock")!;
if (mq.config.rows !== ck.config.rows || mq.config.rows !== 7) {
    console.error("FAIL Marquee rows != clock", mq.config.rows, ck.config.rows);
    process.exit(1);
}
if (mq.config.cols < 31 || ck.config.cols !== 29) {
    console.error("FAIL Marquee should be at least 31 wide and clock 29", mq.config.cols, ck.config.cols);
    process.exit(1);
}
const laid = layoutMarquee("NEW YORK");
const A = layoutMarquee("A");
if (A.cols !== CLOCK_W || laid.rows !== CLOCK_H) {
    console.error("FAIL glyph size", A, laid.rows, CLOCK_H);
    process.exit(1);
}
// v3.0.12: N is a full-height lowercase-n (bar across the top, both legs down). No diagonal (Peter t399u).
const N = CLOCK_GLYPHS["N"], K = CLOCK_GLYPHS["K"];
if (JSON.stringify(N) !== JSON.stringify([7, 5, 5, 5, 5])) {
    console.error("FAIL N should be ### / #.# / #.# / #.# / #.#", N);
    process.exit(1);
}
for (const [ch, g] of Object.entries(CLOCK_GLYPHS)) {
    if (ch !== "N" && JSON.stringify(g) === JSON.stringify(N)) {
        console.error("FAIL N duplicates another glyph", ch, g);
        process.exit(1);
    }
}
if (JSON.stringify(K) !== JSON.stringify([5, 6, 4, 6, 5])) {
    console.error("FAIL K glyph changed unexpectedly", K);
    process.exit(1);
}
console.log("PASS ripple 9x9 circular, edges fade; marquee 33x7 3x5 font; N is a full-height lowercase-n, distinct from K");

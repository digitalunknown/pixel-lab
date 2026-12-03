import { GALLERY_EXAMPLES } from "../app/src/lib/pixel/catalog";
import { buildModel } from "../app/src/lib/pixel/model";

function cellOf(m: { padPx: number; inset: number; cell: number }, d: { x: number; y: number }) {
    return {
        gx: Math.round((d.x - m.padPx - m.inset) / m.cell),
        gy: Math.round((d.y - m.padPx - m.inset) / m.cell),
    };
}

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
    const ex = GALLERY_EXAMPLES.find((e) => e.id === exId);
    if (!ex) return null;
    const m = buildModel(ex.config);
    const { cols, rows } = ex.config;
    const g = Array.from({ length: rows }, () => Array(cols).fill(0));
    let out = 0;
    for (const d of m.lit) {
        const { gx, gy } = cellOf(m, d);
        if (gx < 0 || gy < 0 || gx >= cols || gy >= rows) { out++; continue; }
        const o = occ(m, tNorm, d);
        if (o > g[gy][gx]) g[gy][gx] = o;
    }
    return { ex, m, cols, rows, g, out };
}

export function check() {
    const notes: string[] = [];
    // Ripple: mid-cycle ring is closer to a Euclidean circle than a square/diamond.
    const ring = gridOcc("loader:pond", 0.35);
    if (!ring) return { ok: false, msg: "Ripple example missing" };
    if (ring.ex.config.cols !== 17 || ring.ex.config.rows !== 17) {
        return { ok: false, msg: "Ripple is not 17×17", extra: `${ring.ex.config.cols}x${ring.ex.config.rows}` };
    }
    const cx = (ring.cols - 1) / 2, cy = (ring.rows - 1) / 2;
    const cells: { r: number; rc: number; rm: number; o: number }[] = [];
    for (let y = 0; y < ring.rows; y++) {
        for (let x = 0; x < ring.cols; x++) {
            const o = ring.g[y][x];
            if (o < 0.15) continue;
            const dx = x - cx, dy = y - cy;
            cells.push({ r: Math.hypot(dx, dy), rc: Math.max(Math.abs(dx), Math.abs(dy)), rm: Math.abs(dx) + Math.abs(dy), o });
        }
    }
    if (cells.length < 8) return { ok: false, msg: "Ripple ring at t=0.35 is too sparse", extra: String(cells.length) };
    const mean = (key: "r" | "rc" | "rm") => {
        const w = cells.reduce((s, c) => s + c.o, 0);
        return cells.reduce((s, c) => s + c[key] * c.o, 0) / w;
    };
    const spread = (key: "r" | "rc" | "rm", mu: number) => {
        const w = cells.reduce((s, c) => s + c.o, 0);
        return Math.sqrt(cells.reduce((s, c) => s + c.o * (c[key] - mu) ** 2, 0) / w);
    };
    const muR = mean("r"), muC = mean("rc"), muM = mean("rm");
    const sR = spread("r", muR), sC = spread("rc", muC), sM = spread("rm", muM);
    // A circle has low variance in Euclidean r; a square/diamond has lower variance in Chebyshev/Manhattan.
    if (!(sR < sC && sR < sM)) {
        return { ok: false, msg: "Ripple ring is not more circular than square/diamond", extra: JSON.stringify({ sR, sC, sM, muR }) };
    }
    notes.push(`ripple circular sR=${sR.toFixed(3)} sC=${sC.toFixed(3)} sM=${sM.toFixed(3)}`);

    // Fireworks: launch, then burst + off-axis sparkles, 11×15, nothing out of grid.
    const fw0 = gridOcc("loader:fireworks", 0.12);
    if (!fw0) return { ok: false, msg: "Fireworks example missing" };
    if (fw0.cols !== 11 || fw0.rows !== 15) return { ok: false, msg: "Fireworks is not 11×15", extra: `${fw0.cols}x${fw0.rows}` };
    if (fw0.out) return { ok: false, msg: "Fireworks has lit cells outside the grid", extra: String(fw0.out) };
    const burstX = (fw0.cols - 1) / 2;
    const burstY = Math.round((fw0.rows - 1) * 0.36);
    const lit0: { x: number; y: number; o: number }[] = [];
    for (let y = 0; y < fw0.rows; y++) for (let x = 0; x < fw0.cols; x++) if (fw0.g[y][x] >= 0.2) lit0.push({ x, y, o: fw0.g[y][x] });
    const onCol = lit0.filter((c) => Math.abs(c.x - burstX) < 0.51 && c.y >= burstY);
    if (lit0.length < 1 || lit0.length > 5) return { ok: false, msg: "Fireworks launch should be a small climbing spark", extra: JSON.stringify(lit0) };
    if (onCol.length < 1) return { ok: false, msg: "Fireworks launch is not on the centre column", extra: JSON.stringify(lit0) };
    if (Math.min(...onCol.map((c) => c.y)) < burstY) return { ok: false, msg: "Fireworks launch started above the burst", extra: JSON.stringify(lit0) };
    notes.push(`launch lit=${lit0.length} at y=${onCol.map((c) => c.y).join(",")}`);

    const fw1 = gridOcc("loader:fireworks", 0.62)!;
    let offAxis = 0, onRay = 0;
    for (let y = 0; y < fw1.rows; y++) {
        for (let x = 0; x < fw1.cols; x++) {
            if (fw1.g[y][x] < 0.25) continue;
            const ax = Math.abs(x - burstX), ay = Math.abs(y - burstY);
            const ray = Math.min(ax, ay) <= 0.51 || Math.abs(ax - ay) <= 0.51;
            if (ray) onRay++; else offAxis++;
        }
    }
    if (onRay < 4) return { ok: false, msg: "Fireworks burst rays are missing", extra: `onRay=${onRay} offAxis=${offAxis}` };
    if (offAxis < 2) return { ok: false, msg: "Fireworks has no crackle sparkles off the 8 rays", extra: `onRay=${onRay} offAxis=${offAxis}` };
    notes.push(`burst onRay=${onRay} sparkles=${offAxis}`);

    // Lava: 9×9, no glass silhouette, moving blobs with a dim halo.
    const lv = gridOcc("more:lava", 0.3);
    if (!lv) return { ok: false, msg: "Lava example missing" };
    if (lv.cols !== 9 || lv.rows !== 9) return { ok: false, msg: "Lava is not 9×9", extra: `${lv.cols}x${lv.rows}` };
    const fills = new Set((lv.m.lit as any[]).map((d) => String(d.fill || "").toLowerCase()));
    if ([...fills].some((c) => c === "#3a1020")) return { ok: false, msg: "Lava still has the glass colour", extra: [...fills].join(",") };
    if (![...fills].some((c) => c === "#6a0c08" || c === "#6a0c08")) {
        // allow any dark red glow
        const hasDark = [...fills].some((c) => {
            const m = c.match(/^#([0-9a-f]{6})$/i);
            if (!m) return false;
            const n = parseInt(m[1], 16);
            const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
            return r > 40 && r < 160 && g < 40 && b < 40;
        });
        if (!hasDark) return { ok: false, msg: "Lava has no darker falloff colour around the core", extra: [...fills].join(",") };
    }
    let core = 0, halo = 0, off = 0;
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
        const o = lv.g[y][x];
        if (o >= 0.75) core++;
        else if (o >= 0.12) halo++;
        else off++;
    }
    if (core < 2) return { ok: false, msg: "Lava has no hot core pixels", extra: `core=${core} halo=${halo}` };
    if (halo < 6) return { ok: false, msg: "Lava has no gradient falloff around the core", extra: `core=${core} halo=${halo}` };
    notes.push(`lava fills=${[...fills].join(",")} core=${core} halo=${halo} off=${off}`);

    return { ok: true, msg: "Ripple is circular, Fireworks launches then crackles, Lava is 9×9 blobs with falloff", extra: notes.join(" | ") };
}

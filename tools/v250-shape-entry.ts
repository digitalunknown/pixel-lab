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

function counts(g: number[][]) {
    const flat = g.flat();
    return {
        lit: flat.filter((v) => v > 0.06).length,
        halo: flat.filter((v) => v > 0.06 && v < 0.7).length,
        hot: flat.filter((v) => v >= 0.7).length,
        corners: [g[0][0], g[0][g[0].length - 1], g[g.length - 1][0], g[g.length - 1][g[0].length - 1]],
        center: g[Math.floor(g.length / 2)][Math.floor(g[0].length / 2)],
    };
}

function reachesEdge(g: number[][], minR = 3, thresh = 0.7) {
    const cy = (g.length - 1) / 2, cx = (g[0].length - 1) / 2;
    for (let y = 0; y < g.length; y++) {
        for (let x = 0; x < g[0].length; x++) {
            if (g[y][x] >= thresh && Math.hypot(x - cx, y - cy) >= minR) return true;
        }
    }
    return false;
}

export function check(): { ok: boolean; msg: string; extra?: string } {
    const ex = GALLERY_EXAMPLES.find((e) => e.id === "more:plasma");
    if (!ex) return { ok: false, msg: "Plasma example missing" };
    if (ex.config.cols !== 9 || ex.config.rows !== 9) {
        return { ok: false, msg: "Plasma should be 9×9 like Lava", extra: `${ex.config.cols}×${ex.config.rows}` };
    }
    const pal = (ex.config.colors || []).map((c) => String(c).toLowerCase());
    if (pal[0] !== "#f92edc" || pal[1] !== "#811fee" || pal[2] !== "#001af5") {
        return { ok: false, msg: "Plasma should keep the Pulse gradient", extra: JSON.stringify(pal) };
    }
    if (ex.config.floor !== 0 || ex.config.showOff) {
        return { ok: false, msg: "Plasma should stay floor 0 with off dots hidden", extra: JSON.stringify({ floor: ex.config.floor, showOff: ex.config.showOff }) };
    }

    const at0 = gridOcc("more:plasma", 0);
    if (!at0) return { ok: false, msg: "Could not build Plasma" };
    const fills = new Set(at0.m.lit.map((d: any) => String(d.fill || "").toLowerCase()));
    // Exact mid-stop #811fee often doesn't land on a cell; core pink and tip blue must.
    const hasPulse = fills.has("#f92edc") && fills.has("#001af5");
    const haloFills = [...fills].filter((c) => !pal.includes(c) && c !== "#fb69e6" && c !== "#ffffff");
    if (!hasPulse) return { ok: false, msg: "Plasma lit fills should include Pulse core pink and tip blue", extra: [...fills].join(" ") };
    if (haloFills.length < 3) {
        return { ok: false, msg: "Plasma should have darker Pulse halo fills around the hot cores", extra: [...fills].join(" ") };
    }

    const issues: string[] = [];
    if (at0.out) issues.push(`out-of-grid ${at0.out}`);
    let sawReach = false;
    let sawHalo = false;
    for (const t of [0, 0.16, 0.24, 0.4, 0.62, 0.74, 0.88]) {
        const snap = gridOcc("more:plasma", t);
        if (!snap) continue;
        const c = counts(snap.g);
        if (snap.out) issues.push(`t=${t} out-of-grid`);
        if (c.corners.some((v) => v > 0.08)) issues.push(`t=${t} corner lit (orb not circular)`);
        if (c.center < 0.7) issues.push(`t=${t} core dim (${c.center.toFixed(2)})`);
        if (c.hot > 14) issues.push(`t=${t} too many hot cells (${c.hot}) — bolts may have blobbed`);
        if (c.lit > 28) issues.push(`t=${t} too filled (${c.lit})`);
        if (c.halo >= 3) sawHalo = true;
        if (reachesEdge(snap.g, 3, 0.65)) sawReach = true;
    }
    if (!sawHalo) issues.push("no mid occupancy halo around the core or bolts");
    if (!sawReach) issues.push("no bolt reaches the outer ring");

    const lava = gridOcc("more:lava", 0.3);
    if (!lava || lava.cols !== 9 || lava.rows !== 9) issues.push("Lava is no longer 9×9");
    else {
        const lf = new Set(lava.m.lit.map((d: any) => String(d.fill || "").toLowerCase()));
        for (const need of ["#6a0c08", "#ff4a12", "#ffb000", "#fff1a0"]) {
            if (!lf.has(need)) issues.push(`Lava lost fill ${need}`);
        }
    }

    if (issues.length) return { ok: false, msg: "Plasma 9×9 shape checks failed", extra: issues.join(" | ") };
    const c0 = counts(at0.g);
    return {
        ok: true,
        msg: "Plasma is a 9×9 orb with Pulse colours, a bright core, thin bolts and a dark halo",
        extra: `fills=${[...fills].length} haloFills=${haloFills.length} t0 hot=${c0.hot} halo=${c0.halo} lit=${c0.lit}`,
    };
}

import { GALLERY_EXAMPLES } from "../app/src/lib/pixel/catalog";
import { buildModel } from "../app/src/lib/pixel/model";

function cellOf(m: { padPx: number; inset: number; cell: number }, d: { x: number; y: number }) {
    return { gx: Math.round((d.x - m.padPx - m.inset) / m.cell), gy: Math.round((d.y - m.padPx - m.inset) / m.cell) };
}
function occ(m: any, tNorm: number, d: any) {
    const stops = m.curves[d.ci] ?? m.stops ?? [];
    if (!stops.length) return 0;
    const t = ((tNorm % 1) + 1) % 1;
    if (t <= stops[0].t) return stops[0].o;
    for (let i = 1; i < stops.length; i++) {
        if (t <= stops[i].t) {
            const a = stops[i - 1], b = stops[i];
            return a.o + (b.o - a.o) * ((t - a.t) / Math.max(1e-9, b.t - a.t));
        }
    }
    return stops[stops.length - 1].o;
}
function grid(exId: string, tNorm: number) {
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
function fills(m: any) {
    return new Set(m.lit.map((d: any) => String(d.fill || "").toLowerCase()).filter(Boolean));
}
function counts(g: number[][]) {
    const flat = g.flat();
    return {
        lit: flat.filter((v) => v > 0.06).length,
        mid: flat.filter((v) => v > 0.06 && v < 0.7).length,
        hot: flat.filter((v) => v >= 0.7).length,
        center: g[Math.floor(g.length / 2)][Math.floor(g[0].length / 2)],
    };
}

export function check(): { ok: boolean; msg: string; extra?: string } {
    const issues: string[] = [];

    const plasma = GALLERY_EXAMPLES.find((e) => e.id === "more:plasma");
    if (!plasma || plasma.config.cols !== 9 || plasma.config.rows !== 9) issues.push("Plasma is not 9×9");
    else {
        const pal = (plasma.config.colors || []).map((c) => String(c).toLowerCase());
        if (pal[0] !== "#f92edc" || pal[2] !== "#001af5") issues.push("Plasma lost Pulse");
        const p0 = grid("more:plasma", 0)!;
        const f = fills(p0.m);
        if (!f.has("#f92edc") || !f.has("#001af5")) issues.push("Plasma missing Pulse fills");
        const haloF = [...f].filter((c) => c !== "#f92edc" && c !== "#fb69e6" && c !== "#001af5");
        if (haloF.length < 4) issues.push("Plasma missing darker Pulse halo fills");
        let core3 = false, haloOk = false, reach = false, notPlus = true;
        for (const t of [0, 0.16, 0.38, 0.58, 0.8]) {
            const snap = grid("more:plasma", t)!;
            const c = counts(snap.g);
            if (snap.out) issues.push(`Plasma t=${t} out of grid`);
            if (c.center < 0.7) issues.push(`Plasma t=${t} core dim`);
            if (c.lit < 30) issues.push(`Plasma t=${t} too sparse (${c.lit})`);
            if (c.mid >= 15) haloOk = true;
            // 3×3 bright core
            const cy = 4, cx = 4;
            let n3 = 0;
            for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) if (snap.g[y][x] >= 0.55) n3++;
            if (n3 >= 7) core3 = true;
            const cx0 = 4, cy0 = 4;
            for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
                if (snap.g[y][x] >= 0.65 && Math.hypot(x - cx0, y - cy0) >= 3) reach = true;
            }
            // A plain plus is only the centre and four cardinals. Reject if that's all the hot cells.
            const hotKeys: string[] = [];
            for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (snap.g[y][x] >= 0.7) hotKeys.push(`${x},${y}`);
            const plus = new Set(["4,4", "3,4", "5,4", "4,3", "4,5"]);
            if (hotKeys.length > 0 && hotKeys.length <= 5 && hotKeys.every((k) => plus.has(k))) notPlus = false;
        }
        if (!core3) issues.push("Plasma core is not a bright ~3×3");
        if (!haloOk) issues.push("Plasma halo is too faint");
        if (!reach) issues.push("Plasma bolts do not reach the edges");
        if (!notPlus) issues.push("Plasma still reads as a plain plus");
    }

    const flame = grid("more:flame", 0);
    if (!flame || flame.cols !== 9) issues.push("Flame is not 9×9");
    else {
        const f = fills(flame.m);
        if (!f.has("#5a0c00")) issues.push("Flame missing orange-red glow fill");
        if (![...f].some((c) => c.startsWith("#ff") || c === "#fff1a0")) issues.push("Flame lost its fire colours");
        const c0 = counts(flame.g);
        if (c0.mid < 8) issues.push("Flame halo too weak");
        // embers exist as cells with a delayed pop - just require some lit in the top two rows at some t
        let ember = false;
        for (const t of [0, 0.25, 0.5, 0.75]) {
            const s = grid("more:flame", t)!;
            if (s.g[0].some((v) => v > 0.2) || s.g[1].some((v) => v > 0.2)) ember = true;
        }
        if (!ember) issues.push("Flame lost its embers");
    }

    const fw = grid("loader:fireworks", 0.12);
    if (!fw || fw.cols !== 11 || fw.rows !== 15) issues.push("Fireworks is not 11×15");
    else {
        const f = fills(fw.m);
        if (![...f].some((c) => c.startsWith("#5") || c.startsWith("#61") || c.startsWith("#4"))) issues.push("Fireworks missing yellow halo fill");
        const launch = counts(fw.g);
        if (launch.lit < 3 || launch.lit > 16) issues.push(`Fireworks launch not a climbing dot (${launch.lit})`);
        if (launch.mid < 1) issues.push("Fireworks launch missing trail glow");
        const burst = grid("loader:fireworks", 0.48)!;
        const bc = counts(burst.g);
        if (bc.mid < 10) issues.push("Fireworks burst halo too weak");
        if (bc.hot < 3) issues.push("Fireworks burst has no bright core/rays");
    }

    const hb = GALLERY_EXAMPLES.find((e) => e.id === "loader:heartbeat");
    if (!hb || hb.config.cols !== 9) issues.push("Heartbeat is not 9×9");
    else {
        const rest = grid("loader:heartbeat", 0.7)!;
        const peak = grid("loader:heartbeat", 0.1)!;
        const f = fills(peak.m);
        if (!f.has("#5a0808")) issues.push("Heartbeat missing red glow fill");
        const rc = counts(rest.g), pc = counts(peak.g);
        if (pc.lit <= rc.lit) issues.push("Heartbeat glow does not swell at the beat");
        if (pc.mid < 8) issues.push("Heartbeat peak halo too weak");
        if (pc.hot < 10) issues.push("Heartbeat peak lost the heart");
    }

    const earth = GALLERY_EXAMPLES.find((e) => e.id === "more:globe");
    if (!earth || earth.config.cols !== 9 || earth.config.rows !== 9) issues.push("Earth is not 9×9");
    else {
        const e0 = grid("more:globe", 0)!;
        const f = fills(e0.m);
        for (const need of ["#071428", "#1a5fa8", "#3c8f3a", "#e8f2ff", "#2a3a58"]) {
            if (![...f].some((c) => c === need || (need === "#1a5fa8" && (c === "#1a5fa8" || c === "#1a5ea7" || c === "#195ca4")))) {
                if (need === "#1a5fa8" && [...f].some((c) => c.startsWith("#1a") || c.startsWith("#19") || c.startsWith("#18"))) continue;
                issues.push(`Earth missing ${need}`);
            }
        }
        if (e0.out) issues.push("Earth out of grid");
        const disc = e0.g.flat().filter((v) => v > 0.06).length;
        if (disc < 40 || disc > 60) issues.push(`Earth disc size odd (${disc})`);
        // land should move between t=0 and t=0.3 (different land-day occupancy maps)
        const landAt = (t: number) => {
            const m = buildModel(earth.config);
            const keys: string[] = [];
            for (const d of m.lit) {
                const fill = String(d.fill || "").toLowerCase();
                if (fill !== "#3c8f3a" && fill !== "#9a7a32") continue;
                const { gx, gy } = cellOf(m, d);
                if (occ(m, t, d) > 0.4) keys.push(`${gx},${gy}`);
            }
            return keys.sort().join("|");
        };
        if (landAt(0) === landAt(0.3)) issues.push("Earth land does not rotate");
    }

    const weather = GALLERY_EXAMPLES.find((e) => e.id === "more:weather");
    if (!weather || weather.config.cols !== 9 || weather.config.rows !== 9) issues.push("Weather is not 9×9");
    else {
        const sun = grid("more:weather", 0.08)!;
        const rain = grid("more:weather", 0.45)!;
        const snow = grid("more:weather", 0.8)!;
        const f = fills(sun.m);
        if (!f.has("#ffd000") || !f.has("#7a4a00")) issues.push("Weather sun missing gold or warm halo");
        if (!fills(rain.m).has("#5aa8ff") || !fills(rain.m).has("#0c2848")) issues.push("Weather rain missing blue or cool halo");
        if (!fills(snow.m).has("#f4f8ff") || !fills(snow.m).has("#3a4860")) issues.push("Weather snow missing flake or cool halo");
        const sc = counts(sun.g), rc = counts(rain.g), zc = counts(snow.g);
        if (sc.hot < 8) issues.push("Weather sun too small");
        if (sc.mid < 8) issues.push("Weather sun halo too weak");
        if (rc.hot < 8) issues.push("Weather rain too sparse");
        if (zc.hot < 8) issues.push("Weather snow too subtle");
        // sun vs rain should not be identical
        if (sc.lit === rc.lit && sc.hot === rc.hot) issues.push("Weather sun and rain look the same");
    }

    if (issues.length) return { ok: false, msg: "v2.51 shape checks failed", extra: issues.join(" | ") };
    return { ok: true, msg: "Plasma is beefed up, Flame/Fireworks/Heartbeat have halos, Earth and Weather are 9×9" };
}

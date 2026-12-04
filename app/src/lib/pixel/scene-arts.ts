import type { Config, Easing } from "./types";
import { hash } from "./rand";
import { GRADIENT_PRESETS } from "./gradients";
import { darkenHex, haloDots, mixHex, sampleCurve } from "./halo";
import { BATTERY_CASE, BATTERY_GREEN, BATTERY_GREEN_HOT, BATTERY_RED, BATTERY_RED_HOT, SUBWAY_COUPLER, SUBWAY_DOOR, SUBWAY_FRAME, SUBWAY_HIGH, SUBWAY_LIGHT, SUBWAY_LOW, SUBWAY_MID, SUBWAY_NOSE, SUBWAY_ROOF, SUBWAY_STRIPE, SUBWAY_TAIL, SUBWAY_WHEEL, SUBWAY_WINDOW, ORB_BLUE, ORB_CORE, ORB_CYAN, ORB_VIOLET, UFO_BEAM, UFO_BLUE, UFO_DOME, UFO_HULL, UFO_LIME, UFO_MAGENTA, UFO_WINDOW, type SpecialDot } from "./special";

export const isWeather = (c: Pick<Config, "art" | "rhythm">) => c.art === "weather" && c.rhythm === "weather";
export const isPlasma = (c: Pick<Config, "art" | "rhythm">) => c.art === "plasma" && c.rhythm === "plasma";
export const isLava = (c: Pick<Config, "art" | "rhythm">) => c.art === "lava" && c.rhythm === "lava";
export const isThink = (c: Pick<Config, "art" | "rhythm">) => c.art === "think" && c.rhythm === "think";
export const isUpload = (c: Pick<Config, "art" | "rhythm">) => c.art === "upload" && c.rhythm === "upload";

const TAU = Math.PI * 2;

// ---------- Weather: sun → rain → snow, looping with holds and crossfades ----------
const SUN = "#ffd000";
const SUN_RAY = "#ffe56a";
const CLOUD = "#e8eef4";
const RAIN = "#5aa8ff";
const SNOW = "#f4f8ff";

/** Three equal chapters: hold, then crossfade into the next. */
const CHAPTER = 1 / 3;
const FADE = 0.38; // fraction of each chapter spent morphing

function chapterWeight(t: number, i: number): number {
    const u = ((t % 1) + 1) % 1;
    const start = i * CHAPTER;
    const local = (u - start + 1) % 1;
    if (local >= 0 && local < CHAPTER) {
        const x = local / CHAPTER;
        if (x < 1 - FADE) return 1;
        return 1 - (x - (1 - FADE)) / FADE;
    }
    const prev = ((i + 2) % 3) * CHAPTER;
    const localP = (u - prev + 1) % 1;
    if (localP >= 0 && localP < CHAPTER) {
        const x = localP / CHAPTER;
        if (x < 1 - FADE) return 0;
        return (x - (1 - FADE)) / FADE;
    }
    return 0;
}

function inSun(gx: number, gy: number, cols: number, rows: number): number {
    const cx = (cols - 1) / 2, cy = (rows - 1) / 2;
    const dx = gx - cx, dy = gy - cy;
    const r = Math.hypot(dx, dy);
    const discR = Math.min(cols, rows) <= 11 ? 1.55 : Math.min(cols, rows) * 0.22;
    if (r <= discR + 0.05) return 1;
    const ang = Math.atan2(dy, dx);
    const ray = Math.round(ang / (Math.PI / 4));
    const a0 = ray * (Math.PI / 4);
    let da = ang - a0;
    while (da > Math.PI) da -= TAU;
    while (da < -Math.PI) da += TAU;
    const rayLen = Math.min(cols, rows) <= 11 ? 3.15 : discR + Math.min(cols, rows) * 0.32;
    if (Math.abs(da) < 0.28 && r > discR + 0.35 && r < rayLen) return 1;
    return 0;
}

function inCloud(gx: number, gy: number, cols: number, rows: number): number {
    if (Math.min(cols, rows) <= 11) {
        // Compact 9×9 cloud: a two-row puff sitting in the upper third.
        const cx = (cols - 1) / 2;
        if (gy === 1 && Math.abs(gx - cx) <= 1) return 1;
        if (gy === 2 && Math.abs(gx - cx) <= 2) return 1;
        return 0;
    }
    const cx = (cols - 1) / 2;
    const top = rows * 0.28;
    const puffs: Array<[number, number, number]> = [
        [cx - cols * 0.22, top, Math.max(1.4, cols * 0.16)],
        [cx, top - 0.4, Math.max(1.6, cols * 0.2)],
        [cx + cols * 0.22, top, Math.max(1.4, cols * 0.16)],
    ];
    for (const [px, py, pr] of puffs) if (Math.hypot(gx - px, gy - py) <= pr + 0.15) return 1;
    return 0;
}

function inRain(gx: number, gy: number, cols: number, rows: number, t: number): number {
    const compact = Math.min(cols, rows) <= 11;
    const cloudBottom = compact ? 2.6 : rows * 0.42;
    if (gy < cloudBottom) return 0;
    const phase = hash(gx, 3, 1);
    const speed = compact ? 1.9 : 1.6;
    const u = ((gy / rows) * 0.9 + t * speed + phase) % 1;
    // Denser on 9×9 so the rain chapter is obvious: a 2-cell streak, every column, staggered.
    const stride = compact ? 1 : 2;
    const on = (gx + Math.floor(t * 10 + phase * 8)) % stride === 0;
    const drop = compact ? u < 0.38 : u < 0.22 && on;
    if (!drop) return 0;
    if (compact && !on && u > 0.22) return 0;
    return compact && u < 0.16 ? 1 : 1;
}

function inSnow(gx: number, gy: number, cols: number, rows: number, t: number): number {
    const compact = Math.min(cols, rows) <= 11;
    const cloudBottom = compact ? 2.4 : rows * 0.4;
    if (gy < cloudBottom) return 0;
    const phase = hash(gx, gy, 7);
    const drift = Math.sin((t + phase) * TAU) * (compact ? 0.35 : 0.15);
    const uy = ((gy / rows) * 0.8 + t * (compact ? 0.55 : 0.7) + phase) % 1;
    // Clearly visible flakes: a staggered every-other lattice, lit for a good chunk of their fall.
    const lat = compact
        ? ((gx + Math.floor(gy + drift + t * 4 + phase * 3)) % 2 === 0) && uy < 0.62
        : ((gx + Math.floor((gy + t * 6 + phase * 4))) % 3 === 0) && uy < 0.35;
    return lat ? 1 : 0;
}

const SUN_HALO = "#7a4a00";
const RAIN_HALO = "#0c2848";
const SNOW_HALO = "#3a4860";

export function weatherDots(cfg: Config, easing: Easing): SpecialDot[] {
    const { cols, rows } = cfg;
    const out: SpecialDot[] = [];
    const push = (gx: number, gy: number, fill: string, oAt: (t: number) => number) => {
        const stops = sampleCurve(oAt, easing, 36);
        if (!stops.some((s) => s.o > 0.05)) return;
        out.push({ gx, gy, fill, overlay: true, p: 0, stops });
    };
    const sunOf = (gx: number, gy: number) => inSun(gx, gy, cols, rows);
    const cloudOf = (gx: number, gy: number) => inCloud(gx, gy, cols, rows);
    const cx = (cols - 1) / 2, cy = (rows - 1) / 2;
    const discR = Math.min(cols, rows) <= 11 ? 1.55 : Math.min(cols, rows) * 0.22;

    // Warm sun halo, cooler fainter halos for rain and snow — wide field, low cap, so shapes stay crisp.
    const sunHalo = haloDots(cols, rows, easing, (gx, gy, t) => {
        const w = chapterWeight(t, 0);
        if (w < 0.04) return 0;
        let f = 0;
        for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
            if (!sunOf(x, y)) continue;
            const d = Math.hypot(gx - x, gy - y);
            f = Math.max(f, Math.max(0, 1 - d / 2.05) ** 2);
        }
        return f * w;
    }, [{ fill: SUN_HALO, oAt: (f) => Math.max(0, Math.min(0.5, (f - 0.08) / 0.7)) }], { samples: 36, minOcc: 0.05 });

    const rainHalo = haloDots(cols, rows, easing, (gx, gy, t) => {
        const w = chapterWeight(t, 1);
        if (w < 0.04) return 0;
        let f = 0;
        if (cloudOf(gx, gy)) f = Math.max(f, 0.7);
        const rain = inRain(gx, gy, cols, rows, t);
        if (rain) f = Math.max(f, 1);
        else {
            for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
                if (inRain(gx + dx, gy + dy, cols, rows, t)) f = Math.max(f, 0.55);
            }
        }
        return f * w;
    }, [{ fill: RAIN_HALO, oAt: (f) => Math.max(0, Math.min(0.32, (f - 0.12) / 0.8)) }], { samples: 36, minOcc: 0.05 });

    const snowHalo = haloDots(cols, rows, easing, (gx, gy, t) => {
        const w = chapterWeight(t, 2);
        if (w < 0.04) return 0;
        let f = 0;
        if (cloudOf(gx, gy)) f = Math.max(f, 0.7);
        if (inSnow(gx, gy, cols, rows, t)) f = Math.max(f, 1);
        else {
            for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
                if (inSnow(gx + dx, gy + dy, cols, rows, t)) f = Math.max(f, 0.5);
            }
        }
        return f * w;
    }, [{ fill: SNOW_HALO, oAt: (f) => Math.max(0, Math.min(0.3, (f - 0.12) / 0.8)) }], { samples: 36, minOcc: 0.05 });

    out.push(...sunHalo, ...rainHalo, ...snowHalo);

    for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
            const sun = sunOf(gx, gy);
            const cloud = cloudOf(gx, gy);
            const isRay = sun && Math.hypot(gx - cx, gy - cy) > discR + 0.15;
            if (sun) push(gx, gy, isRay ? SUN_RAY : SUN, (t) => sun * chapterWeight(t, 0));
            if (cloud) push(gx, gy, CLOUD, (t) => cloud * Math.max(chapterWeight(t, 1), chapterWeight(t, 2)));
            push(gx, gy, RAIN, (t) => inRain(gx, gy, cols, rows, t) * chapterWeight(t, 1));
            push(gx, gy, SNOW, (t) => inSnow(gx, gy, cols, rows, t) * chapterWeight(t, 2));
        }
    }
    return out;
}

// ---------- Plasma orb ----------
/** Builder "Pulse" palette: hot pink core → violet mid → electric blue tips. */
export const PLASMA_PALETTE = GRADIENT_PRESETS.find((g) => g.id === "pulse")!;

const plasmaAt = (colors: string[], t: number): string => {
    if (!colors.length) return "#ffffff";
    if (colors.length === 1) return colors[0];
    const x = Math.min(1, Math.max(0, t)) * (colors.length - 1);
    const i = Math.min(colors.length - 2, Math.floor(x));
    return mixHex(colors[i], colors[i + 1], x - i);
};

type Bolt = { t0: number; dur: number; ang: number; seed: number; forks: number };
type Seg = [number, number, number, number];

const PLASMA_BOLTS: Bolt[] = [
    { t0: 0.00, dur: 0.28, ang: 0.55, seed: 11, forks: 1 },
    { t0: 0.06, dur: 0.24, ang: 2.35, seed: 23, forks: 1 },
    { t0: 0.16, dur: 0.26, ang: 4.00, seed: 37, forks: 1 },
    { t0: 0.28, dur: 0.24, ang: 5.55, seed: 41, forks: 1 },
    { t0: 0.38, dur: 0.28, ang: 1.25, seed: 53, forks: 1 },
    { t0: 0.48, dur: 0.24, ang: 3.15, seed: 67, forks: 1 },
    { t0: 0.58, dur: 0.26, ang: 4.85, seed: 71, forks: 1 },
    { t0: 0.70, dur: 0.24, ang: 0.95, seed: 83, forks: 1 },
    { t0: 0.80, dur: 0.26, ang: 2.85, seed: 97, forks: 1 },
    { t0: 0.90, dur: 0.24, ang: 5.10, seed: 13, forks: 1 },
];

const PLASMA_ARCS: Bolt[] = [
    { t0: 0.10, dur: 0.08, ang: 1.70, seed: 101, forks: 0 },
    { t0: 0.32, dur: 0.07, ang: 3.40, seed: 103, forks: 0 },
    { t0: 0.54, dur: 0.08, ang: 5.25, seed: 107, forks: 0 },
    { t0: 0.76, dur: 0.07, ang: 0.70, seed: 109, forks: 0 },
    { t0: 0.92, dur: 0.08, ang: 4.40, seed: 113, forks: 0 },
];

function distSeg(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
    const vx = bx - ax, vy = by - ay;
    const l2 = vx * vx + vy * vy || 1;
    const u = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / l2));
    return Math.hypot(px - (ax + u * vx), py - (ay + u * vy));
}

function boltEnvelope(t: number, t0: number, dur: number, seed: number): number {
    const u = ((t - t0) % 1 + 1) % 1;
    if (u >= dur) return 0;
    const x = u / dur;
    const atk = 0.08, rel = 0.16;
    let env = 1;
    if (x < atk) env = x / atk;
    else if (x > 1 - rel) env = (1 - x) / rel;
    const n = 18;
    const f = t * n + seed * 0.13;
    const i = Math.floor(f);
    // Dips stay bright — lightning flickers, it doesn't fade to a dim smear.
    const a = hash(i, seed, 3) > 0.2 ? 1 : 0.8;
    const b = hash(i + 1, seed, 3) > 0.2 ? 1 : 0.8;
    const w = f - i;
    const s = w * w * (3 - 2 * w);
    return env * (a * (1 - s) + b * s);
}

function clampInOrb(cx: number, cy: number, R: number, x: number, y: number): [number, number] {
    const dx = x - cx, dy = y - cy;
    const r = Math.hypot(dx, dy);
    if (r <= R || r < 1e-6) return [x, y];
    const k = R / r;
    return [cx + dx * k, cy + dy * k];
}

function boltSegments(cx: number, cy: number, R: number, ang: number, seed: number, t: number, forks: number, short: boolean): Seg[] {
    // Tuned so a 9×9 orb keeps 1-dot-wide jagged bolts instead of branching blobs.
    const hop = Math.floor(t * 10 + seed * 3);
    const endAng = ang + (hash(hop, seed, 1) - 0.5) * (short ? 0.45 : 0.7);
    const endR = R * (short ? 0.78 + 0.16 * hash(hop, seed, 2) : 0.98 + 0.08 * hash(hop, seed, 2));
    const startR = R * (short ? 0.42 : 0.42);
    let sx = cx + Math.cos(ang) * startR;
    let sy = cy + Math.sin(ang) * startR;
    let ex = cx + Math.cos(endAng) * endR;
    let ey = cy + Math.sin(endAng) * endR;
    [sx, sy] = clampInOrb(cx, cy, R, sx, sy);
    [ex, ey] = clampInOrb(cx, cy, R + 0.2, ex, ey);
    const nMid = 1;
    const pts: [number, number][] = [[sx, sy]];
    for (let i = 1; i <= nMid; i++) {
        const u = i / (nMid + 1);
        let x = sx + (ex - sx) * u;
        let y = sy + (ey - sy) * u;
        const px = -(ey - sy), py = ex - sx;
        const plen = Math.hypot(px, py) || 1;
        const amp = R * (short ? 0.1 : 0.16) * (0.45 + 0.55 * Math.sin(u * Math.PI));
        const jag = (hash(hop, seed, 10 + i) - 0.5) * 2 * amp;
        x += (px / plen) * jag;
        y += (py / plen) * jag;
        [x, y] = clampInOrb(cx, cy, R * 0.98, x, y);
        pts.push([x, y]);
    }
    pts.push([ex, ey]);
    const segs: Seg[] = [];
    for (let i = 0; i < pts.length - 1; i++) segs.push([pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]]);
    for (let f = 0; f < forks; f++) {
        const srcI = Math.min(1 + (f % Math.max(1, pts.length - 2)), pts.length - 2);
        const [fx, fy] = pts[srcI];
        const forkAng = endAng + (f % 2 === 0 ? 1 : -1) * (0.55 + 0.5 * hash(hop, seed, 20 + f));
        const forkLen = R * (0.32 + 0.22 * hash(hop, seed, 30 + f));
        let [tex, tey] = clampInOrb(cx, cy, R, fx + Math.cos(forkAng) * forkLen, fy + Math.sin(forkAng) * forkLen);
        segs.push([fx, fy, tex, tey]);
    }
    return segs;
}

function boltDist(gx: number, gy: number, segs: Seg[]): number {
    let dmin = 9;
    for (const s of segs) dmin = Math.min(dmin, distSeg(gx, gy, s[0], s[1], s[2], s[3]));
    return dmin;
}

/**
 * Crackling plasma orb on a compact grid: a bright Pulse core, a few flickering
 * 1-dot bolts reaching outward, and a dimmer Pulse halo a cell or two around
 * the hot cores so the orb lights the scene without thickening the lightning.
 */
export function plasmaDots(cfg: Config, easing: Easing): SpecialDot[] {
    const { cols, rows } = cfg;
    const pal = cfg.colors?.length ? cfg.colors : PLASMA_PALETTE.colors;
    const cx = (cols - 1) / 2, cy = (rows - 1) / 2;
    const R = Math.min(cx, cy) - 0.05;
    const colorAt = (gx: number, gy: number) =>
        plasmaAt(pal, Math.min(1, Math.hypot(gx - cx, gy - cy) / Math.max(0.001, R)));

    const heatAt = (gx: number, gy: number, t: number, mode: "tight" | "wide" | "core") => {
        const r = Math.hypot(gx - cx, gy - cy);
        // Halo may reach the corners so the 9×9 reads as a filled orb, not a tiny plus.
        if (r > R + 0.85) return 0;
        const pulse = 0.92 + 0.08 * Math.sin(t * TAU * 2.2);
        let o = 0;
        if (mode === "core") {
            // Hot 3×3 (centre + cardinals + diagonals).
            const coreR = 1.55;
            if (r <= coreR) o = (0.9 + 0.1 * (1 - r / coreR)) * pulse;
            return Math.min(1, o);
        }
        if (mode === "tight") {
            const coreR = 1.55;
            if (r <= coreR) o = Math.max(o, (0.9 + 0.1 * (1 - r / coreR)) * pulse);
        } else {
            const haloR = 3.85;
            if (r <= haloR) o = Math.max(o, 0.95 * pulse * Math.pow(Math.max(0, 1 - r / haloR), 1.15));
        }
        const half = mode === "tight" ? 0.4 : 2.05;
        const visit = (b: Bolt, short: boolean) => {
            const env = boltEnvelope(t, b.t0, b.dur, b.seed);
            if (env < 0.04) return;
            const dmin = boltDist(gx, gy, boltSegments(cx, cy, R, b.ang, b.seed, t, short ? 0 : b.forks, short));
            const w = Math.max(0, 1 - dmin / half);
            if (w <= 0) return;
            if (mode === "tight") o = Math.max(o, (0.9 + 0.1 * w) * (0.88 + 0.12 * env));
            else o = Math.max(o, env * w * w);
        };
        for (const b of PLASMA_BOLTS) visit(b, false);
        for (const a of PLASMA_ARCS) visit(a, true);
        return Math.min(1, o);
    };

    const coreFill = mixHex(pal[0] ?? "#f92edc", "#ffffff", 0.28);
    return haloDots(
        cols,
        rows,
        easing,
        (gx, gy, t) => heatAt(gx, gy, t, "wide"),
        [
            // Clearly visible 2-cell Pulse falloff around the core and bolts.
            { fill: (gx, gy) => darkenHex(colorAt(gx, gy), 0.48), oAt: (f) => Math.max(0, Math.min(0.58, (f - 0.06) / 0.7)) },
            // Tight, nearly full-bright Pulse 3×3 core and 1-dot bolts.
            { fill: (gx, gy) => colorAt(gx, gy), fieldAt: (gx, gy, t) => heatAt(gx, gy, t, "tight"), oAt: (f) => f },
            // Hotter highlight across the 3×3 core.
            { fill: coreFill, fieldAt: (gx, gy, t) => heatAt(gx, gy, t, "core"), oAt: (f) => f },
        ],
        { samples: 48, minOcc: 0.05 },
    );
}

// ---------- Lava lamp ----------
export const LAVA_GLASS = "#3a1020";
export const LAVA_BLOB = "#ff4a12";
export const LAVA_HOT = "#ffb000";
export const LAVA_CORE = "#fff1a0";
export const LAVA_GLOW = "#6a0c08";

export function lavaDots(cfg: Config, easing: Easing): SpecialDot[] {
    const { cols, rows } = cfg;
    const cx = (cols - 1) / 2;
    const blobs = [
        { r: 1.35, xAmp: 0.7, speed: 1, phase: 0.05, sizeW: 0.25 },
        { r: 1.1, xAmp: 0.85, speed: 0.72, phase: 0.45, sizeW: 0.2 },
        { r: 0.95, xAmp: 0.55, speed: 1.15, phase: 0.78, sizeW: 0.18 },
    ];
    const fieldAt = (gx: number, gy: number, t: number) => {
        let field = 0;
        const bot = rows - 1.35;
        const top = 1.35;
        const span = Math.max(1, bot - top);
        for (const b of blobs) {
            const u = ((t * b.speed + b.phase) % 1 + 1) % 1;
            const trip = u < 0.55 ? u / 0.55 : 1 - (u - 0.55) / 0.45;
            const y = bot - trip * span;
            const x = cx + Math.sin((t + b.phase) * TAU) * b.xAmp;
            const rad = b.r * (0.85 + 0.2 * Math.sin((t + b.phase) * TAU * 2));
            const d2 = (gx - x) ** 2 + (gy - y) ** 2;
            field += (rad * rad) / Math.max(0.18, d2);
        }
        return field;
    };
    return haloDots(cols, rows, easing, fieldAt, [
        { fill: LAVA_GLOW, oAt: (f) => Math.max(0, Math.min(0.5, (f - 0.22) / 0.55)) },
        { fill: LAVA_BLOB, oAt: (f) => Math.max(0, Math.min(1, (f - 0.5) / 0.9)) },
        { fill: LAVA_HOT, oAt: (f) => Math.max(0, Math.min(1, (f - 1.05) / 1.0)) },
        { fill: LAVA_CORE, oAt: (f) => Math.max(0, Math.min(1, (f - 1.7) / 1.3)) },
    ], { samples: 40, minOcc: 0.04 });
}

// ---------- AI thinking: 3 pulsing dots on a small 7×5 ----------
export function thinkDots(cfg: Config, easing: Easing): SpecialDot[] {
    const { cols, rows } = cfg;
    const cy = Math.floor(rows / 2);
    const mid = (cols - 1) / 2;
    const xs = [mid - 2, mid, mid + 2].map((v) => Math.round(v));
    const out: SpecialDot[] = [];
    xs.forEach((gx, i) => {
        if (gx < 0 || gx >= cols || cy < 0 || cy >= rows) return;
        const oAt = (t: number) => {
            const u = ((t - i / 3) % 1 + 1) % 1;
            return 0.2 + 0.8 * (0.5 + 0.5 * Math.cos(u * TAU));
        };
        out.push({ gx, gy: cy, fill: cfg.colors[0] ?? "#e8e8ee", overlay: true, p: 0, stops: sampleCurve(oAt, easing, 24) });
    });
    return out;
}

// ---------- Upload: a tray fills, then morphs into a check ----------
function inUploadBox(gx: number, gy: number, cols: number, rows: number): { outline: boolean; inside: boolean; fy: number } {
    const w = Math.min(cols, 9) - 2;
    const h = Math.min(rows, 9) - 2;
    const x0 = Math.floor((cols - w) / 2);
    const y0 = Math.floor((rows - h) / 2);
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    const inRect = gx >= x0 && gx <= x1 && gy >= y0 && gy <= y1;
    const outline = inRect && (gx === x0 || gx === x1 || gy === y0 || gy === y1);
    const inside = gx > x0 && gx < x1 && gy > y0 && gy < y1;
    const fy = inside ? 1 - (gy - y0 - 1) / Math.max(1, y1 - y0 - 2) : 0; // 1 at top
    return { outline, inside, fy };
}

function inCheck(gx: number, gy: number, cols: number, rows: number): boolean {
    // 9×9-style check, centred: stem down-right, then up-right.
    const cx = (cols - 1) / 2, cy = (rows - 1) / 2;
    const x = gx - cx, y = gy - cy;
    // left stem (\, from mid-left to lower mid) and right arm (/ to upper right)
    const stem = Math.abs(y - x - 1) <= 0.55 && x >= -2.2 && x <= 0.2 && y >= -0.2 && y <= 1.7;
    const arm = Math.abs(y + x - 0.2) <= 0.55 && x >= -0.2 && x <= 2.4 && y <= 1.2 && y >= -2.2;
    return stem || arm;
}

export function uploadDots(cfg: Config, easing: Easing): SpecialDot[] {
    const { cols, rows } = cfg;
    const on = cfg.colors[0] ?? "#c8f000";
    const out: SpecialDot[] = [];
    for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
            const box = inUploadBox(gx, gy, cols, rows);
            const check = inCheck(gx, gy, cols, rows);
            if (!box.outline && !box.inside && !check) continue;
            const oAt = (t: number) => {
                const fillAmt = t < 0.62 ? Math.min(1, t / 0.5) : 1;
                const checkAmt = t < 0.62 ? 0 : Math.min(1, (t - 0.62) / 0.2);
                const boxAmt = t < 0.7 ? 1 : Math.max(0, 1 - (t - 0.7) / 0.16);
                let o = 0;
                if (box.outline) o = Math.max(o, boxAmt);
                if (box.inside) {
                    // fy is 1 at the top; fill rises from the bottom, then fades as the check appears.
                    const filled = 1 - box.fy <= fillAmt + 0.05;
                    o = Math.max(o, filled ? (1 - checkAmt) * boxAmt : 0);
                }
                if (check) o = Math.max(o, checkAmt);
                return o;
            };
            out.push({ gx, gy, fill: on, overlay: true, p: 0, stops: sampleCurve(oAt, easing, 36) });
        }
    }
    return out;
}

// ---------- UFO: 9×9 saucer, L→R rim sweep, cone beam glow (t380u) ----------

const UFO_SWEEP_COLORS = [UFO_LIME, UFO_BLUE, UFO_MAGENTA];
/** All seven rim cells, leftmost to rightmost, colors cycling lime / cyan / magenta. */
const UFO_LIGHTS: { gx: number; gy: number; fill: string }[] = [1, 2, 3, 4, 5, 6, 7].map((gx, i) => ({
    gx,
    gy: 3,
    fill: UFO_SWEEP_COLORS[i % 3],
}));

const ufoTip = (gx: number, gy: number) => gx === 4 && gy === 1;
const ufoWindow = (gx: number, gy: number) => gx === 4 && gy === 2;
const ufoDome = (gx: number, gy: number) => gy === 2 && gx >= 3 && gx <= 5 && !ufoWindow(gx, gy);
const ufoRim = (gx: number, gy: number) => gy === 3 && gx >= 1 && gx <= 7;
const ufoBelly = (gx: number, gy: number) => gy === 4 && gx >= 2 && gx <= 6;
const ufoBeamCore = (gx: number, gy: number) => gx === 4 && gy >= 6 && gy <= 8;

/** Head travels left → right across the 7 rim lights, three sweeps per loop. */
const ufoSweepHead = (t: number) => {
    const n = UFO_LIGHTS.length;
    return (((t * 3) % 1) + 1) % 1 * n;
};

/** Short fading trail behind the head; unlit dots stay off so the sweep reads clearly. */
const ufoLightOcc = (i: number, t: number) => {
    const n = UFO_LIGHTS.length;
    const head = ufoSweepHead(t);
    const d = (head - i + n) % n;
    if (d > 2.05) return 0;
    const o = Math.max(0, 1 - d / 1.85);
    return Math.min(1, o * o * 0.2 + o * 0.8);
};

/** Core column is mostly on, with a gentle flicker. Separated from the hull by an empty row. */
const ufoBeamCoreOn = (gx: number, gy: number, t: number, seed: number) => {
    if (!ufoBeamCore(gx, gy)) return 0;
    const u = Math.sin(t * 12 + gy * 1.8 + hash(seed, gx, gy) * 3) * 0.5 + 0.5;
    return 0.72 + 0.28 * u;
};

/** Cone of light below the hull: strongest on the center column, widening and fading downward. */
const ufoBeamField = (gx: number, gy: number, t: number, seed: number) => {
    if (gy < 5.55) return 0;
    const depth = gy - 5;
    const half = 0.35 + depth * 0.5;
    const dx = Math.abs(gx - 4);
    if (dx > half + 0.25) return 0;
    const edge = Math.max(0, 1 - Math.max(0, dx - 0.12) / (half + 0.08));
    const fade = Math.max(0, 1 - (depth - 1) / 3.15);
    const flick = 0.8 + 0.2 * Math.sin(t * 12 + gy * 1.9 + hash(seed, gx, 0) * 2);
    return fade * edge * edge * flick;
};

const ufoNearestLight = (gx: number, gy: number) => {
    let best = UFO_LIGHTS[0], bd = 99;
    for (const L of UFO_LIGHTS) {
        const d = Math.hypot(gx - L.gx, gy - L.gy);
        if (d < bd) { bd = d; best = L; }
    }
    return best;
};

export function ufoDots(cfg: Config, easing: Easing): SpecialDot[] {
    const { cols, rows, seed } = cfg;
    const solid = sampleCurve(() => 1, easing, 2);
    const dots: SpecialDot[] = [];
    const add = (gx: number, gy: number, fill: string, oAt: (t: number) => number, overlay = false) => {
        const stops = sampleCurve(oAt, easing, 36);
        if (!stops.some((st) => st.o > 0.04)) return;
        dots.push({ gx, gy, fill, overlay, p: 0, stops });
    };

    for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
            if (ufoTip(gx, gy) || ufoDome(gx, gy)) dots.push({ gx, gy, fill: UFO_DOME, overlay: false, p: 0, stops: solid });
            else if (ufoWindow(gx, gy)) dots.push({ gx, gy, fill: UFO_WINDOW, overlay: false, p: 0, stops: solid });
            else if (ufoRim(gx, gy) || ufoBelly(gx, gy)) dots.push({ gx, gy, fill: UFO_HULL, overlay: false, p: 0, stops: solid });
            for (let i = 0; i < UFO_LIGHTS.length; i++) {
                const L = UFO_LIGHTS[i];
                if (gx === L.gx && gy === L.gy) add(gx, gy, L.fill, (t) => ufoLightOcc(i, t), true);
            }
            add(gx, gy, UFO_BEAM, (t) => ufoBeamCoreOn(gx, gy, t, seed), true);
        }
    }

    const lightField = (gx: number, gy: number, t: number) => {
        let f = 0;
        for (let i = 0; i < UFO_LIGHTS.length; i++) {
            const L = UFO_LIGHTS[i];
            const d = Math.hypot(gx - L.gx, gy - L.gy);
            f = Math.max(f, ufoLightOcc(i, t) * Math.max(0, 1 - d / 1.7) ** 2);
        }
        return f;
    };
    const domeField = (gx: number, gy: number, _t: number) => {
        const d = Math.min(Math.hypot(gx - 4, gy - 2), Math.hypot(gx - 4, gy - 1) * 1.08);
        return Math.max(0, 1 - d / 1.45) ** 2;
    };
    const beamField = (gx: number, gy: number, t: number) => ufoBeamField(gx, gy, t, seed);

    const halo = haloDots(cols, rows, easing, lightField, [
        {
            fill: (gx, gy) => darkenHex(ufoNearestLight(gx, gy).fill, 0.22),
            oAt: (f) => (f > 0.12 ? Math.min(0.4, ((f - 0.12) / 0.7) * 0.4) : 0),
        },
        {
            fill: (gx, gy) => ufoNearestLight(gx, gy).fill,
            oAt: (f) => (f > 0.32 ? Math.min(0.58, ((f - 0.32) / 0.5) * 0.58) : 0),
        },
        {
            fieldAt: domeField,
            fill: "#8ee8dc",
            oAt: (f) => (f > 0.22 ? Math.min(0.3, ((f - 0.22) / 0.6) * 0.3) : 0),
        },
        {
            fieldAt: beamField,
            fill: darkenHex(UFO_BEAM, 0.28),
            oAt: (f) => (f > 0.1 ? Math.min(0.42, ((f - 0.1) / 0.7) * 0.42) : 0),
        },
        {
            fieldAt: beamField,
            fill: UFO_BEAM,
            oAt: (f) => (f > 0.28 ? Math.min(0.5, ((f - 0.28) / 0.55) * 0.5) : 0),
        },
    ], { samples: 36, minOcc: 0.08 });

    return [...dots, ...halo];
}

// ---------- Batteries: 9×9 horizontal cell, 2-dot terminal, energy contained inside (t391u–t396u) ----------

export type BatteryGeom = {
    cols: number;
    rows: number;
    bodyX0: number;
    bodyX1: number;
    bodyY0: number;
    bodyY1: number;
    nubY0: number;
    nubY1: number;
    nubX0: number;
    nubX1: number;
    inX0: number;
    inX1: number;
    inY0: number;
    inY1: number;
    inCols: number;
    inRows: number;
};

/** Horizontal 6×4 body and a 2-dot terminal on the right. Centered on the grid,
 *  including the nub. A 4-tall body can't sit on the exact middle of 9 rows, so
 *  the leftover row goes below (body rows 2–5 on a 9×9). The 2-dot nub lines up
 *  with the 2-tall interior. */
export function batteryGeom(cols: number, rows: number): BatteryGeom {
    const bodyW = Math.min(6, Math.max(4, cols - 3));
    const bodyH = Math.min(4, Math.max(3, rows - 4));
    const nubH = Math.min(2, Math.max(1, bodyH - 2));
    const totalW = bodyW + 1;
    const bodyX0 = Math.floor((cols - totalW) / 2);
    const bodyX1 = bodyX0 + bodyW - 1;
    // Odd leftover rows go below so the battery sits as close to center as it can.
    const bodyY0 = Math.floor((rows - bodyH) / 2);
    const bodyY1 = bodyY0 + bodyH - 1;
    const nubX0 = Math.min(cols - 1, bodyX1 + 1);
    const nubX1 = nubX0;
    const nubY0 = bodyY0 + Math.floor((bodyH - nubH) / 2);
    const nubY1 = nubY0 + nubH - 1;
    const inX0 = bodyX0 + 1;
    const inX1 = bodyX1 - 1;
    const inY0 = bodyY0 + 1;
    const inY1 = bodyY1 - 1;
    return {
        cols, rows, bodyX0, bodyX1, bodyY0, bodyY1, nubY0, nubY1, nubX0, nubX1,
        inX0, inX1, inY0, inY1, inCols: inX1 - inX0 + 1, inRows: inY1 - inY0 + 1,
    };
}

export const isBatteryNub = (g: BatteryGeom, gx: number, gy: number) =>
    gy >= g.nubY0 && gy <= g.nubY1 && gx >= g.nubX0 && gx <= g.nubX1;

export const isBatteryOutline = (g: BatteryGeom, gx: number, gy: number) => {
    if (isBatteryNub(g, gx, gy)) return true;
    if (gx < g.bodyX0 || gx > g.bodyX1 || gy < g.bodyY0 || gy > g.bodyY1) return false;
    return gx === g.bodyX0 || gx === g.bodyX1 || gy === g.bodyY0 || gy === g.bodyY1;
};

export const isBatteryInterior = (g: BatteryGeom, gx: number, gy: number) =>
    gx >= g.inX0 && gx <= g.inX1 && gy >= g.inY0 && gy <= g.inY1;

const FILL_END = 0.52;

/** Left-to-right fill by columns, then a held energy wave through the charged cells. */
export function batteryFillOcc(g: BatteryGeom, gx: number, gy: number, t: number): number {
    if (!isBatteryInterior(g, gx, gy)) return 0;
    const colFromLeft = gx - g.inX0;
    const filledTo = t >= FILL_END ? g.inCols : (t / FILL_END) * g.inCols;
    if (colFromLeft >= filledTo - 0.02) return 0;
    const travel = t >= FILL_END ? (t - FILL_END) / Math.max(1e-6, 1 - FILL_END) : t / FILL_END;
    const cycles = t >= FILL_END ? 4 : 2;
    const wave = 0.5 + 0.5 * Math.sin(travel * Math.PI * cycles - colFromLeft * 0.85);
    const base = t >= FILL_END ? 0.78 : 0.88;
    const amp = t >= FILL_END ? 0.22 : 0.12;
    return base + amp * wave;
}

/** Leftmost interior column, 1 wide × the full interior height (2 dots on 9×9). */
export const isBatteryBlink = (g: BatteryGeom, gx: number, gy: number) =>
    isBatteryInterior(g, gx, gy) && gx === g.inX0;

/** Two on/off blinks per loop, slightly longer on than off so the low cell reads. */
export function batteryBlinkOcc(t: number): number {
    const u = ((t * 2) % 1 + 1) % 1;
    return u < 0.5 ? 1 : 0;
}

/** Brief hot flashes on already-charged interior cells. Never leaves the well. */
export function batterySparkleOcc(g: BatteryGeom, gx: number, gy: number, t: number, seed: number): number {
    if (!isBatteryInterior(g, gx, gy)) return 0;
    if (batteryFillOcc(g, gx, gy, t) < 0.7) return 0;
    const phase = hash(seed, gx + 3, gy + 11);
    const u = (((t * 3.1 + phase) % 1) + 1) % 1;
    if (u > 0.16) return 0;
    const pulse = Math.sin((u / 0.16) * Math.PI);
    return pulse * pulse;
}

function fillField(g: BatteryGeom, gx: number, gy: number, t: number) {
    if (!isBatteryInterior(g, gx, gy)) return 0;
    let h = 0;
    for (let y = g.inY0; y <= g.inY1; y++) {
        for (let x = g.inX0; x <= g.inX1; x++) {
            const o = Math.max(batteryFillOcc(g, x, y, t), batterySparkleOcc(g, x, y, t, 7));
            if (o <= 0) continue;
            const d = Math.hypot(gx - x, gy - y);
            h = Math.max(h, o * Math.max(0, 1 - d / 1.25) ** 2);
        }
    }
    return h;
}

function blinkField(g: BatteryGeom, gx: number, gy: number, t: number) {
    if (!isBatteryInterior(g, gx, gy)) return 0;
    const o = batteryBlinkOcc(t);
    let d = Infinity;
    for (let y = g.inY0; y <= g.inY1; y++) {
        d = Math.min(d, Math.hypot(gx - g.inX0, gy - y));
    }
    return o * Math.max(0, 1 - d / 1.45) ** 2;
}

function batteryDots(cfg: Config, easing: Easing, kind: "full" | "low"): SpecialDot[] {
    const g = batteryGeom(cfg.cols, cfg.rows);
    const solid = sampleCurve(() => 1, easing, 2);
    const dots: SpecialDot[] = [];
    const add = (gx: number, gy: number, fill: string, oAt: (t: number) => number, overlay = false) => {
        const stops = sampleCurve(oAt, easing, 48);
        if (!stops.some((st) => st.o > 0.05)) return;
        dots.push({ gx, gy, fill, overlay, p: 0, stops });
    };

    const seed = cfg.seed;
    const caseFill = BATTERY_CASE;
    const energy = kind === "full" ? BATTERY_GREEN : BATTERY_RED;
    const energyHot = kind === "full" ? BATTERY_GREEN_HOT : BATTERY_RED_HOT;
    for (let gy = 0; gy < g.rows; gy++) {
        for (let gx = 0; gx < g.cols; gx++) {
            if (isBatteryOutline(g, gx, gy)) dots.push({ gx, gy, fill: caseFill, overlay: false, p: 0, stops: solid });
            if (kind === "full" && isBatteryInterior(g, gx, gy)) {
                add(gx, gy, energy, (t) => batteryFillOcc(g, gx, gy, t));
                add(gx, gy, energyHot, (t) => batterySparkleOcc(g, gx, gy, t, seed), true);
            }
            if (kind === "low" && isBatteryBlink(g, gx, gy)) {
                add(gx, gy, energy, (t) => batteryBlinkOcc(t));
            }
        }
    }

    const fieldAt = (gx: number, gy: number, t: number) =>
        kind === "full" ? fillField(g, gx, gy, t) : blinkField(g, gx, gy, t);

    const haloSrc = kind === "full" ? haloDots(g.cols, g.rows, easing, fieldAt, [
        {
            fill: darkenHex(energy, 0.22),
            oAt: (f) => (f > 0.3 ? Math.min(0.28, ((f - 0.3) / 0.55) * 0.28) : 0),
        },
        {
            fill: energyHot,
            oAt: (f) => (f > 0.5 ? Math.min(0.36, ((f - 0.5) / 0.45) * 0.36) : 0),
        },
    ], { samples: 40, minOcc: 0.1 }) : haloDots(g.cols, g.rows, easing, fieldAt, [
        {
            fill: darkenHex(energy, 0.12),
            oAt: (f) => (f > 0.2 ? Math.min(0.4, ((f - 0.2) / 0.55) * 0.4) : 0),
        },
        {
            fill: energyHot,
            oAt: (f) => (f > 0.35 ? Math.min(0.5, ((f - 0.35) / 0.5) * 0.5) : 0),
        },
    ], { samples: 40, minOcc: 0.08 });

    // Soft shader glow may bloom through the case, but no extra lit dots outside the well.
    const halo = haloSrc.filter((d) => isBatteryInterior(g, d.gx, d.gy));
    return [...dots, ...halo];
}

export const batteryFullDots = (cfg: Config, easing: Easing) => batteryDots(cfg, easing, "full");
export const batteryLowDots = (cfg: Config, easing: Easing) => batteryDots(cfg, easing, "low");

// ---------- Subway: 33×7 two-car NYC train, empty → pass-by → empty (t402u) ----------

export const SUBWAY_CAR_W = 15;
export const SUBWAY_GAP = 1;
export const SUBWAY_TRAIN_W = SUBWAY_CAR_W * 2 + SUBWAY_GAP;
export const SUBWAY_HOLD = 0.06;

/** Leftmost sprite column in grid space. Fully off-screen at both ends of the loop. */
export function subwayTrainLeft(t: number, cols: number): number {
    const W = SUBWAY_TRAIN_W;
    let u = t % 1;
    if (u < 0) u += 1;
    if (u <= SUBWAY_HOLD || u >= 1 - 1e-12) return -W;
    if (u >= 1 - SUBWAY_HOLD) return cols;
    const s = (u - SUBWAY_HOLD) / (1 - 2 * SUBWAY_HOLD);
    return -W + s * (cols + W);
}

const DOORS = [3, 8, 12];
const TRUCKS = [2, 3, 7, 8, 11, 12];

/** Sprite pixel at (sx, sy). sx 0 is the trailing taillight, sx 30 is the lead nose. */
export function subwayPixel(sx: number, sy: number): string | null {
    if (sy < 0 || sy > 6) return null;
    if (sx === SUBWAY_CAR_W) {
        // Coupler gap: a short bar on the belly only, so the stripe stays broken.
        if (sy === 5) return SUBWAY_COUPLER;
        return null;
    }
    let rel: number;
    let role: "trail" | "lead";
    if (sx >= 0 && sx < SUBWAY_CAR_W) {
        rel = sx;
        role = "trail";
    } else if (sx > SUBWAY_CAR_W && sx < SUBWAY_TRAIN_W) {
        rel = sx - (SUBWAY_CAR_W + SUBWAY_GAP);
        role = "lead";
    } else {
        return null;
    }

    const isDoor = DOORS.includes(rel);
    const isEndRear = role === "trail" && rel === 0;
    const isEndNose = role === "lead" && rel === SUBWAY_CAR_W - 1;
    const isEnd = isEndRear || isEndNose;
    const isCab = (role === "lead" && rel === SUBWAY_CAR_W - 2) || (role === "trail" && rel === 1);

    if (sy === 6) return TRUCKS.includes(rel) && !isEnd ? SUBWAY_WHEEL : null;

    if (isEndNose) {
        if (sy === 0) return null; // slight front taper
        if (sy === 1) return SUBWAY_STRIPE; // route bullet on the nose
        if (sy === 2 || sy === 3) return SUBWAY_LIGHT;
        return SUBWAY_NOSE;
    }
    if (isEndRear) {
        if (sy === 0) return null;
        if (sy === 2 || sy === 3) return SUBWAY_TAIL;
        return SUBWAY_NOSE;
    }

    if (sy === 0) return SUBWAY_ROOF;
    if (isDoor) {
        if (sy === 2 || sy === 3) return SUBWAY_FRAME; // door glass slit
        return SUBWAY_DOOR;
    }
    if (sy === 1) return SUBWAY_HIGH;
    if (sy === 2 || sy === 3) return isCab ? SUBWAY_FRAME : SUBWAY_WINDOW;
    if (sy === 4) return SUBWAY_STRIPE;
    if (sy === 5) return SUBWAY_LOW;
    return SUBWAY_MID;
}

function subwayCoverage(gx: number, gy: number, t: number, cols: number, fill: string): number {
    const left = subwayTrainLeft(t, cols);
    const sx = gx - left;
    let o = 0;
    const a = Math.floor(sx - 1);
    const b = Math.ceil(sx + 1);
    for (let s = a; s <= b; s++) {
        if (subwayPixel(s, gy) !== fill) continue;
        const d = Math.abs(s - sx);
        const cov = d <= 0.5 ? 1 : d < 1 ? (1 - d) / 0.5 : 0;
        if (cov > o) o = cov;
    }
    return o;
}

const SUBWAY_FILLS = [
    SUBWAY_ROOF, SUBWAY_HIGH, SUBWAY_MID, SUBWAY_LOW, SUBWAY_DOOR, SUBWAY_FRAME,
    SUBWAY_WINDOW, SUBWAY_STRIPE, SUBWAY_NOSE, SUBWAY_LIGHT, SUBWAY_TAIL,
    SUBWAY_COUPLER, SUBWAY_WHEEL,
];

export function subwayDots(cfg: Config, easing: Easing): SpecialDot[] {
    const { cols, rows } = cfg;
    const dots: SpecialDot[] = [];
    for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
            for (const fill of SUBWAY_FILLS) {
                const stops = sampleCurve((t) => subwayCoverage(gx, gy, t, cols, fill), easing, 144);
                if (!stops.some((st) => st.o > 0.04)) continue;
                dots.push({ gx, gy, fill, overlay: false, p: 0, stops, emissive: fill === SUBWAY_WINDOW });
            }
        }
    }
    return dots;
}

// ---------- Agent thinking orb: swirling violet/blue/cyan sphere with a hot core and a breathing pulse ----------
/** Brightness, hue mix (violet/blue/cyan weights) and hot-core level for one orb cell at loop time t. */
export function orbSample(gx: number, gy: number, t: number, cols: number, rows: number) {
    const cx = (cols - 1) / 2, cy = (rows - 1) / 2;
    const R0 = Math.min(cols, rows) / 2 - 0.9;
    const breath = Math.sin(t * TAU); // one breath per loop
    const R = R0 * (0.94 + 0.06 * breath);
    const dx = gx - cx, dy = gy - cy;
    const r = Math.hypot(dx, dy);
    const edge = Math.max(0, Math.min(1, (R - r) / 1.4 + 0.5)); // soft rim: darker edge dots
    const inner = Math.max(0, 1 - r / Math.max(0.001, R));
    const B = edge * (0.42 + 0.58 * Math.pow(inner, 0.55)) * (0.86 + 0.14 * breath);
    // Two-armed swirl rotating once per loop, twisted with radius.
    const th = Math.atan2(dy, dx);
    let h = (2 * th / TAU + 0.55 * (r / Math.max(1, R0)) - t) % 1;
    if (h < 0) h += 1;
    // Ping-pong violet → blue → cyan → blue → violet, so the swirl never has a hard cyan/violet seam.
    const q = 2 * (1 - Math.abs(2 * h - 1)); // 0..2
    const sm = (x: number) => x * x * (3 - 2 * x);
    const blue = sm(Math.min(1, q)), cyan = sm(Math.max(0, q - 1));
    // Hot core drifts on a small circle and swells with the breath.
    const hx = cx + 1.1 * Math.cos(t * TAU), hy = cy - 0.9 + 0.8 * Math.sin(t * TAU);
    const hd = Math.hypot(gx - hx, gy - hy);
    const coreR = 3.2 + 0.7 * breath;
    const core = edge * Math.max(0, Math.min(1, 1 - hd / coreR)) ** 0.9 * (0.85 + 0.15 * breath);
    return { B, blue, cyan, core };
}

export function orbDots(cfg: Config, easing: Easing): SpecialDot[] {
    const { cols, rows } = cfg;
    const out: SpecialDot[] = [];
    // Painter-style overlays: violet base, then blue, then cyan, then the hot core on top.
    const layers: { fill: string; oAt: (gx: number, gy: number, t: number) => number }[] = [
        { fill: ORB_VIOLET, oAt: (gx, gy, t) => orbSample(gx, gy, t, cols, rows).B },
        { fill: ORB_BLUE, oAt: (gx, gy, t) => { const o = orbSample(gx, gy, t, cols, rows); return o.B * o.blue; } },
        { fill: ORB_CYAN, oAt: (gx, gy, t) => { const o = orbSample(gx, gy, t, cols, rows); return o.B * o.cyan; } },
        { fill: ORB_CORE, oAt: (gx, gy, t) => orbSample(gx, gy, t, cols, rows).core },
    ];
    for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
            for (const L of layers) {
                const stops = sampleCurve((t) => L.oAt(gx, gy, t), easing, 72);
                if (!stops.some((st) => st.o > 0.04)) continue;
                out.push({ gx, gy, fill: L.fill, overlay: true, p: 0, stops });
            }
        }
    }
    return out;
}

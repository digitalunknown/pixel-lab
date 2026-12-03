import type { Config, Easing, Stop } from "./types";
import type { SpecialDot } from "./special";
import { hash } from "./rand";
import { GRADIENT_PRESETS } from "./gradients";

const r3 = (n: number) => Math.round(n * 1000) / 1000;

const sampleCurve = (oAt: (t: number) => number, easing: Easing, n = 48): Stop[] => {
    const stops: Stop[] = [];
    for (let i = 0; i <= n; i++) {
        const t = r3(i / n);
        let o = oAt(t);
        if (easing === "steps") o = Math.round(o * 3) / 3;
        stops.push({ t, o: r3(Math.min(1, Math.max(0, o))) });
    }
    stops[0] = { t: 0, o: r3(oAt(0)) };
    stops[stops.length - 1] = { t: 1, o: r3(oAt(1)) };
    return stops;
};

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
    const cx = (cols - 1) / 2, cy = (rows - 1) / 2 + 0.2;
    const dx = gx - cx, dy = gy - cy;
    const r = Math.hypot(dx, dy);
    const discR = Math.min(cols, rows) * 0.22;
    if (r <= discR + 0.15) return 1;
    // 8 rays
    const ang = Math.atan2(dy, dx);
    const ray = Math.round(ang / (Math.PI / 4));
    const a0 = ray * (Math.PI / 4);
    let da = ang - a0;
    while (da > Math.PI) da -= TAU;
    while (da < -Math.PI) da += TAU;
    const along = r;
    if (Math.abs(da) < 0.22 && along > discR + 0.4 && along < discR + Math.min(cols, rows) * 0.32) return 1;
    return 0;
}

function inCloud(gx: number, gy: number, cols: number, rows: number): number {
    const cx = (cols - 1) / 2;
    const top = rows * 0.28;
    // three overlapping puffs
    const puffs: Array<[number, number, number]> = [
        [cx - cols * 0.22, top, Math.max(1.4, cols * 0.16)],
        [cx, top - 0.4, Math.max(1.6, cols * 0.2)],
        [cx + cols * 0.22, top, Math.max(1.4, cols * 0.16)],
    ];
    for (const [px, py, pr] of puffs) if (Math.hypot(gx - px, gy - py) <= pr + 0.15) return 1;
    return 0;
}

function inRain(gx: number, gy: number, _cols: number, rows: number, t: number): number {
    const cloudBottom = rows * 0.42;
    if (gy < cloudBottom) return 0;
    const col = gx;
    const speed = 1.6;
    const phase = hash(col, 3, 1);
    const u = (gy / rows + t * speed + phase) % 1;
    const drop = u < 0.22 && (col + Math.floor(t * 8 + phase * 10)) % 2 === 0;
    return drop ? 1 : 0;
}

function inSnow(gx: number, gy: number, _cols: number, rows: number, t: number): number {
    const cloudBottom = rows * 0.4;
    if (gy < cloudBottom - 0.2) return 0;
    const phase = hash(gx, gy, 7);
    const uy = (gy / rows * 0.85 + t * 0.7 + phase) % 1;
    // sparse flakes on a staggered lattice
    const lat = (gx + Math.floor((gy + t * 6 + phase * 4))) % 3 === 0 && uy < 0.35;
    return lat ? 1 : 0;
}

export function weatherDots(cfg: Config, easing: Easing): SpecialDot[] {
    const { cols, rows } = cfg;
    const out: SpecialDot[] = [];
    const push = (gx: number, gy: number, fill: string, oAt: (t: number) => number) => {
        out.push({ gx, gy, fill, overlay: true, p: 0, stops: sampleCurve(oAt, easing, 36) });
    };
    for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
            const sun = inSun(gx, gy, cols, rows);
            const cloud = inCloud(gx, gy, cols, rows);
            const isRay = sun && !((Math.hypot(gx - (cols - 1) / 2, gy - (rows - 1) / 2) ) <= Math.min(cols, rows) * 0.22 + 0.15);
            if (sun) {
                push(gx, gy, isRay ? SUN_RAY : SUN, (t) => sun * chapterWeight(t, 0));
            }
            if (cloud) {
                push(gx, gy, CLOUD, (t) => cloud * Math.max(chapterWeight(t, 1), chapterWeight(t, 2)));
            }
            // rain and snow are time-varying per cell
            push(gx, gy, RAIN, (t) => inRain(gx, gy, cols, rows, t) * chapterWeight(t, 1));
            push(gx, gy, SNOW, (t) => inSnow(gx, gy, cols, rows, t) * chapterWeight(t, 2));
        }
    }
    return out.filter((d) => d.stops.some((s) => s.o > 0.05));
}

// ---------- Plasma orb ----------
/** Builder "Pulse" palette: hot pink core → violet mid → electric blue tips. */
export const PLASMA_PALETTE = GRADIENT_PRESETS.find((g) => g.id === "pulse")!;

const mixHex = (a: string, b: string, t: number) => {
    const hx = (c: string): [number, number, number] => {
        const m = /^#?([0-9a-f]{6})$/i.exec(c.trim());
        if (!m) return [255, 255, 255];
        const v = parseInt(m[1], 16);
        return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
    };
    const A = hx(a), B = hx(b);
    const M = A.map((v, i) => Math.round(v + (B[i] - v) * t));
    return "#" + M.map((v) => v.toString(16).padStart(2, "0")).join("");
};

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
    { t0: 0.00, dur: 0.22, ang: 0.35, seed: 11, forks: 2 },
    { t0: 0.08, dur: 0.16, ang: 2.15, seed: 23, forks: 1 },
    { t0: 0.14, dur: 0.20, ang: 4.05, seed: 37, forks: 2 },
    { t0: 0.22, dur: 0.13, ang: 5.40, seed: 41, forks: 1 },
    { t0: 0.28, dur: 0.24, ang: 1.10, seed: 53, forks: 2 },
    { t0: 0.36, dur: 0.15, ang: 3.30, seed: 67, forks: 1 },
    { t0: 0.42, dur: 0.18, ang: 5.90, seed: 71, forks: 2 },
    { t0: 0.51, dur: 0.21, ang: 2.70, seed: 83, forks: 1 },
    { t0: 0.58, dur: 0.14, ang: 0.80, seed: 97, forks: 1 },
    { t0: 0.64, dur: 0.23, ang: 4.60, seed: 13, forks: 2 },
    { t0: 0.73, dur: 0.17, ang: 1.85, seed: 29, forks: 1 },
    { t0: 0.79, dur: 0.19, ang: 3.85, seed: 47, forks: 2 },
    { t0: 0.86, dur: 0.15, ang: 0.10, seed: 59, forks: 1 },
    { t0: 0.92, dur: 0.22, ang: 2.40, seed: 73, forks: 2 },
];

const PLASMA_ARCS: Bolt[] = [
    { t0: 0.05, dur: 0.07, ang: 1.45, seed: 101, forks: 0 },
    { t0: 0.19, dur: 0.06, ang: 3.05, seed: 103, forks: 0 },
    { t0: 0.33, dur: 0.08, ang: 5.15, seed: 107, forks: 0 },
    { t0: 0.47, dur: 0.06, ang: 0.55, seed: 109, forks: 0 },
    { t0: 0.61, dur: 0.07, ang: 2.95, seed: 113, forks: 0 },
    { t0: 0.77, dur: 0.06, ang: 4.85, seed: 127, forks: 0 },
    { t0: 0.89, dur: 0.08, ang: 1.05, seed: 131, forks: 0 },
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
    const hop = Math.floor(t * 14 + seed * 3);
    const endAng = ang + (hash(hop, seed, 1) - 0.5) * (short ? 0.55 : 1.05);
    const endR = R * (short ? 0.72 + 0.2 * hash(hop, seed, 2) : 0.88 + 0.12 * hash(hop, seed, 2));
    const startR = R * (short ? 0.42 : 0.12);
    let sx = cx + Math.cos(ang) * startR;
    let sy = cy + Math.sin(ang) * startR;
    let ex = cx + Math.cos(endAng) * endR;
    let ey = cy + Math.sin(endAng) * endR;
    [sx, sy] = clampInOrb(cx, cy, R, sx, sy);
    [ex, ey] = clampInOrb(cx, cy, R, ex, ey);
    const nMid = short ? 1 : 3;
    const pts: [number, number][] = [[sx, sy]];
    for (let i = 1; i <= nMid; i++) {
        const u = i / (nMid + 1);
        let x = sx + (ex - sx) * u;
        let y = sy + (ey - sy) * u;
        const px = -(ey - sy), py = ex - sx;
        const plen = Math.hypot(px, py) || 1;
        const amp = R * (short ? 0.14 : 0.28) * (0.45 + 0.55 * Math.sin(u * Math.PI));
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
        const forkLen = R * (0.32 + 0.28 * hash(hop, seed, 30 + f));
        let [tex, tey] = clampInOrb(cx, cy, R, fx + Math.cos(forkAng) * forkLen, fy + Math.sin(forkAng) * forkLen);
        let mx = (fx + tex) / 2, my = (fy + tey) / 2;
        const fpx = -(tey - fy), fpy = tex - fx;
        const fl = Math.hypot(fpx, fpy) || 1;
        const fj = (hash(hop, seed, 40 + f) - 0.5) * R * 0.2;
        [mx, my] = clampInOrb(cx, cy, R * 0.98, mx + (fpx / fl) * fj, my + (fpy / fl) * fj);
        segs.push([fx, fy, mx, my], [mx, my, tex, tey]);
    }
    return segs;
}

function lineOcc(gx: number, gy: number, segs: Seg[], R: number, r: number, env: number, fat: number): number {
    if (env < 0.04 || !segs.length) return 0;
    let dmin = 9;
    for (const s of segs) dmin = Math.min(dmin, distSeg(gx, gy, s[0], s[1], s[2], s[3]));
    // Keep tendrils nearly full-bright all the way to the tip; only the very
    // edge of the stroke falls off, and even that stays well above a dim smear.
    const width = fat * (0.74 - 0.06 * Math.min(1, r / Math.max(0.001, R)));
    const spine = Math.max(0, 1 - dmin / Math.max(0.22, width));
    if (spine <= 0 || env <= 0.04) return 0;
    const held = 0.88 + 0.12 * env;
    return (0.9 + 0.1 * spine) * held;
}

/**
 * Crackling plasma orb: a bright core, jagged branching tendrils whose tips jump,
 * short-lived arcs, and a faint glass rim. Colour follows the baked Pulse gradient
 * from the core (pink) out to the tip (electric blue).
 */
export function plasmaDots(cfg: Config, easing: Easing): SpecialDot[] {
    const { cols, rows } = cfg;
    const pal = cfg.colors?.length ? cfg.colors : PLASMA_PALETTE.colors;
    const cx = (cols - 1) / 2, cy = (rows - 1) / 2;
    const R = Math.min(cx, cy) - 0.05;
    const out: SpecialDot[] = [];
    for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
            const dx = gx - cx, dy = gy - cy;
            const r = Math.hypot(dx, dy);
            if (r > R + 0.35) continue;
            const oAt = (t: number) => {
                let o = 0;
                const coreR = R * 0.26;
                if (r <= coreR) {
                    const fall = 1 - r / coreR;
                    const pulse = 0.92 + 0.08 * Math.sin(t * TAU * 2.2);
                    o = Math.max(o, (0.9 + 0.1 * fall) * pulse);
                }
                // Thinner, modestly brighter glass — visible, but always under the bolts.
                if (Math.abs(r - R) <= 0.4 && r <= R + 0.12) o = Math.max(o, 0.45);
                for (const b of PLASMA_BOLTS) {
                    const env = boltEnvelope(t, b.t0, b.dur, b.seed);
                    if (env < 0.04) continue;
                    o = Math.max(o, lineOcc(gx, gy, boltSegments(cx, cy, R, b.ang, b.seed, t, b.forks, false), R, r, env, 1));
                }
                for (const a of PLASMA_ARCS) {
                    const env = boltEnvelope(t, a.t0, a.dur, a.seed);
                    if (env < 0.04) continue;
                    o = Math.max(o, lineOcc(gx, gy, boltSegments(cx, cy, R, a.ang, a.seed, t, 0, true), R, r, env, 0.95));
                }
                return Math.min(1, o);
            };
            // Pulse from core (pink) to tip (electric blue). Occupancy, not a shorter map, keeps tips bright.
            const fill = plasmaAt(pal, Math.min(1, r / Math.max(0.001, R)));
            out.push({ gx, gy, fill, overlay: true, p: 0, stops: sampleCurve(oAt, easing, 48) });
        }
    }
    return out.filter((d) => d.stops.some((s) => s.o > 0.05));
}

// ---------- Lava lamp ----------
export const LAVA_GLASS = "#3a1020";
export const LAVA_BLOB = "#ff4a12";
export const LAVA_HOT = "#ffb000";
export const LAVA_CORE = "#fff1a0";

function lampOutline(gx: number, gy: number, cols: number, rows: number): boolean {
    const cx = (cols - 1) / 2;
    const top = 1;
    const bot = rows - 2;
    // Waisted vase: wider at bottom and top cap, narrower at the neck.
    const u = (gy - top) / Math.max(1, bot - top);
    const half = (cols * 0.28) + Math.pow(u - 0.15, 2) * cols * 0.22 + (u > 0.75 ? (u - 0.75) * cols * 0.2 : 0);
    const dx = Math.abs(gx - cx);
    const inBody = gy >= top && gy <= bot && dx <= half + 0.15;
    const cap = gy <= 1 && dx <= cols * 0.32;
    const base = gy >= rows - 2 && dx <= cols * 0.38;
    // only the silhouette edge + cap + base, not a filled vase (blobs live inside)
    if (cap || base) return true;
    if (!inBody) return false;
    return Math.abs(dx - half) <= 0.7 || gy === top || gy === bot;
}

function insideLamp(gx: number, gy: number, cols: number, rows: number): boolean {
    const cx = (cols - 1) / 2;
    const top = 2;
    const bot = rows - 3;
    if (gy < top || gy > bot) return false;
    const u = (gy - 1) / Math.max(1, rows - 3);
    const half = (cols * 0.26) + Math.pow(u - 0.15, 2) * cols * 0.2 + (u > 0.75 ? (u - 0.75) * cols * 0.18 : 0);
    return Math.abs(gx - cx) <= half - 0.2;
}

export function lavaDots(cfg: Config, easing: Easing): SpecialDot[] {
    const { cols, rows } = cfg;
    const cx = (cols - 1) / 2;
    const blobs = [
        { r: 1.7, xAmp: 0.7, speed: 1, phase: 0.05, sizeW: 0.25 },
        { r: 1.35, xAmp: 0.9, speed: 0.72, phase: 0.45, sizeW: 0.2 },
        { r: 1.15, xAmp: 0.6, speed: 1.15, phase: 0.78, sizeW: 0.18 },
    ];
    const out: SpecialDot[] = [];
    for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
            if (lampOutline(gx, gy, cols, rows)) {
                out.push({ gx, gy, fill: LAVA_GLASS, overlay: false, p: 0, stops: [{ t: 0, o: 1 }, { t: 1, o: 1 }] });
            }
            if (!insideLamp(gx, gy, cols, rows)) continue;
            const oAt = (t: number) => {
                let field = 0;
                const bot = rows - 3;
                const top = 2;
                const span = Math.max(1, bot - top);
                // pooled lava at the base
                const pool = Math.max(0, 1 - (bot - gy) / 1.8);
                field += pool * 1.2;
                for (const b of blobs) {
                    const u = ((t * b.speed + b.phase) % 1 + 1) % 1;
                    // rise and fall: 0 at bottom, 1 at top, bounce
                    const trip = u < 0.55 ? u / 0.55 : 1 - (u - 0.55) / 0.45;
                    const y = bot - trip * span;
                    const x = cx + Math.sin((t + b.phase) * TAU) * b.xAmp;
                    const rad = b.r * (0.85 + 0.2 * Math.sin((t + b.phase) * TAU * 2));
                    const d2 = (gx - x) ** 2 + (gy - y) ** 2;
                    field += (rad * rad) / Math.max(0.15, d2);
                }
                return Math.max(0, Math.min(1, (field - 0.85) / 1.4));
            };
            const heat = 1 - gy / Math.max(1, rows - 1);
            const fill = heat > 0.7 ? LAVA_CORE : heat > 0.4 ? LAVA_HOT : LAVA_BLOB;
            out.push({ gx, gy, fill, overlay: true, p: 0, stops: sampleCurve(oAt, easing, 40) });
        }
    }
    return out;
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

import type { Config, Easing, Stop } from "./types";
import type { SpecialDot } from "./special";
import { hash } from "./rand";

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
export const PLASMA_CORE = "#f4e9ff";
export const PLASMA_MID = "#c44cff";
export const PLASMA_EDGE = "#6ea8ff";

export function plasmaDots(cfg: Config, easing: Easing): SpecialDot[] {
    const { cols, rows } = cfg;
    const cx = (cols - 1) / 2, cy = (rows - 1) / 2;
    const R = Math.min(cx, cy);
    const out: SpecialDot[] = [];
    const bolts = 6;
    for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
            const dx = gx - cx, dy = gy - cy;
            const r = Math.hypot(dx, dy);
            if (r > R + 0.35) continue;
            const ang = Math.atan2(dy, dx);
            const core = Math.max(0, 1 - r / (R * 0.38));
            const oAt = (t: number) => {
                let o = core * (0.75 + 0.25 * Math.sin(t * TAU * 2));
                for (let b = 0; b < bolts; b++) {
                    const base = (b / bolts) * TAU;
                    const wobble = 0.35 * Math.sin(t * TAU * 3 + b * 1.7) + 0.2 * Math.sin(t * TAU * 7 + b);
                    const boltAng = base + wobble;
                    let da = ang - boltAng;
                    while (da > Math.PI) da -= TAU;
                    while (da < -Math.PI) da += TAU;
                    const crackle = 0.5 + 0.5 * Math.sin(t * TAU * (8 + b) + hash(b, 2, 4) * TAU);
                    const width = 0.16 + 0.08 * crackle;
                    const along = r / R;
                    const envelope = along < 0.2 ? along / 0.2 : Math.max(0, 1 - (along - 0.2) / 0.85);
                    const line = Math.max(0, 1 - Math.abs(da) / width) * envelope * crackle;
                    o = Math.max(o, line);
                }
                // faint halo at the rim
                if (Math.abs(r - R) < 0.7) o = Math.max(o, 0.12);
                return o;
            };
            const fill = r < R * 0.35 ? PLASMA_CORE : r < R * 0.7 ? PLASMA_MID : PLASMA_EDGE;
            out.push({ gx, gy, fill, overlay: true, p: 0, stops: sampleCurve(oAt, easing, 32) });
        }
    }
    return out;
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

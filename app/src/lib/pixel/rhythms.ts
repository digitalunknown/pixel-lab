import type { Direction, Easing, Kind, Rhythm, Stop } from "./types";
import { hash } from "./rand";

/**
 * Every rhythm is ONE brightness curve over a dot's local loop (u = 0..1). Dots never move or change size, they only
 * brighten and dim, so lit dots always occupy exactly the cell footprint of the off dots. u = 0 is the moment a dot
 * ignites; the curve returns to its starting value at u = 1, so every dot (and the whole loop) is seamless.
 * Each dot is the same curve shifted in time by its phase.
 */
type Pt = [u: number, o: number];

export interface RhythmDef {
    id: Rhythm;
    label: string;
    /** Brightness key points (u, 0..1). */
    pts: Pt[];
    defaultDirection: Direction;
    defaultStagger: number;
    defaultDuration: number;
}

export const RHYTHMS: RhythmDef[] = [
    // Smooth sine-like breathing.
    { id: "breathe", label: "Breathe", defaultDirection: "outward", defaultStagger: 0.25, defaultDuration: 2.8, pts: [[0, 0], [0.5, 1], [1, 0]] },
    // "lub-dub" heartbeat: two soft beats, then rest.
    { id: "pulse", label: "Pulse", defaultDirection: "outward", defaultStagger: 0, defaultDuration: 1.4, pts: [[0, 0.1], [0.1, 1], [0.24, 0.3], [0.36, 0.8], [0.6, 0.08], [1, 0.1]] },
    // One soft bump travelling through the grid.
    { id: "wave", label: "Wave", defaultDirection: "right", defaultStagger: 0.7, defaultDuration: 1.4, pts: [[0, 0.05], [0.3, 1], [0.75, 0.05], [1, 0.05]] },
    // Bright head, fading tail.
    { id: "scan", label: "Scan", defaultDirection: "right", defaultStagger: 1, defaultDuration: 1.6, pts: [[0, 0], [0.05, 1], [0.16, 0.6], [0.32, 0.26], [0.52, 0.07], [0.75, 0.01], [1, 0]] },
    // Same head/tail idea with a longer tail (rings, spokes).
    { id: "orbit", label: "Orbit", defaultDirection: "cw", defaultStagger: 1, defaultDuration: 1.5, pts: [[0, 0], [0.04, 1], [0.12, 0.78], [0.3, 0.38], [0.5, 0.13], [0.75, 0.02], [1, 0]] },
    // Expanding ring that rings out.
    { id: "ripple", label: "Ripple", defaultDirection: "outward", defaultStagger: 1, defaultDuration: 1.8, pts: [[0, 0], [0.1, 1], [0.28, 0.42], [0.55, 0.06], [1, 0]] },
    // Short glints at random times.
    { id: "sparkle", label: "Sparkle", defaultDirection: "right", defaultStagger: 1, defaultDuration: 2.2, pts: [[0, 0], [0.07, 1], [0.2, 0.3], [0.4, 0.03], [1, 0]] },
    // Appear in order, hold, then fade out in order.
    { id: "typewriter", label: "Typewriter", defaultDirection: "right", defaultStagger: 1, defaultDuration: 3, pts: [[0, 0], [0.04, 1], [0.6, 1], [0.76, 0], [1, 0]] },
    // Each column is a vertical bar: height rises and falls (see meterLevel / meterStops). pts unused for baking.
    { id: "meter", label: "Meter", defaultDirection: "up", defaultStagger: 1, defaultDuration: 1.6, pts: [[0, 0.08], [0.18, 1], [0.4, 0.15], [0.55, 0.55], [0.75, 0.1], [0.82, 0.8], [1, 0.08]] },
    // loading.dev Wave: five bars, height 30%→100%→30%, CSS ease-in-out, 900ms, stagger 1/n. pts unused for baking.
    { id: "barwave", label: "Bar wave", defaultDirection: "outward", defaultStagger: 1, defaultDuration: 0.9, pts: [[0, 0.3], [0.5, 1], [1, 0.3]] },
    // Sweep on along the direction, hold, breathe/glow, then fade — a taillight cycle.
    { id: "taillight", label: "Taillight", defaultDirection: "right", defaultStagger: 0.28, defaultDuration: 2.0, pts: [[0, 0.12], [0.10, 1], [0.50, 1], [0.62, 0.45], [0.74, 1], [0.86, 1], [1, 0.12]] },
    // Icons only: the bitmap steps into frame, holds, then steps out the far side. pts unused; see flyoutStops.
    { id: "flyout", label: "Fly out", defaultDirection: "right", defaultStagger: 0, defaultDuration: 2.4, pts: [[0, 0], [0.35, 1], [0.65, 1], [1, 0]] },
    // Centre spark → plus → hollow 8-star → 8-ray burst that fades outward.
    { id: "fireworks", label: "Fireworks", defaultDirection: "outward", defaultStagger: 0, defaultDuration: 2.2, pts: [[0, 0], [0.08, 1], [0.2, 0.2], [0.45, 1], [0.8, 0], [1, 0]] },
    { id: "pacman", label: "Pac-Man", defaultDirection: "right", defaultStagger: 0, defaultDuration: 2.8, pts: [[0, 0], [1, 0]] },
    { id: "pond", label: "Pond", defaultDirection: "outward", defaultStagger: 0, defaultDuration: 2.4, pts: [[0, 0], [1, 0]] },
    { id: "usflag", label: "US Flag", defaultDirection: "right", defaultStagger: 0, defaultDuration: 2.8, pts: [[0, 0], [1, 0]] },
    { id: "flame", label: "Flame", defaultDirection: "up", defaultStagger: 0, defaultDuration: 1.1, pts: [[0, 0], [1, 0]] },
    { id: "rocket", label: "Rocket", defaultDirection: "right", defaultStagger: 0, defaultDuration: 2.8, pts: [[0, 0], [1, 0]] },
    { id: "globe", label: "Globe", defaultDirection: "right", defaultStagger: 0, defaultDuration: 2.8, pts: [[0, 0], [0.07, 0.7], [0.18, 0.7], [0.25, 0.1], [0.333, 1], [0.666, 1], [0.79, 0.7], [1, 0]] },
    { id: "marquee", label: "Marquee", defaultDirection: "left", defaultStagger: 0, defaultDuration: 16, pts: [[0, 0], [1, 0]] },
    { id: "clock", label: "Local time", defaultDirection: "right", defaultStagger: 0, defaultDuration: 2, pts: [[0, 0], [1, 0]] },
    { id: "sonar", label: "Sonar", defaultDirection: "cw", defaultStagger: 0, defaultDuration: 2, pts: [[0, 0], [1, 0]] },
    { id: "weather", label: "Weather", defaultDirection: "right", defaultStagger: 0, defaultDuration: 9, pts: [[0, 0], [1, 0]] },
    { id: "plasma", label: "Plasma", defaultDirection: "cw", defaultStagger: 0, defaultDuration: 2.4, pts: [[0, 0], [1, 0]] },
    { id: "lava", label: "Lava lamp", defaultDirection: "up", defaultStagger: 0, defaultDuration: 5, pts: [[0, 0], [1, 0]] },
    { id: "think", label: "Thinking", defaultDirection: "right", defaultStagger: 0, defaultDuration: 1.5, pts: [[0, 0], [1, 0]] },
    { id: "upload", label: "Upload", defaultDirection: "up", defaultStagger: 0, defaultDuration: 2.2, pts: [[0, 0], [1, 0]] },
    { id: "ufo", label: "UFO", defaultDirection: "up", defaultStagger: 0, defaultDuration: 3.2, pts: [[0, 0], [1, 0]] },
    { id: "battery-full", label: "Battery full", defaultDirection: "up", defaultStagger: 0, defaultDuration: 3.6, pts: [[0, 0], [1, 0]] },
    { id: "battery-low", label: "Battery low", defaultDirection: "up", defaultStagger: 0, defaultDuration: 2.4, pts: [[0, 0], [1, 0]] },
    { id: "subway", label: "Subway", defaultDirection: "right", defaultStagger: 0, defaultDuration: 6, pts: [[0, 0], [1, 0]] },
    { id: "orb", label: "Thinking orb", defaultDirection: "right", defaultStagger: 0, defaultDuration: 3.6, pts: [[0, 0], [1, 0]] },
];

/** Fly out loop: ease in, hold at rest, ease out. Sums to 1. */
export const FLYOUT_ENTER = 0.35;
export const FLYOUT_HOLD = 0.3;
export const FLYOUT_EXIT = 0.35;

export const FLYOUT_DIRECTIONS: { id: Direction; label: string }[] = [
    { id: "right", label: "Right" },
    { id: "left", label: "Left" },
    { id: "down", label: "Down" },
    { id: "up", label: "Up" },
];

export const isFlyoutDir = (d: string): d is Direction => FLYOUT_DIRECTIONS.some((x) => x.id === d);

export const RHYTHM_BY_ID: Record<string, RhythmDef> = Object.fromEntries(RHYTHMS.map((r) => [r.id, r]));

export const isChoreographedRhythm = (r: Rhythm) => r === "fireworks" || r === "pacman" || r === "pond" || r === "usflag" || r === "flame" || r === "rocket" || r === "marquee" || r === "clock" || r === "sonar" || r === "weather" || r === "plasma" || r === "lava" || r === "think" || r === "upload" || r === "globe" || r === "ufo" || r === "battery-full" || r === "battery-low" || r === "subway" || r === "orb";

/** Rhythms the user can pick as visual motion tiles (choreographed presets are locked). */
export function selectableRhythms(kind: Kind): { id: Rhythm; label: string }[] {
    const none = { id: "none" as Rhythm, label: "None" };
    return [
        none,
        ...RHYTHMS
            .filter((r) => !isChoreographedRhythm(r.id) && (r.id !== "flyout" || kind === "icon"))
            .map((r) => ({ id: r.id, label: r.label })),
    ];
}


const SAMPLES = 32;

/** Monotone cubic (Fritsch–Carlson) interpolation: smooth, never overshoots, no stalls at the key points. */
function pchip(pts: Pt[]): (u: number) => number {
    const n = pts.length;
    const h: number[] = [];
    const d: number[] = [];
    for (let i = 0; i < n - 1; i++) {
        h.push(pts[i + 1][0] - pts[i][0]);
        d.push((pts[i + 1][1] - pts[i][1]) / h[i]);
    }
    const m: number[] = new Array(n).fill(0);
    for (let i = 1; i < n - 1; i++) {
        if (d[i - 1] * d[i] <= 0) m[i] = 0;
        else {
            const w1 = 2 * h[i] + h[i - 1];
            const w2 = h[i] + 2 * h[i - 1];
            m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
        }
    }
    return (u) => {
        let i = 0;
        while (i < n - 2 && u > pts[i + 1][0]) i++;
        const t = (u - pts[i][0]) / h[i];
        const t2 = t * t;
        const t3 = t2 * t;
        return (2 * t3 - 3 * t2 + 1) * pts[i][1] + (t3 - 2 * t2 + t) * h[i] * m[i] + (-2 * t3 + 3 * t2) * pts[i + 1][1] + (t3 - t2) * h[i] * m[i + 1];
    };
}

const r3 = (v: number) => Math.round(v * 1000) / 1000;

/** Bake a rhythm into CSS/Swift keyframes (opacity only). Interpolation between keyframes is always linear. */
export function sampleStops(pts: Pt[], easing: Easing): Stop[] {
    if (easing === "linear") return pts.map(([t, o]) => ({ t, o }));
    const f = pchip(pts);
    const us = new Set<number>(pts.map((p) => p[0]));
    for (let i = 0; i <= SAMPLES; i++) us.add(r3(i / SAMPLES));
    const sorted = [...us].sort((a, b) => a - b);
    return sorted.map((t) => {
        let o = Math.min(1, Math.max(0, f(t)));
        if (easing === "steps") o = Math.round(o * 3) / 3;
        return { t, o: r3(o) };
    });
}

/**
 * Global-timeline taillight cycle. `band` is 0..1 along the current direction.
 * Segments sweep on in order, then all hold, breathe and fade together so the
 * loop does not wrap a still-lit tail into the start of the next pass.
 */
export function taillightStops(band: number, stagger: number, easing: Easing, floor: number): Stop[] {
    const fl = r3(Math.min(0.4, Math.max(0, floor)));
    const sweepWindow = Math.min(0.38, 0.08 + Math.min(1, Math.max(0, stagger)) * 0.35);
    const start = Math.min(1, Math.max(0, band)) * sweepWindow;
    const rise = 0.1;
    const oAt = (t: number) => {
        if (t < start) return fl;
        if (t < start + rise) return fl + (1 - fl) * ((t - start) / rise);
        if (t < 0.52) return 1;
        if (t < 0.66) return 1 - 0.55 * Math.sin(((t - 0.52) / 0.14) * Math.PI);
        if (t < 0.8) return 1;
        return 1 - (1 - fl) * ((t - 0.8) / 0.2);
    };
    const stops: Stop[] = [];
    for (let i = 0; i <= 20; i++) {
        const t = r3(i / 20);
        let o = oAt(t);
        if (easing === "steps") o = Math.round(o * 3) / 3;
        stops.push({ t, o: r3(Math.min(1, Math.max(0, o))) });
    }
    stops[0] = { t: 0, o: r3(oAt(0)) };
    stops[stops.length - 1] = { t: 1, o: r3(oAt(1)) };
    return stops;
}

export const EASING_CSS: Record<Easing, string> = {
    smooth: "linear",
    linear: "linear",
    steps: "step-end",
};

export const DIRECTIONS: { id: Direction; label: string }[] = [
    { id: "right", label: "Right" },
    { id: "left", label: "Left" },
    { id: "down", label: "Down" },
    { id: "up", label: "Up" },
    { id: "diagonal", label: "Diagonal" },
    { id: "outward", label: "Outward" },
    { id: "inward", label: "Inward" },
    { id: "cw", label: "Clockwise" },
    { id: "ccw", label: "Counter-clockwise" },
];

/**
 * Instantaneous height (0..1) of an equalizer bar at local loop time u, variant 0 or 1.
 * Both variants are period-1 and agree at 0 and 1 (seamless). Several peaks of different heights
 * in one loop, so a bar looks like an audio meter rather than a single sine bounce.
 */
export function meterLevel(u: number, variant: number): number {
    const t = ((u % 1) + 1) % 1;
    const pulse = (center: number, width: number, height: number) => {
        let d = Math.abs(t - center);
        if (d > 0.5) d = 1 - d;
        const x = d / width;
        if (x >= 1) return 0;
        return height * (0.5 + 0.5 * Math.cos(Math.PI * x));
    };
    const floor = 0.06;
    const v = variant & 1;
    const raw = v === 0
        ? Math.max(pulse(0.18, 0.16, 0.94), pulse(0.55, 0.14, 0.55), pulse(0.82, 0.12, 0.78))
        : Math.max(pulse(0.08, 0.13, 0.62), pulse(0.38, 0.15, 0.95), pulse(0.72, 0.13, 0.48));
    return floor + (1 - floor) * raw;
}

/** Brightness of the cell whose bottom/top (normalised 0..1 from the floor of the grid) is [bottom, top], at local time u. */
export function meterBrightness(u: number, bottom: number, top: number, variant: number): number {
    const L = meterLevel(u, variant);
    const span = Math.max(1e-6, top - bottom);
    return Math.min(1, Math.max(0, (L - bottom) / span));
}

/** Bake a cell's meter curve into keyframes (same density as other rhythms). */
export function meterStops(bottom: number, top: number, variant: number, easing: Easing, floor: number): Stop[] {
    const us: number[] = [];
    for (let i = 0; i <= SAMPLES; i++) us.push(r3(i / SAMPLES));
    let stops: Stop[] = us.map((t) => {
        let o = meterBrightness(t, bottom, top, variant);
        if (easing === "steps") o = Math.round(o * 3) / 3;
        return { t, o: r3(o) };
    });
    if (easing === "linear") {
        // keep the dense samples — the analytic curve isn't a short polyline of the rhythm pts
    }
    const out = stops.map((s) => ({ t: s.t, o: r3(floor + (1 - floor) * s.o) }));
    if (out.length) out[out.length - 1] = { t: 1, o: out[0].o };
    return out;
}

/** CSS ease-in-out: cubic-bezier(0.42, 0, 0.58, 1), as used by loading.dev Wave. */
function cssEaseInOut(t: number): number {
    const x = Math.min(1, Math.max(0, t));
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    // Solve cubic-bezier X(u) = x, then evaluate Y(u). P0=(0,0), P1=(0.42,0), P2=(0.58,1), P3=(1,1).
    let u = x;
    for (let i = 0; i < 8; i++) {
        const mt = 1 - u;
        const Xu = 3 * mt * mt * u * 0.42 + 3 * mt * u * u * 0.58 + u * u * u;
        const dXu = 3 * mt * mt * 0.42 + 6 * mt * u * (0.58 - 0.42) + 3 * u * u * (1 - 0.58);
        if (Math.abs(dXu) < 1e-6) break;
        u = Math.min(1, Math.max(0, u - (Xu - x) / dXu));
    }
    const mt = 1 - u;
    return 3 * mt * u * u * 1 + u * u * u;
}

export type BarwaveOrigin = "center" | "bottom" | "top";

export function barwaveOrigin(direction: Direction): BarwaveOrigin {
    if (direction === "up") return "bottom";
    if (direction === "down") return "top";
    return "center";
}

/** Instantaneous bar height 0.3..1 matching @keyframes ld-wave-rise (0%/100% = 30%, 50% = 100%). */
export function barwaveLevel(u: number, easing: Easing): number {
    const t = ((u % 1) + 1) % 1;
    const rising = t < 0.5;
    const s = rising ? t / 0.5 : (t - 0.5) / 0.5;
    let e = s;
    if (easing === "smooth") e = cssEaseInOut(s);
    else if (easing === "steps") e = Math.round(s * 3) / 3;
    return rising ? 0.3 + 0.7 * e : 1 - 0.7 * e;
}

export function barwaveBrightness(u: number, bottom: number, top: number, origin: BarwaveOrigin, easing: Easing): number {
    const L = barwaveLevel(u, easing);
    const span = Math.max(1e-6, top - bottom);
    const lo = origin === "bottom" ? 0 : origin === "top" ? 1 - L : 0.5 - L / 2;
    const hi = origin === "bottom" ? L : origin === "top" ? 1 : 0.5 + L / 2;
    const overlap = Math.max(0, Math.min(top, hi) - Math.max(bottom, lo));
    return Math.min(1, Math.max(0, overlap / span));
}

export function barwaveStops(bottom: number, top: number, origin: BarwaveOrigin, easing: Easing, floor: number): Stop[] {
    const us: number[] = [];
    for (let i = 0; i <= SAMPLES; i++) us.push(r3(i / SAMPLES));
    const stops: Stop[] = us.map((t) => {
        let o = barwaveBrightness(t, bottom, top, origin, easing);
        if (easing === "steps") o = Math.round(o * 3) / 3;
        return { t, o: r3(o) };
    });
    const out = stops.map((s) => ({ t: s.t, o: r3(floor + (1 - floor) * s.o) }));
    if (out.length) out[out.length - 1] = { t: 1, o: out[0].o };
    return out;
}

/** Unit easing for Fly out travel (0..1 → 0..1). */
export function easeUnit(t: number, easing: Easing): number {
    const x = Math.min(1, Math.max(0, t));
    if (easing === "linear") return x;
    if (easing === "steps") return Math.round(x * 3) / 3;
    return x * x * (3 - 2 * x);
}

/**
 * Signed whole-cell travel along the Fly out path: -travel (fully off, entry side) → 0 (rest) → +travel (fully off, exit).
 * Direction is applied by {@link flyoutShift}.
 */
export function flyoutOffset(u: number, travel: number, easing: Easing): number {
    const t = ((u % 1) + 1) % 1;
    if (t < FLYOUT_ENTER) return Math.round(-travel + easeUnit(t / FLYOUT_ENTER, easing) * travel);
    if (t < FLYOUT_ENTER + FLYOUT_HOLD) return 0;
    return Math.round(easeUnit((t - FLYOUT_ENTER - FLYOUT_HOLD) / FLYOUT_EXIT, easing) * travel);
}

/** Cell shift for a Fly out offset. Right = enters from the left and exits right. */
export function flyoutShift(direction: Direction, offset: number): { dx: number; dy: number } {
    switch (direction) {
        case "left": return { dx: -offset, dy: 0 };
        case "down": return { dx: 0, dy: offset };
        case "up": return { dx: 0, dy: -offset };
        default: return { dx: offset, dy: 0 };
    }
}

/** Mid-hold time, when the icon should sit fully in its resting position. */
export const FLYOUT_HOLD_U = FLYOUT_ENTER + FLYOUT_HOLD / 2;

/** Bake a cell's Fly out occupancy into step-like keyframes (near-instant on/off so cells never fade across neighbours). */
export function flyoutStops(occupied: (offset: number) => boolean, travel: number, easing: Easing, floor: number): Stop[] {
    const times = new Set<number>([0, 1, FLYOUT_ENTER, r3(FLYOUT_ENTER + FLYOUT_HOLD)]);
    for (let i = 0; i <= 160; i++) times.add(r3(i / 160));
    const samples = [...times].sort((a, b) => a - b).map((t) => ({ t, on: occupied(flyoutOffset(t, travel, easing)) }));
    const raw: Stop[] = [];
    for (let i = 0; i < samples.length; i++) {
        const s = samples[i];
        const prev = samples[i - 1];
        if (!prev || prev.on !== s.on) {
            if (prev && s.t - prev.t > 0.0008) raw.push({ t: r3(Math.max(0, s.t - 0.001)), o: prev.on ? 1 : 0 });
            raw.push({ t: s.t, o: s.on ? 1 : 0 });
        }
    }
    if (!raw.length || raw[0].t !== 0) raw.unshift({ t: 0, o: 0 });
    if (raw[raw.length - 1].t !== 1) raw.push({ t: 1, o: samples[samples.length - 1]?.on ? 1 : 0 });
    raw[0] = { t: 0, o: 0 };
    raw[raw.length - 1] = { t: 1, o: 0 };
    // Off is exactly 0 (not the Dim-level floor): cells the icon is not covering stay at the true off level.
    void floor;
    return raw.map((s) => ({ t: s.t, o: s.o ? 1 : 0 }));
}

/** Peak with a short attack and a fading tail. */
const pulse = (t: number, peak: number, attack: number, decay: number): number => {
    if (t <= peak - attack || t >= peak + decay) return 0;
    if (t < peak) return (t - (peak - attack)) / Math.max(1e-6, attack);
    const u = (t - peak) / Math.max(1e-6, decay);
    return (1 - u) * (1 - u);
};

export type FireworkRole = "launch" | "center" | "cardinal" | "diagonal" | "sparkle";

export type FireworkOpts = {
    gx: number;
    gy: number;
    burstX: number;
    burstY: number;
    bottomY: number;
    seed: number;
};

/**
 * Per-cell Fireworks curve. A rocket climbs the centre column, bursts, then
 * crackle sparkles twinkle around the fading rays. `r` is Euclidean distance
 * from the burst point; `rMax` is the ray length; `rc` is Chebyshev radius.
 */
export function fireworksStops(r: number, rMax: number, rc: number, role: FireworkRole, easing: Easing, opts: FireworkOpts): Stop[] {
    const tHit = 0.30;
    const { gx, gy, burstY, bottomY, seed } = opts;
    const oAt = (t: number): number => {
        let o = 0;
        // Launch: a single bright head and a short faint trail climb from the bottom.
        if (role === "launch" || (role === "center" && t < tHit)) {
            if (t >= 0 && t < tHit) {
                const u = Math.min(1, t / tHit);
                const ease = 1 - (1 - u) * (1 - u);
                const yRocket = bottomY + (burstY - bottomY) * ease;
                const dist = Math.abs(gy - yRocket);
                const head = Math.max(0, 1 - dist / 0.7);
                const trail = gy > yRocket && gy < yRocket + 2.2 ? Math.max(0, 1 - (gy - yRocket) / 2.2) * 0.42 : 0;
                o = Math.max(o, head, trail);
            }
        }
        if (role === "center") o = Math.max(o, pulse(t, tHit, 0.05, 0.16));
        const rayLike = role === "cardinal" || role === "diagonal" || role === "launch";
        // Launch-column cells below the burst are far from the burst; don't treat them as rays.
        if (rayLike && t >= tHit - 0.02 && r <= rMax + 0.6) {
            if (rc <= 1.2 && role !== "launch") {
                if (role === "cardinal") o = Math.max(o, pulse(t, tHit + 0.08, 0.05, 0.12));
                if (role === "diagonal") o = Math.max(o, pulse(t, tHit + 0.15, 0.05, 0.12));
                o = Math.max(o, pulse(t, tHit + 0.22, 0.04, 0.1));
            }
            const u = rMax <= 1 ? 0 : Math.min(1, Math.max(0, (r - 1) / Math.max(1e-6, rMax - 1)));
            const peak = tHit + 0.08 + 0.28 * u;
            const decay = 0.16 + 0.08 * u;
            o = Math.max(o, pulse(t, peak, 0.06, decay));
        }
        // Crackle: short, irregular twinkles around and after the burst as it fades.
        if ((role === "sparkle" || role === "cardinal" || role === "diagonal") && t >= tHit + 0.06 && r > 0.9) {
            for (let k = 0; k < 3; k++) {
                const h = (n: number) => hash(seed + 19 * n, gx, gy);
                const peak = tHit + 0.10 + h(k) * 0.52;
                const amp = role === "sparkle" ? 0.55 + 0.45 * h(k + 3) : 0.35 + 0.35 * h(k + 3);
                const decay = 0.045 + 0.07 * h(k + 7);
                o = Math.max(o, pulse(t, peak, 0.015, decay) * amp);
            }
        }
        return Math.min(1, o);
    };
    const n = 80;
    const stops: Stop[] = [];
    for (let i = 0; i <= n; i++) {
        const t = r3(i / n);
        let o = oAt(t);
        if (easing === "steps") o = Math.round(o * 3) / 3;
        stops.push({ t, o: r3(o) });
    }
    stops[0] = { t: 0, o: 0 };
    stops[stops.length - 1] = { t: 1, o: 0 };
    return stops;
}


import type { Config, Dot, Easing, Stop } from "./types";
import { hash } from "./rand";
import { darkenHex, haloDots } from "./halo";
import { fireworksStops, RHYTHM_BY_ID, sampleStops, type FireworkRole } from "./rhythms";

export const PACMAN_YELLOW = "#ffd800";
export const PACMAN_PELLET = "#ffffff";
export const PACMAN_GHOST = "#ff0000";
export const PACMAN_OFF = "#4a4a4a";

export const PACMAN_COLOR_STATE = {
    colors: [PACMAN_YELLOW, PACMAN_PELLET, PACMAN_GHOST],
    colorOff: PACMAN_OFF,
    colorMap: "scatter" as const,
};

export const isPacman = (c: Pick<Config, "art" | "rhythm">) => c.art === "pacman" && c.rhythm === "pacman";
export const isPond = (c: Pick<Config, "rhythm">) => c.rhythm === "pond";

/** Official-ish US flag colours, locked on the US Flag preset. */
export const FLAG_RED = "#b22234";
export const FLAG_WHITE = "#ffffff";
export const FLAG_BLUE = "#3c3b6e";
export const FLAG_OFF = "#1c1c32";

export const FLAG_COLOR_STATE = {
    colors: [FLAG_RED, FLAG_WHITE, FLAG_BLUE],
    colorOff: FLAG_OFF,
    colorMap: "grid" as const,
};

export const isUsFlag = (c: Pick<Config, "art" | "rhythm">) => c.art === "usflag" && c.rhythm === "usflag";
export const isFlame = (c: Pick<Config, "art" | "rhythm">) => c.art === "flame" && c.rhythm === "flame";
export const isRocket = (c: Pick<Config, "art" | "rhythm">) => c.art === "rocket" && c.rhythm === "rocket";
/** True when a saved draft still points at the removed Sunset preset. */
export const isLegacySunset = (c: Pick<Config, "art" | "rhythm">) => c.art === "sunset" || (c.rhythm as string) === "sunset";
export const EARTH_OCEAN = "#1a5fa8";
export const EARTH_OCEAN_DEEP = "#0c3a70";
export const EARTH_LAND = "#3c8f3a";
export const EARTH_LAND_DRY = "#9a7a32";
export const EARTH_ICE = "#e8f2ff";
export const EARTH_OCEAN_NIGHT = "#071428";
export const EARTH_LAND_NIGHT = "#16321a";
export const EARTH_ICE_NIGHT = "#6a7888";
export const EARTH_DUSK = "#2a3a58";
export const EARTH_COLOR_STATE = {
    colors: [EARTH_OCEAN, EARTH_LAND, EARTH_ICE],
    colorOff: "#050810",
    colorMap: "grid" as const,
    showOff: false,
};

export const UFO_LIME = "#e8ff14";
export const UFO_BLUE = "#14f8ff";
export const UFO_MAGENTA = "#ff20f0";
export const UFO_HULL = "#3d5c58";
export const UFO_DOME = "#5a7a74";
export const UFO_WINDOW = "#c8fff4";
export const UFO_BEAM = "#c6ff4a";
export const UFO_OFF = "#16161c";
export const UFO_COLOR_STATE = {
    colors: [UFO_LIME, UFO_BLUE, UFO_MAGENTA],
    colorOff: UFO_OFF,
    colorMap: "scatter" as const,
};
export const isUfo = (c: Pick<Config, "art" | "rhythm">) => c.art === "ufo" && c.rhythm === "ufo";

export const BATTERY_CASE = "#f0f1f5";
export const BATTERY_GREEN = "#14e85a";
export const BATTERY_GREEN_HOT = "#c8ffd4";
export const BATTERY_RED = "#ff2a2a";
export const BATTERY_RED_HOT = "#ffb4b4";
export const BATTERY_OFF = "#16161a";
export const BATTERY_FULL_COLOR_STATE = {
    colors: [BATTERY_GREEN, BATTERY_GREEN_HOT, BATTERY_CASE],
    colorOff: BATTERY_OFF,
    colorMap: "grid" as const,
};
export const BATTERY_LOW_COLOR_STATE = {
    colors: [BATTERY_RED, BATTERY_RED_HOT, BATTERY_CASE],
    colorOff: BATTERY_OFF,
    colorMap: "grid" as const,
};
export const isBatteryFull = (c: Pick<Config, "art" | "rhythm">) => c.art === "battery-full" && c.rhythm === "battery-full";
export const isBatteryLow = (c: Pick<Config, "art" | "rhythm">) => c.art === "battery-low" && c.rhythm === "battery-low";
export const isBattery = (c: Pick<Config, "art" | "rhythm">) => isBatteryFull(c) || isBatteryLow(c);

/** Brushed stainless NYC subway (R142/R160-ish), locked on the Subway preset. */
export const SUBWAY_ROOF = "#97a2b0"; // mid cool steel
export const SUBWAY_HIGH = "#f4f7fb"; // near-white silver highlight
export const SUBWAY_MID = "#97a2b0";
export const SUBWAY_LOW = "#4a5462"; // dark belly
export const SUBWAY_DOOR = "#6a7380";
export const SUBWAY_FRAME = "#262a32";
export const SUBWAY_WINDOW = "#ffd45c"; // saturated warm light, not cream-gray
export const SUBWAY_STRIPE = "#ff3a32";
export const SUBWAY_NOSE = "#4a5462";
export const SUBWAY_LIGHT = "#fff8d6";
export const SUBWAY_TAIL = "#ff3a32";
export const SUBWAY_COUPLER = "#6a7380";
export const SUBWAY_WHEEL = "#3a404c";
export const SUBWAY_OFF = "#16161a";
export const SUBWAY_COLOR_STATE = {
    colors: [SUBWAY_HIGH, SUBWAY_WINDOW, SUBWAY_STRIPE],
    colorOff: SUBWAY_OFF,
    colorMap: "grid" as const,
};
export const isSubway = (c: Pick<Config, "art" | "rhythm">) => c.art === "subway" && c.rhythm === "subway";

/** Agent thinking orb: violet → electric blue → cyan swirl with a hot near-white core, locked palette. */
export const ORB_VIOLET = "#7a3cff";
export const ORB_BLUE = "#2f6bff";
export const ORB_CYAN = "#33d6ff";
export const ORB_CORE = "#f2f8ff";
export const ORB_OFF = "#14141c";
export const ORB_COLOR_STATE = {
    colors: [ORB_VIOLET, ORB_BLUE, ORB_CYAN],
    colorOff: ORB_OFF,
    colorMap: "grid" as const,
};
export const isOrb = (c: Pick<Config, "art" | "rhythm">) => c.art === "orb" && c.rhythm === "orb";

export const isColorLocked = (c: Pick<Config, "art" | "rhythm">) => isPacman(c) || isUsFlag(c) || isRocket(c) || isFlame(c) || isUfo(c) || isBattery(c) || isSubway(c) || isOrb(c) || (c.art === "globe" && c.rhythm === "globe");
export const lockedColorState = (c: Pick<Config, "art" | "rhythm">) =>
    isPacman(c) ? PACMAN_COLOR_STATE : isUsFlag(c) ? FLAG_COLOR_STATE : isRocket(c) ? ROCKET_COLOR_STATE : isFlame(c) ? FLAME_COLOR_STATE : isUfo(c) ? UFO_COLOR_STATE : isBatteryFull(c) ? BATTERY_FULL_COLOR_STATE : isBatteryLow(c) ? BATTERY_LOW_COLOR_STATE : isSubway(c) ? SUBWAY_COLOR_STATE : isOrb(c) ? ORB_COLOR_STATE : (c.art === "globe" && c.rhythm === "globe") ? EARTH_COLOR_STATE : null;

export const isChoreographed = (c: Pick<Config, "rhythm">) =>
    c.rhythm === "fireworks" || c.rhythm === "pacman" || c.rhythm === "pond" || c.rhythm === "usflag" || c.rhythm === "flame" || c.rhythm === "rocket" || c.rhythm === "marquee" || c.rhythm === "clock" || c.rhythm === "sonar" || c.rhythm === "weather" || c.rhythm === "plasma" || c.rhythm === "lava" || c.rhythm === "think" || c.rhythm === "upload" || c.rhythm === "globe" || c.rhythm === "ufo" || c.rhythm === "battery-full" || c.rhythm === "battery-low" || c.rhythm === "subway" || c.rhythm === "orb";

const r3 = (n: number) => Math.round(n * 1000) / 1000;

const sampleCurve = (oAt: (t: number) => number, easing: Easing, n = 72): Stop[] => {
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

const bodyRadius = (cols: number, rows: number) => {
    const m = Math.min(cols, rows);
    if (m <= 9) return 1;
    return Math.max(2, Math.round(m / 5));
};

/** Centre row the pellet path sits on. */
export const midRow = (rows: number) => Math.round((rows - 1) / 2);

// Travel lasts the whole loop so the ghost fully exits before anything restarts.
const MOVE_END = 1;

const pacX = (t: number, cols: number, r: number, follow: number, flip: boolean) => {
    const start = -r - 0.6;
    // Extra `follow` so the trailing ghost (pacX ± follow) also leaves the grid.
    const end = cols - 1 + r + 0.6 + follow;
    const u = t >= MOVE_END ? 1 : Math.max(0, t) / MOVE_END;
    const x = start + (end - start) * u;
    return flip ? cols - 1 - x : x;
};

const mouthHalf = (px: number, open: boolean) => {
    if (!open) return 0;
    // Chomp twice per cell of travel.
    const wave = 0.5 + 0.5 * Math.cos(px * Math.PI);
    return 0.18 + 0.72 * wave;
};

/** Pixel Pac-Man (disc with a chomping wedge). */
export const inPacman = (gx: number, gy: number, px: number, py: number, r: number, flip: boolean, t: number) => {
    const dx = gx - px;
    const dy = gy - py;
    if (Math.hypot(dx, dy) > r + 0.18) return false;
    const facing = flip ? Math.PI : 0;
    let ang = Math.atan2(dy, dx) - facing;
    while (ang > Math.PI) ang -= Math.PI * 2;
    while (ang < -Math.PI) ang += Math.PI * 2;
    return Math.abs(ang) >= mouthHalf(px, t < MOVE_END);
};

/** Classic pixel ghost: rounded cap, eye holes, wavy hem. */
export const inGhost = (gx: number, gy: number, px: number, py: number, r: number) => {
    const dx = gx - px;
    const dy = gy - py;
    if (Math.abs(dx) > r + 0.01 || Math.abs(dy) > r + 0.01) return false;
    // Round the top corners.
    if (dy === -r && Math.abs(dx) === r) return false;
    const eyeY = r === 1 ? 0 : -r + 1;
    if (dy === eyeY) {
        if (r === 1 && dx === 0) return false;
        if (r >= 2 && (dx === -1 || dx === 1)) return false;
    }
    // Wavy bottom: skip every other foot.
    if (dy === r && Math.abs(dx + gy) % 2 === 0 && Math.abs(dx) === r) return false;
    return true;
};

export type SpecialDot = Pick<Dot, "fill" | "overlay" | "emissive"> & { gx: number; gy: number; stops: Stop[]; p?: number };

export function pacmanDots(cfg: Config, easing: Easing): SpecialDot[] {
    const { cols, rows } = cfg;
    const r = bodyRadius(cols, rows);
    const py = midRow(rows);
    const flip = !!cfg.flipX;
    const follow = 2 * r + 2;
    const out: SpecialDot[] = [];

    const pelletO = (gx: number) => (t: number) => {
        const px = pacX(t, cols, r, follow, flip);
        const ghost = px + (flip ? follow : -follow);
        const mouth = flip ? px - r * 0.55 : px + r * 0.55;
        // Eaten once Pac-Man's mouth has passed; never shown trailing the ghost.
        if (flip ? mouth <= gx : mouth >= gx) return 0;
        if (flip ? gx >= ghost - r - 0.2 : gx <= ghost + r + 0.2) return 0;
        return 1;
    };
    const pacO = (gx: number, gy: number) => (t: number) => {
        return inPacman(gx, gy, pacX(t, cols, r, follow, flip), py, r, flip, t) ? 1 : 0;
    };
    const ghostO = (gx: number, gy: number) => (t: number) => {
        const gxCenter = pacX(t, cols, r, follow, flip) + (flip ? follow : -follow);
        return inGhost(gx, gy, gxCenter, py, r) ? 1 : 0;
    };

    for (let gx = 0; gx < cols; gx++) {
        out.push({ gx, gy: py, fill: PACMAN_PELLET, overlay: false, stops: sampleCurve(pelletO(gx), easing, 64) });
    }
    const y0 = Math.max(0, py - r);
    const y1 = Math.min(rows - 1, py + r);
    for (let gy = y0; gy <= y1; gy++) {
        for (let gx = 0; gx < cols; gx++) {
            out.push({ gx, gy, fill: PACMAN_YELLOW, overlay: true, stops: sampleCurve(pacO(gx, gy), easing, 64) });
            out.push({ gx, gy, fill: PACMAN_GHOST, overlay: true, stops: sampleCurve(ghostO(gx, gy), easing, 64) });
        }
    }
    return out;
}

/**
 * Pond ripple: a drop falls down the centre column, hits, then 2–3 true
 * Euclidean circles expand with a soft anti-aliased band, fade before they
 * flatten against the square grid, pause, and loop. `rMax` is the inscribed
 * radius (min of the half-axes), not the corner distance.
 */
export function pondStops(r: number, rMax: number, dropY: number | null, cy: number, easing: Easing): Stop[] {
    // Fade before the mid-sides of the inscribed circle so rings do not flatten into a square.
    // On 9x9, rMax is 4; an ~0.8-cell margin leaves the outer mid-sides dark.
    const margin = Math.min(1.15, Math.max(0.55, rMax * 0.2));
    const rLim = Math.max(1, rMax - margin);
    // Slightly tighter band on small grids so two rings do not fill the disc like a blob.
    const half = rMax <= 5 ? 0.9 : 1.2;
    const oAt = (t: number) => {
        let o = 0;
        if (dropY != null && t < 0.18) {
            const y = (t / 0.16) * cy;
            o = Math.max(o, Math.max(0, 1 - Math.abs(y - dropY) / 0.9));
        }
        if (r < 0.7) o = Math.max(o, pulse(t, 0.18, 0.035, 0.11));
        const starts = [0.2, 0.42, 0.64];
        const travel = 0.28;
        for (const t0 of starts) {
            const u = (t - t0) / travel;
            if (u <= 0 || u >= 1.12) continue;
            const R = u * rLim;
            const dist = Math.abs(r - R);
            // Euclidean band so mid-side and diagonal cells share the ring (a circle, not a diamond).
            const w = dist >= half ? 0 : (1 - dist / half) * (1 - dist / half);
            const fade = 1 - 0.35 * Math.min(1, R / Math.max(1e-6, rLim));
            o = Math.max(o, w * fade);
        }
        if (t >= 0.88) return 0;
        return o;
    };
    return sampleCurve(oAt, easing, 80);
}

const pulse = (t: number, peak: number, attack: number, decay: number) => {
    if (t < peak - attack || t > peak + decay) return 0;
    if (t < peak) return (t - (peak - attack)) / Math.max(1e-6, attack);
    const u = (t - peak) / Math.max(1e-6, decay);
    return (1 - u) * (1 - u);
};

/** Flag content grid (stripes + canton). Spare rows for the wave sit outside this. */
export const FLAG_COLS = 9;
export const FLAG_CONTENT_ROWS = 7;
/** Minimum empty rows above/below the 9×7 flag so a 1-cell wave never clips. */
export const FLAG_SPARE = 1;
/** Shared 9×9 grid the flag sits in, vertically centered, with padding for the wave. */
export const FLAG_ROWS = 9;
export const FLAG_GRID = { cols: FLAG_COLS, rows: FLAG_ROWS } as const;
/** Wave amplitude in cells. */
export const FLAG_WAVE_CELLS = 1;
/** How much of a cycle travels across the fly — a crest and a trough are visible at once. */
export const FLAG_WAVE_SPAN = 0.6;

/** Canton size: official 7/13 of the hoist and 2/5 of the fly, with the 9×7 fallback. */
export const flagCanton = (cols: number, rows: number) => ({
    w: Math.max(3, Math.round((cols * 2) / 5)),
    h: Math.max(2, rows >= 13 ? Math.round((rows * 7) / 13) : Math.round((rows * 3) / 7)),
});

/** Colour of one flag cell in CONTENT grid space, honouring flip. */
export function flagFill(gx: number, gy: number, cols: number, rows: number, flipX = false, flipY = false): string {
    const x = flipX ? cols - 1 - gx : gx;
    const y = flipY ? rows - 1 - gy : gy;
    const { w, h } = flagCanton(cols, rows);
    if (x < w && y < h) {
        // Staggered star field: white on even x+y, blue field otherwise (6×4 checker).
        return (x + y) % 2 === 0 ? FLAG_WHITE : FLAG_BLUE;
    }
    // Seven stripes, red on top and bottom.
    return y % 2 === 0 ? FLAG_RED : FLAG_WHITE;
}

/** One empty row above and below for the wave; remaining rows are stripe content. */
export const flagSpare = (rows: number) => {
    if (rows <= 1) return 0;
    return Math.min(FLAG_SPARE, Math.floor((rows - 1) / 2));
};


/** Column delay as a fraction of the loop (0 at the hoist, FLAG_WAVE_SPAN at the fly). */
export const flagColumnDelay = (gx: number, cols: number) => (cols <= 1 ? 0 : (gx / (cols - 1)) * FLAG_WAVE_SPAN);

/** Sine phase for a column: +1 at the crest, −1 at the trough. */
export const flagPhase = (t: number, gx: number, cols: number, delayGx = gx) => {
    return Math.sin((t - flagColumnDelay(delayGx, cols)) * Math.PI * 2);
};

/** Quantized vertical shift of the flag image, in whole cells (symmetric around 0). */
export const flagRowOffset = (t: number, gx: number, cols: number) => {
    const s = flagPhase(t, gx, cols);
    if (s >= 0.5) return FLAG_WAVE_CELLS;
    if (s <= -0.5) return -FLAG_WAVE_CELLS;
    return 0;
};

/** Colour (or null if off) and fold shading at a fixed grid cell and time. */
export function flagSample(
    gx: number,
    gy: number,
    t: number,
    cols: number,
    rows: number,
    flipX = false,
    flipY = false,
    delayGx = gx,
): { fill: string | null; shade: number } {
    const spare = flagSpare(rows);
    const contentRows = Math.max(1, rows - spare * 2);
    const s = flagPhase(t, delayGx, cols);
    const contentY = gy - spare - flagRowOffset(t, delayGx, cols);
    if (contentY < 0 || contentY >= contentRows) return { fill: null, shade: 0 };
    return { fill: flagFill(gx, contentY, cols, contentRows, flipX, flipY), shade: 0.8 + 0.2 * s };
}

/**
 * Compact occupancy + shade keyframes for a delay=0 column.
 * Stops land at rest, the ±0.5 offset crossings, and the crest/trough so the
 * wave stays sharp without 96 uniform samples.
 */
const FLAG_CURVE_TS: number[] = (() => {
    const ts = new Set<number>([0, 0.25, 0.5, 0.75, 1]);
    const crossings = [1 / 12, 5 / 12, 7 / 12, 11 / 12];
    const eps = 0.002;
    for (const t of crossings) {
        ts.add(r3(t));
        ts.add(r3(Math.max(0, t - eps)));
        ts.add(r3(Math.min(1, t + eps)));
    }
    return [...ts].sort((a, b) => a - b);
})();

const compactFlagCurve = (oAt: (t: number) => number, easing: Easing): Stop[] => {
    const stops = FLAG_CURVE_TS.map((t) => {
        let o = oAt(t);
        if (easing === "steps") o = Math.round(o * 3) / 3;
        return { t, o: r3(Math.min(1, Math.max(0, o))) };
    });
    stops[0] = { t: 0, o: r3(Math.min(1, Math.max(0, oAt(0)))) };
    stops[stops.length - 1] = { t: 1, o: r3(Math.min(1, Math.max(0, oAt(1)))) };
    return stops;
};

/**
 * US flag: a blue canton of staggered white stars over red/white stripes.
 * The shared 9×9 grid holds a 9×7 flag image, vertically centered, with one
 * spare row above and below for the wave. A traveling, quantized (whole-row)
 * sine offset samples the flag so it waves by lighting cells on and off.
 * Fold shading stays in phase with the sine. Off dots fill the rest of the grid.
 */
export function usflagDots(cfg: Config, easing: Easing): SpecialDot[] {
    const { cols, rows } = cfg;
    const flipX = !!cfg.flipX;
    const flipY = !!cfg.flipY;
    const spare = flagSpare(rows);
    const contentRows = Math.max(1, rows - spare * 2);
    const out: SpecialDot[] = [];
    const palette = [FLAG_RED, FLAG_WHITE, FLAG_BLUE];
    const offsets: number[] = [];
    for (let k = -FLAG_WAVE_CELLS; k <= FLAG_WAVE_CELLS; k++) offsets.push(k);
    // Delay is applied as Dot.p so every column of the same colour-pattern shares one compact curve.
    const curves = new Map<string, Stop[]>();
    const curveFor = (gx: number, gy: number, color: string): Stop[] => {
        const key = `${gx}|${gy}|${color}`;
        let stops = curves.get(key);
        if (stops) return stops;
        stops = compactFlagCurve((t) => {
            const { fill, shade } = flagSample(gx, gy, t, cols, rows, flipX, flipY, 0);
            return fill === color ? shade : 0;
        }, easing);
        curves.set(key, stops);
        return stops;
    };
    for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
            const p = r3(flagColumnDelay(gx, cols));
            for (const color of palette) {
                let used = false;
                for (const off of offsets) {
                    const contentY = gy - spare - off;
                    if (contentY >= 0 && contentY < contentRows && flagFill(gx, contentY, cols, contentRows, flipX, flipY) === color) {
                        used = true;
                        break;
                    }
                }
                if (!used) continue;
                out.push({
                    gx,
                    gy,
                    fill: color,
                    overlay: true,
                    p,
                    stops: curveFor(gx, gy, color),
                });
            }
        }
    }
    return out;
}

/** Default fire palette: saturated red edges, bright orange body, near-white core. Customisable. */
export const FLAME_RED = "#ff2a00";
export const FLAME_ORANGE = "#ff9a00";
export const FLAME_CORE = "#fff1a0";
export const FLAME_OFF = "#2a0c08";
export const FLAME_GLOW = "#5a0c00";
export const FLAME_COLOR_STATE = {
    colors: [FLAME_RED, FLAME_ORANGE, FLAME_CORE],
    colorOff: FLAME_OFF,
    colorMap: "grid" as const,
};

export type FlameRole = "core" | "mid" | "edge" | "tip" | "tipL" | "tipR" | "midL" | "midR" | "peakL" | "peakC" | "peakR" | "tongue" | "ember";

/**
 * Canonical 9×9 upright teardrop: a connected body that stays one piece,
 * a one-cell tip that flickers on and off to change height (never detaches
 * or sprouts side arms), a low hot core, and two ember tracks off the shoulders.
 */
const FLAME_MAP_9: Array<Array<FlameRole | null>> = [
    [null, null, "ember", null, null, null, "ember", null, null],
    [null, null, "ember", null, "tip", null, "ember", null, null],
    [null, null, null, "mid", "mid", "mid", null, null, null],
    [null, null, null, "mid", "mid", "mid", null, null, null],
    [null, null, "mid", "mid", "core", "mid", "mid", null, null],
    [null, null, "edge", "core", "core", "core", "edge", null, null],
    [null, null, "edge", "core", "core", "core", "edge", null, null],
    [null, null, "edge", "core", "core", "core", "edge", null, null],
    [null, null, null, "edge", "mid", "edge", null, null, null],
];

const flameMapXY = (gx: number, gy: number, cols: number, rows: number) => {
    if (cols === 9 && rows === 9) return { mx: gx, my: gy };
    if (cols < 1 || rows < 1) return { mx: -1, my: -1 };
    return {
        mx: Math.round((gx / Math.max(1, cols - 1)) * 8),
        my: Math.round((gy / Math.max(1, rows - 1)) * 8),
    };
};

/**
 * 0 if the cell is outside the flame; otherwise a role used for flicker.
 * Hand-authored on the shared 9×9 grid; other sizes map onto that silhouette.
 */
export function flameRole(gx: number, gy: number, cols: number, rows: number): FlameRole | null {
    const { mx, my } = flameMapXY(gx, gy, cols, rows);
    return FLAME_MAP_9[my]?.[mx] ?? null;
}

const FLAME_FRAMES: Record<FlameRole, number[]> = {
    // Base stays present but shimmers so the body doesn't read as a solid rocket.
    core:  [1.00, 0.92, 1.00, 0.88, 0.97, 1.00, 0.90, 0.96, 1.00, 0.86, 0.95, 0.98],
    mid:   [0.95, 0.82, 1.00, 0.78, 0.94, 0.88, 0.70, 0.96, 0.84, 1.00, 0.76, 0.90],
    edge:  [0.82, 0.70, 0.90, 0.62, 0.85, 0.74, 0.58, 0.88, 0.66, 0.80, 0.54, 0.78],
    // The teardrop body (mid) never goes out, so the tip can flicker off without breaking off.
    // The single tip cell at the top jumps on and off so the point never sits as a static triangle.
    peakL: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    peakC: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    peakR: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    midL:  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    tip:   [1.00, 0.00, 1.00, 1.00, 0.00, 1.00, 0.00, 1.00, 1.00, 0.00, 1.00, 0.00],
    midR:  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    tipL:  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    tipR:  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    // Irregular side licks; neighbouring tongues are desynced by phase.
    tongue: [0.00, 0.85, 0.40, 0.00, 0.95, 0.20, 0.00, 0.70, 0.15, 0.00, 1.00, 0.35],
    // Single-cell ember: pops on, then fades. Phase walks it up a track. Leave as-is.
    ember: [0.00, 1.00, 0.70, 0.35, 0.10, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00],
};

const flameStops = (role: FlameRole, easing: Easing): Stop[] => {
    const frames = FLAME_FRAMES[role];
    const n = frames.length;
    const stops: Stop[] = [];
    for (let i = 0; i <= n; i++) {
        const t = r3(i / n);
        let o = frames[i % n];
        if (easing === "steps") o = Math.round(o * 3) / 3;
        stops.push({ t, o: r3(o) });
    }
    stops[stops.length - 1] = { t: 1, o: stops[0].o };
    return stops;
};

const flameMix = (a: string, b: string, t: number) => {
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

const flamePaletteAt = (colors: string[], t: number) => {
    if (!colors.length) return "#ffffff";
    if (colors.length === 1) return colors[0];
    const x = Math.min(1, Math.max(0, t)) * (colors.length - 1);
    const i = Math.min(colors.length - 2, Math.floor(x));
    return flameMix(colors[i], colors[i + 1], x - i);
};

/** Map a flame cell onto the current palette: hot core low-centre, orange around it, red at the edges and tip. */
export function flameFill(gx: number, gy: number, cols: number, rows: number, colors: string[]): string {
    const pal = colors.length ? colors : FLAME_COLOR_STATE.colors;
    const role = flameRole(gx, gy, cols, rows);
    const heat =
        role === "core" ? 1 :
        role === "mid" ? 0.58 :
        role === "edge" ? 0.12 :
        role === "ember" ? 0.2 :
        0.02; // tip, sway, tongues — deep red
    return flamePaletteAt(pal, heat);
}

/**
 * Flickering teardrop flame: a connected upright body with a hot core, a
 * single tip cell that flickers to change height, and embers that rise off
 * the shoulders. The body never breaks into arms or a detached tip.
 */

const occStops = (stops: Stop[], tNorm: number): number => {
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
};

export function flameDots(cfg: Config, easing: Easing): SpecialDot[] {
    const { cols, rows } = cfg;
    const colors = cfg.colors?.length ? cfg.colors : FLAME_COLOR_STATE.colors;
    const curves = new Map<FlameRole, Stop[]>();
    const out: SpecialDot[] = [];
    for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
            const role = flameRole(gx, gy, cols, rows);
            if (!role) continue;
            let stops = curves.get(role);
            if (!stops) {
                stops = flameStops(role, easing);
                curves.set(role, stops);
            }
            const u = rows <= 1 ? 0 : 1 - gy / (rows - 1);
            const { mx, my } = flameMapXY(gx, gy, cols, rows);
            let p = 0;
            if (role === "tongue") {
                // Higher tongues ignite a little later, so a lick reads as rising.
                p = r3((Math.floor(hash(cfg.seed, gx, gy) * 4) / 8) + Math.min(0.25, u * 0.2));
            } else if (role === "ember") {
                // Two tracks: left (x=2, phase 0) and right (x=6, phase 0.5),
                // kept off the swaying tip columns. A 1-frame delay on the
                // higher cell walks the ember up and off.
                const track = mx > 4 ? 0.5 : 0;
                p = r3(track + Math.max(0, 1 - my) * (1 / 12));
            }
            out.push({
                gx,
                gy,
                fill: flameFill(gx, gy, cols, rows, colors),
                overlay: true,
                p,
                stops,
            });
        }
    }
    // Orange-red falloff around the teardrop, tip and embers. Tight body stays on top.
    const phaseOf = (gx: number, gy: number, role: FlameRole) => {
        const u = rows <= 1 ? 0 : 1 - gy / (rows - 1);
        const { mx, my } = flameMapXY(gx, gy, cols, rows);
        if (role === "tongue") return r3((Math.floor(hash(cfg.seed, gx, gy) * 4) / 8) + Math.min(0.25, u * 0.2));
        if (role === "ember") {
            const track = mx > 4 ? 0.5 : 0;
            return r3(track + Math.max(0, 1 - my) * (1 / 12));
        }
        return 0;
    };
    const curveFor = (role: FlameRole) => {
        let s = curves.get(role);
        if (!s) { s = flameStops(role, easing); curves.set(role, s); }
        return s;
    };
    const halo = haloDots(cols, rows, easing, (gx, gy, t) => {
        let f = 0;
        for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
                const role = flameRole(x, y, cols, rows);
                if (!role) continue;
                const o = occStops(curveFor(role), t + phaseOf(x, y, role));
                if (o < 0.04) continue;
                const d = Math.hypot(gx - x, gy - y);
                f = Math.max(f, o * Math.max(0, 1 - d / 2.05) ** 2);
            }
        }
        return f;
    }, [{ fill: FLAME_GLOW, oAt: (f) => Math.max(0, Math.min(0.48, (f - 0.08) / 0.7)) }], { samples: 36, minOcc: 0.05 });
    return [...halo, ...out];
}

export const isSonar = (c: Pick<Config, "art" | "rhythm">) => c.art === "sonar" || c.rhythm === "sonar";

const TAU = Math.PI * 2;
const wrapTau = (a: number) => {
    let x = a % TAU;
    if (x < 0) x += TAU;
    return x;
};

/**
 * PPI-style sonar: a clockwise sweep from the centre, a faint outer ring, and
 * a handful of pings that light as the beam passes and fade out behind it.
 */
export function sonarDots(cfg: Config, easing: Easing): SpecialDot[] {
    const { cols, rows } = cfg;
    const cx = (cols - 1) / 2;
    const cy = (rows - 1) / 2;
    const rMax = Math.min(cx, cy);
    const fill = cfg.colors[0] ?? "#c8f000";
    // Fixed contacts at mixed ranges and bearings (cell centres nearest each point).
    const pingKey = new Set<string>();
    const pingSpecs: Array<[number, number]> = [
        [0.18, 0.78],
        [0.38, 0.58],
        [0.55, 0.86],
        [0.72, 0.48],
        [0.90, 0.70],
    ];
    for (const [af, rf] of pingSpecs) {
        const ang = -Math.PI / 2 + af * TAU;
        const rr = rf * rMax;
        const gx = Math.round(cx + Math.cos(ang) * rr);
        const gy = Math.round(cy + Math.sin(ang) * rr);
        if (gx >= 0 && gx < cols && gy >= 0 && gy < rows) pingKey.add(`${gx},${gy}`);
    }
    const out: SpecialDot[] = [];
    for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
            const dx = gx - cx;
            const dy = gy - cy;
            const dist = Math.hypot(dx, dy);
            if (dist > rMax + 0.4) continue;
            const ang = Math.atan2(dy, dx);
            const ring = Math.abs(dist - rMax) <= 0.55;
            const isPing = pingKey.has(`${gx},${gy}`);
            const oAt = (t: number) => {
                const sweep = -Math.PI / 2 + t * TAU;
                const delta = wrapTau(sweep - ang);
                const beamW = 0.22;
                const trailW = 1.05;
                const beam = Math.max(0, 1 - delta / beamW);
                const trail = Math.max(0, 1 - delta / trailW) * 0.32;
                let o = Math.max(beam, trail);
                if (dist < 0.45) o = Math.max(o, 0.35 + 0.65 * beam);
                if (ring) o = Math.max(o, 0.16);
                if (isPing) {
                    const fade = 0.42 * TAU;
                    if (delta < fade) {
                        const u = 1 - delta / fade;
                        o = Math.max(o, u * u);
                    }
                }
                return o;
            };
            out.push({ gx, gy, fill, overlay: true, stops: sampleCurve(oAt, easing, 72) });
        }
    }
    return out;
}

/** Locked rocket palette: light body, red nose/fins, blue window. Exhaust and stars are fixed accents. */
export const ROCKET_BODY = "#e8e8ee";
export const ROCKET_RED = "#ff3b30";
export const ROCKET_BLUE = "#4da3ff";
export const ROCKET_YELLOW = "#ffe24a";
export const ROCKET_ORANGE = "#ff9a00";
export const ROCKET_STAR = "#ffffff";
export const ROCKET_STAR_DIM = "#7c8498";
export const ROCKET_OFF = "#0b1020";
export const ROCKET_COLOR_STATE = {
    colors: [ROCKET_BODY, ROCKET_RED, ROCKET_BLUE],
    colorOff: ROCKET_OFF,
    colorMap: "grid" as const,
};

export type RocketRole = "body" | "nose" | "fin" | "window" | "exhaust" | "exhaustTip";

/**
 * Canonical 9×9 side-view rocket, flying right: a 3-row white body, red fins,
 * a blue cockpit window, flickering exhaust on the left, and a red nose that
 * steps to a single-cell tip on the middle row (3 tall, then 1 at the point).
 * The tip uses the free column at x=7, so the ship stays put and still fits.
 */
const ROCKET_MAP_9: Array<Array<RocketRole | null>> = [
    [null, null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null, null],
    [null, null, null, null, "fin", null, null, null, null],
    [null, null, "exhaust", "body", "body", "body", "nose", null, null],
    [null, "exhaustTip", "exhaust", "body", "window", "body", "nose", "nose", null],
    [null, null, "exhaust", "body", "body", "body", "nose", null, null],
    [null, null, null, null, "fin", null, null, null, null],
    [null, null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null, null],
];

const rocketAnchor = (cols: number, rows: number) => ({
    ox: Math.floor((cols - 9) / 2),
    oy: Math.floor((rows - 9) / 2),
});

/** Role of a cell in the rocket silhouette, or null if the cell is empty space. */
export function rocketRole(gx: number, gy: number, cols: number, rows: number): RocketRole | null {
    // Keep the hand-authored 9×9 ship on the original grid.
    if (cols <= 9 && rows <= 9) {
        const { ox, oy } = rocketAnchor(cols, rows);
        const mx = gx - ox, my = gy - oy;
        return ROCKET_MAP_9[my]?.[mx] ?? null;
    }
    // 2× nearest-neighbour scale of the 7×5 ship (source cols 1–7, rows 2–6), centred with a little room for stars.
    const sw = 14, sh = 10;
    const ox = Math.max(0, Math.floor((cols - sw) / 2) - 1);
    const oy = Math.floor((rows - sh) / 2);
    const lx = gx - ox, ly = gy - oy;
    if (lx < 0 || ly < 0 || lx >= sw || ly >= sh) return null;
    const mx = 1 + Math.floor(lx / 2);
    const my = 2 + Math.floor(ly / 2);
    return ROCKET_MAP_9[my]?.[mx] ?? null;
}

export const rocketFill = (role: RocketRole): string =>
    role === "nose" || role === "fin" ? ROCKET_RED :
    role === "window" ? ROCKET_BLUE :
    role === "exhaustTip" ? ROCKET_YELLOW :
    role === "exhaust" ? ROCKET_ORANGE :
    ROCKET_BODY;

const evenCurve = (oAt: (t: number) => number, easing: Easing, n = 16): Stop[] => {
    const stops: Stop[] = [];
    for (let i = 0; i <= n; i++) {
        const t = r3(i / n);
        let o = oAt(t);
        if (easing === "steps") o = Math.round(o * 3) / 3;
        stops.push({ t, o: r3(Math.min(1, Math.max(0, o))) });
    }
    stops[0] = { t: 0, o: r3(Math.min(1, Math.max(0, oAt(0)))) };
    stops[stops.length - 1] = { t: 1, o: r3(Math.min(1, Math.max(0, oAt(1)))) };
    return stops;
};

const rocketFlicker = (frames: number[], easing: Easing): Stop[] => {
    const n = frames.length;
    const stops: Stop[] = [];
    for (let i = 0; i <= n; i++) {
        const t = r3(i / n);
        let o = frames[i % n];
        if (easing === "steps") o = Math.round(o * 3) / 3;
        stops.push({ t, o: r3(o) });
    }
    stops[stops.length - 1] = { t: 1, o: stops[0].o };
    return stops;
};

/** One (speed=1) or two (speed=2) tent pulses per loop; width is one cell at that speed. */
const starPulse = (speed: number, easing: Easing, peak: number, span = 9): Stop[] => {
    const width = 1 / (Math.max(3, span) * speed);
    return evenCurve((t) => {
        let best = 0;
        for (let k = 0; k < speed; k++) {
            const center = k / speed;
            let d = Math.abs(t - center);
            d = Math.min(d, 1 - d);
            const u = d / Math.max(1e-6, width / 2);
            if (u < 1) best = Math.max(best, peak * (1 - u));
        }
        return best;
    }, easing, 18);
};

type StarTrack = { gy: number; speed: 1 | 2; dim: boolean; phase: number };

/** Hand-authored 9×9 lanes: stars streak left (opposite the rocket) at mixed speeds. */
const STAR_TRACKS_9: StarTrack[] = [
    { gy: 0, speed: 1, dim: false, phase: 0.00 },
    { gy: 1, speed: 2, dim: true, phase: 0.31 },
    { gy: 2, speed: 1, dim: false, phase: 0.58 },
    { gy: 3, speed: 2, dim: true, phase: 0.14 },
    { gy: 5, speed: 1, dim: true, phase: 0.72 },
    { gy: 6, speed: 2, dim: false, phase: 0.41 },
    { gy: 7, speed: 1, dim: true, phase: 0.87 },
    { gy: 8, speed: 2, dim: false, phase: 0.22 },
];

const starTracks = (rows: number, seed: number): StarTrack[] => {
    if (rows === 9) return STAR_TRACKS_9;
    const out: StarTrack[] = [];
    for (let gy = 0; gy < rows; gy++) {
        out.push({
            gy,
            speed: hash(seed, gy, 3) < 0.45 ? 2 : 1,
            dim: hash(seed, gy, 5) < 0.5,
            phase: r3(hash(seed, gy, 9)),
        });
    }
    return out;
};

/**
 * Rocket flying right through space: the ship holds still (exhaust flickers)
 * while single-cell stars streak left at two parallax speeds. Curves are
 * shared so exports stay compact. The 9×9 silhouette is centered on any grid.
 */
export function rocketDots(cfg: Config, easing: Easing): SpecialDot[] {
    const { cols, rows } = cfg;
    const flipX = !!cfg.flipX;
    const flipY = !!cfg.flipY;
    const at = (gx: number, gy: number) => ({
        x: flipX ? cols - 1 - gx : gx,
        y: flipY ? rows - 1 - gy : gy,
    });
    const solid = evenCurve(() => 1, easing, 2);
    const exhaust = rocketFlicker([1.00, 0.72, 0.95, 0.55, 1.00, 0.68, 0.90, 0.60], easing);
    const tip = rocketFlicker([0.70, 0.15, 0.95, 0.00, 0.80, 0.20, 1.00, 0.25], easing);
    const slow = starPulse(1, easing, 1, cols);
    const fast = starPulse(2, easing, 1, cols);
    const slowDim = starPulse(1, easing, 0.42, cols);
    const fastDim = starPulse(2, easing, 0.42, cols);

    const out: SpecialDot[] = [];
    const push = (gx: number, gy: number, fill: string, stops: Stop[], p = 0) => {
        const { x, y } = at(gx, gy);
        out.push({ gx: x, gy: y, fill, overlay: true, p, stops });
    };

    for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
            const role = rocketRole(gx, gy, cols, rows);
            if (!role) continue;
            const stops = role === "exhaustTip" ? tip : role === "exhaust" ? exhaust : solid;
            push(gx, gy, rocketFill(role), stops, 0);
        }
    }

    for (const track of starTracks(rows, cfg.seed)) {
        const curve = track.dim ? (track.speed === 2 ? fastDim : slowDim) : (track.speed === 2 ? fast : slow);
        const fill = track.dim ? ROCKET_STAR_DIM : ROCKET_STAR;
        for (let gx = 0; gx < cols; gx++) {
            if (rocketRole(gx, track.gy, cols, rows)) continue;
            const p = r3((((cols - 1 - gx) / (track.speed * Math.max(1, cols))) + track.phase) % 1);
            push(gx, track.gy, fill, curve, p);
        }
    }
    return out;
}

/** Line-art spinning globe (Loaders tab). Occupancy only: a 1-dot outline,
 * equator, and two meridians that rotate in place.
 * Interior fill, tropics and continents are off dots — lines only. */
export const isGlobe = (c: Pick<Config, "art" | "rhythm">) => c.art === "globe" && c.rhythm === "globe";

export type GlobeRole = "outline" | "equator" | "interior";
export type GlobeHit = { role: GlobeRole; lon: number; lat: number; d: number };

const wrapPi = (a: number) => {
    let x = ((a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    return x;
};

const globeR = (cols: number, rows: number) => {
    const cx = (cols - 1) / 2;
    const cy = (rows - 1) / 2;
    return { cx, cy, R: Math.min(cx, cy) + 0.05 };
};

const onDisc = (gx: number, gy: number, cols: number, rows: number) => {
    const { cx, cy, R } = globeR(cols, rows);
    return Math.hypot(gx - cx, cy - gy) <= R;
};

/** Camera-space sample of the orthographic sphere, or null outside the disc. */
export function globeHit(gx: number, gy: number, cols: number, rows: number): GlobeHit | null {
    const { cx, cy, R } = globeR(cols, rows);
    const dx = gx - cx;
    const dy = cy - gy;
    const d = Math.hypot(dx, dy);
    if (d > R) return null;
    const z = Math.sqrt(Math.max(0, R * R - dx * dx - dy * dy));
    const lon = Math.atan2(dx, z);
    const lat = Math.asin(Math.max(-1, Math.min(1, dy / R)));
    let role: GlobeRole = "interior";
    if (globeIsOutline(gx, gy, cols, rows)) role = "outline";
    else if (Math.abs(lat) < 0.22) role = "equator";
    return { role, lon, lat, d };
}

/** 1-dot outline: the first and last on-disc cells in each row (a thin ring, not a 2-dot rim). */
export function globeIsOutline(gx: number, gy: number, cols: number, rows: number): boolean {
    if (!onDisc(gx, gy, cols, rows)) return false;
    let minX = cols, maxX = -1;
    for (let x = 0; x < cols; x++) if (onDisc(x, gy, cols, rows)) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
    }
    return gx === minX || gx === maxX;
}

/** Camera longitudes of the two meridian great-circles (90° apart). Limb meridians are omitted — they sit on the outline. */
export function globeMeridianLons(omega: number): number[] {
    const out: number[] = [];
    for (let k = 0; k < 4; k++) {
        const cam = wrapPi((k * Math.PI) / 2 - omega);
        if (Math.abs(cam) > Math.PI / 2 + 0.05) continue;
        if (Math.abs(Math.abs(cam) - Math.PI / 2) < 0.25) continue;
        if (!out.some((v) => Math.abs(v - cam) < 0.01)) out.push(cam);
    }
    return out;
}

/** Interior cells that carry a meridian at this rotation: the nearest 1-dot cell in each row for each visible meridian. */
export function globeMeridianCells(omega: number, cols: number, rows: number): Set<string> {
    const cells = new Set<string>();
    const mers = globeMeridianLons(omega);
    for (const mer of mers) {
        for (let y = 0; y < rows; y++) {
            let best: { x: number; d: number } | null = null;
            for (let x = 0; x < cols; x++) {
                const h = globeHit(x, y, cols, rows);
                if (!h || h.role === "outline") continue;
                const d = Math.abs(h.lon - mer);
                if (!best || d < best.d) best = { x, d };
            }
            if (best && best.d < 0.4) cells.add(`${best.x},${y}`);
        }
    }
    return cells;
}

/** Still-frame occupancy at rest (ω = 0): outline, equator and the central meridian. */
export function globeOnAtRest(gx: number, gy: number, cols: number, rows: number): boolean {
    const h = globeHit(gx, gy, cols, rows);
    if (!h) return false;
    if (h.role === "outline" || h.role === "equator") return true;
    return globeMeridianCells(0, cols, rows).has(`${gx},${gy}`);
}

/** Orthographic spinning Earth: a shaded ocean disc, land and ice sampled
 * from a compact wraparound map so continents scroll with foreshortening. */
const EARTH_MAP = [
    "********************************",
    "**......##..............##....**",
    "*....########........#####...***",
    "....##########......####..#####.",
    "...#####..####.....###....######",
    "...####....##......##......#####",
    "..............##..##...#...####.",
    "........##...####.#.#..##..###..",
    "........###..####..#....#...##..",
    "........###...##...##.......#...",
    ".......####...#....#........##..",
    "........##..........#......###..",
    "........#.................###...",
    "................................",
    "*..............................*",
    "********************************",
];
const EARTH_W = 32, EARTH_H = 16;

function earthTile(lon: number, lat: number): "." | "#" | "*" {
    const u = ((lon / (Math.PI * 2)) + 0.5);
    const uu = ((u % 1) + 1) % 1;
    const v = Math.min(0.999, Math.max(0, 0.5 - lat / Math.PI));
    const x = Math.floor(uu * EARTH_W);
    const y = Math.min(EARTH_H - 1, Math.floor(v * EARTH_H));
    const ch = EARTH_MAP[y]?.[x] ?? ".";
    return ch === "#" || ch === "*" ? ch : ".";
}

/** On a 9×9 disc, thicken land by half a map cell so continents stay readable. */
function earthTileAt(lon: number, lat: number, compact: boolean): "." | "#" | "*" {
    const t = earthTile(lon, lat);
    if (!compact || t !== ".") return t;
    for (const dlon of [-0.14, 0.14]) {
        const n = earthTile(lon + dlon, lat);
        if (n === "#") return "#";
    }
    return t;
}

/** Camera-fixed sun from the right, slightly in front. Soft ~2-cell terminator. */
function earthDay(gx: number, gy: number, cols: number, rows: number): number {
    const { cx, cy, R } = globeR(cols, rows);
    const dx = gx - cx, dy = cy - gy;
    const d = Math.hypot(dx, dy);
    if (d > R) return 0;
    const z = Math.sqrt(Math.max(0, R * R - dx * dx - dy * dy));
    const raw = (dx * 0.92 + dy * 0.05 + z * 0.38) / R;
    const edge = 0.5;
    const u = (raw + edge) / (2 * edge);
    return Math.min(1, Math.max(0, u * u * (3 - 2 * u)));
}

function earthLandFill(lat: number): string {
    const a = Math.abs(lat);
    if (a > 1.1) return EARTH_ICE;
    if (a < 0.35) return EARTH_LAND_DRY;
    return EARTH_LAND;
}

function mixHex(a: string, b: string, t: number): string {
    const hx = (c: string) => {
        const m = /^#?([0-9a-f]{6})$/i.exec(c.trim());
        if (!m) return [0, 0, 0];
        const v = parseInt(m[1], 16);
        return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
    };
    const A = hx(a), B = hx(b);
    const M = A.map((v, i) => Math.round(v + (B[i] - v) * t));
    return "#" + M.map((v) => v.toString(16).padStart(2, "0")).join("");
}

export function globeDots(cfg: Config, easing: Easing): SpecialDot[] {
    const { cols, rows } = cfg;
    const flip = cfg.direction === "left" || cfg.direction === "ccw" || cfg.direction === "up" || !!cfg.flipX;
    const { R } = globeR(cols, rows);
    const compact = Math.min(cols, rows) <= 11;
    const out: SpecialDot[] = [];
    const hold = (o: number): Stop[] => [{ t: 0, o }, { t: 1, o }];
    for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
            const h = globeHit(gx, gy, cols, rows);
            if (!h) continue;
            const z = Math.sqrt(Math.max(0, 1 - (h.d / R) * (h.d / R)));
            const shade = 0.45 + 0.55 * z;
            const day = earthDay(gx, gy, cols, rows);
            const dusk = Math.max(0, 1 - Math.abs(2 * day - 1));
            // Night ocean is the base so the night side stays visible but dark.
            out.push({ gx, gy, fill: EARTH_OCEAN_NIGHT, overlay: false, p: 0, stops: hold(1) });
            if (dusk > 0.12) {
                out.push({ gx, gy, fill: EARTH_DUSK, overlay: true, p: 0, stops: hold(Math.min(0.55, dusk * 0.7)) });
            }
            const dayOcean = mixHex(EARTH_OCEAN_DEEP, EARTH_OCEAN, shade);
            if (day > 0.04) out.push({ gx, gy, fill: dayOcean, overlay: true, p: 0, stops: hold(day) });

            const oLand = (t: number) => {
                const u = ((t % 1) + 1) % 1;
                const omega = u * Math.PI * 2 * (flip ? -1 : 1);
                return earthTileAt(h.lon + omega, h.lat, compact) === "#" ? 1 : 0;
            };
            const oIce = (t: number) => {
                const u = ((t % 1) + 1) % 1;
                const omega = u * Math.PI * 2 * (flip ? -1 : 1);
                return earthTileAt(h.lon + omega, h.lat, compact) === "*" ? 1 : 0;
            };
            let anyLand = false, anyIce = false;
            for (let i = 0; i < 24; i++) {
                const tt = i / 24;
                if (oLand(tt)) anyLand = true;
                if (oIce(tt)) anyIce = true;
            }
            if (anyLand) {
                const landDay = earthLandFill(h.lat);
                out.push({ gx, gy, fill: EARTH_LAND_NIGHT, overlay: true, p: 0, stops: sampleCurve((t) => oLand(t) * (0.55 + 0.2 * (1 - day)), easing, 48) });
                if (day > 0.04) out.push({ gx, gy, fill: landDay, overlay: true, p: 0, stops: sampleCurve((t) => oLand(t) * day, easing, 48) });
            }
            if (anyIce) {
                out.push({ gx, gy, fill: EARTH_ICE_NIGHT, overlay: true, p: 0, stops: sampleCurve((t) => oIce(t) * (0.55 + 0.2 * (1 - day)), easing, 48) });
                if (day > 0.04) out.push({ gx, gy, fill: EARTH_ICE, overlay: true, p: 0, stops: sampleCurve((t) => oIce(t) * day, easing, 48) });
            }
        }
    }
    return out;
}

export const isHeartbeat = (c: Pick<Config, "art" | "rhythm">) => c.art === "heart" && c.rhythm === "pulse";

/** Filled 9×9 heart used by the Heartbeat loader (same cells as the icon stamp). */
const HEART_FILLED_CELLS: Array<[number, number]> = [
    [2, 2], [3, 2], [5, 2], [6, 2],
    [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [6, 3], [7, 3],
    [2, 4], [3, 4], [4, 4], [5, 4], [6, 4],
    [3, 5], [4, 5], [5, 5],
    [4, 6],
];

function heartCells(cols: number, rows: number): Array<[number, number]> {
    if (cols === 9 && rows === 9) return HEART_FILLED_CELLS;
    const out: Array<[number, number]> = [];
    for (const [x, y] of HEART_FILLED_CELLS) {
        out.push([
            Math.round((x / 8) * Math.max(0, cols - 1)),
            Math.round((y / 8) * Math.max(0, rows - 1)),
        ]);
    }
    return out;
}

export const HEART_HALO = "#5a0808";

export function heartbeatDots(cfg: Config, easing: Easing): SpecialDot[] {
    const { cols, rows } = cfg;
    const fill = cfg.colors[0] ?? "#ff2d2d";
    const def = RHYTHM_BY_ID.pulse;
    const floor = cfg.floor ?? 0.05;
    const raw = sampleStops(def.pts, easing);
    const beat: Stop[] = raw.map((s) => ({ t: s.t, o: Math.min(1, floor + (1 - floor) * s.o) }));
    const cells = heartCells(cols, rows);
    const halo = haloDots(cols, rows, easing, (gx, gy, t) => {
        const b = occStops(beat, t);
        let f = 0;
        for (const [x, y] of cells) {
            const d = Math.hypot(gx - x, gy - y);
            f = Math.max(f, Math.max(0, 1 - d / 2.1) ** 2);
        }
        return f * b;
    }, [{ fill: HEART_HALO, oAt: (f) => Math.max(0, Math.min(0.55, (f - 0.06) / 0.65)) }], { samples: 40, minOcc: 0.04 });
    const body: SpecialDot[] = cells.map(([gx, gy]) => ({ gx, gy, fill, overlay: true, p: 0, stops: beat }));
    return [...halo, ...body];
}

export const FIREWORK_HALO = "#5a3a00";
export const FIREWORK_HOT = "#fff8d0";

/** Dim yellow falloff around the burst, crackle sparkles, and a faint launch-trail glow. */
export function fireworksHaloDots(cfg: Config, easing: Easing): SpecialDot[] {
    const { cols, rows } = cfg;
    const fwMx = (cols - 1) / 2;
    const fwMy = rows > cols + 1 ? Math.round((rows - 1) * 0.36) : (rows - 1) / 2;
    const fwRMax = Math.max(0.5, Math.min(fwMx, fwMy, cols - 1 - fwMx) - 0.2);
    const seed = cfg.seed;
    const yellow = cfg.colors[0] ?? "#ffd000";
    const fill = darkenHex(yellow, 0.32);
    const occ: Array<Array<(t: number) => number>> = [];
    for (let gy = 0; gy < rows; gy++) {
        occ[gy] = [];
        for (let gx = 0; gx < cols; gx++) {
            const dx = gx - fwMx, dy = gy - fwMy;
            const r = Math.hypot(dx, dy);
            const ax = Math.abs(dx), ay = Math.abs(dy);
            const rc = Math.max(ax, ay);
            const onLaunch = Math.abs(dx) < 0.51 && gy > fwMy;
            const onCardinal = Math.min(ax, ay) <= 0.51;
            const onDiagonal = Math.abs(ax - ay) <= 0.51;
            const isSparkle = r >= 1.1 && r <= fwRMax + 0.9 && !onLaunch && !onCardinal && !onDiagonal && hash(seed + 41, gx, gy) > 0.34;
            const role: FireworkRole | null = r < 0.85 ? "center" : onLaunch ? "launch" : onCardinal ? "cardinal" : onDiagonal ? "diagonal" : isSparkle ? "sparkle" : null;
            if (!role) {
                occ[gy][gx] = () => 0;
                continue;
            }
            const stops = fireworksStops(r, fwRMax, rc, role, easing, { gx, gy, burstX: fwMx, burstY: fwMy, bottomY: rows - 1, seed });
            occ[gy][gx] = (t) => occStops(stops, t);
        }
    }
    // haloDots asks for every (cell, t) pair; the occupancy grid only depends on t, so build it once per sample time
    const grids = new Map<number, number[][]>();
    const gridAt = (t: number) => {
        let g = grids.get(t);
        if (!g) {
            g = occ.map((row) => row.map((fn) => fn(t)));
            grids.set(t, g);
        }
        return g;
    };
    return haloDots(cols, rows, easing, (gx, gy, t) => {
        let f = 0;
        const grid = gridAt(t);
        for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
                const o = grid[y][x];
                if (o < 0.04) continue;
                const d = Math.hypot(gx - x, gy - y);
                // Halo belongs around the emitters, not on top of them — a dark overlay
                // on the burst core was dimming the brightest pixel (t400u).
                if (d < 0.51) continue;
                const launchCol = Math.abs(x - fwMx) < 0.51 && y > fwMy;
                const half = launchCol && t < 0.3 ? 2.15 : 2.45;
                f = Math.max(f, o * Math.max(0, 1 - d / half) ** 2);
            }
        }
        return f;
    }, [{ fill, oAt: (f) => Math.max(0, Math.min(0.72, (f - 0.04) / 0.65)) }], { samples: 48, minOcc: 0.04 });
}

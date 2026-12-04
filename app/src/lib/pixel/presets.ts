import { ART_BY_ID } from "./arts";
import { RHYTHM_BY_ID } from "./rhythms";
import { isDotShape } from "./dot-shape";
import type { Config, Kind, Rhythm } from "./types";
import { BATTERY_FULL_COLOR_STATE, BATTERY_LOW_COLOR_STATE, EARTH_COLOR_STATE, FLAG_COLOR_STATE, FLAME_COLOR_STATE, PACMAN_COLOR_STATE, ROCKET_COLOR_STATE, ORB_COLOR_STATE, SUBWAY_COLOR_STATE, UFO_COLOR_STATE, isBatteryFull, isBatteryLow, isFlame, isLegacySunset, isPacman, isOrb, isRocket, isSubway, isUfo, isUsFlag } from "./special";
import { DEFAULT_MARQUEE_TEXT } from "./pixel-font";
import { GRADIENT_PRESETS } from "./gradients";

const PULSE_PALETTE = GRADIENT_PRESETS.find((g) => g.id === "pulse")!;


/**
 * Shared default grid density for loaders, icons and patterns.
 * The artwork is always fitted to the output size, so screen cell pitch is
 * `size / (GRID + 2 * PADDING)` and is independent of dotSize/gap (those only
 * set the fill ratio inside a cell). One set of defaults means a dot is the
 * same size on every tab at a given output size.
 */
export const GRID = 9;
export const DOT_SIZE = 6;
export const GAP = 2;
export const PADDING = 1;
export const CELL = DOT_SIZE + GAP; // 8 model units; fill ratio 6/8 = 0.75

export type Density = Pick<Config, "cols" | "rows" | "dotSize" | "gap" | "padding">;

export const DENSITY: Density = { cols: GRID, rows: GRID, dotSize: DOT_SIZE, gap: GAP, padding: PADDING };

/** Default opacity of off (background) dots — dim enough that lit dots stay distinct. */
export const DEFAULT_OFF_OPACITY = 0.25;



/** Default preview / export size in px. */
export const DEFAULT_PREVIEW_SIZE = 96;
/** Previous default, used for a one-time draft migration in v2.13. */
export const LEGACY_PREVIEW_SIZE = 24;

/** View cell counts and fill ratio. Must match buildModel (glow reserve uses intensity, not the toggle). */
export function viewCells(c: Pick<Config, "cols" | "rows" | "dotSize" | "gap" | "padding" | "glow">) {
    const cell = c.dotSize + c.gap;
    const reach = c.glow * c.dotSize * 1.15;
    const padCells = Math.max(c.padding, Math.ceil((reach / cell) * 2) / 2);
    return { cell, padCells, cellsX: c.cols + padCells * 2, cellsY: c.rows + padCells * 2, fill: c.dotSize / cell };
}

/** Screen-pixel pitch of one cell when the artwork is fitted to `size` px wide. */
export function screenPitch(c: Pick<Config, "cols" | "rows" | "dotSize" | "gap" | "padding" | "glow" | "size">, size = c.size) {
    return size / viewCells(c).cellsX;
}

/** Sample glyph for a motion-preset tile, using the current colours and pack. */
export function motionThumbConfig(dc: Config, rhythm: Config["rhythm"]): Config {
    const def = rhythm === "none" ? null : RHYTHM_BY_ID[rhythm];
    const fly = rhythm === "flyout";
    return {
        ...dc,
        kind: fly ? "icon" : "loader",
        art: fly ? "plus" : "ring",
        rhythm,
        direction: def?.defaultDirection ?? "right",
        stagger: def?.defaultStagger ?? 0,
        duration: def?.defaultDuration ?? 1.6,
        flipX: false,
        flipY: false,
        invert: false,
        cols: 9,
        rows: 9,
        padding: 1,
    };
}

/** Thumbnail of an art in the current config, keeping the current density. */
/** Overlay locked palette + forced art/rhythm for choreographed colour-locked presets. */
export function withLockedColors(c: Config): Config {
    if (c.art === "usflag" || isUsFlag(c)) return { ...c, art: "usflag", rhythm: "usflag", ...FLAG_COLOR_STATE };
    if (c.art === "rocket" || isRocket(c) || isLegacySunset(c)) return { ...c, art: "rocket", rhythm: "rocket", ...ROCKET_COLOR_STATE };
    if (c.art === "flame" || isFlame(c)) return { ...c, art: "flame", rhythm: "flame", ...FLAME_COLOR_STATE };
    if (c.art === "pacman" || isPacman(c)) return { ...c, art: "pacman", rhythm: "pacman", ...PACMAN_COLOR_STATE };
    if (c.art === "ufo" || isUfo(c)) return { ...c, art: "ufo", rhythm: "ufo", ...UFO_COLOR_STATE };
    if (c.art === "battery-full" || isBatteryFull(c)) return { ...c, art: "battery-full", rhythm: "battery-full", ...BATTERY_FULL_COLOR_STATE };
    if (c.art === "battery-low" || isBatteryLow(c)) return { ...c, art: "battery-low", rhythm: "battery-low", ...BATTERY_LOW_COLOR_STATE };
    if (c.art === "subway" || isSubway(c)) return { ...c, art: "subway", rhythm: "subway", ...SUBWAY_COLOR_STATE };
    if (c.art === "orb" || isOrb(c)) return { ...c, art: "orb", rhythm: "orb", ...ORB_COLOR_STATE };
    return c;
}

export function thumbConfig(dc: Config, artId: string): Config {
    if (dc.kind === "pattern") return { ...dc, art: artId, rhythm: "none" };
    return withLockedColors({ ...dc, art: artId });
}

export const BASE: Config = {
    kind: "loader",
    art: "ring",
    ...DENSITY,
    dotShape: "round",
    colors: ["#ffffff"],
    colorMap: "motion",
    colorOff: "#4a4a4a",
    offOpacity: DEFAULT_OFF_OPACITY,
    showOff: true,
    bg: false,
    colorBg: "#0b0b10",
    bgRadius: 1.5,
    glowOn: true,
    glow: 0.6,
    weight: 1,
    density: 0.5,
    scale: 2,
    flipX: false,
    flipY: false,
    invert: false,
    iconFilled: false,
    rhythm: "orbit",
    duration: 1.5,
    easing: "smooth",
    stagger: 1,
    direction: "cw",
    floor: 0.05,
    seed: 7,
    size: DEFAULT_PREVIEW_SIZE,
};

const withRhythm = (c: Partial<Config>, r: Rhythm): Partial<Config> => {
    const d = RHYTHM_BY_ID[r];
    return { rhythm: r, direction: d.defaultDirection, stagger: d.defaultStagger, duration: d.defaultDuration, ...c };
};

export interface LoaderPreset {
    id: string;
    name: string;
    config: Partial<Config>;
}

const L = (id: string, name: string, art: string, rhythm: Rhythm, c: Partial<Config>): LoaderPreset => ({
    id,
    name,
    config: { kind: "loader", art, ...withRhythm(c, rhythm) },
});

export const LOADER_PRESETS: LoaderPreset[] = [
    L("think", "Thinking", "think", "think", { glow: 0.4, duration: 1.5, showOff: false, cols: 7, rows: 5, colors: ["#e8e8ee"], colorOff: "#222228", dotShape: "round" }),
    L("upload", "Upload", "upload", "upload", { glow: 1, duration: 2.2, showOff: false, cols: 9, rows: 9, colors: ["#c8f000"], colorOff: "#1a1e10", dotShape: "rounded" }),
    L("orbit", "Orbit", "ring", "orbit", { glow: 0.7, duration: 1.4 }),
    L("halo", "Halo", "ring", "orbit", { direction: "ccw", duration: 2, glow: 0.8, weight: 1 }),
    L("sparkle", "Sparkle", "grid", "sparkle", { glow: 0.7, duration: 2.2, seed: 11 }),
    L("seek", "Corner scan", "frame", "scan", { direction: "cw", duration: 1.3 }),
    L("sonar", "Sonar", "sonar", "sonar", { duration: 2, glow: 1, showOff: false, cols: 11, rows: 11, colors: ["#c8f000"], colorOff: "#222818", dotShape: "round" }),
    L("arrow", "Seek", "arrow-right", "scan", { duration: 1.2, glow: 0.8, weight: 2 }),
    L("typing", "Typing", "row", "wave", { duration: 1.2, stagger: 0.7 }),
    L("heartbeat", "Heartbeat", "heart", "pulse", { duration: 1.4, glow: 0.8 }),
    L("equalizer", "Equalizer", "bars", "meter", { duration: 1.6, stagger: 1, dotShape: "rounded" }),
    L("wave", "Wave", "bars", "barwave", { duration: 0.9, stagger: 1, easing: "smooth", direction: "outward", glow: 0.7, dotShape: "rounded" }),
    L("spokes", "Spokes", "spokes", "orbit", { duration: 1.8, glow: 0.8 }),
    L("breathe", "Breathe", "disc", "breathe", { duration: 2.8, stagger: 0.5, glow: 0.8 }),
    L("rain", "Rain", "grid", "scan", { direction: "down", duration: 1.6, glow: 0.8, dotShape: "square" }),
    L("type", "Typewriter", "grid", "typewriter", { dotShape: "rounded", duration: 3.2, glow: 0.3 }),
    L("bullseye", "Bullseye", "bullseye", "ripple", { direction: "outward", duration: 1.8, stagger: 1, glow: 0.7 }),
    L("monitor", "Monitor", "ecg", "scan", { direction: "right", duration: 1.5, stagger: 1, glow: 0.6 }),
    L("dna", "DNA", "helix", "wave", { direction: "down", duration: 2, stagger: 1 }),
    L("triangle", "Triangle", "triangle", "scan", { direction: "cw", duration: 1.6, stagger: 1 }),
    L("fireworks", "Fireworks", "fireworks", "fireworks", { glow: 0.8, duration: 2.4, cols: 11, rows: 15 }),
    L("pacman", "Pac-Man", "pacman", "pacman", { glow: 0.5, duration: 2.8, showOff: true, cols: 9, rows: 9, dotShape: "round" }),
    L("pond", "Ripple", "pond", "pond", { glow: 0.7, duration: 2.8, cols: 9, rows: 9, floor: 0 }),
    L("aventador", "Aventador", "aventador", "taillight", { glow: 0.85, duration: 2, stagger: 0.28, direction: "right", showOff: true, floor: 0.12, dotShape: "hex" }),
    L("usflag", "US Flag", "usflag", "usflag", { glow: 0.6, duration: 2.8, showOff: true, dotShape: "rounded", cols: 9, rows: 9 }),
    L("rocket", "Rocket", "rocket", "rocket", { glow: 0.7, duration: 2.8, showOff: true, dotShape: "rounded", cols: 9, rows: 9, ...ROCKET_COLOR_STATE }),
    L("flame", "Flame", "flame", "flame", { glow: 0.8, duration: 1.1, showOff: true, dotShape: "rounded", cols: 9, rows: 9, ...FLAME_COLOR_STATE }),
    L("marquee", "Marquee", "marquee", "marquee", { glow: 0, glowOn: false, duration: 16, easing: "steps", showOff: true, cols: 33, rows: 7, colors: ["#ffd000"], colorOff: "#2a2a20", dotShape: "square", text: DEFAULT_MARQUEE_TEXT, stagger: 0, floor: 0 }),
    L("clock", "Local time", "clock", "clock", { glow: 0, glowOn: false, duration: 2, easing: "steps", showOff: true, cols: 29, rows: 7, colors: ["#ffd000"], colorOff: "#2a2a20", dotShape: "square", stagger: 0, floor: 0 }),
    L("weather", "Weather", "weather", "weather", { glow: 1, duration: 9, showOff: false, cols: 9, rows: 9, colors: ["#ffd000"], colorOff: "#1a1e24", dotShape: "round" }),
    L("plasma", "Plasma", "plasma", "plasma", { glow: 1, duration: 2.4, showOff: false, floor: 0, cols: 9, rows: 9, colors: [...PULSE_PALETTE.colors], colorOff: PULSE_PALETTE.colorOff, colorMap: "grid", dotShape: "round" }),
    L("lava", "Lava lamp", "lava", "lava", { glow: 1, duration: 5, showOff: false, floor: 0, cols: 9, rows: 9, colors: ["#ff4a12"], colorOff: "#1a0808", dotShape: "round" }),
    L("globe", "Earth", "globe", "globe", { glow: 1, duration: 8, stagger: 0, direction: "right", floor: 0, easing: "linear", dotShape: "round", cols: 9, rows: 9, ...EARTH_COLOR_STATE }),
    L("ufo", "UFO", "ufo", "ufo", { glow: 1, duration: 3.2, showOff: true, floor: 0, cols: 9, rows: 9, dotShape: "round", ...UFO_COLOR_STATE }),
    L("battery-full", "Battery full", "battery-full", "battery-full", { glow: 1, duration: 3.6, showOff: true, floor: 0, cols: 9, rows: 9, dotShape: "rounded", ...BATTERY_FULL_COLOR_STATE }),
    L("battery-low", "Battery low", "battery-low", "battery-low", { glow: 1, duration: 2.4, showOff: true, floor: 0, cols: 9, rows: 9, dotShape: "rounded", ...BATTERY_LOW_COLOR_STATE }),
    L("subway", "Subway", "subway", "subway", { glow: 0.6, duration: 6, easing: "linear", showOff: true, floor: 0, cols: 33, rows: 7, dotShape: "rounded", ...SUBWAY_COLOR_STATE }),
    L("orb", "Thinking orb", "orb", "orb", { glow: 0.6, duration: 3.6, easing: "linear", showOff: false, floor: 0, cols: 17, rows: 17, dotShape: "round", ...ORB_COLOR_STATE }),
];

/** Character / novelty loaders shown on the More tab of the preset picker. */
export const MORE_LOADER_IDS = new Set(["pacman", "usflag", "rocket", "flame", "marquee", "clock", "weather", "plasma", "lava", "globe", "ufo", "battery-full", "battery-low", "subway", "orb"]);
export const MAIN_LOADER_PRESETS = LOADER_PRESETS.filter((p) => !MORE_LOADER_IDS.has(p.id));
export const MORE_LOADER_PRESETS = LOADER_PRESETS.filter((p) => MORE_LOADER_IDS.has(p.id));



export const ICON_DEFAULTS: Partial<Config> = {
    kind: "icon",
    art: "arrow-right",
    ...DENSITY,
    dotShape: "rounded",
    colors: ["#ffffff"],
    colorOff: "#4a4a4a",
    offOpacity: DEFAULT_OFF_OPACITY,
    colorBg: "#000000",
    bg: false,
    bgRadius: 1.5,
    glowOn: true,
    glow: 0.6,
    weight: 1,
    ...withRhythm({}, "breathe"),
    duration: 2,
    stagger: 0.5,
    floor: 0.35,
};

export const PATTERN_DEFAULTS: Partial<Config> = {
    kind: "pattern",
    art: "checker",
    ...DENSITY,
    dotShape: "square",
    colors: ["#ffffff"],
    colorOff: "#4a4a4a",
    offOpacity: DEFAULT_OFF_OPACITY,
    colorBg: "#000000",
    bg: false,
    glowOn: true,
    glow: 0.6,
    weight: 1,
    scale: 2,
    density: 0.5,
    ...withRhythm({}, "wave"),
    direction: "diagonal",
    duration: 3,
    stagger: 1,
    floor: 0.25,
};

/** Colour fields that belong to the picker, not to a motion/shape preset. */
export const COLOR_KEYS = ["colors", "colorMap", "colorOff", "colorBg", "offOpacity", "showOff", "bg"] as const;
export type ColorState = Pick<Config, (typeof COLOR_KEYS)[number]>;

export function colorState(c: ColorState): ColorState {
    return {
        colors: [...c.colors],
        colorMap: c.colorMap,
        colorOff: c.colorOff,
        colorBg: c.colorBg,
        offOpacity: c.offOpacity,
        showOff: c.showOff,
        bg: c.bg,
    };
}

export function withoutColors<T extends Partial<Config>>(c: T): Omit<T, (typeof COLOR_KEYS)[number]> {
    const out = { ...c };
    for (const k of COLOR_KEYS) delete (out as Partial<Config>)[k];
    return out as Omit<T, (typeof COLOR_KEYS)[number]>;
}

/** Fields that always come from the clicked preset (shape / bitmap / rhythm). */
export const PRESET_IDENTITY_KEYS = ["kind", "art", "rhythm"] as const;

/** User-tweakable fields preserved when switching presets if the user has changed them. */
export const USER_PARAM_KEYS = [
    "cols", "rows", "dotShape", "dotSize", "gap", "padding",
    "duration", "easing", "stagger", "direction", "floor", "seed",
    "weight", "density", "scale", "flipX", "flipY", "invert", "iconFilled",
    "glowOn", "glow", "size", "bgRadius", "text",
    ...COLOR_KEYS,
] as const;

/** Overlay dirty user fields onto a preset base, never replacing the preset's identity. */
export function applyDirty(base: Config, current?: Partial<Config> | ColorState | null, dirty?: Iterable<string> | null): Config {
    if (!current || dirty == null) return base;
    const next: Config = { ...base };
    const skip = new Set<string>(PRESET_IDENTITY_KEYS);
    for (const k of dirty) {
        if (skip.has(k)) continue;
        if (k in (current as object) && (current as unknown as Record<string, unknown>)[k] !== undefined) {
            (next as unknown as Record<string, unknown>)[k] = (current as unknown as Record<string, unknown>)[k];
        }
    }
    return next;
}

export function kindDefaults(kind: Kind, keep?: ColorState, dirty?: Iterable<string>): Config {
    const motion =
        kind === "icon" ? ({ ...BASE, ...withoutColors(ICON_DEFAULTS) } as Config) :
        kind === "pattern" ? ({ ...BASE, ...withoutColors(PATTERN_DEFAULTS) } as Config) :
        ({ ...BASE, ...withoutColors(LOADER_PRESETS[0].config) } as Config);
    if (dirty != null && keep) {
        return clampConfig({ ...applyDirty(motion, keep, dirty), kind, art: motion.art });
    }
    return keep ? { ...motion, ...colorState(keep) } : motion;
}

/** Apply a loader's shape/motion. Colour and other dirty user params come from `keep`. */
export function applyLoaderPreset(p: LoaderPreset, keep?: ColorState, dirty?: Iterable<string>): Config {
    const next = { ...BASE, ...withoutColors(p.config), kind: "loader" } as Config;
    // Locked More presets always use their set palette.
    const lockedColors =
        p.id === "usflag" ? FLAG_COLOR_STATE :
        p.id === "pacman" ? PACMAN_COLOR_STATE :
        p.id === "rocket" ? ROCKET_COLOR_STATE :
        p.id === "flame" ? FLAME_COLOR_STATE :
        p.id === "globe" ? EARTH_COLOR_STATE :
        p.id === "ufo" ? UFO_COLOR_STATE :
        p.id === "battery-full" ? BATTERY_FULL_COLOR_STATE :
        p.id === "battery-low" ? BATTERY_LOW_COLOR_STATE :
        p.id === "subway" ? SUBWAY_COLOR_STATE :
        p.id === "orb" ? ORB_COLOR_STATE :
        null;
    const forcedColors = lockedColors;
    if (dirty != null && keep) {
        const merged = applyDirty(next, keep, dirty);
        return clampConfig({ ...merged, kind: "loader", art: next.art, rhythm: next.rhythm, ...(forcedColors ?? {}) });
    }
    return { ...next, ...(forcedColors ?? (keep ? colorState(keep) : {})) } as Config;
}

/** Retired Preview-as-button fields, stripped from drafts and library items on load. */
export const RETIRED_BUTTON_KEYS = [
    "buttonOn", "buttonMatch", "buttonLabel", "buttonPos", "buttonColor",
    "buttonLabelColor", "buttonRadius", "buttonPadding", "buttonGap", "buttonFillOpacity",
] as const;

export const stripRetiredFields = <T extends Record<string, unknown>>(c: T): T => {
    const out = { ...c };
    for (const k of RETIRED_BUTTON_KEYS) delete out[k];
    return out;
};

export function clampConfig(c: Config): Config {
    const cl = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
    const fromSunset = isLegacySunset(c);
    const fallbackArt = c.kind === "icon" ? "arrow-right" : c.kind === "pattern" ? "checker" : "ring";
    const art = fromSunset ? "rocket" : (ART_BY_ID[c.art] ? c.art : fallbackArt);
    let rhythm = fromSunset ? "rocket" as Config["rhythm"] : c.rhythm;
    let direction = c.direction;
    if (rhythm === "flyout" && c.kind !== "icon") rhythm = c.kind === "pattern" ? "wave" : "orbit";
    if (rhythm === "flyout" && !["right", "left", "up", "down"].includes(direction)) direction = "right";
    const forcedColors = fromSunset ? ROCKET_COLOR_STATE : {};
    const out = {
        ...c,
        ...forcedColors,
        art,
        rhythm,
        direction,
        cols: Math.round(cl(c.cols, 3, 48)),
        rows: Math.round(cl(c.rows, 3, 48)),
        dotSize: cl(c.dotSize, 1, 16),
        gap: cl(c.gap, 0, 12),
        duration: cl(c.duration, 0.2, 20),
        stagger: cl(c.stagger, 0, 1),
        floor: cl(c.floor, 0, 1),
        glow: cl(c.glow, 0, 1.5),
        glowOn: !!c.glowOn,
        offOpacity: cl(c.offOpacity, 0, 1),
        weight: cl(c.weight, 1, 4),
        density: cl(c.density, 0, 1),
        scale: Math.round(cl(c.scale, 1, 8)),
        size: Math.round(cl(c.size ?? DEFAULT_PREVIEW_SIZE, 8, 512)),
        text: typeof c.text === "string" ? c.text.slice(0, 80) : c.text,
        colors: (c.colors?.length ? c.colors : ["#ffffff"]).slice(0, 3),
        iconFilled: !!c.iconFilled,
        dotShape: isDotShape(c.dotShape) ? c.dotShape : BASE.dotShape,
    } as Config;
    return withLockedColors(stripRetiredFields(out as unknown as Record<string, unknown>) as unknown as Config);
}

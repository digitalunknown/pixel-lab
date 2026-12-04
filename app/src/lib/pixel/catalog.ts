import { artsOfKind } from "./arts";
import { DOT_SIZE, GAP, MAIN_LOADER_PRESETS, MORE_LOADER_PRESETS, applyLoaderPreset, clampConfig, kindDefaults, viewCells } from "./presets";
import { isColorLocked } from "./special";
import { GRADIENT_PRESETS } from "./gradients";
import type { ColorMap, Config } from "./types";

const PULSE_PALETTE = GRADIENT_PRESETS.find((g) => g.id === "pulse")!;

export type GalleryTab = "loader" | "icon" | "pattern" | "more";

export interface GalleryExample {
    id: string;
    tab: GalleryTab;
    name: string;
    /** Baked, finished config. Never mutate this object. */
    config: Config;
    /** Still-frame phase (0–1) for thumbs and contact sheets. Default 0.35. */
    stillPhase?: number;
}

export const GALLERY_FILTERS = [
    { id: "all", label: "All" },
    { id: "loader", label: "Loaders" },
    { id: "icon", label: "Icons" },
    { id: "pattern", label: "Patterns" },
    { id: "more", label: "More" },
] as const;

export type GalleryFilter = (typeof GALLERY_FILTERS)[number]["id"];

export const GALLERY_SECTIONS: { id: GalleryTab; label: string }[] = [
    { id: "loader", label: "Loaders" },
    { id: "icon", label: "Icons" },
    { id: "pattern", label: "Patterns" },
    { id: "more", label: "More" },
];

/** Signal colours for baked examples. The UI chrome stays monochrome. */
export const BAKE_COLORS = {
    white: "#ffffff",
    blue: "#2f9bff",
    lime: "#c8f000",
    yellow: "#ffd000",
    red: "#ff2d2d",
} as const;

/**
 * CSS px from cell centre to cell centre in the Gallery (and baked export / remix size).
 * The visible dot keeps the model fill ratio (dot 6 / cell 8): 3.75 CSS px dots, 1.25 CSS px gaps.
 * At DPR 2 the cell pitch is a whole 10 device px; the 7.5 / 2.5 device-px split is the exact ratio.
 */
export const GALLERY_PITCH = 5;
export const GALLERY_DOT = GALLERY_PITCH * (DOT_SIZE / (DOT_SIZE + GAP)); // 3.75
export const GALLERY_GAP = GALLERY_PITCH - GALLERY_DOT; // 1.25
/** Glow intensity baked into every Gallery example unless a bake overrides it. 0.6 is 60% on the Builder slider (the slider still goes to 1.5 / 150%). Marquee and Local time override this to 0. */
export const GALLERY_GLOW = 0.6;

/** Natural CSS width of an artwork at the gallery pitch (glow reserve included). */
export function galleryArtSize(c: Pick<Config, "cols" | "rows" | "dotSize" | "gap" | "padding" | "glow">): number {
    return Math.max(8, Math.round(GALLERY_PITCH * viewCells(c).cellsX));
}

type Bake = {
    /** Square shorthand. Ignored on a side when `cols` or `rows` is set. */
    grid?: number;
    cols?: number;
    rows?: number;
    color?: string;
    duration?: number;
    stillPhase?: number;
    /** When false, unlit dots are hidden so only the lit shape remains. Default true. */
    showOff?: boolean;
    /** Override the gallery-wide 60% glow (e.g. a small, crisp thinking indicator, or 0 for Marquee / Local time). */
    glow?: number;
    /** Full 2–3 colour palette. Used instead of `color` when a Builder gradient is baked in. */
    colors?: string[];
    colorOff?: string;
    colorMap?: ColorMap;
    floor?: number;
};

/**
 * Per-example bake: grid, colour and speed, chosen to suit the piece.
 * Colour-locked More scenes are omitted (they keep their locked palettes and baked grid).
 */
const BAKES: Record<string, Bake> = {
    // Square for spinners, icons and scenes. Wide bars for progress / scan / type.
    // Tiny 3×3 and 5×5 loaders read as small marks at the fixed gallery pitch.
    "loader:orbit": { grid: 5, color: BAKE_COLORS.blue, duration: 1.1, showOff: false },
    "loader:halo": { grid: 9, color: BAKE_COLORS.white, duration: 2.4, showOff: false },
    "loader:sparkle": { grid: 13, color: BAKE_COLORS.white, duration: 1.6, showOff: false },
    "loader:seek": { cols: 9, rows: 5, color: BAKE_COLORS.lime, duration: 1.05, stillPhase: 0.2, showOff: true },
    "loader:sonar": { grid: 11, color: BAKE_COLORS.lime, duration: 2, showOff: false },
    "loader:arrow": { grid: 9, color: BAKE_COLORS.red, duration: 1, showOff: false },
    "loader:typing": { cols: 9, rows: 3, color: BAKE_COLORS.white, duration: 0.85, stillPhase: 0.2, showOff: false },
    "loader:heartbeat": { grid: 9, color: BAKE_COLORS.red, duration: 1.4, showOff: false },
    "loader:equalizer": { cols: 9, rows: 5, color: BAKE_COLORS.lime, duration: 1.15, showOff: true },
    "loader:wave": { cols: 9, rows: 5, color: BAKE_COLORS.white, duration: 0.8, showOff: true },
    "loader:spokes": { grid: 9, color: BAKE_COLORS.yellow, duration: 1.45, showOff: false },
    "loader:breathe": { grid: 9, color: BAKE_COLORS.white, duration: 3.2, stillPhase: 0, showOff: false },
    "loader:rain": { cols: 15, rows: 7, color: BAKE_COLORS.blue, duration: 1.35, showOff: true },
    "loader:type": { cols: 15, rows: 5, color: BAKE_COLORS.white, duration: 2.8, showOff: true },
    "loader:bullseye": { grid: 9, color: BAKE_COLORS.red, duration: 1.9, showOff: false },
    "loader:monitor": { cols: 15, rows: 5, color: BAKE_COLORS.lime, duration: 1.25, showOff: true },
    "loader:dna": { cols: 7, rows: 15, color: BAKE_COLORS.blue, duration: 2.1, showOff: false },
    "loader:triangle": { grid: 9, color: BAKE_COLORS.red, duration: 1.45, stillPhase: 0, showOff: false },
    "loader:fireworks": { cols: 11, rows: 15, color: BAKE_COLORS.yellow, duration: 2.4, stillPhase: 0.48, showOff: false },
    "loader:pond": { grid: 9, color: BAKE_COLORS.blue, duration: 2.8, stillPhase: 0.42, showOff: false, floor: 0 },
    "loader:aventador": { cols: 16, rows: 9, color: BAKE_COLORS.red, duration: 2, showOff: false },
    "loader:globe": { grid: 9, color: BAKE_COLORS.white, duration: 2.8, showOff: false },

    // Arrows and chevrons need 9×9 to read as arrows; simpler marks can be tighter.
    "icon:arrow-right": { grid: 9, color: BAKE_COLORS.blue, duration: 1.8 },
    "icon:arrow-left": { grid: 9, color: BAKE_COLORS.blue, duration: 1.8 },
    "icon:arrow-up": { grid: 9, color: BAKE_COLORS.lime, duration: 1.8 },
    "icon:arrow-down": { grid: 9, color: BAKE_COLORS.lime, duration: 1.8 },
    "icon:chevron-right": { grid: 9, color: BAKE_COLORS.yellow, duration: 2 },
    "icon:chevron-left": { grid: 9, color: BAKE_COLORS.yellow, duration: 2 },
    "icon:chevron-up": { grid: 9, color: BAKE_COLORS.white, duration: 2 },
    "icon:chevron-down": { grid: 9, color: BAKE_COLORS.white, duration: 2 },
    "icon:check": { grid: 9, color: BAKE_COLORS.lime, duration: 2.2 },
    "icon:close": { grid: 9, color: BAKE_COLORS.red, duration: 1.7 },
    "icon:plus": { grid: 5, color: BAKE_COLORS.white, duration: 2.4 },
    "icon:minus": { grid: 7, color: BAKE_COLORS.white, duration: 2.6 },
    "icon:play": { grid: 9, color: BAKE_COLORS.lime, duration: 1.6 },
    "icon:pause": { grid: 9, color: BAKE_COLORS.yellow, duration: 2.2 },
    "icon:stop": { grid: 9, color: BAKE_COLORS.red, duration: 2.4 },
    "icon:heart": { grid: 9, color: BAKE_COLORS.red, duration: 1.5 },
    "icon:bolt": { grid: 9, color: BAKE_COLORS.yellow, duration: 1.4 },
    "icon:sparkle": { grid: 9, color: BAKE_COLORS.lime, duration: 2 },
    "icon:search": { grid: 9, color: BAKE_COLORS.white, duration: 2.2 },
    "icon:menu": { grid: 9, color: BAKE_COLORS.white, duration: 2.8 },
    "icon:ellipsis": { grid: 9, color: BAKE_COLORS.blue, duration: 2.4 },
    "icon:sun": { grid: 9, color: BAKE_COLORS.yellow, duration: 3 },
    "icon:download": { grid: 9, color: BAKE_COLORS.blue, duration: 1.7 },
    "icon:circle": { grid: 9, color: BAKE_COLORS.white, duration: 2.6 },
    "icon:dot": { grid: 3, color: BAKE_COLORS.lime, duration: 1.8 },

    "pattern:checker": { grid: 15, color: BAKE_COLORS.yellow, duration: 2.4 },
    "pattern:stripes-h": { grid: 13, color: BAKE_COLORS.blue, duration: 2.2 },
    "pattern:stripes-v": { grid: 13, color: BAKE_COLORS.lime, duration: 2.6 },
    "pattern:stripes-d": { grid: 15, color: BAKE_COLORS.white, duration: 2.8 },
    "pattern:dots": { grid: 17, color: BAKE_COLORS.white, duration: 3.2 },
    "pattern:dots-hex": { grid: 15, color: BAKE_COLORS.lime, duration: 3 },
    "pattern:bayer": { grid: 15, color: BAKE_COLORS.yellow, duration: 2.5 },
    "pattern:noise": { grid: 21, color: BAKE_COLORS.white, duration: 4 },
    "pattern:gradient": { grid: 17, color: BAKE_COLORS.blue, duration: 3.6 },
    "pattern:vignette": { grid: 15, color: BAKE_COLORS.white, duration: 3.2 },
    // Period-3 patterns: use a multiple of 3 so the tile fills instead of looking sparse.
    "pattern:plus-grid": { grid: 15, color: BAKE_COLORS.yellow, duration: 2.2 },
    "pattern:zigzag": { grid: 17, color: BAKE_COLORS.lime, duration: 2.4 },
    "pattern:waves": { grid: 21, color: BAKE_COLORS.blue, duration: 3.8 },
    "pattern:bricks": { grid: 15, color: BAKE_COLORS.yellow, duration: 2.8 },
    "pattern:squares": { grid: 9, color: BAKE_COLORS.white, duration: 2.6 },
    "pattern:diamonds": { grid: 15, color: BAKE_COLORS.lime, duration: 2.4 },
    "pattern:rings": { grid: 9, color: BAKE_COLORS.blue, duration: 3 },
    "pattern:crosshatch": { grid: 15, color: BAKE_COLORS.yellow, duration: 2.2 },
    "more:marquee": { cols: 33, rows: 7, color: BAKE_COLORS.yellow, duration: 16, showOff: true, glow: 0 },
    "more:clock": { cols: 29, rows: 7, color: BAKE_COLORS.yellow, duration: 2, showOff: true, glow: 0 },
    "more:weather": { grid: 9, color: BAKE_COLORS.yellow, duration: 9, stillPhase: 0.08, showOff: false },
    "more:plasma": { grid: 9, duration: 2.4, stillPhase: 0.2, showOff: false, floor: 0, colors: [...PULSE_PALETTE.colors], colorOff: PULSE_PALETTE.colorOff, colorMap: "grid" },
    "more:lava": { grid: 9, color: "#ff4a12", duration: 5, stillPhase: 0.3, showOff: false, floor: 0 },
    "more:globe": { grid: 9, duration: 8, stillPhase: 0.2, showOff: false },
    "loader:think": { cols: 7, rows: 5, color: "#e8e8ee", duration: 1.5, showOff: false, glow: 0.4 },
    "loader:upload": { grid: 9, color: BAKE_COLORS.lime, duration: 2.2, showOff: false },
    "more:battery-full": { grid: 9, duration: 3.6, stillPhase: 0.72, showOff: true, floor: 0 },
    "more:battery-low": { grid: 9, duration: 2.4, stillPhase: 0.12, showOff: true, floor: 0 },
    "more:subway": { cols: 33, rows: 7, duration: 6, stillPhase: 0.5, showOff: true, floor: 0 },
    "more:orb": { grid: 17, duration: 3.6, stillPhase: 0.25, showOff: false, floor: 0 },
};


function cloneConfig(c: Config): Config {
    return clampConfig({ ...c, colors: [...c.colors] });
}


function withGalleryGlow(c: Config): Config {
    const next = { ...c, glowOn: true, glow: GALLERY_GLOW };
    return clampConfig({ ...next, size: galleryArtSize(next) });
}

function bake(id: string, base: Config): { config: Config; stillPhase?: number } {
    const b = BAKES[id];
    if (!b) {
        return { config: withGalleryGlow(clampConfig({ ...base })) };
    }
    const next: Config = { ...base };
    if (b.cols != null || b.rows != null || b.grid != null) {
        next.cols = b.cols ?? b.grid ?? next.cols;
        next.rows = b.rows ?? b.grid ?? next.rows;
    }
    // Colour-locked scenes keep their palette; size, speed and off-dots still bake.
    if (!isColorLocked(base)) {
        if (b.colors?.length) {
            next.colors = [...b.colors];
            if (b.colorOff) next.colorOff = b.colorOff;
            if (b.colorMap) next.colorMap = b.colorMap;
        } else if (b.color) next.colors = [b.color];
    }
    if (b.duration != null) next.duration = b.duration;
    if (b.showOff != null) next.showOff = b.showOff;
    if (b.floor != null) next.floor = b.floor;
    else if (id.startsWith("icon:")) next.showOff = false;
    const clamped = clampConfig(next);
    let config = withGalleryGlow(clamped);
    if (b.glow != null) config = clampConfig({ ...config, glow: b.glow, glowOn: b.glow > 0, size: galleryArtSize({ ...config, glow: b.glow }) });
    return { config, stillPhase: b.stillPhase };
}

function example(id: string, tab: GalleryTab, name: string, base: Config): GalleryExample {
    const baked = bake(id, base);
    return { id, tab, name, config: baked.config, stillPhase: baked.stillPhase };
}

export const GALLERY_EXAMPLES: GalleryExample[] = [
    // More scenes lead the single Gallery feed; the rest keep their previous order.
    ...MORE_LOADER_PRESETS.map((p) => {
        const id = `more:${p.id}`;
        return example(id, "more", p.name, applyLoaderPreset(p));
    }),
    ...MAIN_LOADER_PRESETS.map((p) => {
        const id = `loader:${p.id}`;
        return example(id, "loader", p.name, applyLoaderPreset(p));
    }),
    ...artsOfKind("icon").map((a) => {
        const id = `icon:${a.id}`;
        return example(id, "icon", a.label, clampConfig({ ...kindDefaults("icon"), art: a.id }));
    }),
    ...artsOfKind("pattern").map((a) => {
        const id = `pattern:${a.id}`;
        return example(id, "pattern", a.label, clampConfig({ ...kindDefaults("pattern"), art: a.id }));
    }),
];

export function exampleById(id: string): GalleryExample | undefined {
    return GALLERY_EXAMPLES.find((e) => e.id === id);
}

/** Safe gallery tweaks: change the leading palette colour (no-op when the example locks its colours). */
export function withPaletteColor(config: Config, color: string): Config {
    if (isColorLocked(config)) return cloneConfig(config);
    const colors = [...config.colors];
    colors[0] = color;
    return clampConfig({ ...config, colors });
}

export function withExportSize(config: Config, size: number): Config {
    return clampConfig({ ...config, size });
}

export function tweakedConfig(example: GalleryExample, color?: string, size?: number): Config {
    let c = cloneConfig(example.config);
    if (color) c = withPaletteColor(c, color);
    if (size != null) c = withExportSize(c, size);
    return c;
}

export const GALLERY_COUNTS = GALLERY_SECTIONS.reduce(
    (acc, s) => {
        acc[s.id] = GALLERY_EXAMPLES.filter((e) => e.tab === s.id).length;
        return acc;
    },
    { loader: 0, icon: 0, pattern: 0, more: 0 } as Record<GalleryTab, number>,
);

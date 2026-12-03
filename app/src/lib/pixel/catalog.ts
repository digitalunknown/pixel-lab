import { artsOfKind } from "./arts";
import { MAIN_LOADER_PRESETS, MORE_LOADER_PRESETS, applyLoaderPreset, clampConfig, kindDefaults } from "./presets";
import { isColorLocked } from "./special";
import type { Config } from "./types";

export type GalleryTab = "loader" | "icon" | "pattern" | "more";

export interface GalleryExample {
    id: string;
    tab: GalleryTab;
    name: string;
    /** Baked, finished config. Never mutate this object. */
    config: Config;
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

type Bake = {
    grid?: number;
    color?: string;
    duration?: number;
};

/**
 * Per-example bake: grid, colour and speed, chosen to suit the piece.
 * Colour-locked More scenes are omitted (they stay on their 9×9 locked palettes).
 */
const BAKES: Record<string, Bake> = {
    "loader:orbit": { grid: 7, color: BAKE_COLORS.blue, duration: 1.1 },
    "loader:halo": { grid: 11, color: BAKE_COLORS.white, duration: 2.4 },
    "loader:sparkle": { grid: 13, color: BAKE_COLORS.yellow, duration: 1.6 },
    "loader:seek": { grid: 9, color: BAKE_COLORS.lime, duration: 1.05 },
    "loader:sonar": { grid: 13, color: BAKE_COLORS.blue, duration: 2 },
    "loader:arrow": { grid: 7, color: BAKE_COLORS.red, duration: 1 },
    "loader:typing": { grid: 9, color: BAKE_COLORS.white, duration: 0.85 },
    "loader:heartbeat": { grid: 9, color: BAKE_COLORS.red, duration: 1.15 },
    "loader:equalizer": { grid: 11, color: BAKE_COLORS.lime, duration: 1.15 },
    "loader:wave": { grid: 11, color: BAKE_COLORS.blue, duration: 0.8 },
    "loader:spokes": { grid: 9, color: BAKE_COLORS.yellow, duration: 1.45 },
    "loader:breathe": { grid: 7, color: BAKE_COLORS.white, duration: 3.2 },
    "loader:rain": { grid: 15, color: BAKE_COLORS.blue, duration: 1.35 },
    "loader:type": { grid: 13, color: BAKE_COLORS.lime, duration: 2.8 },
    "loader:bullseye": { grid: 11, color: BAKE_COLORS.red, duration: 1.9 },
    "loader:monitor": { grid: 11, color: BAKE_COLORS.lime, duration: 1.25 },
    "loader:dna": { grid: 13, color: BAKE_COLORS.blue, duration: 2.1 },
    "loader:arcs": { grid: 11, color: BAKE_COLORS.yellow, duration: 1.4 },
    "loader:triangle": { grid: 9, color: BAKE_COLORS.red, duration: 1.45 },
    "loader:fireworks": { grid: 11, color: BAKE_COLORS.yellow, duration: 1.7 },
    "loader:pond": { grid: 17, color: BAKE_COLORS.blue, duration: 2.8 },
    "loader:aventador": { grid: 9, color: BAKE_COLORS.red, duration: 2 },
    "loader:globe": { grid: 13, color: BAKE_COLORS.white, duration: 3.2 },

    "icon:arrow-right": { grid: 7, color: BAKE_COLORS.blue, duration: 1.8 },
    "icon:arrow-left": { grid: 7, color: BAKE_COLORS.blue, duration: 1.8 },
    "icon:arrow-up": { grid: 7, color: BAKE_COLORS.lime, duration: 1.8 },
    "icon:arrow-down": { grid: 7, color: BAKE_COLORS.lime, duration: 1.8 },
    "icon:chevron-right": { grid: 7, color: BAKE_COLORS.yellow, duration: 2 },
    "icon:chevron-left": { grid: 7, color: BAKE_COLORS.yellow, duration: 2 },
    "icon:chevron-up": { grid: 7, color: BAKE_COLORS.white, duration: 2 },
    "icon:chevron-down": { grid: 7, color: BAKE_COLORS.white, duration: 2 },
    "icon:check": { grid: 7, color: BAKE_COLORS.lime, duration: 2.2 },
    "icon:close": { grid: 7, color: BAKE_COLORS.red, duration: 1.7 },
    "icon:plus": { grid: 5, color: BAKE_COLORS.white, duration: 2.4 },
    "icon:minus": { grid: 7, color: BAKE_COLORS.white, duration: 2.6 },
    "icon:play": { grid: 9, color: BAKE_COLORS.lime, duration: 1.6 },
    "icon:pause": { grid: 9, color: BAKE_COLORS.yellow, duration: 2.2 },
    "icon:stop": { grid: 7, color: BAKE_COLORS.red, duration: 2.4 },
    "icon:heart": { grid: 9, color: BAKE_COLORS.red, duration: 1.5 },
    "icon:bolt": { grid: 9, color: BAKE_COLORS.yellow, duration: 1.4 },
    "icon:sparkle": { grid: 9, color: BAKE_COLORS.lime, duration: 2 },
    "icon:search": { grid: 9, color: BAKE_COLORS.white, duration: 2.2 },
    "icon:menu": { grid: 9, color: BAKE_COLORS.white, duration: 2.8 },
    "icon:ellipsis": { grid: 9, color: BAKE_COLORS.blue, duration: 2.4 },
    "icon:sun": { grid: 9, color: BAKE_COLORS.yellow, duration: 3 },
    "icon:download": { grid: 9, color: BAKE_COLORS.blue, duration: 1.7 },
    "icon:circle": { grid: 9, color: BAKE_COLORS.white, duration: 2.6 },
    "icon:dot": { grid: 5, color: BAKE_COLORS.lime, duration: 1.8 },

    "pattern:checker": { grid: 15, color: BAKE_COLORS.yellow, duration: 2.4 },
    "pattern:stripes-h": { grid: 13, color: BAKE_COLORS.blue, duration: 2.2 },
    "pattern:stripes-v": { grid: 13, color: BAKE_COLORS.lime, duration: 2.6 },
    "pattern:stripes-d": { grid: 15, color: BAKE_COLORS.white, duration: 2.8 },
    "pattern:dots": { grid: 17, color: BAKE_COLORS.white, duration: 3.2 },
    "pattern:dots-hex": { grid: 15, color: BAKE_COLORS.lime, duration: 3 },
    "pattern:bayer": { grid: 13, color: BAKE_COLORS.yellow, duration: 2.5 },
    "pattern:noise": { grid: 21, color: BAKE_COLORS.white, duration: 4 },
    "pattern:gradient": { grid: 17, color: BAKE_COLORS.blue, duration: 3.6 },
    "pattern:vignette": { grid: 15, color: BAKE_COLORS.white, duration: 3.2 },
    "pattern:plus-grid": { grid: 13, color: BAKE_COLORS.yellow, duration: 2.2 },
    "pattern:zigzag": { grid: 17, color: BAKE_COLORS.lime, duration: 2.4 },
    "pattern:waves": { grid: 21, color: BAKE_COLORS.blue, duration: 3.8 },
    "pattern:bricks": { grid: 15, color: BAKE_COLORS.yellow, duration: 2.8 },
    "pattern:squares": { grid: 9, color: BAKE_COLORS.white, duration: 2.6 },
    "pattern:diamonds": { grid: 15, color: BAKE_COLORS.lime, duration: 2.4 },
    "pattern:rings": { grid: 9, color: BAKE_COLORS.blue, duration: 3 },
    "pattern:crosshatch": { grid: 13, color: BAKE_COLORS.yellow, duration: 2.2 },
};

function cloneConfig(c: Config): Config {
    return clampConfig({ ...c, colors: [...c.colors] });
}

function bake(id: string, base: Config): Config {
    const b = BAKES[id];
    if (!b) return base;
    // Colour-locked scenes keep their palette and 9×9 grid (clampConfig already forces this).
    if (isColorLocked(base)) return base;
    const next: Config = { ...base };
    if (b.grid) {
        next.cols = b.grid;
        next.rows = b.grid;
    }
    if (b.color) next.colors = [b.color];
    if (b.duration != null) next.duration = b.duration;
    return clampConfig(next);
}

export const GALLERY_EXAMPLES: GalleryExample[] = [
    ...MAIN_LOADER_PRESETS.map((p) => {
        const id = `loader:${p.id}`;
        return { id, tab: "loader" as const, name: p.name, config: bake(id, applyLoaderPreset(p)) };
    }),
    ...artsOfKind("icon").map((a) => {
        const id = `icon:${a.id}`;
        return { id, tab: "icon" as const, name: a.label, config: bake(id, clampConfig({ ...kindDefaults("icon"), art: a.id })) };
    }),
    ...artsOfKind("pattern").map((a) => {
        const id = `pattern:${a.id}`;
        return { id, tab: "pattern" as const, name: a.label, config: bake(id, clampConfig({ ...kindDefaults("pattern"), art: a.id })) };
    }),
    ...MORE_LOADER_PRESETS.map((p) => {
        const id = `more:${p.id}`;
        return { id, tab: "more" as const, name: p.name, config: bake(id, applyLoaderPreset(p)) };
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

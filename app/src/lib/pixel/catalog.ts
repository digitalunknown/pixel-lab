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

function cloneConfig(c: Config): Config {
    return clampConfig({ ...c, colors: [...c.colors] });
}

export const GALLERY_EXAMPLES: GalleryExample[] = [
    ...MAIN_LOADER_PRESETS.map((p) => ({
        id: `loader:${p.id}`,
        tab: "loader" as const,
        name: p.name,
        config: applyLoaderPreset(p),
    })),
    ...artsOfKind("icon").map((a) => ({
        id: `icon:${a.id}`,
        tab: "icon" as const,
        name: a.label,
        config: clampConfig({ ...kindDefaults("icon"), art: a.id }),
    })),
    ...artsOfKind("pattern").map((a) => ({
        id: `pattern:${a.id}`,
        tab: "pattern" as const,
        name: a.label,
        config: clampConfig({ ...kindDefaults("pattern"), art: a.id }),
    })),
    ...MORE_LOADER_PRESETS.map((p) => ({
        id: `more:${p.id}`,
        tab: "more" as const,
        name: p.name,
        config: applyLoaderPreset(p),
    })),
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

import { BASE, DEFAULT_PREVIEW_SIZE, LEGACY_PREVIEW_SIZE, RETIRED_BUTTON_KEYS, clampConfig, stripRetiredFields } from "./presets";
import type { Config } from "./types";

export interface LibraryItem {
    id: string;
    name: string;
    createdAt: number;
    updatedAt: number;
    config: Config;
}

const KEY = "pixel-lab:library:v1";
const DRAFT = "pixel-lab:draft:v1";
/** One-time flag: bump existing 24px drafts to the new 96px default. */
export const SIZE_DEFAULT_KEY = "pixel-lab:default-size-v213";

const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2));
/** Upgrades saved configs from older versions (v1 had colorOn / colorOn2 / gradient) to the 1–3 colour palette. */
export function normalize(input: Partial<Config> & Record<string, unknown>): Config {
    const c: Record<string, unknown> = { ...input };
    if (!Array.isArray(c.colors) || c.colors.length === 0) {
        const colors = [typeof c.colorOn === "string" ? c.colorOn : BASE.colors[0]];
        if (c.gradient && typeof c.colorOn2 === "string") colors.push(c.colorOn2);
        c.colors = colors;
        c.colorMap = "grid"; // v1 gradients ran diagonally across the grid
    }
    // v1.1 and older: glow was a single number (0 = off); easing was a CSS curve name; animations scaled dots.
    if (typeof c.glowOn !== "boolean") {
        const g = typeof c.glow === "number" ? c.glow : BASE.glow;
        c.glowOn = g > 0;
        c.glow = g > 0 ? g : BASE.glow;
    }
    if (c.easing !== "smooth" && c.easing !== "linear" && c.easing !== "steps") c.easing = "smooth";
    delete c.colorOn;
    delete c.colorOn2;
    delete c.gradient;
    return clampConfig({ ...BASE, ...stripRetiredFields(c) } as Config);
}

export const isLegacy = (c: Record<string, unknown>) =>
    !Array.isArray(c.colors) || "colorOn" in c || "gradient" in c || typeof c.glowOn !== "boolean" || !["smooth", "linear", "steps"].includes(String(c.easing))
    || c.art === "sunset" || c.rhythm === "sunset" || RETIRED_BUTTON_KEYS.some((k) => k in c);

export function loadLibrary(): LibraryItem[] {
    try {
        const raw = localStorage.getItem(KEY);
        if (!raw) return [];
        const arr = JSON.parse(raw) as LibraryItem[];
        const migrated = arr.map((i) => ({ ...i, config: normalize(i.config as never) }));
        if (arr.some((i) => isLegacy(i.config as never))) saveLibrary(migrated);
        return migrated;
    } catch {
        return [];
    }
}

export function saveLibrary(items: LibraryItem[]) {
    localStorage.setItem(KEY, JSON.stringify(items));
}

export function addItem(items: LibraryItem[], name: string, config: Config): { items: LibraryItem[]; item: LibraryItem } {
    const now = Date.now();
    const item: LibraryItem = { id: uid(), name: name.trim() || "Untitled", createdAt: now, updatedAt: now, config };
    return { items: [item, ...items], item };
}

export const updateItem = (items: LibraryItem[], id: string, patch: Partial<Pick<LibraryItem, "name" | "config">>) =>
    items.map((i) => (i.id === id ? { ...i, ...patch, updatedAt: Date.now() } : i));

export function duplicateItem(items: LibraryItem[], id: string): LibraryItem[] {
    const src = items.find((i) => i.id === id);
    if (!src) return items;
    const now = Date.now();
    const copy: LibraryItem = { ...src, id: uid(), name: `${src.name} copy`, createdAt: now, updatedAt: now, config: { ...src.config } };
    const idx = items.findIndex((i) => i.id === id);
    return [...items.slice(0, idx), copy, ...items.slice(idx)];
}

export const deleteItem = (items: LibraryItem[], id: string) => items.filter((i) => i.id !== id);

export interface Draft {
    config: Config;
    name: string;
    activeId: string | null;
}


/** Apply the v2.13 default-size bump once. Drafts still at the old 24px default become 96px; any other size is kept. */
export function applyDefaultSizeMigration(
    config: Config,
    storage?: { getItem(k: string): string | null; setItem(k: string, v: string): void } | null,
): Config {
    const store = storage === undefined ? (typeof localStorage !== "undefined" ? localStorage : null) : storage;
    if (!store) {
        return config.size === LEGACY_PREVIEW_SIZE ? { ...config, size: DEFAULT_PREVIEW_SIZE } : config;
    }
    try {
        if (store.getItem(SIZE_DEFAULT_KEY)) return config;
        store.setItem(SIZE_DEFAULT_KEY, "1");
        if (config.size === LEGACY_PREVIEW_SIZE) return { ...config, size: DEFAULT_PREVIEW_SIZE };
        return config;
    } catch {
        return config.size === LEGACY_PREVIEW_SIZE ? { ...config, size: DEFAULT_PREVIEW_SIZE } : config;
    }
}

export function loadDraft(): Draft | null {
    try {
        const raw = localStorage.getItem(DRAFT);
        if (!raw) return null;
        const d = JSON.parse(raw) as Draft;
        return { ...d, config: applyDefaultSizeMigration(normalize(d.config as never)) };
    } catch {
        return null;
    }
}

// Draft autosave is debounced and written when the browser is idle: a synchronous localStorage write + JSON.stringify
// on every slider tick / keystroke blocks the main thread (which also drives the SVG preview animation).
let pendingDraft: Draft | null = null;
let draftTimer: ReturnType<typeof setTimeout> | undefined;
const writeDraft = () => {
    draftTimer = undefined;
    if (!pendingDraft) return;
    const d = pendingDraft;
    pendingDraft = null;
    try {
        localStorage.setItem(DRAFT, JSON.stringify(d));
    } catch {
        /* storage full / blocked: the draft is a convenience only */
    }
};
export const flushDraft = writeDraft;
export function saveDraft(d: Draft) {
    pendingDraft = d;
    if (draftTimer) clearTimeout(draftTimer);
    draftTimer = setTimeout(() => {
        const ric = (globalThis as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => void }).requestIdleCallback;
        if (ric) ric(writeDraft, { timeout: 1500 });
        else writeDraft();
    }, 400);
}
if (typeof window !== "undefined") {
    window.addEventListener("pagehide", flushDraft);
    document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && flushDraft());
}

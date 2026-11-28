import { useCallback, useEffect, useMemo, useState } from "react";
import { Moon01, Sun } from "@untitledui/icons";
import { ButtonUtility } from "@/components/base/buttons/button-utility";
import { ControlsPanel } from "@/components/pixel/controls-panel";
import { ConfirmDialog, PromptDialog } from "@/components/pixel/dialogs";
import { ExportPanel } from "@/components/pixel/export-panel";
import { LibraryPanel } from "@/components/pixel/library-panel";
import { PixelImg } from "@/components/pixel/pixel-img";
import { Stage } from "@/components/pixel/stage";
import { type LibraryItem, addItem, deleteItem, duplicateItem, loadDraft, loadLibrary, saveDraft, saveLibrary, updateItem } from "@/lib/pixel/library";
import { ART_BY_ID } from "@/lib/pixel/arts";
import { LOADER_PRESETS, USER_PARAM_KEYS, applyLoaderPreset, clampConfig, kindDefaults } from "@/lib/pixel/presets";
import type { Config } from "@/lib/pixel/types";
import { useTheme } from "@/providers/theme-provider";

type Dialog = { type: "save" } | { type: "rename"; item: LibraryItem } | { type: "delete"; item: LibraryItem } | { type: "clear" } | null;

export function HomeScreen() {
    const { resolvedTheme, setTheme } = useTheme();
    const draft = useMemo(() => loadDraft(), []);
    const [config, setConfig] = useState<Config>(() => draft?.config ?? applyLoaderPreset(LOADER_PRESETS[0]));
    const [name, setName] = useState(draft?.name ?? LOADER_PRESETS[0].name);
    const [activeId, setActiveId] = useState<string | null>(draft?.activeId ?? null);
    const [presetId, setPresetId] = useState<string | null>(draft ? null : LOADER_PRESETS[0].id);
    const [items, setItems] = useState<LibraryItem[]>(() => loadLibrary());
    const [restartKey, setRestartKey] = useState(0);
    const [dirty, setDirty] = useState<Set<string>>(() => new Set());
    const [dialog, setDialog] = useState<Dialog>(null);
    const [tilePreview, setTilePreview] = useState(false);
    const [pickerTab, setPickerTab] = useState<string | null>(null);

    useEffect(() => saveDraft({ config, name, activeId }), [config, name, activeId]);
    const persist = useCallback((next: LibraryItem[]) => {
        setItems(next);
        saveLibrary(next);
    }, []);

    const markDirty = useCallback((keys: string[]) => {
        setDirty((d) => {
            const n = new Set(d);
            keys.forEach((k) => n.add(k));
            return n;
        });
    }, []);
    const onControlsChange = useCallback((p: Partial<Config>) => {
        markDirty(Object.keys(p));
        setConfig((c) => clampConfig({ ...c, ...p }));
    }, [markDirty]);
    const patch = useCallback((p: Partial<Config>) => setConfig((c) => clampConfig({ ...c, ...p })), []);
    const replace = useCallback((cfg: Config, nm: string, pid?: string | null) => {
        setConfig(clampConfig(cfg));
        setName(nm);
        setPresetId(pid ?? null);
        setActiveId(null);
    }, []);
    const onReset = useCallback(() => {
        setDirty(new Set());
        setRestartKey((k) => k + 1);
        setActiveId(null);
        if (config.kind === "loader") {
            const p = LOADER_PRESETS.find((x) => x.id === presetId) ?? LOADER_PRESETS.find((x) => x.config.art === config.art) ?? LOADER_PRESETS[0];
            setConfig(applyLoaderPreset(p));
            setName(p.name);
            setPresetId(p.id);
            return;
        }
        const d = kindDefaults(config.kind);
        const artId = ART_BY_ID[config.art]?.kind === config.kind ? config.art : d.art;
        setConfig(clampConfig({ ...d, art: artId }));
        setName(ART_BY_ID[artId]?.label ?? d.art);
        setPresetId(artId);
    }, [presetId, config.kind, config.art]);
    const onSize = useCallback((v: number) => {
        markDirty(["size"]);
        patch({ size: v });
    }, [markDirty, patch]);
    const onLoad = useCallback((item: LibraryItem) => {
        setConfig(item.config);
        setName(item.name);
        setActiveId(item.id);
        setPresetId(null);
        setDirty(new Set(USER_PARAM_KEYS));
    }, []);
    const onSave = useCallback(() => setDialog({ type: "save" }), []);
    const onRename = useCallback((item: LibraryItem) => setDialog({ type: "rename", item }), []);
    const onDuplicate = useCallback((item: LibraryItem) => persist(duplicateItem(items, item.id)), [items, persist]);
    const onDelete = useCallback((item: LibraryItem) => setDialog({ type: "delete", item }), []);
    const onClear = useCallback(() => setDialog({ type: "clear" }), []);

    const active = items.find((i) => i.id === activeId) ?? null;
    const isDark = resolvedTheme === "dark";
    const logoConfig: Config = useMemo(() => ({
        ...applyLoaderPreset(LOADER_PRESETS[0]),
        padding: 0.5,
        bg: false,
        showOff: false,
        glowOn: false,
        colors: [isDark ? "#ffffff" : "#0a0a0a"],
        colorOff: isDark ? "#4a4a4a" : "#d0d0d0",
    }), [isDark]);

    return (
        <div className="flex min-h-dvh flex-col bg-primary lg:h-dvh">
            <header className="flex h-14 shrink-0 items-center justify-between border-b border-secondary px-5">
                <div className="flex items-center gap-3">
                    <span data-testid="app-logo" data-bg="off" data-off="hidden" data-art="ring" className="inline-flex">
                        <PixelImg config={logoConfig} size={28} />
                    </span>
                    <div className="flex items-baseline gap-2">
                        <h1 className="text-md font-semibold text-primary" data-testid="app-title">Pixel Lab</h1>
                        <span className="hidden text-sm text-tertiary sm:inline">Animated dot-matrix icons, loaders and patterns</span>
                    </div>
                </div>
                <div className="flex items-center gap-1">
                    <ButtonUtility
                        tooltip={isDark ? "Switch to light" : "Switch to dark"}
                        color="tertiary"
                        icon={isDark ? Sun : Moon01}
                        onPress={() => setTheme(isDark ? "light" : "dark")}
                        data-testid="theme-toggle"
                        data-theme-current={resolvedTheme}
                    />
                </div>
            </header>

            <div className="grid flex-1 grid-cols-1 lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_350px] lg:grid-rows-[minmax(0,1fr)_auto]">
                <main className="min-w-0 lg:col-start-1 lg:row-start-1 lg:flex lg:h-full lg:min-h-0 lg:flex-col lg:overflow-hidden">
                    <Stage config={config} restartKey={restartKey} onReset={onReset} onSize={onSize} onSave={onSave} tilePreview={tilePreview && config.kind === "pattern" && (pickerTab ?? config.kind) === "pattern"} />
                </main>

                <aside
                    className="min-w-0 border-secondary lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:h-full lg:overflow-y-auto lg:border-l"
                    aria-label="Parameters"
                    data-testid="controls-pane"
                >
                    <div aria-label="Controls" data-testid="controls">
                        <ControlsPanel config={config} presetId={presetId} dirty={dirty} onChange={onControlsChange} onReplace={replace} tilePreview={tilePreview} onTilePreview={setTilePreview} onPickerTab={setPickerTab} />
                    </div>
                    <ExportPanel config={config} name={name} onName={setName} onSize={onSize} />
                </aside>

                <aside className="border-t border-secondary lg:col-start-1 lg:row-start-2 lg:max-h-[min(280px,40vh)] lg:overflow-y-auto" aria-label="Library">
                    <LibraryPanel
                        items={items}
                        activeId={activeId}
                        onLoad={onLoad}
                        onRename={onRename}
                        onDuplicate={onDuplicate}
                        onDelete={onDelete}
                        onClear={onClear}
                    />
                </aside>
            </div>

            <PromptDialog
                isOpen={dialog?.type === "save"}
                title={active ? "Save to library" : "Save to library"}
                description={active ? `Update “${active.name}” or save this as a new item.` : "Saved in this browser (local storage)."}
                label="Name"
                initial={name}
                confirmLabel={active ? "Update" : "Save"}
                extra={active ? { label: "Save as new", onClick: (v) => { const r = addItem(items, v, config); persist(r.items); setActiveId(r.item.id); setName(v); setDialog(null); } } : undefined}
                onConfirm={(v) => {
                    if (active) {
                        persist(updateItem(items, active.id, { name: v, config }));
                    } else {
                        const r = addItem(items, v, config);
                        persist(r.items);
                        setActiveId(r.item.id);
                    }
                    setName(v);
                    setDialog(null);
                }}
                onClose={() => setDialog(null)}
            />
            <PromptDialog
                isOpen={dialog?.type === "rename"}
                title="Rename"
                label="Name"
                initial={dialog?.type === "rename" ? dialog.item.name : ""}
                confirmLabel="Rename"
                onConfirm={(v) => {
                    if (dialog?.type === "rename") {
                        persist(updateItem(items, dialog.item.id, { name: v }));
                        if (dialog.item.id === activeId) setName(v);
                    }
                    setDialog(null);
                }}
                onClose={() => setDialog(null)}
            />
            <ConfirmDialog
                isOpen={dialog?.type === "delete"}
                title={dialog?.type === "delete" ? `Delete “${dialog.item.name}”?` : "Delete"}
                description="This removes it from this browser's library."
                confirmLabel="Delete"
                onConfirm={() => {
                    if (dialog?.type === "delete") {
                        persist(deleteItem(items, dialog.item.id));
                        if (dialog.item.id === activeId) setActiveId(null);
                    }
                    setDialog(null);
                }}
                onClose={() => setDialog(null)}
            />
            <ConfirmDialog
                isOpen={dialog?.type === "clear"}
                title="Delete all saved items?"
                description={`This removes all ${items.length} items from this browser's library.`}
                confirmLabel="Delete all"
                onConfirm={() => { persist([]); setActiveId(null); setDialog(null); }}
                onClose={() => setDialog(null)}
            />
        </div>
    );
}

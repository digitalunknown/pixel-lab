import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/base/buttons/button";
import { GalleryExportDialog } from "@/components/pixel/gallery-export-dialog";
import { PixelImg, useInView, useLiveSlot } from "@/components/pixel/pixel-img";
import type { GalleryExample } from "@/lib/pixel/catalog";
import { tweakedConfig } from "@/lib/pixel/catalog";
import { DEFAULT_PREVIEW_SIZE } from "@/lib/pixel/presets";
import { isColorLocked } from "@/lib/pixel/special";

const isHex = (s: string) => /^#[0-9a-f]{6}$/i.test(s);

export function GalleryCard({
    example,
    onSave,
    onRemix,
}: {
    example: GalleryExample;
    onSave: (name: string, config: ReturnType<typeof tweakedConfig>) => void;
    onRemix: (name: string, config: ReturnType<typeof tweakedConfig>, sourceId: string) => void;
}) {
    const locked = isColorLocked(example.config);
    const [color, setColor] = useState(example.config.colors[0]);
    const [size, setSize] = useState(example.config.size || DEFAULT_PREVIEW_SIZE);
    const [exportOpen, setExportOpen] = useState(false);
    const [saved, setSaved] = useState(false);
    const cfg = useMemo(() => tweakedConfig(example, locked ? undefined : color, size), [example, color, size, locked]);

    const ref = useRef<HTMLElement>(null);
    const well = useRef<HTMLDivElement>(null);
    const inView = useInView(ref, true, { threshold: 0.2, rootMargin: "64px" });
    const live = useLiveSlot(inView);
    const [wellSize, setWellSize] = useState(160);

    useEffect(() => {
        const el = well.current;
        if (!el) return;
        const ro = new ResizeObserver(() => {
            const s = Math.floor(Math.min(el.clientWidth, el.clientHeight));
            if (s > 0) setWellSize(s);
        });
        ro.observe(el);
        setWellSize(Math.max(64, Math.floor(Math.min(el.clientWidth || 160, el.clientHeight || 160))));
        return () => ro.disconnect();
    }, []);

    useEffect(() => {
        if (!saved) return;
        const t = setTimeout(() => setSaved(false), 1600);
        return () => clearTimeout(t);
    }, [saved]);

    return (
        <article
            ref={ref}
            data-testid="gallery-card"
            data-example={example.id}
            data-tab={example.tab}
            className="flex flex-col gap-3 rounded-xl p-3 ring-1 ring-border-secondary ring-inset"
        >
            <div ref={well} className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg bg-primary" data-testid="gallery-preview">
                <PixelImg config={cfg} size={Math.max(64, Math.min(160, wellSize - 16))} animate={live} playSpecial dprCap={1} />
            </div>
            <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-medium text-primary" data-testid="gallery-card-title">{example.name}</h3>
                {!locked && (
                    <label className="relative inline-flex size-7 shrink-0 overflow-hidden rounded-full ring-1 ring-primary ring-inset" title="Palette colour">
                        <span className="sr-only">Palette colour</span>
                        <input
                            type="color"
                            aria-label={`Palette colour for ${example.name}`}
                            data-testid="gallery-color"
                            value={isHex(color) ? color : "#ffffff"}
                            onChange={(e) => setColor(e.target.value)}
                            className="absolute inset-0 size-full cursor-pointer appearance-none border-0 p-0 [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:border-none [&::-moz-color-swatch]:border-none"
                        />
                    </label>
                )}
            </div>
            <div className="flex flex-wrap gap-2">
                <Button size="sm" color="secondary" onPress={() => setExportOpen(true)} data-testid="gallery-export">Export</Button>
                <Button
                    size="sm"
                    color="secondary"
                    onPress={() => {
                        onSave(example.name, cfg);
                        setSaved(true);
                    }}
                    data-testid="gallery-save"
                >
                    {saved ? "Saved" : "Save"}
                </Button>
                <Button size="sm" color="secondary" onPress={() => onRemix(example.name, cfg, example.id)} data-testid="gallery-remix">Remix in Builder</Button>
            </div>
            <GalleryExportDialog
                isOpen={exportOpen}
                onClose={() => setExportOpen(false)}
                config={cfg}
                name={example.name}
                size={size}
                onSize={setSize}
            />
        </article>
    );
}

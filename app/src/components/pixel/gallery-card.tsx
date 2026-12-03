import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Download01, Edit01, Save01 } from "@untitledui/icons";
import { ButtonUtility } from "@/components/base/buttons/button-utility";
import { GalleryExportDialog } from "@/components/pixel/gallery-export-dialog";
import { PixelImg, useInView, useLiveSlot } from "@/components/pixel/pixel-img";
import type { GalleryExample } from "@/lib/pixel/catalog";
import { withExportSize } from "@/lib/pixel/catalog";
import { DEFAULT_PREVIEW_SIZE } from "@/lib/pixel/presets";
import type { Config } from "@/lib/pixel/types";

export function GalleryCard({
    example,
    onSave,
    onRemix,
}: {
    example: GalleryExample;
    onSave: (name: string, config: Config) => void;
    onRemix: (name: string, config: Config, sourceId: string) => void;
}) {
    const [size, setSize] = useState(example.config.size || DEFAULT_PREVIEW_SIZE);
    const [exportOpen, setExportOpen] = useState(false);
    const [saved, setSaved] = useState(false);
    const cfg = useMemo(() => withExportSize(example.config, size), [example, size]);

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

    // Desktop grid cells stay modest (many can be on screen). A one-column phone card is larger, but only one or two animate.
    const cap = wellSize > 280 ? 260 : 160;
    const draw = Math.max(64, Math.min(cap, wellSize - 16));

    return (
        <article
            ref={ref}
            data-testid="gallery-card"
            data-example={example.id}
            data-tab={example.tab}
            data-grid={example.config.cols}
            data-duration={example.config.duration}
            data-color={example.config.colors[0]}
            className="flex flex-col gap-3 rounded-xl bg-secondary p-3 sm:p-4"
        >
            <div ref={well} className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg bg-primary" data-testid="gallery-preview">
                <PixelImg config={cfg} size={draw} animate={live} playSpecial dprCap={1} />
            </div>
            <div className="flex items-center justify-between gap-2">
                <h3 className="min-w-0 truncate text-sm font-medium text-primary" data-testid="gallery-card-title">{example.name}</h3>
                <div className="flex shrink-0 items-center gap-0.5">
                    <ButtonUtility
                        size="sm"
                        color="tertiary"
                        icon={Download01}
                        tooltip="Export"
                        onPress={() => setExportOpen(true)}
                        data-testid="gallery-export"
                    />
                    <ButtonUtility
                        size="sm"
                        color="tertiary"
                        icon={saved ? Check : Save01}
                        tooltip={saved ? "Saved" : "Save to library"}
                        onPress={() => {
                            onSave(example.name, cfg);
                            setSaved(true);
                        }}
                        data-testid="gallery-save"
                    />
                    <ButtonUtility
                        size="sm"
                        color="tertiary"
                        icon={Edit01}
                        tooltip="Remix in Builder"
                        onPress={() => onRemix(example.name, cfg, example.id)}
                        data-testid="gallery-remix"
                    />
                </div>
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

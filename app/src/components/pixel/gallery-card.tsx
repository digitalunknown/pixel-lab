import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Download01, Edit01, Save01 } from "@untitledui/icons";
import { ButtonUtility } from "@/components/base/buttons/button-utility";
import { GalleryExportDialog } from "@/components/pixel/gallery-export-dialog";
import { PixelImg, useInView, useLiveSlot, useScrolling } from "@/components/pixel/pixel-img";
import type { GalleryExample } from "@/lib/pixel/catalog";
import { withExportSize } from "@/lib/pixel/catalog";
import { DEFAULT_PREVIEW_SIZE, viewCells } from "@/lib/pixel/presets";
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
    const natural = example.config.size || DEFAULT_PREVIEW_SIZE;
    const [size, setSize] = useState(natural);
    const [exportOpen, setExportOpen] = useState(false);
    const [saved, setSaved] = useState(false);
    const cfg = useMemo(() => withExportSize(example.config, size), [example, size]);

    const ref = useRef<HTMLElement>(null);
    const well = useRef<HTMLDivElement>(null);
    const inView = useInView(ref, true, { threshold: 0.2, rootMargin: "64px" });
    // cards already playing keep playing while the page scrolls; a card scrolling INTO view stays a still until the scroll settles
    const scrolling = useScrolling(inView);
    const liveRef = useRef(false);
    const live = useLiveSlot(inView && (liveRef.current || !scrolling));
    liveRef.current = live;
    const [wellSize, setWellSize] = useState(0);

    useEffect(() => {
        const el = well.current;
        if (!el) return;
        const ro = new ResizeObserver(() => {
            const s = Math.floor(Math.min(el.clientWidth, el.clientHeight));
            if (s > 0) setWellSize(s);
        });
        ro.observe(el);
        setWellSize(Math.floor(Math.min(el.clientWidth || 0, el.clientHeight || 0)));
        return () => ro.disconnect();
    }, []);

    useEffect(() => {
        if (!saved) return;
        const t = setTimeout(() => setSaved(false), 1600);
        return () => clearTimeout(t);
    }, [saved]);

    // Fixed Builder pitch: never scale the grid up to fill the card. Shrink only if the well is tighter than the natural size.
    const cells = viewCells(example.config);
    const naturalH = natural * (cells.cellsY / Math.max(1, cells.cellsX));
    const inset = wellSize > 0 ? Math.max(8, wellSize - 8) : Infinity;
    const fit = Math.min(1, inset / natural, inset / naturalH);
    const draw = Math.max(8, Math.round(natural * fit));

    return (
        <article
            ref={ref}
            data-testid="gallery-card"
            data-example={example.id}
            data-tab={example.tab}
            data-grid={`${example.config.cols}x${example.config.rows}`}
            data-cols={example.config.cols}
            data-rows={example.config.rows}
            data-duration={example.config.duration}
            data-color={example.config.colors[0]}
            data-art-size={natural}
            data-show-off={example.config.showOff ? "1" : "0"}
            data-glow={example.config.glow}
            data-glow-on={example.config.glowOn ? "1" : "0"}
            className="flex flex-col gap-3 rounded-3xl bg-secondary p-3 sm:p-4"
        >
            <div ref={well} className="flex h-44 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary sm:rounded-lg" data-testid="gallery-preview">
                <PixelImg config={example.config} size={draw} animate={live} playSpecial smooth stillPhase={example.stillPhase} dprCap={draw >= 72 ? 1 : 1.25} />
            </div>
            <div className="flex items-center justify-between gap-2 px-1">
                <h3 className="min-w-0 truncate text-sm font-medium text-primary" data-testid="gallery-card-title">{example.name}</h3>
                <div className="flex shrink-0 items-center gap-1.5">
                    <ButtonUtility
                        size="xs"
                        color="tertiary"
                        className="min-h-11 min-w-11 sm:min-h-8 sm:min-w-8"
                        icon={Download01}
                        tooltip="Export"
                        onPress={() => setExportOpen(true)}
                        data-testid="gallery-export"
                    />
                    <ButtonUtility
                        size="xs"
                        color="tertiary"
                        className="min-h-11 min-w-11 sm:min-h-8 sm:min-w-8"
                        icon={saved ? Check : Save01}
                        tooltip={saved ? "Saved" : "Save to library"}
                        onPress={() => {
                            onSave(example.name, cfg);
                            setSaved(true);
                        }}
                        data-testid="gallery-save"
                    />
                    <ButtonUtility
                        size="xs"
                        color="tertiary"
                        className="min-h-11 min-w-11 sm:min-h-8 sm:min-w-8"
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

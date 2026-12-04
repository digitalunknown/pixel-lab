import { useEffect, useRef, useState } from "react";
import { Settings04 } from "@untitledui/icons";
import { ButtonUtility } from "@/components/base/buttons/button-utility";
import type { GalleryExample } from "@/lib/pixel/catalog";
import { DEFAULT_PREVIEW_SIZE, viewCells } from "@/lib/pixel/presets";
import { NextArt } from "./next-art";

/** Slightly darker than bg-secondary, still lighter than the page (bg-primary). Uses the two tokens so it stays on the dark theme. */
export const CARD_BG = "color-mix(in srgb, var(--color-bg-secondary) 55%, var(--color-bg-primary))";

export function NextCard({ example, onOpen }: { example: GalleryExample; onOpen: (id: string) => void }) {
    const natural = example.config.size || DEFAULT_PREVIEW_SIZE;
    const well = useRef<HTMLDivElement>(null);
    const [wellSize, setWellSize] = useState(0);
    useEffect(() => {
        const el = well.current;
        if (!el) return;
        const ro = new ResizeObserver(() => {
            const s = Math.floor(Math.min(el.clientWidth, el.clientHeight));
            if (s > 0) setWellSize(s);
        });
        ro.observe(el);
        return () => ro.disconnect();
    }, []);
    // fixed 5px gallery pitch; shrink only when the well is tighter than the art
    const cells = viewCells(example.config);
    const naturalH = natural * (cells.cellsY / Math.max(1, cells.cellsX));
    const inset = wellSize > 0 ? Math.max(8, wellSize - 8) : Infinity;
    const fit = Math.min(1, inset / natural, inset / naturalH);
    const draw = Math.max(8, Math.round(natural * fit));

    return (
        <article data-testid="gallery-card" data-example={example.id} className="flex flex-col gap-3 rounded-3xl p-3 sm:p-4" style={{ background: CARD_BG }}>
            <div ref={well} className="flex h-44 w-full shrink-0 items-center justify-center" data-testid="gallery-preview">
                <NextArt config={example.config} width={draw} />
            </div>
            <div className="flex items-center justify-between gap-2 px-1">
                <h3 className="min-w-0 truncate text-sm font-normal text-secondary" data-testid="gallery-card-title">{example.name}</h3>
                <ButtonUtility size="xs" color="tertiary" className="min-h-11 min-w-11 sm:min-h-8 sm:min-w-8" icon={Settings04} tooltip="Open in Builder" onPress={() => onOpen(example.id)} data-testid="gallery-remix" />
            </div>
        </article>
    );
}

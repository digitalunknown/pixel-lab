import { useEffect, useRef } from "react";
import { buildScene, drawScene } from "@/lib/pixel/canvas-scene";
import { viewCells } from "@/lib/pixel/presets";
import { nextExampleById, nextExamples } from "./examples";
import { NextArt } from "./next-art";

/** Test page: v2.55 canvas renderer (left) vs the shared renderer (right) at the same frozen time `?t=`. */
function OldArt({ id, width, t }: { id: string; width: number; t: number }) {
    const ref = useRef<HTMLCanvasElement>(null);
    const ex = nextExampleById(id)!;
    const cells = viewCells(ex.config);
    const height = Math.round(width * (cells.cellsY / cells.cellsX));
    useEffect(() => {
        const dpr = Math.min(3, devicePixelRatio || 1);
        const c = ref.current!;
        const s = buildScene(ex.config, Math.round(width * dpr));
        c.width = s.w;
        c.height = s.h;
        drawScene(c.getContext("2d")!, s, t);
    }, [ex, width, t]);
    return <canvas ref={ref} data-testid="old-art" style={{ width, height, display: "block" }} />;
}

export function NextCompare() {
    const q = new URLSearchParams(location.search);
    const t = Number(q.get("t") ?? 0);
    const ids = q.get("id") ? [q.get("id")!] : nextExamples().map((e) => e.id);
    return (
        <div className="flex flex-col gap-6 p-6" data-testid="compare">
            {ids.map((id) => {
                const ex = nextExampleById(id)!;
                return (
                    <div key={id} className="flex items-center gap-6" data-testid="compare-row" data-example={id}>
                        <span className="w-28 text-sm text-secondary">{ex.name}</span>
                        <div className="rounded-lg bg-primary p-1" data-testid="old">
                            <OldArt id={id} width={ex.config.size} t={t} />
                        </div>
                        <div className="rounded-lg bg-primary p-1" data-testid="new">
                            <NextArt config={ex.config} width={ex.config.size} />
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

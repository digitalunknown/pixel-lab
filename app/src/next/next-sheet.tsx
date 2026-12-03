import { nextExamples } from "./examples";
import { NextArt } from "./next-art";

/** Frame sheet: each example at `?frames=` evenly spaced points of one loop (review / tests). */
export function NextSheet() {
    const q = new URLSearchParams(location.search);
    const n = Number(q.get("frames") ?? 6);
    const pitch = Number(q.get("pitch") ?? 5);
    return (
        <div className="flex flex-col gap-3 bg-primary p-5" data-testid="sheet">
            {nextExamples().map((e) => (
                <div key={e.id} className="flex items-center gap-4" data-example={e.id}>
                    <span className="w-24 shrink-0 text-xs text-secondary">{e.name}</span>
                    {Array.from({ length: n }, (_, k) => (
                        <div key={k} className="flex flex-col items-center gap-1">
                            <NextArt config={e.config} width={(e.config.size / 5) * pitch} freezeAt={(k / n) * e.config.duration} />
                            <span className="text-[10px] text-quaternary">{((k / n) * e.config.duration).toFixed(2)}s</span>
                        </div>
                    ))}
                </div>
            ))}
        </div>
    );
}

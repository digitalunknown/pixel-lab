import { memo, useEffect, useMemo, useRef, useState } from "react";
import { buildModel, tileGridMetrics } from "@/lib/pixel/model";
import { PreviewEngine } from "@/lib/pixel/canvas-engine";
import type { FromWorker, ToWorker } from "@/lib/pixel/preview-worker";
import type { Config } from "@/lib/pixel/types";

const MAX_PX = 1536;
/** Cap tiled preview memory (~32MB RGBA) and each OffscreenCanvas side. Chrome composites a blank worker canvas at 2048px or wider. */
const MAX_WELL_PIXELS = 8_000_000;
const MAX_OFFSCREEN_SIDE = 2047;

interface Props {
    config: Config;
    /** Rendered CSS width in px. */
    size: number;
    restartKey?: number;
    /** Fill the host with the current tile repeated (preview only). */
    fillWell?: boolean;
}

interface Engine {
    set(cfg: Config, pxW: number, seq: number, dest?: { w: number; h: number }): void;
    restart(): void;
    setVisible(v: boolean): void;
    destroy(): void;
}

type Ready = (seq: number, w: number, h: number) => void;

function createEngine(canvas: HTMLCanvasElement, onReady: Ready, onFrame?: (dt: number) => void, forceMain = false): Engine & { mode: "worker" | "main" } {
    const canWorker = !forceMain && typeof Worker !== "undefined" && typeof OffscreenCanvas !== "undefined" && "transferControlToOffscreen" in canvas && !new URLSearchParams(location.search).has("nocanvasworker");
    if (canWorker) {
        try {
            const worker = new Worker(new URL("../../lib/pixel/preview-worker.ts", import.meta.url), { type: "module" });
            const off = canvas.transferControlToOffscreen();
            const post = (m: ToWorker, t?: Transferable[]) => worker.postMessage(m, t ?? []);
            post({ type: "init", canvas: off }, [off]);
            worker.onmessage = (e: MessageEvent<FromWorker>) => {
                if (e.data.type === "ready") onReady(e.data.seq, e.data.w, e.data.h);
                else if (e.data.type === "stats") ((window as unknown as { __previewStats?: unknown[] }).__previewStats ??= []).push({ ...e.data.stats, ph: (window as unknown as { __ph?: string }).__ph });
                else console.error("[pixel preview worker]", e.data.message);
            };
            return {
                mode: "worker",
                set: (config, pxW, seq, dest) => post({ type: "set", seq, config, pxW, dest }),
                restart: () => post({ type: "restart" }),
                setVisible: (visible) => post({ type: "visible", visible }),
                destroy: () => worker.terminate(),
            };
        } catch {
            /* fall through to the main-thread engine */
        }
    }
    const eng = new PreviewEngine(canvas, () => performance.now(), (cb) => requestAnimationFrame(cb), (id) => cancelAnimationFrame(id));
    if (onFrame) eng.onFrame(onFrame);
    return {
        mode: "main",
        set: (config, pxW, seq, dest) => {
            const r = eng.set(config, pxW, dest);
            onReady(seq, r.w, r.h);
        },
        restart: () => eng.restart(),
        setVisible: (v) => eng.setVisible(v),
        destroy: () => eng.destroy(),
    };
}

/**
 * The main preview: ONE <canvas> animated by a render loop that lives in a Web Worker (OffscreenCanvas), so React
 * renders, slider drags, typing and autosave on the main thread can't stall it. It draws the same model and brightness
 * curve as the SVG export. Where workers/OffscreenCanvas are missing it falls back to a main-thread rAF loop.
 */
export const PixelCanvas = memo(function PixelCanvas({ config, size, restartKey = 0, fillWell = false }: Props) {
    const host = useRef<HTMLDivElement>(null);
    const engine = useRef<(Engine & { mode: string }) | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const seq = useRef(0);
    const cssSizes = useRef(new Map<number, { w: number; h: number }>());
    const latest = useRef({ config, size });
    const destRef = useRef<{ w: number; h: number } | undefined>(undefined);
    const tilePxWRef = useRef(0);
    const [wellPx, setWellPx] = useState({ w: 0, h: 0 });

    const model = useMemo(() => buildModel(config), [config]);
    const dpr = typeof window === "undefined" ? 1 : window.devicePixelRatio || 1;
    // Snap so every half-cell is a whole number of DEVICE pixels (crisp, identical dot spacing), within 8% of the request.
    const halfCells = model.cellsX * 2;
    const half = Math.round((size * dpr) / halfCells);
    const snapped = half >= 1 ? (half * halfCells) / dpr : size;
    const cssW = Math.abs(snapped - size) / size <= 0.08 ? snapped : size;
    // Cap the bitmap: a 2000+ css-px preview at 3x DPR would be a 100+ MB canvas that is re-allocated on every slider tick.
    // Beyond the cap the (already huge) preview is scaled up slightly instead.
    const pxW = Math.min(MAX_PX, Math.max(1, Math.round(cssW * dpr)));
    const cssH = cssW * (model.viewH / model.viewW);
    const wellDpr =
        wellPx.w > 0 && wellPx.h > 0
            ? Math.min(
                dpr,
                Math.sqrt(MAX_WELL_PIXELS / (wellPx.w * wellPx.h)),
                MAX_OFFSCREEN_SIDE / wellPx.w,
                MAX_OFFSCREEN_SIDE / wellPx.h,
            )
            : dpr;
    const dest = fillWell && wellPx.w > 0 && wellPx.h > 0
        ? { w: Math.max(1, Math.round(wellPx.w * wellDpr)), h: Math.max(1, Math.round(wellPx.h * wellDpr)) }
        : undefined;
    const destCapped = !!(dest && wellDpr < dpr - 0.01);
    const tilePxW = dest ? Math.max(1, Math.round(cssW * dest.w / wellPx.w)) : pxW;
    const tileMetrics = dest ? tileGridMetrics(config, tilePxW, dest.w, dest.h) : null;
    latest.current = { config, size };
    destRef.current = dest;
    tilePxWRef.current = tilePxW;

    // Measure the host when we are filling it with repeated tiles.
    useEffect(() => {
        if (!fillWell) return;
        const el = host.current;
        if (!el) return;
        const read = () => setWellPx({ w: el.clientWidth, h: el.clientHeight });
        read();
        const ro = new ResizeObserver(read);
        ro.observe(el);
        return () => ro.disconnect();
    }, [fillWell]);

    // create the canvas + engine once (a canvas can only be transferred to a worker once, so create it imperatively)
    useEffect(() => {
        const el = host.current;
        if (!el) return;
        const canvas = document.createElement("canvas");
        canvas.setAttribute("data-testid", "main-preview");
        canvas.setAttribute("role", "img");
        canvas.setAttribute("aria-label", "Pixel animation preview");
        canvas.style.cssText = "position:absolute;left:0;top:0;display:block;width:100%;height:100%";
        el.appendChild(canvas);
        canvasRef.current = canvas;
        const eng = createEngine(canvas, (s, w, h) => {
            // the worker has resized + redrawn the bitmap: now (and only now) resize the element, so a preset switch swaps atomically
            if (s !== seq.current) return;
            for (const k of [...cssSizes.current.keys()]) if (k <= s) cssSizes.current.delete(k);
            canvas.style.width = "100%";
            canvas.style.height = "100%";
            canvas.setAttribute("data-px", `${w}x${h}`);
        }, undefined, false);
        engine.current = eng;
        canvas.setAttribute("data-engine", eng.mode);
        canvas.setAttribute("data-capped", destCapped ? "1" : "0");
        const io = new IntersectionObserver((es) => eng.setVisible(es[es.length - 1].isIntersecting && document.visibilityState !== "hidden"), { rootMargin: "64px" });
        io.observe(el);
        const vis = () => eng.setVisible(document.visibilityState !== "hidden");
        document.addEventListener("visibilitychange", vis);
        // first paint
        const m = buildModel(latest.current.config);
        const d = window.devicePixelRatio || 1;
        const hc = m.cellsX * 2;
        const h0 = Math.round((latest.current.size * d) / hc);
        const w0 = Math.abs((h0 * hc) / d - latest.current.size) / latest.current.size <= 0.08 && h0 >= 1 ? (h0 * hc) / d : latest.current.size;
        seq.current++;
        const d0 = destRef.current;
        cssSizes.current.set(seq.current, { w: w0, h: w0 * (m.viewH / m.viewW) });
        eng.set(latest.current.config, d0 ? tilePxWRef.current : Math.min(MAX_PX, Math.round(w0 * d)), seq.current, d0);
        canvas.setAttribute("data-config", JSON.stringify(latest.current.config));
        return () => {
            io.disconnect();
            document.removeEventListener("visibilitychange", vis);
            eng.destroy();
            canvas.remove();
            engine.current = null;
        };
    }, []);

    // config / size changes: ONE message; the worker builds the scene and swaps it in atomically
    const first = useRef(true);
    useEffect(() => {
        if (first.current) {
            first.current = false;
            return;
        }
        seq.current++;
        cssSizes.current.set(seq.current, { w: fillWell ? wellPx.w : cssW, h: fillWell ? wellPx.h : cssH });
        engine.current?.set(config, tilePxW, seq.current, dest);
        canvasRef.current?.setAttribute("data-config", JSON.stringify(config)); // test / inspection hook: the exact config being drawn
        canvasRef.current?.setAttribute("data-tiled", dest ? "on" : "off");
        canvasRef.current?.setAttribute("data-capped", destCapped ? "1" : "0");
        if (tileMetrics) {
            canvasRef.current?.setAttribute("data-cell-px", String(tileMetrics.cellPx));
            canvasRef.current?.setAttribute("data-period-x", String(tileMetrics.periodX));
            canvasRef.current?.setAttribute("data-period-y", String(tileMetrics.periodY));
        }
    }, [config, pxW, cssW, cssH, tilePxW, dest?.w, dest?.h, fillWell, wellPx.w, wellPx.h]);

    const rk = useRef(restartKey);
    useEffect(() => {
        if (rk.current !== restartKey) {
            rk.current = restartKey;
            engine.current?.restart();
        }
    }, [restartKey]);

    return (
        <div
            ref={host}
            className={fillWell ? "absolute inset-0 h-full w-full" : "relative max-h-full max-w-full shrink-0"}
            style={fillWell ? undefined : { width: cssW, height: cssH, aspectRatio: `${cssW} / ${cssH}` }}
            data-testid="main-preview-host"
            data-tiled={fillWell ? "on" : "off"}
            data-cell-px={tileMetrics ? String(tileMetrics.cellPx) : undefined}
            data-period-x={tileMetrics ? String(tileMetrics.periodX) : undefined}
        />
    );
});

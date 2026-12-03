import { memo, useEffect, useMemo, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { buildScene, drawScene } from "@/lib/pixel/canvas-scene";
import { PreviewEngine } from "@/lib/pixel/canvas-engine";
import type { ToWorker } from "@/lib/pixel/preview-worker";
import { acquireLiveSlot, sharedCancel, sharedSchedule } from "@/lib/pixel/live-loop";
import { buildModel } from "@/lib/pixel/model";
import { isFlame, isRocket, isUsFlag } from "@/lib/pixel/special";
import type { Config } from "@/lib/pixel/types";

interface Props {
    config: Config;
    /** Rendered width in px. */
    size: number;
    className?: string;
    /** bump to restart animations */
    restartKey?: number;
    /**
     * true = running animation; false = a still frame; "hover" = a still frame that animates only while hovered / focused
     * (and only ONE such image animates at a time). Default true.
     */
    animate?: boolean | "hover";
    /**
    * Colour-locked More arts (Flag, Rocket, Flame) stay still in picker thumbs.
    * Gallery cards pass true so those examples can play.
    */
    playSpecial?: boolean;
    /** Cap devicePixelRatio for this canvas. */
    dprCap?: number;
    /** Still-frame phase (0–1 of the loop). Default 0.35. */
    stillPhase?: number;
}

// Only one hover-animated image runs at a time.
let hotId = 0;
const hotSubs = new Set<() => void>();
const setHot = (id: number) => {
    if (hotId === id) return;
    hotId = id;
    hotSubs.forEach((f) => f());
};
const subscribeHot = (f: () => void) => {
    hotSubs.add(f);
    return () => void hotSubs.delete(f);
};
let nextId = 1;

/** Exclusive "hot" state: at most one element app-wide is hot (hovered / focused) at a time. Spread `handlers` on the hover target. */
export function useHot() {
    const id = useMemo(() => nextId++, []);
    const current = useSyncExternalStore(subscribeHot, () => hotId);
    const handlers = useMemo(
        () => ({ onPointerEnter: () => setHot(id), onPointerLeave: () => hotId === id && setHot(0), onFocus: () => setHot(id), onBlur: () => hotId === id && setHot(0) }),
        [id],
    );
    return { hot: current === id, handlers };
}

interface Built {
    src: string;
    ratio: number;
    halfCells: number;
}

// Still thumbs are rasterized once through the same canvas renderer as the main preview, then shown as a PNG.
// Chrome (unlike Safari) is very slow when dozens of live SVGs use color-mix() + drop-shadow filters, even as <img>s.
const CACHE = new Map<string, Built>();
const CACHE_MAX = 400;

let scratch: HTMLCanvasElement | null = null;
const getScratch = () => {
    if (typeof document === "undefined") return null;
    if (!scratch) scratch = document.createElement("canvas");
    return scratch;
};

function configKey(config: Config): string {
    return JSON.stringify({ ...config, size: 0 });
}

function rasterStill(config: Config, cssW: number, dpr: number, stillPhase = 0.35): Built {
    const key = `s${dpr}|${cssW}|${stillPhase}|` + configKey(config);
    const hit = CACHE.get(key);
    if (hit) return hit;
    const model = buildModel(config);
    const pxW = Math.max(1, Math.round(cssW * dpr));
    const scene = buildScene(config, pxW);
    const canvas = getScratch();
    if (!canvas) {
        return { src: "", ratio: model.viewH / model.viewW, halfCells: model.cellsX * 2 };
    }
    canvas.width = scene.w;
    canvas.height = scene.h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return { src: "", ratio: model.viewH / model.viewW, halfCells: model.cellsX * 2 };
    const t = config.rhythm === "none" ? 0 : stillPhase * config.duration;
    drawScene(ctx, scene, t);
    const built = { src: canvas.toDataURL("image/png"), ratio: scene.h / Math.max(1, scene.w), halfCells: model.cellsX * 2 };
    if (CACHE.size >= CACHE_MAX) CACHE.delete(CACHE.keys().next().value as string);
    CACHE.set(key, built);
    return built;
}

/** A live canvas preview. Plays in a worker (OffscreenCanvas) so a row of glowing Gallery cards does not stall the main thread. Falls back to the shared main-thread rAF loop. */
function LivePixelCanvas({ config, width, height, className, restartKey, dprCap }: { config: Config; width: number; height: number; className?: string; restartKey?: number; dprCap?: number }) {
    const ref = useRef<HTMLCanvasElement>(null);
    const key = configKey(config);
    useEffect(() => {
        const canvas = ref.current;
        if (!canvas) return;
        const dpr = Math.min(window.devicePixelRatio || 1, dprCap ?? 2);
        const pxW = Math.max(1, Math.round(width * dpr));
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        canvas.setAttribute("data-live", "1");
        const onVisible = (set: (v: boolean) => void) => {
            const io = new IntersectionObserver((es) => set(es[es.length - 1].isIntersecting && document.visibilityState !== "hidden"), { rootMargin: "32px" });
            io.observe(canvas);
            const vis = () => set(document.visibilityState !== "hidden");
            document.addEventListener("visibilitychange", vis);
            return () => {
                io.disconnect();
                document.removeEventListener("visibilitychange", vis);
            };
        };
        const canWorker = typeof Worker !== "undefined" && typeof OffscreenCanvas !== "undefined" && "transferControlToOffscreen" in canvas && !new URLSearchParams(location.search).has("nocanvasworker");
        if (canWorker) {
            try {
                const worker = new Worker(new URL("../../lib/pixel/preview-worker.ts", import.meta.url), { type: "module" });
                const off = canvas.transferControlToOffscreen();
                const post = (m: ToWorker, t?: Transferable[]) => worker.postMessage(m, t ?? []);
                post({ type: "init", canvas: off }, [off]);
                post({ type: "set", seq: 1, config, pxW });
                canvas.setAttribute("data-engine", "worker");
                const stop = onVisible((v) => post({ type: "visible", visible: v }));
                return () => {
                    stop();
                    worker.terminate();
                };
            } catch {
                /* fall through to the main-thread engine */
            }
        }
        const eng = new PreviewEngine(
            canvas,
            () => performance.now(),
            sharedSchedule,
            sharedCancel,
        );
        const r = eng.set(config, pxW);
        canvas.setAttribute("data-px", `${r.w}x${r.h}`);
        canvas.setAttribute("data-engine", "main");
        const stop = onVisible((v) => eng.setVisible(v));
        return () => {
            stop();
            eng.destroy();
        };
        // config is captured via `key`
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key, width, height, restartKey, dprCap]);
    return <canvas ref={ref} role="img" aria-hidden className={className} data-testid="pixel-live" style={{ width, height, maxWidth: "none", display: "block" }} />;
}

/** Renders a still or live thumb that matches the main preview, without putting live SVG filters in the DOM. */
export const PixelImg = memo(function PixelImg({ config, size, className, restartKey, animate = true, playSpecial = false, dprCap, stillPhase = 0.35 }: Props) {
    const { hot, handlers } = useHot();
    const hover = animate === "hover";
    // Flag, Rocket and Flame stay still in picker thumbs; Gallery cards opt in with playSpecial.
    const frozen = !playSpecial && (isUsFlag(config) || isRocket(config) || isFlame(config));
    const run = frozen ? false : hover ? hot : animate;
    const rawDpr = typeof window === "undefined" ? 1 : window.devicePixelRatio || 1;
    const dpr = Math.min(rawDpr, dprCap ?? 2);
    const model = useMemo(() => buildModel(config), [config]);
    const halfCells = model.cellsX * 2;
    const half = Math.round((size * dpr) / halfCells);
    const snapped = half >= 1 ? (half * halfCells) / dpr : size;
    const width = Math.abs(snapped - size) / size <= 0.08 ? snapped : size;
    const ratio = model.viewH / model.viewW;
    const height = width * ratio;
    const style = useMemo(() => ({ width, height, maxWidth: "none" as const }), [width, height]);
    const hoverProps = hover ? { tabIndex: 0, ...handlers } : {};

    if (run) {
        return <LivePixelCanvas key={restartKey} config={config} width={width} height={height} className={className} restartKey={restartKey} dprCap={dprCap} />;
    }

    const { src } = rasterStill(config, width, dpr, stillPhase);
    return <img key={restartKey} src={src} alt="" draggable={false} className={className} style={style} data-thumb="still" {...hoverProps} />;
});

/** True when `ref` is at least half on screen. Used so motion tiles can play on mobile, where there is no hover. */
export function useInView(ref: RefObject<Element | null>, enabled: boolean, opts?: { threshold?: number; rootMargin?: string }) {
    const [v, setV] = useState(false);
    const threshold = opts?.threshold ?? 0.5;
    const rootMargin = opts?.rootMargin ?? "0px";
    useEffect(() => {
        if (!enabled) {
            setV(false);
            return;
        }
        const el = ref.current;
        if (!el) return;
        const io = new IntersectionObserver(([e]) => setV(!!e?.isIntersecting), { threshold, rootMargin });
        io.observe(el);
        return () => io.disconnect();
    }, [enabled, ref, threshold, rootMargin]);
    return enabled && v;
}

/** Grant one of a limited number of live-canvas slots. Off-screen or overflow cards should pass want=false. */
export function useLiveSlot(want: boolean) {
    const [has, setHas] = useState(false);
    const handle = useRef<ReturnType<typeof acquireLiveSlot> | null>(null);
    useEffect(() => {
        const h = acquireLiveSlot(want, setHas);
        handle.current = h;
        setHas(h.has());
        return () => {
            h.release();
            handle.current = null;
            setHas(false);
        };
        // acquire once; want is updated below
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    useEffect(() => {
        handle.current?.setWant(want);
    }, [want]);
    return want && has;
}

export function useCoarsePointer() {
    return useSyncExternalStore(
        (cb) => {
            const mq = window.matchMedia("(hover: none), (pointer: coarse)");
            mq.addEventListener("change", cb);
            return () => mq.removeEventListener("change", cb);
        },
        () => (typeof window === "undefined" ? false : window.matchMedia("(hover: none), (pointer: coarse)").matches),
        () => false,
    );
}

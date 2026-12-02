import { memo, useEffect, useMemo, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { buildScene, drawScene } from "@/lib/pixel/canvas-scene";
import { PreviewEngine } from "@/lib/pixel/canvas-engine";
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

function rasterStill(config: Config, cssW: number, dpr: number): Built {
    const key = `s${dpr}|${cssW}|` + configKey(config);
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
    const t = config.rhythm === "none" ? 0 : 0.35 * config.duration;
    drawScene(ctx, scene, t);
    const built = { src: canvas.toDataURL("image/png"), ratio: scene.h / Math.max(1, scene.w), halfCells: model.cellsX * 2 };
    if (CACHE.size >= CACHE_MAX) CACHE.delete(CACHE.keys().next().value as string);
    CACHE.set(key, built);
    return built;
}

/** A tiny main-thread canvas preview. Used only for the few thumbs that are actually playing (selected motion, hover, logo). */
function LivePixelCanvas({ config, width, height, className, restartKey }: { config: Config; width: number; height: number; className?: string; restartKey?: number }) {
    const ref = useRef<HTMLCanvasElement>(null);
    const key = configKey(config);
    useEffect(() => {
        const canvas = ref.current;
        if (!canvas) return;
        const eng = new PreviewEngine(
            canvas,
            () => performance.now(),
            (cb) => requestAnimationFrame(cb),
            (id) => cancelAnimationFrame(id),
        );
        const dpr = window.devicePixelRatio || 1;
        const pxW = Math.max(1, Math.round(width * dpr));
        const r = eng.set(config, pxW);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        canvas.setAttribute("data-px", `${r.w}x${r.h}`);
        canvas.setAttribute("data-engine", "main");
        canvas.setAttribute("data-live", "1");
        const io = new IntersectionObserver((es) => eng.setVisible(es[es.length - 1].isIntersecting && document.visibilityState !== "hidden"), { rootMargin: "32px" });
        io.observe(canvas);
        const vis = () => eng.setVisible(document.visibilityState !== "hidden");
        document.addEventListener("visibilitychange", vis);
        return () => {
            io.disconnect();
            document.removeEventListener("visibilitychange", vis);
            eng.destroy();
        };
        // config is captured via `key`
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key, width, height, restartKey]);
    return <canvas ref={ref} role="img" aria-hidden className={className} data-testid="pixel-live" style={{ width, height, maxWidth: "none", display: "block" }} />;
}

/** Renders a still or live thumb that matches the main preview, without putting live SVG filters in the DOM. */
export const PixelImg = memo(function PixelImg({ config, size, className, restartKey, animate = true }: Props) {
    const { hot, handlers } = useHot();
    const hover = animate === "hover";
    // Flag, Rocket and Flame thumbs stay still: an animated SVG would inject occupancy keyframes into each 44px tile.
    const run = isUsFlag(config) || isRocket(config) || isFlame(config) ? false : hover ? hot : animate;
    const dpr = typeof window === "undefined" ? 1 : window.devicePixelRatio || 1;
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
        return <LivePixelCanvas key={restartKey} config={config} width={width} height={height} className={className} restartKey={restartKey} />;
    }

    const { src } = rasterStill(config, width, dpr);
    return <img key={restartKey} src={src} alt="" draggable={false} className={className} style={style} data-thumb="still" {...hoverProps} />;
});

/** True when `ref` is at least half on screen. Used so motion tiles can play on mobile, where there is no hover. */
export function useInView(ref: RefObject<Element | null>, enabled: boolean) {
    const [v, setV] = useState(false);
    useEffect(() => {
        if (!enabled) {
            setV(false);
            return;
        }
        const el = ref.current;
        if (!el) return;
        const io = new IntersectionObserver(([e]) => setV(!!e?.isIntersecting), { threshold: 0.5 });
        io.observe(el);
        return () => io.disconnect();
    }, [enabled, ref]);
    return enabled && v;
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

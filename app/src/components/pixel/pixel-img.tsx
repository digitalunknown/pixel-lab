import { memo, useEffect, useMemo, useState, useSyncExternalStore, type RefObject } from "react";
import { buildModel } from "@/lib/pixel/model";
import { renderSvg, svgDataUri } from "@/lib/pixel/svg";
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

// Rendering an SVG string is the expensive part of a React render here, and many <PixelImg>s receive a freshly built
// (but identical) config object on every render. Cache by VALUE so identical configs are only ever rendered once.
const CACHE = new Map<string, Built>();
const CACHE_MAX = 400;

function build(config: Config, animate: boolean): Built {
    // `size` only sets the <img> width (applied via CSS below), never the artwork: keep it out of the cache key so dragging the size slider reuses one SVG.
    config = { ...config, size: 0 };
    const key = (animate ? "a" : "s") + JSON.stringify(config);
    const hit = CACHE.get(key);
    if (hit) return hit;
    const model = buildModel(config);
    // A still frame is shown paused at ~35% of the loop, where most rhythms are at a recognisable pose.
    const { svg } = renderSvg(config, { reducedMotion: false, xmlns: true, freeze: animate ? undefined : 0.35 }, model);
    const built = { src: svgDataUri(svg), ratio: model.viewH / model.viewW, halfCells: model.cellsX * 2 };
    if (CACHE.size >= CACHE_MAX) CACHE.delete(CACHE.keys().next().value as string);
    CACHE.set(key, built);
    return built;
}

/** Renders exactly the SVG that the "SVG + CSS" export produces (small sizes drop the invisible glow layer to halve the animated elements). */
export const PixelImg = memo(function PixelImg({ config, size, className, restartKey, animate = true }: Props) {
    const { hot, handlers } = useHot();
    const hover = animate === "hover";
    // Flag, Rocket and Flame thumbs stay still: an animated SVG would inject occupancy keyframes into each 44px tile.
    const run = isUsFlag(config) || isRocket(config) || isFlame(config) ? false : hover ? hot : animate;
    // Still show glow on small thumbs so they match the preview and export; blur is light under 48px but visible.
    const { src, ratio, halfCells } = build(config, run);
    // Snap the rendered width so every half-cell is a whole number of DEVICE pixels (crisp, identical dot spacing on
    // retina and non-retina), as long as that stays within 8% of the requested size.
    const dpr = typeof window === "undefined" ? 1 : window.devicePixelRatio || 1;
    const half = Math.round((size * dpr) / halfCells);
    const snapped = half >= 1 ? (half * halfCells) / dpr : size;
    const width = Math.abs(snapped - size) / size <= 0.08 ? snapped : size;
    const style = useMemo(() => ({ width, height: width * ratio, maxWidth: "none" as const }), [width, ratio]);
    const hoverProps = hover ? { tabIndex: 0, ...handlers } : {};
    return <img key={restartKey} src={src} alt="" draggable={false} className={className} style={style} {...hoverProps} />;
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

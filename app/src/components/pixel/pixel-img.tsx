import { memo, useEffect, useMemo, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { buildScene, drawScene } from "@/lib/pixel/canvas-scene";
import { PreviewEngine } from "@/lib/pixel/canvas-engine";
import type { ToWorker } from "@/lib/pixel/preview-worker";
import { acquireLiveSlot, sharedCancel, sharedSchedule } from "@/lib/pixel/live-loop";
import { buildModel } from "@/lib/pixel/model";
import { isFlame, isRocket, isUsFlag } from "@/lib/pixel/special";
import type { Config, Model } from "@/lib/pixel/types";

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
    /**
     * Gallery cards: draw the still PNGs a few at a time after first paint instead of all in one blocking task,
     * and keep the still showing underneath a live canvas until its first frame is up (no blank flash when a card goes live).
     */
    smooth?: boolean;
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

const stillKey = (config: Config, cssW: number, dpr: number, stillPhase = 0.35) => `s${dpr}|${cssW}|${stillPhase}|` + configKey(config);

function rasterStill(config: Config, cssW: number, dpr: number, stillPhase = 0.35, model?: Model, key = stillKey(config, cssW, dpr, stillPhase)): Built {
    const hit = CACHE.get(key);
    if (hit) return hit;
    const m = model ?? buildModel(config);
    const pxW = Math.max(1, Math.round(cssW * dpr));
    const scene = buildScene(config, pxW, m);
    const canvas = getScratch();
    if (!canvas) {
        return { src: "", ratio: m.viewH / m.viewW, halfCells: m.cellsX * 2 };
    }
    canvas.width = scene.w;
    canvas.height = scene.h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return { src: "", ratio: m.viewH / m.viewW, halfCells: m.cellsX * 2 };
    const t = config.rhythm === "none" ? 0 : stillPhase * config.duration;
    drawScene(ctx, scene, t);
    const built = { src: canvas.toDataURL("image/png"), ratio: scene.h / Math.max(1, scene.w), halfCells: m.cellsX * 2 };
    if (CACHE.size >= CACHE_MAX) CACHE.delete(CACHE.keys().next().value as string);
    CACHE.set(key, built);
    return built;
}

// Gallery: 70+ stills are all needed on first paint. Rendering them in one go is a multi-hundred-ms block (seconds on a phone),
// so they are drawn from a queue, a few ms per task, top of the page first. The slot is the same size, so nothing moves.
const stillQueue: { run: () => void; dead: boolean }[] = [];
let stillPump = 0;
const pumpStills = () => {
    stillPump = 0;
    const t0 = performance.now();
    while (stillQueue.length && performance.now() - t0 < 6) {
        const job = stillQueue.shift()!;
        if (!job.dead) job.run();
    }
    if (stillQueue.length) stillPump = window.setTimeout(pumpStills, 0);
};
function queueStill(run: () => void) {
    const job = { run, dead: false };
    stillQueue.push(job);
    if (!stillPump) stillPump = window.setTimeout(pumpStills, 0);
    return () => {
        job.dead = true;
    };
}

/** A live canvas preview. Plays in a worker (OffscreenCanvas) so a row of glowing Gallery cards does not stall the main thread. Falls back to the shared main-thread rAF loop. */
function LivePixelCanvas({ config, width, height, className, restartKey, dprCap, onFirstFrame }: { config: Config; width: number; height: number; className?: string; restartKey?: number; dprCap?: number; onFirstFrame?: () => void }) {
    const ref = useRef<HTMLCanvasElement>(null);
    const firstFrame = useRef(onFirstFrame);
    firstFrame.current = onFirstFrame;
    // "auto" tries a worker; "main" remounts a fresh canvas on the main thread if the worker never signals (Safari OffscreenCanvas quirks).
    const [mode, setMode] = useState<"auto" | "main">("auto");
    const key = configKey(config);
    useEffect(() => {
        const canvas = ref.current;
        if (!canvas) return;
        const dpr = Math.min(window.devicePixelRatio || 1, dprCap ?? 2);
        const pxW = Math.max(1, Math.round(width * dpr));
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        canvas.setAttribute("data-live", "1");
        let signalled = false;
        const signalReady = () => {
            if (signalled) return;
            signalled = true;
            firstFrame.current?.();
        };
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
        const canWorker = mode === "auto" && typeof Worker !== "undefined" && typeof OffscreenCanvas !== "undefined" && "transferControlToOffscreen" in canvas && !new URLSearchParams(location.search).has("nocanvasworker");
        if (canWorker) {
            try {
                const worker = new Worker(new URL("../../lib/pixel/preview-worker.ts", import.meta.url), { type: "module" });
                const off = canvas.transferControlToOffscreen();
                const post = (m: ToWorker, t?: Transferable[]) => worker.postMessage(m, t ?? []);
                // Gallery cards pass onFirstFrame and don't read the frame-gap telemetry
                post({ type: "init", canvas: off, stats: onFirstFrame ? false : undefined }, [off]);
                worker.onmessage = (e: MessageEvent<{ type: string }>) => {
                    if (e.data?.type === "ready") {
                        worker.onmessage = null;
                        signalReady();
                    } else if (e.data?.type === "error") {
                        worker.onmessage = null;
                        setMode("main");
                    }
                };
                post({ type: "set", seq: 1, config, pxW });
                canvas.setAttribute("data-engine", "worker");
                const stop = onVisible((v) => post({ type: "visible", visible: v }));
                // If the worker never answers, remount on the main thread (a transferred canvas can't be reused).
                const t = window.setTimeout(() => { if (!signalled) setMode("main"); }, 800);
                return () => {
                    window.clearTimeout(t);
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
        signalReady();
        const stop = onVisible((v) => eng.setVisible(v));
        return () => {
            stop();
            eng.destroy();
        };
        // config is captured via `key`
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key, width, height, restartKey, dprCap, mode]);
    return <canvas key={mode} ref={ref} role="img" aria-hidden className={className} data-testid="pixel-live" style={{ width, height, maxWidth: "none", display: "block" }} />;
}

/** Renders a still or live thumb that matches the main preview, without putting live SVG filters in the DOM. */
export const PixelImg = memo(function PixelImg({ config, size, className, restartKey, animate = true, playSpecial = false, dprCap, stillPhase = 0.35, smooth = false }: Props) {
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

    // Stills: cached PNGs. `smooth` (Gallery) renders them from a queue instead of blocking the first paint.
    const key = stillKey(config, width, dpr, stillPhase);
    const [, bump] = useState(0);
    const cached = CACHE.get(key);
    const built = cached ?? (smooth ? undefined : rasterStill(config, width, dpr, stillPhase, model, key));
    const needStill = !built && smooth;
    useEffect(() => {
        if (!needStill) return;
        return queueStill(() => {
            rasterStill(config, width, dpr, stillPhase, model, key);
            bump((n) => n + 1);
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [needStill, key]);

    // Live canvas: keep the still on top until the first live frame is up, so a card never flashes empty while its worker boots.
    const [liveReady, setLiveReady] = useState(false);
    const onFirstFrame = useMemo(
        () => (smooth ? () => requestAnimationFrame(() => requestAnimationFrame(() => setLiveReady(true))) : undefined),
        [smooth],
    );
    useEffect(() => {
        if (!run) {
            setLiveReady(false);
            return;
        }
        // Don't leave the still stuck on top if the worker never posts "ready" (iOS Safari).
        const t = window.setTimeout(() => setLiveReady(true), 500);
        return () => window.clearTimeout(t);
    }, [run]);

    if (run) {
        const live = <LivePixelCanvas key={restartKey} config={config} width={width} height={height} className={className} restartKey={restartKey} dprCap={dprCap} onFirstFrame={onFirstFrame} />;
        if (!smooth) return live;
        return (
            <span style={{ position: "relative", display: "block", width, height, flex: "none" }}>
                {live}
                {!liveReady && built?.src && <img src={built.src} alt="" draggable={false} className={className} style={{ ...style, position: "absolute", left: 0, top: 0 }} data-thumb="still-underlay" />}
            </span>
        );
    }

    if (!built) return <span style={{ display: "block", width, height, flex: "none" }} data-thumb="pending" />;
    return <img key={restartKey} src={built.src} alt="" draggable={false} className={className} style={style} data-thumb="still" {...hoverProps} />;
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
        const margin = Number.parseFloat(rootMargin) || 0;
        const check = () => {
            const r = el.getBoundingClientRect();
            const top = -margin, bottom = window.innerHeight + margin;
            const inter = Math.max(0, Math.min(r.bottom, bottom) - Math.max(r.top, top));
            setV(inter / Math.max(1, r.height) >= threshold);
        };
        check();
        window.addEventListener("scroll", check, { capture: true, passive: true });
        window.addEventListener("resize", check);
        const scroller = el.closest("[data-testid=gallery]");
        scroller?.addEventListener("scroll", check, { passive: true });
        return () => {
            io.disconnect();
            window.removeEventListener("scroll", check, { capture: true });
            window.removeEventListener("resize", check);
            scroller?.removeEventListener("scroll", check);
        };
    }, [enabled, ref, threshold, rootMargin]);
    return enabled && v;
}

// True while the scroll position is still changing. We watch the *position*, not just scroll events: iOS can keep
// firing scroll (URL bar, bounce) after the page has stopped, which used to leave "scrolling" stuck on and new cards as stills.
const SETTLE_MS = 180;
let movingNow = false;
let settleTimer = 0;
let lastKey = "";
let boundGallery: Element | null = null;
const moveSubs = new Set<() => void>();

function getScrollKey() {
    const se = document.scrollingElement;
    const g = boundGallery ?? document.querySelector("[data-testid=gallery]");
    const inner = g && g.scrollHeight > g.clientHeight + 1 ? `${(g as HTMLElement).scrollTop}` : "0";
    return `${se?.scrollTop ?? 0}|${se?.scrollLeft ?? 0}|${inner}`;
}

function setMoving(v: boolean) {
    if (movingNow === v) return;
    movingNow = v;
    moveSubs.forEach((f) => f());
}

function armSettle() {
    window.clearTimeout(settleTimer);
    settleTimer = window.setTimeout(() => {
        const next = getScrollKey();
        if (next !== lastKey) {
            lastKey = next;
            armSettle();
            return;
        }
        setMoving(false);
    }, SETTLE_MS);
}

// Only treat it as scrolling when the position actually changed. iOS keeps firing scroll events
// after the page has stopped (URL bar, bounce); resetting the timer on those would leave cards as stills.
function onPossibleScroll() {
    bindGallery();
    const key = getScrollKey();
    if (key === lastKey) return;
    lastKey = key;
    setMoving(true);
    armSettle();
}

function bindGallery() {
    const g = document.querySelector("[data-testid=gallery]");
    if (g && g !== boundGallery) {
        boundGallery?.removeEventListener("scroll", onPossibleScroll);
        boundGallery = g;
        g.addEventListener("scroll", onPossibleScroll, { passive: true });
    }
}

if (typeof window !== "undefined") {
    const opts: AddEventListenerOptions = { capture: true, passive: true };
    window.addEventListener("scroll", onPossibleScroll, opts);
    document.addEventListener("scroll", onPossibleScroll, opts);
    window.addEventListener("touchmove", onPossibleScroll, opts);
    window.addEventListener("scrollend", armSettle, opts);
    bindGallery();
}

const getMoving = () => movingNow;
const subscribeMove = (f: () => void) => {
    moveSubs.add(f);
    bindGallery();
    return () => void moveSubs.delete(f);
};

/**
 * Scrolling state for a card. `active` = the card is on screen; off-screen cards always read false, so they don't re-render
 * every time a scroll starts or stops. Gallery cards use it so a card flying past in a fast scroll stays a still (a live canvas
 * means a worker, a GPU canvas and a React re-render, all thrown away a moment later) and goes live once the page settles.
 */
export function useScrolling(active: boolean) {
    const moving = useSyncExternalStore(subscribeMove, getMoving, () => false);
    return active && moving;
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

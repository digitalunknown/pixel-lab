import { PreviewEngine } from "./canvas-engine";
import type { Config } from "./types";

export type ToWorker =
    | { type: "init"; canvas: OffscreenCanvas; /** Frame-gap telemetry for the Builder / perf tests. Gallery cards turn it off (nobody listens). Default on. */ stats?: boolean }
    | { type: "set"; seq: number; config: Config; pxW: number; dest?: { w: number; h: number } }
    | { type: "restart" }
    | { type: "visible"; visible: boolean };
export interface FrameStats {
    frames: number;
    gaps: number[];
    raf: boolean;
}
export type FromWorker = { type: "ready"; seq: number; w: number; h: number } | { type: "error"; message: string } | { type: "stats"; stats: FrameStats };

let engine: PreviewEngine | null = null;
let pending: Extract<ToWorker, { type: "set" }> | null = null;
let applyHandle = 0;
let raf: (cb: () => void) => number = (cb) => setTimeout(cb, 1000 / 60) as unknown as number;
const applyPending = () => {
    applyHandle = 0;
    const msg = pending;
    pending = null;
    if (!engine || !msg) return;
    try {
        const r = engine.set(msg.config, msg.pxW, msg.dest);
        (self as unknown as Worker).postMessage({ type: "ready", seq: msg.seq, w: r.w, h: r.h } satisfies FromWorker);
    } catch (err) {
        (self as unknown as Worker).postMessage({ type: "error", message: String(err) } satisfies FromWorker);
    }
};
const g = self as unknown as { requestAnimationFrame?: (cb: () => void) => number; cancelAnimationFrame?: (id: number) => void };

self.onmessage = (e: MessageEvent<ToWorker>) => {
    const msg = e.data;
    try {
        switch (msg.type) {
            case "init": {
                // Prefer the worker's own requestAnimationFrame (vsync-aligned); fall back to a 60 Hz timer.
                raf = g.requestAnimationFrame ? (cb: () => void) => g.requestAnimationFrame!(cb) : (cb: () => void) => setTimeout(cb, 1000 / 60) as unknown as number;
                const cancel = g.cancelAnimationFrame ? (id: number) => g.cancelAnimationFrame!(id) : (id: number) => clearTimeout(id);
                engine = new PreviewEngine(msg.canvas, () => performance.now(), (cb) => raf(cb), cancel);
                // frame-gap telemetry (the preview runs here, so main-thread rAF can't see it): flushed ~2x per second
                let gaps: number[] = [];
                let lastFlush = performance.now();
                if (msg.stats !== false) engine.onFrame((dt) => {
                    gaps.push(Math.round(dt * 10) / 10);
                    const now = performance.now();
                    if (now - lastFlush > 500) {
                        (self as unknown as Worker).postMessage({ type: "stats", stats: { frames: gaps.length, gaps, raf: !!g.requestAnimationFrame } } satisfies FromWorker);
                        gaps = [];
                        lastFlush = now;
                    }
                });
                break;
            }
            case "set": {
                // Coalesce bursts (Builder slider drags). Use a microtask, not worker rAF: Safari can leave worker rAF unfired
                // until a frame has already been committed, which would skip the first `set` and never post "ready".
                pending = msg;
                if (!applyHandle) {
                    applyHandle = 1;
                    queueMicrotask(applyPending);
                }
                break;
            }
            case "restart":
                engine?.restart();
                break;
            case "visible":
                engine?.setVisible(msg.visible);
                break;
        }
    } catch (err) {
        (self as unknown as Worker).postMessage({ type: "error", message: String(err) } satisfies FromWorker);
    }
};

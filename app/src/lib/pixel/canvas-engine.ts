// The animation loop behind the main preview. The same class runs inside a Web Worker (OffscreenCanvas: immune to
// main-thread jank) or, where that isn't available, on the main thread.
import { buildScene, buildTiledScene, drawScene, type Scene } from "./canvas-scene";
import type { Config } from "./types";

type AnyCanvas = HTMLCanvasElement | OffscreenCanvas;
type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

export interface SetResult {
    w: number;
    h: number;
}

export interface TileDest {
    w: number;
    h: number;
}

export class PreviewEngine {
    private scene: Scene | null = null;
    private ctx: Ctx;
    private t0 = 0;
    private raf = 0;
    private running = false;
    private visible = true;
    private frameCb?: (dt: number) => void;
    constructor(
        private canvas: AnyCanvas,
        private clock: () => number,
        private schedule: (cb: () => void) => number,
        private cancel: (id: number) => void,
    ) {
        this.ctx = canvas.getContext("2d") as Ctx;
        this.t0 = clock();
    }
    /** Atomically replace the scene: everything is built first, then the canvas is resized and redrawn in the same task. */
    set(cfg: Config, pxW: number, dest?: TileDest): SetResult {
        const tiled = !!dest && dest.w > 0 && dest.h > 0;
        const scene = tiled ? buildTiledScene(cfg, pxW, dest!.w, dest!.h) : buildScene(cfg, pxW);
        if (this.canvas.width !== scene.w) this.canvas.width = scene.w;
        if (this.canvas.height !== scene.h) this.canvas.height = scene.h;
        this.scene = scene;
        this.paint(this.time());
        this.sync();
        return { w: this.canvas.width, h: this.canvas.height };
    }
    restart() {
        this.t0 = this.clock();
        this.paint(0);
    }
    setVisible(v: boolean) {
        this.visible = v;
        this.sync();
    }
    time() {
        return (this.clock() - this.t0) / 1000;
    }
    /** draw a specific pose (tests / reduced motion) */
    drawAt(T: number) {
        this.paint(T);
    }
    onFrame(cb: (dt: number) => void) {
        this.frameCb = cb;
    }
    destroy() {
        this.running = false;
        this.cancel(this.raf);
    }
    private paint(T: number) {
        if (this.scene) drawScene(this.ctx, this.scene, T);
    }
    private sync() {
        const want = this.visible && !!this.scene && this.scene.animated;
        if (want && !this.running) {
            this.running = true;
            this.last = this.clock();
            this.raf = this.schedule(this.tick);
        } else if (!want && this.running) {
            this.running = false;
            this.cancel(this.raf);
        }
    }
    private last = 0;
    private tick = () => {
        if (!this.running || !this.scene) return;
        const now = this.clock();
        this.paint((now - this.t0) / 1000);
        this.frameCb?.(now - this.last);
        this.last = now;
        this.raf = this.schedule(this.tick);
    };
}

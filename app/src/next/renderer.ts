// One shared renderer for every live dot-matrix on the page.
//
// Architecture (see NOTES.md "Pixel Lab Next"):
// - ONE WebGL2 context on ONE offscreen <canvas> (never in the DOM).
// - Each card has a plain 2D <canvas> in the DOM. Every frame the renderer packs all VISIBLE cards into the
//   shared GL canvas (one viewport + scissor rect each, one draw call each), then copies each card's rect into
//   its own canvas with a single drawImage (GPU-to-GPU in Chrome and Safari).
//   Why not one fixed full-screen overlay canvas (Dots Engine)? On iOS/macOS Safari scrolling happens off the
//   main thread, so an overlay positioned from getBoundingClientRect lags the page by a frame and the art
//   "swims" against its card; inner scroll containers (our desktop layout) make it worse. Per-card canvases
//   scroll natively with the page, so the art is glued to the card, and there is still only one GL context.
// - Animations are pre-baked (bake.ts) into a tiny per-example texture: per frame, per cell, a colour texel and
//   a glow texel. Playback = choose a frame index; the fragment shader draws the dot shape (SDF, anti-aliased)
//   and the glow as an analytic gaussian of the neighbouring cells' glow texels — nothing is blurred per frame.
// - One requestAnimationFrame loop. IntersectionObserver + page visibility decide what plays. No card cap.
// - If WebGL2 is unavailable: a Canvas2D path with pre-blurred glow sprites (built once per colour and scale).
import { GLOW_RES, SHAPE_HE as HE, bakeCached, type Baked } from "./bake";
import { isClock } from "@/lib/pixel/text-arts";
import type { Config } from "@/lib/pixel/types";

const VERT = `#version 300 es
void main() {
    vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
    gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAG = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uData;
uniform sampler2D uOff;
uniform vec2 uOrigin;
uniform vec2 uSize;
uniform float uScale;
uniform float uCell;
uniform float uInset;
uniform float uDot;
uniform float uCorner;
uniform int uShape;
uniform ivec2 uCells;
uniform ivec2 uFrame;
uniform float uSigma;
uniform sampler2D uGlow;
uniform vec2 uGlowFrame;
uniform vec2 uGlowSize;
uniform vec2 uGlowTex;
uniform float uGlowRes;
uniform float uShowOff;
uniform vec4 uOffColor;
out vec4 outColor;

float sdBox(vec2 q, vec2 b) { vec2 d = abs(q) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
float sdShape(vec2 q, float h) {
    if (uShape == 0) return sdBox(q, vec2(h));
    if (uShape == 1) return sdBox(q, vec2(h - uCorner)) - uCorner;
    if (uShape == 2) return length(q) - h;
    vec2 a = abs(q);
    if (uShape == 3) return (a.x + a.y - h) * 0.70710678;
    if (uShape == 4) {
        // regular flat-top hex inscribed in the cell: width 2h, height √3 h (not a stretched square)
        vec2 p = a;
        vec3 k = vec3(-0.866025404, 0.5, 0.577350269);
        p = abs(p);
        p -= 2.0 * min(dot(k.xy, p), 0.0) * k.xy;
        float r = h * 0.866025404;
        p -= vec2(clamp(p.x, -k.z * r, k.z * r), r);
        return length(p) * sign(p.y);
    }
    float t = h / 3.0;
    return min(sdBox(q, vec2(h, t)), sdBox(q, vec2(t, h)));
}
vec4 cellTexel(ivec2 c, int k) { return texelFetch(uData, uFrame + ivec2(c.x * 2 + k, c.y), 0); }

void main() {
    vec2 lp = gl_FragCoord.xy - uOrigin;
    lp.y = uSize.y - lp.y;
    vec2 p = lp / uScale;
    ivec2 c = ivec2(floor(p / uCell));
    bool inside = c.x >= 0 && c.y >= 0 && c.x < uCells.x && c.y < uCells.y;
    vec2 ctr = vec2(c) * uCell + uInset + uDot * 0.5;
    vec4 lit = vec4(0.0);
    vec4 offc = vec4(0.0);
    bool isOff = false;
    if (inside) {
        float sd = sdShape(p - ctr, uDot * 0.5);
        float cov = clamp(0.5 - sd * uScale, 0.0, 1.0);
        lit = cellTexel(c, 0) * cov;
        isOff = texelFetch(uOff, c, 0).r > 0.0;
        if (isOff && uShowOff > 0.5) offc = uOffColor * cov;
    }
    vec4 body = lit + offc * (1.0 - lit.a);
    vec4 g = vec4(0.0);
    if (uSigma > 0.0 && p.x >= 0.0 && p.y >= 0.0 && p.x <= uGlowSize.x / uGlowRes * uCell && p.y <= uGlowSize.y / uGlowRes * uCell) {
        // glow was blurred once at bake time; one bilinear fetch inside this frame's tile of the glow atlas
        vec2 gp = clamp(p / uCell * uGlowRes, vec2(0.5), uGlowSize - 0.5);
        g = texture(uGlow, (uGlowFrame + gp) / uGlowTex);
    }
    // Off-grid cells: glow over (lit over off). Lit-only cells: lit over glow. Matches canvas-scene.
    outColor = isOff ? g + body * (1.0 - g.a) : body + g * (1.0 - body.a);
}`;


export interface CardOpts {
    /** playback speed multiplier (1 = baked) */
    speed?: number;
    /** frozen time in seconds (tests / frame sheets) */
    freezeAt?: number | null;
    /** false pauses the card; default is playing */
    playing?: boolean;
    /** false plays once and stops on the last frame; default is looping */
    loop?: boolean;
}

interface Card {
    el: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
    cfg: Config;
    baked: Baked | null;
    visible: boolean;
    opts: CardOpts;
    /** art size in CSS px */
    cssW: number;
    cssH: number;
    /** canvas backing size (device px) — at least MIN_SIDE² so Chrome keeps the 2D canvas on the GPU */
    W: number;
    H: number;
    /** art size and offset inside the canvas (device px) */
    aW: number;
    aH: number;
    ax: number;
    ay: number;
    // slot in the shared canvas this frame
    sx: number;
    sy: number;
    t0: number;
    /** seconds already elapsed when playback last started or sought */
    timeBase: number;
    /** wall-clock seconds (performance.now/1000) at that start or seek */
    syncAt: number;
    frame: number;
    liveKey?: string;
    /** frames drawn (tests) */
    draws: number;
}

interface Tex {
    tex: WebGLTexture;
    off: WebGLTexture;
    glow: WebGLTexture | null;
    gfpc: number;
    gw: number;
    gh: number;
    fpc: number; // frames per column
    w: number;
    h: number;
    liveKey?: string;
}

type Uni = Record<string, WebGLUniformLocation | null>;

class Renderer {
    private cards = new Set<Card>();
    private glCanvas: HTMLCanvasElement | null = null;
    private gl: WebGL2RenderingContext | null = null;
    private uni: Uni = {};
    private texes = new WeakMap<Baked, Tex>();
    private io: IntersectionObserver;
    private raf = 0;
    private pending: Card[] = [];
    private maxTex = 2048;
    readonly mode: "webgl2" | "canvas2d";
    /** stats for tests */
    stats = { frames: 0, drawn: 0, lastMs: 0, maxMs: 0, totalMs: 0 };

    constructor() {
        this.mode = this.initGL() ? "webgl2" : "canvas2d";
        this.io = new IntersectionObserver(
            (entries) => {
                for (const e of entries) {
                    const card = [...this.cards].find((c) => c.el === e.target);
                    if (card) card.visible = e.isIntersecting;
                }
                this.kick();
            },
            { rootMargin: "120px 0px" },
        );
        document.addEventListener("visibilitychange", () => (document.hidden ? this.stop() : this.kick()));
        if (this.glCanvas) {
            this.glCanvas.addEventListener("webglcontextlost", (e) => {
                e.preventDefault();
                this.stop();
            });
            this.glCanvas.addEventListener("webglcontextrestored", () => {
                this.texes = new WeakMap();
                this.initProgram();
                this.kick();
            });
        }
    }

    private initGL(): boolean {
        if (new URLSearchParams(location.search).get("renderer") === "2d") return false;
        const c = document.createElement("canvas");
        c.width = 256;
        c.height = 256;
        const gl = c.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false, powerPreference: "low-power" });
        if (!gl) return false;
        this.glCanvas = c;
        this.gl = gl;
        this.maxTex = Math.min(8192, gl.getParameter(gl.MAX_TEXTURE_SIZE) as number);
        return this.initProgram();
    }

    private initProgram(): boolean {
        const gl = this.gl!;
        const sh = (type: number, src: string) => {
            const s = gl.createShader(type)!;
            gl.shaderSource(s, src);
            gl.compileShader(s);
            if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
            return s;
        };
        try {
            const p = gl.createProgram()!;
            gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT));
            gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG));
            gl.linkProgram(p);
            if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "link");
            gl.useProgram(p);
            gl.bindVertexArray(gl.createVertexArray());
            for (const n of ["uData", "uOff", "uOrigin", "uSize", "uScale", "uCell", "uInset", "uDot", "uCorner", "uShape", "uCells", "uFrame", "uSigma", "uGlow", "uGlowFrame", "uGlowSize", "uGlowTex", "uGlowRes", "uShowOff", "uOffColor"]) this.uni[n] = gl.getUniformLocation(p, n);
            gl.uniform1i(this.uni.uData, 0);
            gl.uniform1i(this.uni.uOff, 1);
            gl.uniform1i(this.uni.uGlow, 2);
            gl.disable(gl.BLEND);
            gl.enable(gl.SCISSOR_TEST);
            gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
            return true;
        } catch (e) {
            console.warn("[pixel-next] WebGL2 program failed, using Canvas2D", e);
            this.gl = null;
            this.glCanvas = null;
            return false;
        }
    }

    /** Test hook: per-card draw counts keyed by the card's data-example. */
    debugCards() {
        return [...this.cards].map((c) => ({ id: (c.el.closest("[data-example]") as HTMLElement | null)?.dataset.example ?? "", visible: c.visible, draws: c.draws, baked: !!c.baked }));
    }

    add(el: HTMLCanvasElement, cfg: Config, opts: CardOpts = {}): Card {
        const card: Card = { el, ctx: el.getContext("2d", { alpha: true })!, cfg, baked: null, visible: false, opts, cssW: 0, cssH: 0, W: 0, H: 0, aW: 0, aH: 0, ax: 0, ay: 0, sx: 0, sy: 0, t0: 0, timeBase: 0, syncAt: 0, frame: -1, draws: 0 };
        this.cards.add(card);
        this.pending.push(card);
        this.io.observe(el);
        this.kick();
        return card;
    }

    update(card: Card, cfg: Config | null, opts?: CardOpts) {
        if (cfg) {
            const rebake = cfgKey(cfg) !== cfgKey(card.cfg);
            const showOffChanged = cfg.showOff !== card.cfg.showOff;
            card.cfg = cfg;
            if (rebake) {
                card.baked = null;
                this.pending.unshift(card);
            } else if (showOffChanged) {
                card.frame = -1;
            }
        }
        if (opts) {
            const now = performance.now() / 1000;
            const speedChange = (opts.speed ?? card.opts.speed ?? 1) !== (card.opts.speed ?? 1);
            const playChange = opts.playing !== undefined && (opts.playing !== false) !== (card.opts.playing !== false);
            if ((speedChange || playChange) && opts.freezeAt == null) {
                card.timeBase = this.timeOf(card, performance.now());
                card.syncAt = now;
            }
            card.opts = { ...card.opts, ...opts };
        }
        card.frame = -1;
        this.kick();
    }

    /** Current animation time in seconds (honours pause, loop-off, speed, and freezeAt). */
    timeOf(c: Card, nowMs = typeof performance !== "undefined" ? performance.now() : 0): number {
        const speed = c.opts.speed ?? 1;
        if (c.opts.freezeAt != null) return c.opts.freezeAt * speed;
        const playing = c.opts.playing !== false;
        let T = c.timeBase + (playing ? (nowMs / 1000 - c.syncAt) * speed : 0);
        const period = c.baked?.period ?? 0;
        if (period > 0 && c.opts.loop === false && T >= period) {
            T = period;
            if (playing) {
                c.opts.playing = false;
                c.timeBase = period;
                c.syncAt = nowMs / 1000;
            }
        }
        return Math.max(0, T);
    }

    /** Seek to a time in seconds without changing play/pause. */
    setTime(c: Card, time: number) {
        c.timeBase = Math.max(0, time);
        c.syncAt = performance.now() / 1000;
        c.frame = -1;
        this.kick();
    }

    remove(card: Card) {
        this.io.unobserve(card.el);
        this.cards.delete(card);
        this.pending = this.pending.filter((c) => c !== card);
    }

    setSize(card: Card, cssW: number, cssH: number) {
        card.cssW = cssW;
        card.cssH = cssH;
        card.frame = -1;
        this.kick();
    }

    private kick() {
        if (!this.raf && !document.hidden) this.raf = requestAnimationFrame(this.tick);
    }
    private stop() {
        if (this.raf) cancelAnimationFrame(this.raf);
        this.raf = 0;
    }

    // ---- baking: a worker does it off the main thread; main-thread baking is the fallback ----
    private worker: Worker | null = null;
    private workerFailed = false;
    private inflight = new Map<string, Card[]>();
    private bakedByKey = new Map<string, Baked>();
    private reqId = 0;
    private reqKey = new Map<number, string>();

    private getWorker(): Worker | null {
        if (this.workerFailed) return null;
        if (!this.worker) {
            try {
                this.worker = new Worker(new URL("./bake-worker.ts", import.meta.url), { type: "module" });
                this.worker.onmessage = (e: MessageEvent<{ id: number; baked?: Baked; error?: string }>) => {
                    const key = this.reqKey.get(e.data.id)!;
                    this.reqKey.delete(e.data.id);
                    const waiting = this.inflight.get(key) ?? [];
                    this.inflight.delete(key);
                    if (e.data.baked) {
                        this.bakedByKey.set(key, e.data.baked);
                        for (const c of waiting) if (this.cards.has(c) && cfgKey(c.cfg) === key) {
                            c.baked = e.data.baked;
                            c.frame = -1;
                        }
                    } else this.pending.push(...waiting);
                    this.kick();
                };
                this.worker.onerror = () => {
                    this.workerFailed = true;
                    for (const w of this.inflight.values()) this.pending.push(...w);
                    this.inflight.clear();
                    this.kick();
                };
            } catch {
                this.workerFailed = true;
                return null;
            }
        }
        return this.worker;
    }

    /** Queue bakes: visible cards first. Clock (wall-clock "live" frames) bakes on the main thread (~4ms). */
    private bakeSome(budgetMs: number) {
        if (!this.pending.length) return;
        const t = performance.now();
        this.pending.sort((a, b) => Number(b.visible) - Number(a.visible));
        const w = this.getWorker();
        const keep: Card[] = [];
        for (const c of this.pending) {
            if (c.baked || !this.cards.has(c)) continue;
            const key = cfgKey(c.cfg);
            const done = this.bakedByKey.get(key);
            if (done) {
                c.baked = done;
                c.frame = -1;
                continue;
            }
            if (w && !isClock(c.cfg)) {
                const q = this.inflight.get(key);
                if (q) q.push(c);
                else {
                    this.inflight.set(key, [c]);
                    const id = ++this.reqId;
                    this.reqKey.set(id, key);
                    w.postMessage({ id, cfg: c.cfg });
                }
                continue;
            }
            if (performance.now() - t > budgetMs) {
                keep.push(c);
                continue;
            }
            c.baked = bakeCached(c.cfg);
            c.frame = -1;
        }
        this.pending = keep;
    }

    private tick = (now: number) => {
        this.raf = 0;
        const t0 = performance.now();
        this.bakeSome(6);
        const vis = [...this.cards].filter((c) => c.visible && c.baked && c.cssW > 0);
        if (vis.length) {
            if (this.gl) this.drawGL(vis, now);
            else this.draw2D(vis, now);
        }
        const ms = performance.now() - t0;
        this.stats.frames++;
        this.stats.drawn = vis.length;
        this.stats.lastMs = ms;
        this.stats.totalMs += ms;
        this.stats.maxMs = Math.max(this.stats.maxMs, ms);
        // keep running while anything visible is animated (or waiting to bake)
        const more = this.pending.length > 0 || vis.some((c) => this.isAnimating(c));
        // (worker results call kick() themselves)
        if (more) this.kick();
    };

    private frameOf(c: Card, now: number): number {
        const b = c.baked!;
        if (b.frames <= 1) return 0;
        const T = this.timeOf(c, now);
        const period = b.period || 1;
        let u = T / period;
        if (c.opts.loop === false) u = Math.min(1, Math.max(0, u));
        else u = u - Math.floor(u);
        if (u >= 1) return b.frames - 1;
        return Math.min(b.frames - 1, Math.floor(u * b.frames));
    }

    private isAnimating(c: Card): boolean {
        if (!c.baked) return true;
        if (c.frame < 0) return true;
        if (c.opts.freezeAt != null) return false;
        if (c.opts.playing === false) return false;
        if (c.baked.live) return true;
        if (c.baked.frames <= 1) return false;
        if (c.opts.loop === false && this.timeOf(c) >= c.baked.period - 1e-6) return false;
        return true;
    }

    private sizeCard(c: Card) {
        const dpr = Math.min(3, window.devicePixelRatio || 1);
        const { W, H } = canvasBox(c.cssW, c.cssH, dpr);
        c.aW = Math.max(1, Math.round(c.cssW * dpr));
        c.aH = Math.max(1, Math.round(c.cssH * dpr));
        c.ax = Math.floor((W - c.aW) / 2);
        c.ay = Math.floor((H - c.aH) / 2);
        if (c.el.width !== W || c.el.height !== H) {
            c.el.width = W;
            c.el.height = H;
            c.frame = -1;
        }
        c.W = W;
        c.H = H;
    }

    private texFor(b: Baked): Tex {
        let t = this.texes.get(b);
        if (t) return t;
        const gl = this.gl!;
        const rowW = b.cellsX * 2;
        const fpc = Math.max(1, Math.floor(this.maxTex / b.cellsY));
        const colsN = Math.ceil(b.frames / fpc);
        const w = rowW * colsN;
        const h = b.cellsY * Math.min(fpc, b.frames);
        let src = b.data;
        if (colsN > 1) {
            src = new Uint8Array(w * h * 4);
            const per = rowW * b.cellsY * 4;
            for (let f = 0; f < b.frames; f++) {
                const fc = Math.floor(f / fpc);
                const fr = f % fpc;
                for (let y = 0; y < b.cellsY; y++) {
                    const s0 = f * per + y * rowW * 4;
                    src.set(b.data.subarray(s0, s0 + rowW * 4), ((fr * b.cellsY + y) * w + fc * rowW) * 4);
                }
            }
        }
        const mk = (filter: number = gl.NEAREST) => {
            const tx = gl.createTexture()!;
            gl.bindTexture(gl.TEXTURE_2D, tx);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            return tx;
        };
        const tex = mk();
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, src);
        const off = mk();
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, b.cellsX, b.cellsY, 0, gl.RED, gl.UNSIGNED_BYTE, b.offMask);
        // glow atlas: frames tiled in columns of gfpc
        let glow: WebGLTexture | null = null;
        let gfpc = 1, gw = 0, gh = 0;
        if (b.glowData) {
            gfpc = Math.max(1, Math.floor(this.maxTex / b.glowH));
            const gcols = Math.ceil(b.frames / gfpc);
            gw = b.glowW * gcols;
            gh = b.glowH * Math.min(gfpc, b.frames);
            let gsrc = b.glowData;
            if (gcols > 1) {
                gsrc = new Uint8Array(gw * gh * 4);
                const per = b.glowW * b.glowH * 4;
                for (let f = 0; f < b.frames; f++) {
                    const fc = Math.floor(f / gfpc), fr = f % gfpc;
                    for (let y = 0; y < b.glowH; y++) {
                        const s0 = f * per + y * b.glowW * 4;
                        gsrc.set(b.glowData.subarray(s0, s0 + b.glowW * 4), ((fr * b.glowH + y) * gw + fc * b.glowW) * 4);
                    }
                }
            }
            glow = mk(gl.LINEAR);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gw, gh, 0, gl.RGBA, gl.UNSIGNED_BYTE, gsrc);
        }
        t = { tex, off, glow, gfpc, gw, gh, fpc, w, h };
        this.texes.set(b, t);
        return t;
    }

    private drawGL(vis: Card[], now: number) {
        const gl = this.gl!;
        const cv = this.glCanvas!;
        const date = new Date();
        // 1. which cards need a new frame this tick
        const todo: Card[] = [];
        for (const c of vis) {
            this.sizeCard(c);
            const b = c.baked!;
            let dirty = c.frame < 0;
            if (b.live) {
                const t = this.texFor(b);
                const k = b.liveKey!(date);
                if (k !== t.liveKey) {
                    t.liveKey = k;
                    gl.bindTexture(gl.TEXTURE_2D, t.tex);
                    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, b.cellsX * 2, b.cellsY, gl.RGBA, gl.UNSIGNED_BYTE, b.live(date));
                    if (t.glow && b.glowData) {
                        gl.bindTexture(gl.TEXTURE_2D, t.glow);
                        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, b.glowW, b.glowH, gl.RGBA, gl.UNSIGNED_BYTE, b.glowData.subarray(0, b.glowW * b.glowH * 4));
                    }
                }
                if (k !== c.liveKey) {
                    c.liveKey = k;
                    dirty = true;
                }
            }
            const f = this.frameOf(c, now);
            if (f !== c.frame) dirty = true;
            if (dirty) {
                c.frame = f;
                todo.push(c);
            }
        }
        if (!todo.length) return;
        // 2. shelf-pack into the shared canvas; flush a batch whenever it is full
        const limit = Math.min(4096, this.maxTex);
        const width = Math.min(limit, Math.max(1024, ...todo.map((c) => c.W)));
        if (cv.width < width) cv.width = width;
        let batch: Card[] = [];
        let x = 0, y = 0, rowH = 0;
        const flush = () => {
            if (!batch.length) return;
            const needH = Math.min(limit, y + rowH);
            if (cv.height < needH) cv.height = needH;
            this.drawBatch(batch, cv.height);
            for (const c of batch) {
                c.draws++;
                c.ctx.globalCompositeOperation = "copy";
                c.ctx.drawImage(cv, c.sx, c.sy, c.W, c.H, 0, 0, c.W, c.H);
            }
            batch = [];
            x = 0;
            y = 0;
            rowH = 0;
        };
        for (const c of todo) {
            if (x + c.W > cv.width) {
                x = 0;
                y += rowH;
                rowH = 0;
            }
            if (y + c.H > limit) flush();
            c.sx = x;
            c.sy = y;
            x += c.W;
            rowH = Math.max(rowH, c.H);
            batch.push(c);
        }
        flush();
    }

    private drawBatch(batch: Card[], CH: number) {
        const gl = this.gl!;
        const u = this.uni;
        for (const c of batch) {
            const b = c.baked!;
            const t = this.texFor(b);
            const f = Math.max(0, c.frame);
            const vy = CH - c.sy - c.H;
            gl.viewport(c.sx, vy, c.W, c.H);
            gl.scissor(c.sx, vy, c.W, c.H);
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, t.tex);
            gl.activeTexture(gl.TEXTURE1);
            gl.bindTexture(gl.TEXTURE_2D, t.off);
            gl.uniform2f(u.uOrigin, c.sx + c.ax, vy + (c.H - c.ay - c.aH));
            gl.uniform2f(u.uSize, c.aW, c.aH);
            gl.uniform1f(u.uScale, c.aW / b.viewW);
            gl.uniform1f(u.uCell, b.cell);
            gl.uniform1f(u.uInset, b.inset);
            gl.uniform1f(u.uDot, b.dotSize);
            gl.uniform1f(u.uCorner, b.cornerR);
            gl.uniform1i(u.uShape, b.shape);
            gl.uniform2i(u.uCells, b.cellsX, b.cellsY);
            gl.uniform2i(u.uFrame, Math.floor(f / t.fpc) * b.cellsX * 2, (f % t.fpc) * b.cellsY);
            gl.uniform1f(u.uSigma, t.glow ? b.sigma : 0);
            if (t.glow) {
                gl.activeTexture(gl.TEXTURE2);
                gl.bindTexture(gl.TEXTURE_2D, t.glow);
                gl.uniform2f(u.uGlowFrame, Math.floor(f / t.gfpc) * b.glowW, (f % t.gfpc) * b.glowH);
                gl.uniform2f(u.uGlowSize, b.glowW, b.glowH);
                gl.uniform2f(u.uGlowTex, t.gw, t.gh);
                gl.uniform1f(u.uGlowRes, GLOW_RES);
            }
            gl.uniform1f(u.uShowOff, c.cfg.showOff ? 1 : 0);
            const oc = offPremul(c.cfg);
            gl.uniform4f(u.uOffColor, oc[0], oc[1], oc[2], oc[3]);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
    }

    // ---------- Canvas2D fallback ----------
    private sprites = new Map<string, HTMLCanvasElement>();
    private glowSprite(b: Baked, scale: number, rgb: string): { img: HTMLCanvasElement; r: number } {
        const sig = b.sigma * scale;
        const r = Math.ceil(3 * sig + (b.dotSize / 2) * scale);
        const key = `${b.dotSize}|${b.sigma}|${scale.toFixed(3)}|${rgb}`;
        let img = this.sprites.get(key);
        if (!img) {
            img = document.createElement("canvas");
            img.width = img.height = r * 2;
            const x = img.getContext("2d")!;
            // pre-blurred ONCE: draw the dot far off-canvas and keep only its shadow
            const s = b.dotSize * scale * HE[b.shape];
            x.shadowColor = `rgb(${rgb})`;
            x.shadowBlur = sig * 2;
            x.shadowOffsetX = 10000;
            x.fillStyle = "#000";
            x.fillRect(r - s / 2 - 10000, r - s / 2, s, s);
            if (this.sprites.size > 800) this.sprites.clear();
            this.sprites.set(key, img);
        }
        return { img, r };
    }

    private draw2D(vis: Card[], now: number) {
        const date = new Date();
        for (const c of vis) {
            this.sizeCard(c);
            const b = c.baked!;
            let f = this.frameOf(c, now);
            let data = b.data;
            let base = 0;
            if (b.live) {
                const k = b.liveKey!(date);
                if (k === c.liveKey && c.frame >= 0) continue;
                c.liveKey = k;
                data = b.live(date);
                f = 0;
                c.frame = -1;
            } else {
                if (f === c.frame) continue;
                base = f * b.cellsX * b.cellsY * 8;
            }
            c.frame = f;
            c.draws++;
            const ctx = c.ctx;
            const scale = c.aW / b.viewW;
            ctx.globalCompositeOperation = "source-over";
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, c.W, c.H);
            const dot = new Path2D();
            const s = b.dotSize;
            const h = s / 2;
            // one cell's path in model units around (0,0)
            if (b.shape === 2) dot.arc(0, 0, h, 0, Math.PI * 2);
            else if (b.shape === 3) { dot.moveTo(0, -h); dot.lineTo(h, 0); dot.lineTo(0, h); dot.lineTo(-h, 0); dot.closePath(); }
            else if (b.shape === 4) { const hy = h * Math.sqrt(3) / 2; dot.moveTo(-h / 2, -hy); dot.lineTo(h / 2, -hy); dot.lineTo(h, 0); dot.lineTo(h / 2, hy); dot.lineTo(-h / 2, hy); dot.lineTo(-h, 0); dot.closePath(); }
            else if (b.shape === 5) { const t = h / 3; dot.rect(-h, -t, s, 2 * t); dot.rect(-t, -h, 2 * t, s); }
            else if (b.shape === 1 && "roundRect" in dot) (dot as Path2D & { roundRect: (...a: number[]) => void }).roundRect(-h, -h, s, s, b.cornerR);
            else dot.rect(-h, -h, s, s);
            const drawGlow = (i: number, cxp: number, cyp: number) => {
                const ga = data[base + i * 8 + 7] / 255;
                if (!b.glow || ga <= 0.004) return;
                const rr = Math.round(data[base + i * 8 + 4] / ga), gg = Math.round(data[base + i * 8 + 5] / ga), bb = Math.round(data[base + i * 8 + 6] / ga);
                const q = (v: number) => Math.min(255, Math.round(v / 16) * 16);
                const sp = this.glowSprite(b, scale, `${q(rr)},${q(gg)},${q(bb)}`);
                ctx.setTransform(1, 0, 0, 1, 0, 0);
                ctx.globalAlpha = ga;
                ctx.drawImage(sp.img, c.ax + cxp * scale - sp.r, c.ay + cyp * scale - sp.r);
                ctx.globalAlpha = 1;
            };
            const showOff = c.cfg.showOff;
            const [offR, offG, offB] = parseHex(c.cfg.colorOff);
            const offA = Math.max(0, Math.min(1, c.cfg.offOpacity));
            const drawOffDot = (cxp: number, cyp: number) => {
                if (offA <= 0.004) return;
                ctx.setTransform(scale, 0, 0, scale, c.ax + cxp * scale, c.ay + cyp * scale);
                ctx.fillStyle = `rgba(${offR},${offG},${offB},${offA.toFixed(3)})`;
                ctx.fill(dot);
            };
            const drawDot = (i: number, cxp: number, cyp: number) => {
                const a = data[base + i * 8 + 3] / 255;
                if (a <= 0.004) return;
                ctx.setTransform(scale, 0, 0, scale, c.ax + cxp * scale, c.ay + cyp * scale);
                ctx.fillStyle = `rgba(${Math.round(data[base + i * 8] / a)},${Math.round(data[base + i * 8 + 1] / a)},${Math.round(data[base + i * 8 + 2] / a)},${a.toFixed(3)})`;
                ctx.fill(dot);
            };
            for (let pass = 0; pass < 2; pass++) {
                for (let gy = 0; gy < b.cellsY; gy++) {
                    for (let gx = 0; gx < b.cellsX; gx++) {
                        const i = gy * b.cellsX + gx;
                        const cxp = gx * b.cell + b.inset + h;
                        const cyp = gy * b.cell + b.inset + h;
                        const off = b.offMask[i] !== 0;
                        // Off underlay, then lit (for off cells) or later (for lit-only), glow in between.
                        if (pass === 0) {
                            if (off && showOff) drawOffDot(cxp, cyp);
                            if (off) drawDot(i, cxp, cyp);
                        } else if (!off) drawDot(i, cxp, cyp);
                        if (pass === 0) drawGlow(i, cxp, cyp);
                    }
                }
            }
            ctx.setTransform(1, 0, 0, 1, 0, 0);
        }
    }
}

/** Chrome renders 2D canvases under 128×129 device px in software; a software canvas would force a GPU readback per copy. */
const MIN_SIDE = 132;
export function canvasBox(cssW: number, cssH: number, dpr: number) {
    const W = Math.max(Math.round(cssW * dpr), MIN_SIDE);
    const H = Math.max(Math.round(cssH * dpr), MIN_SIDE);
    return { W, H, cssW: W / dpr, cssH: H / dpr };
}


function parseHex(hex: string): [number, number, number] {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
    const v = m ? parseInt(m[1], 16) : 0x4a4a4a;
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

function offPremul(cfg: Config): [number, number, number, number] {
    const a = Math.max(0, Math.min(1, cfg.offOpacity));
    const [r, g, b] = parseHex(cfg.colorOff);
    return [(r / 255) * a, (g / 255) * a, (b / 255) * a, a];
}

const cfgKey = (c: Config) => JSON.stringify({ ...c, size: 0, showOff: true });

let R: Renderer | null = null;
export function renderer(): Renderer {
    if (!R) {
        R = new Renderer();
        (window as unknown as { __pixelNext: Renderer }).__pixelNext = R;
    }
    return R;
}
export type { Card };

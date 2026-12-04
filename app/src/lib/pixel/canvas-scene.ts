// Canvas renderer for the MAIN preview. It draws exactly what the "SVG + CSS" export shows: the same model (cell positions,
// phases, speed multipliers, per-cell colours), the same brightness curve (`model.stops`), the same loop maths as the CSS
// animation (`animation-delay: (p-1)*dur*m`). ONE layer of cells: every cell is filled exactly once per frame with a colour
// blended between the off colour and its on colour; nothing is drawn under or over it (optional glow = a shadow of the cell itself).
// It has no DOM dependencies, so it runs both on the main thread and inside a worker on an OffscreenCanvas.
import { buildModel, glowAmount, isEmissive, patternTilePhase, tileGridMetrics } from "./model";
import { dotPathD, glowPeak, glowRadius } from "./svg";
import type { Config, Model, Stop } from "./types";
import { clockGroupOn, isClock, isMarquee, marqueeCellOn } from "./text-arts";

type AnyCanvas = HTMLCanvasElement | OffscreenCanvas;
type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

export const makeCanvas = (w: number, h: number): AnyCanvas => {
    if (typeof OffscreenCanvas !== "undefined") return new OffscreenCanvas(w, h);
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
};

interface DotGroupDraw {
    p: number;
    m: number;
    fill: string;
    on: [number, number, number];
    path: Path2D;
    dots: { cx: number; cy: number }[];
    stops: Stop[];
    overlay?: boolean;
    emissive: boolean;
}

export interface Scene {
    w: number;
    h: number;
    scale: number;
    model: Model;
    groups: DotGroupDraw[];
    offPath: Path2D | null;
    bgPath: Path2D | null;
    glow: boolean;
    glowBlur: number;
    glowPeak: number;
    offRgb: [number, number, number];
    offAlpha: number;
    dur: number;
    animated: boolean;
    easing: Config["easing"];
}

const rrect = (w: number, h: number, r: number) => `M${r} 0H${w - r}A${r} ${r} 0 0 1 ${w} ${r}V${h - r}A${r} ${r} 0 0 1 ${w - r} ${h}H${r}A${r} ${r} 0 0 1 0 ${h - r}V${r}A${r} ${r} 0 0 1 ${r} 0Z`;

function sceneFromModel(cfg: Config, m: Model, w: number, h: number, scale: number): Scene {
    const primary = cfg.colors[0] ?? "#ffffff";
    const animated = cfg.rhythm !== "none";
    const by = new Map<string, DotGroupDraw>();
    for (const d of m.lit) {
        const fill = d.fill ?? primary;
        const ci = d.ci ?? -1;
        const key = `${animated ? d.p : 0}|${animated ? d.m : 1}|${fill}|${ci}|${d.overlay ? 1 : 0}|${isEmissive(d) ? 1 : 0}`;
        let g = by.get(key);
        if (!g) {
            const stops = ci >= 0 && m.curves[ci] ? m.curves[ci] : m.stops;
            by.set(key, (g = { p: animated ? d.p : 0, m: animated ? d.m : 1, fill, on: rgb(fill), path: null as unknown as Path2D, dots: [], stops, overlay: d.overlay, emissive: isEmissive(d) }));
        }
        g.dots.push({ cx: d.x + m.dotSize / 2, cy: d.y + m.dotSize / 2 });
    }
    const groups = [...by.values()];
    for (const g of groups) {
        g.path = new Path2D(dotPathD(m, g.dots.map((pt) => ({ x: pt.cx - m.dotSize / 2, y: pt.cy - m.dotSize / 2 }))));
    }
    const glowAmt = glowAmount(cfg);
    return {
        w,
        h,
        scale,
        model: m,
        groups,
        offPath: cfg.showOff && m.off.length ? new Path2D(dotPathD(m, m.off)) : null,
        bgPath: cfg.bg ? new Path2D(rrect(m.viewW, m.viewH, cfg.bgRadius * m.cell)) : null,
        glow: glowAmt > 0,
        glowBlur: glowRadius(cfg) * scale * 2, // canvas shadowBlur = 2 x the gaussian sigma
        glowPeak: glowPeak(cfg),
        offRgb: rgb(cfg.colorOff),
        offAlpha: cfg.showOff ? cfg.offOpacity : 0,
        dur: cfg.duration,
        animated,
        easing: cfg.easing,
    };
}

/** Build everything that doesn't change from frame to frame. `pxW` = canvas width in device pixels. */
export function buildScene(cfg: Config, pxW: number, model?: Model): Scene {
    const m = model ?? buildModel(cfg);
    const w = Math.max(1, Math.round(pxW));
    const scale = w / m.viewW;
    const h = Math.max(1, Math.round(m.viewH * scale));
    return sceneFromModel(cfg, m, w, h, scale);
}

/**
 * Preview-only tiled field: one continuous grid at the single-tile cell pitch, wrapping the
 * current art every cols×rows. Padding is not repeated, so the gap between the last dot of
 * one tile and the first of the next equals the normal cell gap. Glow is drawn across tiles.
 */
export function buildTiledScene(cfg: Config, tilePxW: number, destW: number, destH: number): Scene {
    const tile = buildModel(cfg);
    const g = tileGridMetrics(cfg, tilePxW, destW, destH);
    const w = Math.max(1, Math.round(destW));
    const h = Math.max(1, Math.round(destH));
    const { scale, overscan, nX, nY, cell, inset } = g;
    const wrap = (a: number, n: number) => ((a % n) + n) % n;
    const srcLit = new Map<string, (typeof tile.lit)[number]>();
    for (const d of tile.lit) {
        const gx = Math.round((d.x - tile.padPx - tile.inset) / tile.cell);
        const gy = Math.round((d.y - tile.padPx - tile.inset) / tile.cell);
        srcLit.set(`${gx},${gy}`, d);
    }
    const lit: typeof tile.lit = [];
    const off: { x: number; y: number }[] = [];
    const all: { x: number; y: number }[] = [];
    for (let gy = -overscan; gy < nY; gy++) {
        for (let gx = -overscan; gx < nX; gx++) {
            const x = gx * cell + inset;
            const y = gy * cell + inset;
            all.push({ x, y });
            const src = srcLit.get(`${wrap(gx, cfg.cols)},${wrap(gy, cfg.rows)}`);
            if (src) {
                const wrapMotion = cfg.kind === "pattern" && !["none", "sparkle", "meter", "barwave", "taillight"].includes(cfg.rhythm);
                lit.push({ x, y, p: wrapMotion ? patternTilePhase(cfg, gx, gy) : src.p, m: src.m, fill: src.fill, ci: src.ci, overlay: src.overlay, emissive: src.emissive });
            }
            else if (cfg.showOff) off.push({ x, y });
        }
    }
    const model: typeof tile = {
        ...tile,
        viewW: w / scale,
        viewH: h / scale,
        padPx: 0,
        cellsX: nX + overscan,
        cellsY: nY + overscan,
        lit,
        all,
        off,
    };
    return sceneFromModel(cfg, model, w, h, scale);
}

const rgb = (c: string): [number, number, number] => {
    const mm = /^#?([0-9a-f]{6})$/i.exec(c.trim());
    const v = mm ? parseInt(mm[1], 16) : 0xffffff;
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
};

/** The cell colour at brightness o: off colour blended into the on colour, premultiplied (identical to CSS color-mix(in srgb, on o%, off)). */
export function blend(s: Pick<Scene, "offRgb" | "offAlpha">, on: [number, number, number], o: number, overlay = false): [number, number, number, number] {
    if (overlay) return [on[0], on[1], on[2], o];
    const a = s.offAlpha + (1 - s.offAlpha) * o;
    const ch = (i: number) => {
        const premul = s.offRgb[i] * s.offAlpha + (on[i] - s.offRgb[i] * s.offAlpha) * o;
        return a > 0 ? premul / a : on[i];
    };
    return [ch(0), ch(1), ch(2), a];
}

/** Brightness (0..1) of a dot at loop position u (0..1): the same keyframes the CSS animation uses. */
export function opacityAt(stops: Model["stops"], easing: Config["easing"], u: number, hold = false): number {
    if (!stops.length) return 1;
    let i = 0;
    while (i < stops.length - 2 && u >= stops[i + 1].t) i++;
    const a = stops[i];
    const b = stops[i + 1] ?? a;
    if (hold || easing === "steps") return a.o; // CSS `step-end` between keyframes: hold the earlier value
    const span = b.t - a.t;
    return span <= 0 ? b.o : a.o + (b.o - a.o) * Math.min(1, Math.max(0, (u - a.t) / span));
}

export function groupOpacity(s: Scene, g: { p: number; m: number; stops?: Stop[]; dots?: { cx: number; cy: number }[] }, T: number): number {
    if (!s.animated) return 1;
    const cfg = s.model.cfg;
    if (g.dots && g.dots.length) {
        const m = s.model;
        const d = g.dots[0];
        const gx = Math.round((d.cx - m.dotSize / 2 - m.padPx - m.inset) / m.cell);
        const gy = Math.round((d.cy - m.dotSize / 2 - m.padPx - m.inset) / m.cell);
        if (isClock(cfg)) return clockGroupOn(cfg, gx, gy) ? 1 : 0;
        if (isMarquee(cfg)) {
            const u = s.dur > 0 ? (((T / s.dur) % 1) + 1) % 1 : 0;
            return marqueeCellOn(cfg, gx, gy, u) ? 1 : 0;
        }
    }
    let u = T / (s.dur * g.m) - g.p;
    u -= Math.floor(u);
    const hold = s.model.cfg.rhythm === "flyout" || isMarquee(cfg) || cfg.easing === "steps";
    return opacityAt(g.stops ?? s.model.stops, s.easing, u, hold);
}

const css = (c: [number, number, number, number]) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${c[3]})`;

// One reusable glow canvas, grown to the largest size seen in this JS realm
// (main thread or a worker). Shared rAF draws cards sequentially, so they can
// all share it; we must not realloc on every size change or each card in a
// mixed-size gallery would allocate a new canvas every frame.
let glowLayer: AnyCanvas | null = null;
const getGlowLayer = (w: number, h: number): AnyCanvas => {
    if (!glowLayer || glowLayer.width < w || glowLayer.height < h) {
        const nw = Math.max(w, glowLayer?.width ?? 0);
        const nh = Math.max(h, glowLayer?.height ?? 0);
        glowLayer = makeCanvas(nw, nh);
    }
    return glowLayer;
};

/** Draw the glow pass at half resolution so the blur is cheap enough for a gallery of live cards. */
const GLOW_DOWN = 0.5;

/** Draw one frame of the loop at time T (seconds since the start of the loop). */
export function drawScene(ctx: Ctx, s: Scene, T: number) {
    const cfg = s.model.cfg;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.shadowBlur = 0;
    ctx.shadowColor = "transparent";
    ctx.clearRect(0, 0, s.w, s.h);
    ctx.setTransform(s.scale, 0, 0, s.scale, 0, 0);
    if (s.bgPath) {
        ctx.fillStyle = cfg.colorBg;
        ctx.fill(s.bgPath);
    }
    // cells that are never lit: one static fill
    if (s.offPath) {
        ctx.fillStyle = css(blend(s, s.offRgb, 0));
        ctx.fill(s.offPath);
    }
    const canFilter = typeof (ctx as CanvasRenderingContext2D).filter === "string";
    const layeredGlow = !!(s.glow && canFilter);
    if (layeredGlow) {
        const gw = Math.max(1, Math.round(s.w * GLOW_DOWN));
        const gh = Math.max(1, Math.round(s.h * GLOW_DOWN));
        const layerScale = s.scale * (gw / s.w);
        const layer = getGlowLayer(gw, gh);
        const lctx = layer.getContext("2d") as Ctx;
        lctx.setTransform(1, 0, 0, 1, 0, 0);
        lctx.globalAlpha = 1;
        lctx.clearRect(0, 0, gw, gh);
        lctx.setTransform(layerScale, 0, 0, layerScale, 0, 0);
        for (const g of s.groups) {
            if (!g.emissive) continue;
            const o = groupOpacity(s, g, T);
            const lift = Math.max(0, Math.min(1, (o - cfg.floor) / Math.max(0.001, 1 - cfg.floor)));
            if (lift > 0.01) {
                lctx.fillStyle = `rgba(${g.on[0]},${g.on[1]},${g.on[2]},${(lift * s.glowPeak).toFixed(3)})`;
                lctx.fill(g.path);
            }
        }
        const main = ctx as CanvasRenderingContext2D;
        main.setTransform(1, 0, 0, 1, 0, 0);
        const blur = Math.min(16, Math.max(0.01, s.glowBlur * (gw / s.w)));
        main.filter = `blur(${blur.toFixed(2)}px)`;
        main.drawImage(layer as CanvasImageSource, 0, 0, gw, gh, 0, 0, s.w, s.h);
        main.filter = "none";
        main.setTransform(s.scale, 0, 0, s.scale, 0, 0);
        for (const g of s.groups) {
            const o = groupOpacity(s, g, T);
            const c = blend(s, g.on, o, g.overlay);
            main.fillStyle = css(c);
            main.fill(g.path);
        }
        return;
    }
    // lit cells: each group (same phase / speed / colour) is filled ONCE with its blended colour
    for (const g of s.groups) {
        const o = groupOpacity(s, g, T);
        const c = blend(s, g.on, o, g.overlay);
        if (s.glow && g.emissive) {
            const lift = Math.max(0, Math.min(1, (o - cfg.floor) / Math.max(0.001, 1 - cfg.floor)));
            // device-space shadow of THIS cell (same element, no separate layer); it never changes the cell's own pixels
            ctx.shadowBlur = s.glowBlur;
            ctx.shadowColor = `rgba(${g.on[0]},${g.on[1]},${g.on[2]},${(lift * s.glowPeak).toFixed(3)})`;
        } else {
            ctx.shadowBlur = 0;
            ctx.shadowColor = "transparent";
        }
        ctx.fillStyle = css(c);
        ctx.fill(g.path);
    }
    ctx.shadowBlur = 0;
    ctx.shadowColor = "transparent";
}

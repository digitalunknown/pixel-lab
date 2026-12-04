// Precompute ("bake") any Config into per-cell frame data for the shared renderer.
//
// The old Gallery ran the model per card per frame (canvas paths, a blur filter, a worker each).
// Here the same model maths runs ONCE per example: for every frame of one loop we composite each
// cell's colour (lit colour and overlay halos; the dim off-grid is drawn at playback from offMask)
// and its glow colour into two RGBA texels. Playback is then just "pick frame N" on the GPU; the
// fragment shader draws the dot shape and the gaussian glow from these texels.
//
// Generic: works for every GALLERY_EXAMPLES config (no per-example code). Clock is the one example
// whose frames depend on the wall clock, so it is baked "live": its cell data is recomputed on the
// CPU when the second changes (a few hundred cells, microseconds).
import { buildModel, glowAmount } from "@/lib/pixel/model";
import { blend, buildScene, groupOpacity } from "@/lib/pixel/canvas-scene";
import { glowPeak, glowRadius } from "@/lib/pixel/svg";
import { clockGroupOn, isClock, isMarquee, marqueeCellOn } from "@/lib/pixel/text-arts";
import type { Config, DotShape } from "@/lib/pixel/types";

export const SHAPE_INDEX: Record<DotShape, number> = { square: 0, rounded: 1, round: 2, diamond: 3, hex: 4, plus: 5 };

export interface Baked {
    key: string;
    cellsX: number;
    cellsY: number;
    /** model units */
    viewW: number;
    viewH: number;
    cell: number;
    inset: number;
    dotSize: number;
    cornerR: number;
    shape: number;
    /** gaussian sigma of the glow, model units (matches the Chrome blur-filter path of the old renderer) */
    sigma: number;
    glow: boolean;
    frames: number;
    fps: number;
    /** loop length in seconds (frames / fps) */
    period: number;
    /** frame-major: for frame f, row y, col x → 8 bytes: colour RGBA (premultiplied) + glow RGBA (premultiplied) */
    data: Uint8Array;
    /**
     * Glow, blurred ONCE at bake time: per frame a (cellsX·GLOW_RES) × (cellsY·GLOW_RES) premultiplied RGBA grid of the
     * gaussian-blurred glow layer. The shader reads it with one bilinear fetch per pixel. Frame-major, row-major.
     */
    glowData: Uint8Array | null;
    glowW: number;
    glowH: number;
    /** 1 = cell has a static off-grid dot; the shader / 2D path draws it only when showOff is on */
    offMask: Uint8Array;
    /** Clock: recompute data for wall time. */
    live?: (date: Date) => Uint8Array;
    liveKey?: (date: Date) => string;
}

const FPS = 60;
/** glow grid samples per cell (the glow sigma is ~0.7 cells, so 3 samples per cell is smooth under bilinear filtering) */
export const GLOW_RES = 3;

const erf = (x: number) => {
    const sg = Math.sign(x);
    x = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * x);
    return sg * (1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x));
};
/** Area-matched half extent per dot shape (fraction of half a dot): the glow of each dot is box ⊗ gaussian. */
export const SHAPE_HE = [1, 0.97, 0.886, 0.707, 0.866, 0.745];
const MAX_FRAMES = 720;

/** Smallest whole number of base durations after which every group (with its speed multiplier m) is back in phase. */
function loopMultiple(ms: number[]): number {
    const uniq = [...new Set(ms.map((m) => Math.round(m * 1e4) / 1e4))];
    for (let k = 1; k <= 24; k++) if (uniq.every((m) => Math.abs(k / m - Math.round(k / m)) < 1e-3)) return k;
    return Math.max(1, Math.round(Math.max(...uniq)));
}

export function bakeConfig(cfg: Config): Baked {
    // Off-grid membership is always baked into the mask so the renderer can toggle it at draw
    // time. Lit colours are baked with showOff off, so they do not already include the dim underlay.
    const m = buildModel({ ...cfg, showOff: true });
    // pxW only scales Path2D work we don't use; any width gives the same per-cell values.
    const s = buildScene({ ...cfg, showOff: false }, m.viewW, m);
    const cx = Math.round(m.cellsX);
    const cy = Math.round(m.cellsY);
    const N = cx * cy;
    const cellOf = (x: number, y: number) => {
        const gx = Math.round((x - m.inset) / m.cell);
        const gy = Math.round((y - m.inset) / m.cell);
        return gx >= 0 && gy >= 0 && gx < cx && gy < cy ? gy * cx + gx : -1;
    };
    const offMask = new Uint8Array(N);
    const off = m.off.map((p) => cellOf(p.x, p.y)).filter((i) => i >= 0);
    off.forEach((i) => (offMask[i] = 255));
    const groups = s.groups.map((g) => ({
        g,
        cells: g.dots.map((d) => cellOf(d.cx - m.dotSize / 2, d.cy - m.dotSize / 2)).filter((i) => i >= 0),
    }));
    const glowOn = s.glow;
    const peak = glowPeak(cfg);
    const floor = cfg.floor;
    const clock = isClock(cfg);
    const marquee = isMarquee(cfg);
    const padCells = Math.round((m.padPx) / m.cell);

    const col = new Float32Array(N * 4);
    const glo = new Float32Array(N * 4);
    const over = (buf: Float32Array, i: number, r: number, g: number, b: number, a: number) => {
        // source-over, premultiplied
        const k = 1 - a;
        buf[i * 4] = r * a + buf[i * 4] * k;
        buf[i * 4 + 1] = g * a + buf[i * 4 + 1] * k;
        buf[i * 4 + 2] = b * a + buf[i * 4 + 2] * k;
        buf[i * 4 + 3] = a + buf[i * 4 + 3] * k;
    };
    const frameInto = (out: Uint8Array, base: number, T: number, date?: Date) => {
        col.fill(0);
        glo.fill(0);
        for (const { g, cells } of groups) {
            const perCell = clock || marquee;
            const oGroup = perCell ? 0 : groupOpacity(s, g, T);
            const u = marquee && s.dur > 0 ? (((T / s.dur) % 1) + 1) % 1 : 0;
            for (const i of cells) {
                let o = oGroup;
                if (perCell) {
                    const gx = (i % cx) - padCells;
                    const gy = Math.floor(i / cx) - padCells;
                    o = clock ? (clockGroupOn(cfg, gx, gy, date) ? 1 : 0) : marqueeCellOn(cfg, gx, gy, u) ? 1 : 0;
                    if (!s.animated) o = 1;
                }
                const c = blend(s, g.on, o, g.overlay);
                over(col, i, c[0], c[1], c[2], c[3]);
                if (glowOn && g.emissive) {
                    const lift = Math.max(0, Math.min(1, (o - floor) / Math.max(0.001, 1 - floor)));
                    if (lift > 0.01) over(glo, i, g.on[0], g.on[1], g.on[2], lift * peak);
                }
            }
        }
        for (let i = 0; i < N; i++) {
            const o = base + i * 8;
            const ca = col[i * 4 + 3];
            out[o] = Math.min(255, Math.round(col[i * 4]));
            out[o + 1] = Math.min(255, Math.round(col[i * 4 + 1]));
            out[o + 2] = Math.min(255, Math.round(col[i * 4 + 2]));
            out[o + 3] = Math.min(255, Math.round(ca * 255));
            out[o + 4] = Math.min(255, Math.round(glo[i * 4]));
            out[o + 5] = Math.min(255, Math.round(glo[i * 4 + 1]));
            out[o + 6] = Math.min(255, Math.round(glo[i * 4 + 2]));
            out[o + 7] = Math.min(255, Math.round(glo[i * 4 + 3] * 255));
        }
    };

    const animated = s.animated && !clock;
    let period = 0;
    let frames = 1;
    let fps = FPS;
    if (animated) {
        const k = marquee ? 1 : loopMultiple(groups.map((x) => x.g.m));
        period = s.dur * k;
        frames = Math.max(1, Math.round(period * FPS));
        if (frames > MAX_FRAMES) {
            frames = MAX_FRAMES;
        }
        fps = frames / period;
    }
    const data = new Uint8Array(frames * N * 8);
    if (!clock) for (let f = 0; f < frames; f++) frameInto(data, f * N * 8, animated ? f / fps : 0);

    // ---- glow grid (separable: each dot's glow = box(dot) ⊗ gaussian(sigma)) ----
    const sigma = glowOn ? glowRadius(cfg) * 2 : 0;
    const gw = cx * GLOW_RES;
    const gh = cy * GLOW_RES;
    let glowData: Uint8Array | null = null;
    let glowGrid: ((src: Uint8Array, base: number, out: Uint8Array, obase: number) => void) | null = null;
    if (sigma > 0) {
        const he = (m.dotSize / 2) * SHAPE_HE[SHAPE_INDEX[cfg.dotShape] ?? 2];
        const k = 1 / (sigma * Math.SQRT2);
        const reach = 3 * sigma + he;
        // w[s][i]: weight of cell column i at sample s (same table for rows)
        const table = (nCells: number, nS: number) => {
            const out: { i: number; w: number }[][] = [];
            for (let sIdx = 0; sIdx < nS; sIdx++) {
                const x = ((sIdx + 0.5) / GLOW_RES) * m.cell;
                const row: { i: number; w: number }[] = [];
                for (let i = 0; i < nCells; i++) {
                    const d = x - (i * m.cell + m.inset + m.dotSize / 2);
                    if (Math.abs(d) > reach) continue;
                    row.push({ i, w: 0.5 * (erf((d + he) * k) - erf((d - he) * k)) });
                }
                out.push(row);
            }
            return out;
        };
        const TX = table(cx, gw);
        const TY = table(cy, gh);
        const tmp = new Float32Array(gw * cy * 4);
        glowGrid = (src, base, out, obase) => {
            tmp.fill(0);
            for (let j = 0; j < cy; j++)
                for (let sx = 0; sx < gw; sx++) {
                    const o = (j * gw + sx) * 4;
                    for (const { i, w } of TX[sx]) {
                        const q = base + (j * cx + i) * 8 + 4;
                        if (src[q + 3] === 0) continue;
                        tmp[o] += src[q] * w;
                        tmp[o + 1] += src[q + 1] * w;
                        tmp[o + 2] += src[q + 2] * w;
                        tmp[o + 3] += src[q + 3] * w;
                    }
                }
            for (let sy = 0; sy < gh; sy++)
                for (let sx = 0; sx < gw; sx++) {
                    let r = 0, g = 0, bb = 0, a = 0;
                    for (const { i: j, w } of TY[sy]) {
                        const o = (j * gw + sx) * 4;
                        r += tmp[o] * w;
                        g += tmp[o + 1] * w;
                        bb += tmp[o + 2] * w;
                        a += tmp[o + 3] * w;
                    }
                    const o = obase + (sy * gw + sx) * 4;
                    // Sum in float, then unpremultiply before packing so overlapping
                    // colours keep their chroma instead of clipping toward white (t400u).
                    if (cfg.rhythm === "fireworks") {
                        r *= 1.85; g *= 1.85; bb *= 1.85; a *= 1.85;
                    }
                    if (a < 0.5) {
                        out[o] = out[o + 1] = out[o + 2] = out[o + 3] = 0;
                    } else {
                        const aOut = Math.min(255, a);
                        const s = aOut / a;
                        out[o] = Math.max(0, Math.min(255, Math.round(r * s)));
                        out[o + 1] = Math.max(0, Math.min(255, Math.round(g * s)));
                        out[o + 2] = Math.max(0, Math.min(255, Math.round(bb * s)));
                        out[o + 3] = Math.round(aOut);
                    }
                }
        };
        glowData = new Uint8Array(frames * gw * gh * 4);
        if (!clock) for (let f = 0; f < frames; f++) glowGrid(data, f * N * 8, glowData, f * gw * gh * 4);
    }
    const b: Baked = {
        key: JSON.stringify({ ...cfg, size: 0 }),
        cellsX: cx,
        cellsY: cy,
        viewW: m.viewW,
        viewH: m.viewH,
        cell: m.cell,
        inset: m.inset,
        dotSize: m.dotSize,
        cornerR: m.cornerR,
        shape: SHAPE_INDEX[cfg.dotShape] ?? 2,
        sigma,
        glow: glowOn && glowAmount(cfg) > 0,
        frames,
        fps,
        period: animated ? frames / fps : 0,
        data,
        glowData,
        glowW: gw,
        glowH: gh,
        offMask,
    };
    if (clock) {
        const liveBuf = new Uint8Array(N * 8);
        b.liveKey = (d) => `${d.getHours()}:${d.getMinutes()}:${d.getSeconds()}`;
        b.live = (d) => {
            frameInto(liveBuf, 0, 0, d);
            if (glowGrid && glowData) glowGrid(liveBuf, 0, glowData, 0);
            return liveBuf;
        };
        frameInto(data, 0, 0, new Date());
        if (glowGrid && glowData) glowGrid(data, 0, glowData, 0);
    }
    return b;
}

const CACHE = new Map<string, Baked>();
export function bakeCached(cfg: Config): Baked {
    const k = JSON.stringify({ ...cfg, size: 0, showOff: true });
    let b = CACHE.get(k);
    if (!b) {
        b = bakeConfig(cfg);
        CACHE.set(k, b);
        if (CACHE.size > 64) CACHE.delete(CACHE.keys().next().value!);
    }
    return b;
}

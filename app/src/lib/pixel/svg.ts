import { buildModel, glowAmount, round } from "./model";
import { EASING_CSS } from "./rhythms";
import type { Config, Model } from "./types";
import { isMarquee } from "./text-arts";

export interface SvgOptions {
    /** Rendered width in px (height follows aspect). Omit for no width/height attrs. */
    size?: number;
    /** Add prefers-reduced-motion media query. */
    reducedMotion?: boolean;
    /** Class prefix / scope id. */
    id?: string;
    /** Use CSS custom properties for colours/duration (web component). */
    themeVars?: boolean;
    /** Include xmlns (for standalone files). */
    xmlns?: boolean;
    title?: string;
    /** Render a still frame (animation paused at this fraction of the loop, 0..1) instead of a running animation. */
    freeze?: number;
}

const n = (v: number) => String(round(v, 2));

export function configId(cfg: Config): string {
    const s = JSON.stringify(cfg);
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return "pxl-" + (h >>> 0).toString(36);
}

export function dotPathD(m: Model, pts: { x: number; y: number }[]): string {
    const s = m.dotSize;
    const r = s / 2;
    const parts: string[] = [];
    for (const p of pts) {
        switch (m.cfg.dotShape) {
            case "square":
                parts.push(`M${n(p.x)} ${n(p.y)}h${n(s)}v${n(s)}h${n(-s)}z`);
                break;
            case "rounded": {
                const c = m.cornerR;
                const l = s - 2 * c;
                parts.push(`M${n(p.x + c)} ${n(p.y)}h${n(l)}a${n(c)} ${n(c)} 0 0 1 ${n(c)} ${n(c)}v${n(l)}a${n(c)} ${n(c)} 0 0 1 ${n(-c)} ${n(c)}h${n(-l)}a${n(c)} ${n(c)} 0 0 1 ${n(-c)} ${n(-c)}v${n(-l)}a${n(c)} ${n(c)} 0 0 1 ${n(c)} ${n(-c)}z`);
                break;
            }
            case "round":
                parts.push(`M${n(p.x)} ${n(p.y + r)}a${n(r)} ${n(r)} 0 1 0 ${n(s)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-s)} 0z`);
                break;
            case "diamond":
                parts.push(`M${n(p.x + r)} ${n(p.y)}L${n(p.x + s)} ${n(p.y + r)}L${n(p.x + r)} ${n(p.y + s)}L${n(p.x)} ${n(p.y + r)}z`);
                break;
        }
    }
    return parts.join("");
}

export function dotElement(m: Model, d: { x: number; y: number; p?: number; m?: number; fill?: string }, animated: boolean): string {
    const s = m.dotSize;
    const r = s / 2;
    const style = animated ? ` class="d" style="--p:${d.p ?? 0}${d.m && d.m !== 1 ? `;--m:${d.m}` : ""}"` : "";
    const fill = d.fill ? ` fill="${d.fill}"` : "";
    switch (m.cfg.dotShape) {
        case "square":
            return `<rect x="${n(d.x)}" y="${n(d.y)}" width="${n(s)}" height="${n(s)}"${fill}${style}/>`;
        case "rounded":
            return `<rect x="${n(d.x)}" y="${n(d.y)}" width="${n(s)}" height="${n(s)}" rx="${n(m.cornerR)}"${fill}${style}/>`;
        case "round":
            return `<circle cx="${n(d.x + r)}" cy="${n(d.y + r)}" r="${n(r)}"${fill}${style}/>`;
        case "diamond":
            return `<polygon points="${n(d.x + r)},${n(d.y)} ${n(d.x + s)},${n(d.y + r)} ${n(d.x + r)},${n(d.y + s)} ${n(d.x)},${n(d.y + r)}"${fill}${style}/>`;
    }
}

/** Brightness above the floor, 0..1: how "on" a cell is. Drives the optional glow only. */
const lift = (o: number, floor: number) => (floor >= 1 ? 0 : Math.max(0, Math.min(1, (o - floor) / (1 - floor))));
const pct = (v: number) => `${round(v * 100, 1)}%`;

/** Glow blur as a gaussian standard deviation in user units (CSS drop-shadow takes exactly this; canvas shadowBlur / SwiftUI radius are 2x). */
export const glowRadius = (cfg: Config) => glowAmount(cfg) * cfg.dotSize * 0.45;
/** Peak glow opacity for an intensity (0..1.5). */
export const glowPeak = (cfg: Config) => Math.min(1, 0.45 + glowAmount(cfg) * 0.5);

/**
 * ONE layer of cells. Each lit cell is a single shape whose FILL is interpolated between the off colour and its on
 * colour by the brightness curve. Nothing is drawn beneath or above it: no separate off grid under lit dots, no halo layer.
 * The colour is `color-mix(in srgb, var(--on) B%, var(--off))`, so every cell can have its own --on (palettes) while all
 * cells share one set of keyframes.
 */
export function keyframesCssFromStops(m: Model, stops: Model["stops"], name: string): string {
    const glow = glowAmount(m.cfg) > 0;
    const R = n(glowRadius(m.cfg));
    const frames = stops
        .map((s) => {
            const g = glow ? `;filter:drop-shadow(0 0 ${R}px color-mix(in srgb,var(--on) ${pct(lift(s.o, m.cfg.floor) * glowPeak(m.cfg))},transparent))` : "";
            return `${n(s.t * 100)}%{fill:color-mix(in srgb,var(--on) ${pct(s.o)},var(--off))${g}}`;
        })
        .join("");
    return `@keyframes ${name}{${frames}}`;
}

export function keyframesCss(m: Model, name: string): string {
    return keyframesCssFromStops(m, m.stops, name);
}

export interface DotGroup {
    p: number;
    m: number;
    /** the cells' on colour (palettes); undefined = the default on colour */
    fill?: string;
    /** Index into model.curves; undefined = use model.stops */
    ci?: number;
    /** Brightness is alpha on the on-colour (transparent when off). */
    overlay?: boolean;
    dots: Model["lit"];
}

/** Lit cells grouped by identical (phase, speed, colour, curve) in first-appearance order. */
export function litGroups(m: Model): DotGroup[] {
    const by = new Map<string, DotGroup>();
    for (const d of m.lit) {
        const k = `${d.p}|${d.m}|${d.fill ?? ""}|${d.ci ?? ""}|${d.overlay ? 1 : 0}`;
        let g = by.get(k);
        if (!g) by.set(k, (g = { p: d.p, m: d.m, fill: d.fill, ci: d.ci, overlay: d.overlay, dots: [] }));
        g.dots.push(d);
    }
    return [...by.values()];
}

export const groupStyle = (g: { p: number; m: number; fill?: string; ci?: number; overlay?: boolean }, id?: string) => {
    let s = `--p:${g.p}`;
    if (g.m !== 1) s += `;--m:${g.m}`;
    if (g.fill) s += `;--on:${g.fill}`;
    if (g.overlay) s += `;--off:transparent`;
    if (id && g.ci != null) s += `;--k:${id}-k${g.ci}`;
    return s;
};

export interface SvgParts {
    id: string;
    css: string;
    viewBox: string;
    bgRect: string;
    /** Cells that are never lit (static, off colour). Empty when "show off dots" is off. */
    offOpen: string;
    offCells: string[];
    /** Lit cells. Animated: one <g class="d"> per (phase, speed, colour) group; static: plain shapes. */
    litOpen: string;
    lit: string[];
}


/** Opacity of a brightness curve at a wrapped 0..1 time (linear between stops). */
export function opacityAtTime(stops: Model["stops"], u: number): number {
    u -= Math.floor(u);
    if (!stops.length) return 0;
    if (u <= stops[0].t) return stops[0].o;
    for (let i = 1; i < stops.length; i++) {
        const b = stops[i];
        if (u <= b.t) {
            const a = stops[i - 1];
            const d = b.t - a.t;
            return d <= 0 ? b.o : a.o + (b.o - a.o) * ((u - a.t) / d);
        }
    }
    return stops[stops.length - 1].o;
}


/** Paint a still frame: evaluate each cell's curve at `freeze` and emit static fills, no @keyframes. */
function frozenLit(m: Model, freeze: number): string[] {
    const glow = glowAmount(m.cfg) > 0;
    const R = n(glowRadius(m.cfg));
    const peak = glowPeak(m.cfg);
    const out: string[] = [];
    for (const d of m.lit) {
        const stops = d.ci != null && m.curves[d.ci] ? m.curves[d.ci] : m.stops;
        const o = opacityAtTime(stops, freeze - (d.p ?? 0));
        if (o <= 0.001 && d.overlay) continue;
        const on = d.fill ?? (m.cfg.colors[0] ?? "#ffffff");
        const offMix = d.overlay || !m.cfg.showOff ? "transparent" : m.cfg.offOpacity < 1 ? `color-mix(in srgb,${m.cfg.colorOff} ${pct(m.cfg.offOpacity)},transparent)` : m.cfg.colorOff;
        const fill = `color-mix(in srgb,${on} ${pct(o)},${offMix})`;
        let el = dotElement(m, { x: d.x, y: d.y, fill }, false);
        if (glow && lift(o, m.cfg.floor) > 0.01) {
            const filter = `filter:drop-shadow(0 0 ${R}px color-mix(in srgb,${on} ${pct(lift(o, m.cfg.floor) * peak)},transparent))`;
            el = el.replace(/\/>$/, ` style="${filter}"/>`);
        }
        out.push(el);
    }
    return out;
}

export function svgParts(cfg: Config, opts: SvgOptions = {}, model?: Model): SvgParts & { model: Model } {
    const m = model ?? buildModel(cfg);
    const id = opts.id ?? configId(cfg);
    const animated = cfg.rhythm !== "none";
    const dur = `${n(cfg.duration)}s`;
    const css: string[] = [];
    const primary = cfg.colors[0] ?? "#ffffff";
    const on = opts.themeVars ? `var(--pixel-on,${primary})` : primary;
    const off = opts.themeVars ? `var(--pixel-off,${cfg.colorOff})` : cfg.colorOff;
    // --off already carries the "off dot opacity", so a cell fading to "off" lands exactly on what a static off cell looks like.
    const offMix = !cfg.showOff ? "transparent" : cfg.offOpacity < 1 ? `color-mix(in srgb,${off} ${pct(cfg.offOpacity)},transparent)` : off;
    css.push(`.${id}{--dur:${opts.themeVars ? `var(--pixel-duration,${dur})` : dur};--on:${on};--off:${offMix};overflow:visible}`);
    const frozen = animated && typeof opts.freeze === "number";
    if (animated && !frozen) {
        const ease = cfg.rhythm === "flyout" || isMarquee(cfg) || cfg.easing === "steps" ? "step-end" : EASING_CSS[cfg.easing];
        css.push(`.${id} .d{fill:var(--on);animation:var(--k,${id}-k0) var(--dur) ${ease} infinite;animation-duration:calc(var(--dur)*var(--m,1));animation-delay:calc((var(--p) - 1)*var(--dur)*var(--m,1))}`);
        if (m.curves.length) m.curves.forEach((stops, i) => css.push(keyframesCssFromStops(m, stops, `${id}-k${i}`)));
        else css.push(keyframesCssFromStops(m, m.stops, `${id}-k0`));
        if (opts.reducedMotion) css.push(`@media (prefers-reduced-motion:reduce){.${id} .d{animation:none}}`);
    } else if (!frozen) {
        css.push(`.${id} .on{fill:var(--on)${glowAmount(cfg) > 0 ? `;filter:drop-shadow(0 0 ${n(glowRadius(cfg))}px color-mix(in srgb,var(--on) ${pct(glowPeak(cfg))},transparent))` : ""}}`);
    } else {
        css.push(`.${id} .on{fill:var(--on)}`);
    }
    const bgRect = cfg.bg ? `<rect width="${n(m.viewW)}" height="${n(m.viewH)}" rx="${n(cfg.bgRadius * m.cell)}" fill="${cfg.colorBg}"/>` : "";
    const offOpen = cfg.showOff && m.off.length ? `<g class="off" fill="${off}"${cfg.offOpacity < 1 ? ` fill-opacity="${n(cfg.offOpacity)}"` : ""}>` : "";
    const offCells = offOpen ? m.off.map((d) => dotElement(m, d, false)) : [];
    // Lit cells that share a phase / speed / colour sit in ONE animated <g> (the fill animates on the group and the
    // shapes inherit it): one animation per group instead of one per cell. Every cell is still exactly one shape.
    const lit = animated && !frozen
        ? litGroups(m).map((g) => `<g class="d" style="${groupStyle(g, id)}">${g.dots.map((d) => dotElement(m, { x: d.x, y: d.y }, false)).join("")}</g>`)
        : frozen
          ? frozenLit(m, opts.freeze as number)
          : m.lit.map((d) => dotElement(m, d, false));
    const litOpen = animated && !frozen ? "" : `<g class="on">`;
    return { id, css: css.join("\n"), viewBox: `0 0 ${n(m.viewW)} ${n(m.viewH)}`, bgRect, offOpen, offCells, litOpen, lit, model: m };
}

export function renderSvg(cfg: Config, opts: SvgOptions = {}, model?: Model): { svg: string; width: number; height: number; model: Model } {
    const p = svgParts(cfg, opts, model);
    const m = p.model;
    const w = opts.size ?? 0;
    const h = w ? round((w * m.viewH) / m.viewW, 2) : 0;
    const attrs = [
        opts.xmlns ? `xmlns="http://www.w3.org/2000/svg"` : "",
        `viewBox="${p.viewBox}"`,
        w ? `width="${n(w)}" height="${n(h)}"` : "",
        `fill="none"`,
        `role="img"`,
        `aria-label="${opts.title ?? "Pixel animation"}"`,
        `class="${p.id}"`,
    ].filter(Boolean);
    const svg = [`<svg ${attrs.join(" ")}>`, `<style>`, p.css, `</style>`, p.bgRect, p.offOpen, ...p.offCells, p.offOpen ? `</g>` : "", p.litOpen, ...p.lit, p.litOpen ? `</g>` : ""].filter(Boolean).concat(`</svg>`).join("\n");
    return { svg, width: w, height: h, model: m };
}

export const svgDataUri = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

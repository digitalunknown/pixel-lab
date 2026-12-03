import { round } from "./model";
import type { Config, DotShape, Model } from "./types";

const n = (v: number) => String(round(v, 2));

export const DOT_SHAPES: readonly DotShape[] = ["square", "rounded", "round", "diamond", "hex", "plus"];

export function isDotShape(v: unknown): v is DotShape {
    return typeof v === "string" && (DOT_SHAPES as readonly string[]).includes(v);
}

/** Flat-top hexagon vertices filling the cell [x, y, s × s]. */
export function hexVertices(x: number, y: number, s: number): [number, number][] {
    return [
        [x + s * 0.25, y],
        [x + s * 0.75, y],
        [x + s, y + s / 2],
        [x + s * 0.75, y + s],
        [x + s * 0.25, y + s],
        [x, y + s / 2],
    ];
}

/** Plus (+) outline; arm thickness is one third of the cell. */
export function plusVertices(x: number, y: number, s: number): [number, number][] {
    const t = s / 3;
    const a = (s - t) / 2;
    const b = a + t;
    return [
        [x, y + a],
        [x + a, y + a],
        [x + a, y],
        [x + b, y],
        [x + b, y + a],
        [x + s, y + a],
        [x + s, y + b],
        [x + b, y + b],
        [x + b, y + s],
        [x + a, y + s],
        [x + a, y + b],
        [x, y + b],
    ];
}

const vertsPath = (verts: [number, number][]) => {
    const [first, ...rest] = verts;
    return `M${n(first[0])} ${n(first[1])}` + rest.map(([vx, vy]) => `L${n(vx)} ${n(vy)}`).join("") + "z";
};

const vertsPoints = (verts: [number, number][]) => verts.map(([vx, vy]) => `${n(vx)},${n(vy)}`).join(" ");

/** SVG path `d` for every cell, used by canvas Path2D and the combined-path export. */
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
            case "hex":
                parts.push(vertsPath(hexVertices(p.x, p.y, s)));
                break;
            case "plus":
                parts.push(vertsPath(plusVertices(p.x, p.y, s)));
                break;
        }
    }
    return parts.join("");
}

const attr = (extra?: string) => (extra ? " " + extra.trim() : "");

/** One SVG shape for a cell. `extra` is raw attributes (class, style, fill, opacity, key, …). */
export function dotElement(m: Model, d: { x: number; y: number; p?: number; m?: number; fill?: string }, animated: boolean, extra = ""): string {
    const s = m.dotSize;
    const r = s / 2;
    const style = animated ? ` class="d" style="--p:${d.p ?? 0}${d.m && d.m !== 1 ? `;--m:${d.m}` : ""}"` : "";
    const fill = d.fill ? ` fill="${d.fill}"` : "";
    const more = fill + style + attr(extra);
    switch (m.cfg.dotShape) {
        case "square":
            return `<rect x="${n(d.x)}" y="${n(d.y)}" width="${n(s)}" height="${n(s)}"${more}/>`;
        case "rounded":
            return `<rect x="${n(d.x)}" y="${n(d.y)}" width="${n(s)}" height="${n(s)}" rx="${n(m.cornerR)}"${more}/>`;
        case "round":
            return `<circle cx="${n(d.x + r)}" cy="${n(d.y + r)}" r="${n(r)}"${more}/>`;
        case "diamond":
            return `<polygon points="${n(d.x + r)},${n(d.y)} ${n(d.x + s)},${n(d.y + r)} ${n(d.x + r)},${n(d.y + s)} ${n(d.x)},${n(d.y + r)}"${more}/>`;
        case "hex":
            return `<polygon points="${vertsPoints(hexVertices(d.x, d.y, s))}"${more}/>`;
        case "plus":
            return `<polygon points="${vertsPoints(plusVertices(d.x, d.y, s))}"${more}/>`;
    }
}

/**
 * React JSX for one cell. Coordinate identifiers default to `x` / `y`.
 * When `fill` is true, the element gets `fill={fill}`.
 */
export function reactDotJsx(cfg: Config, m: Model, fill: boolean, xExpr = "x", yExpr = "y", extra = ""): string {
    const S = n(m.dotSize);
    const R = n(m.dotSize / 2);
    const f = fill ? " fill={fill}" : "";
    const more = f + attr(extra);
    const x = xExpr;
    const y = yExpr;
    switch (cfg.dotShape) {
        case "square":
            return `<rect key={i} x={${x}} y={${y}} width={${S}} height={${S}}${more} />`;
        case "rounded":
            return `<rect key={i} x={${x}} y={${y}} width={${S}} height={${S}} rx={${n(m.cornerR)}}${more} />`;
        case "round":
            return `<circle key={i} cx={${x} + ${R}} cy={${y} + ${R}} r={${R}}${more} />`;
        case "diamond":
            return `<polygon key={i} points={\`\${${x} + ${R}},\${${y}} \${${x} + ${S}},\${${y} + ${R}} \${${x} + ${R}},\${${y} + ${S}} \${${x}},\${${y} + ${R}}\`}${more} />`;
        case "hex":
            return `<polygon key={i} points={\`\${${x} + ${n(m.dotSize * 0.25)}},\${${y}} \${${x} + ${n(m.dotSize * 0.75)}},\${${y}} \${${x} + ${S}},\${${y} + ${R}} \${${x} + ${n(m.dotSize * 0.75)}},\${${y} + ${S}} \${${x} + ${n(m.dotSize * 0.25)}},\${${y} + ${S}} \${${x}},\${${y} + ${R}}\`}${more} />`;
        case "plus": {
            const a = n((m.dotSize - m.dotSize / 3) / 2);
            const b = n((m.dotSize - m.dotSize / 3) / 2 + m.dotSize / 3);
            return `<polygon key={i} points={\`\${${x}},\${${y} + ${a}} \${${x} + ${a}},\${${y} + ${a}} \${${x} + ${a}},\${${y}} \${${x} + ${b}},\${${y}} \${${x} + ${b}},\${${y} + ${a}} \${${x} + ${S}},\${${y} + ${a}} \${${x} + ${S}},\${${y} + ${b}} \${${x} + ${b}},\${${y} + ${b}} \${${x} + ${b}},\${${y} + ${S}} \${${x} + ${a}},\${${y} + ${S}} \${${x} + ${a}},\${${y} + ${b}} \${${x}},\${${y} + ${b}}\`}${more} />`;
        }
    }
}

/** SwiftUI Path body. Assumes `x`, `y`, and `s` are already in scope. */
export function swiftShapeBody(cfg: Config): string {
    switch (cfg.dotShape) {
        case "square":
            return "        return Path(CGRect(x: x, y: y, width: s, height: s))";
        case "rounded":
            return "        return Path(roundedRect: CGRect(x: x, y: y, width: s, height: s), cornerRadius: s * 0.28)";
        case "round":
            return "        return Path(ellipseIn: CGRect(x: x, y: y, width: s, height: s))";
        case "diamond":
            return `        var p = Path()
        p.move(to: CGPoint(x: x + s / 2, y: y))
        p.addLine(to: CGPoint(x: x + s, y: y + s / 2))
        p.addLine(to: CGPoint(x: x + s / 2, y: y + s))
        p.addLine(to: CGPoint(x: x, y: y + s / 2))
        p.closeSubpath()
        return p`;
        case "hex":
            return `        var p = Path()
        p.move(to: CGPoint(x: x + s * 0.25, y: y))
        p.addLine(to: CGPoint(x: x + s * 0.75, y: y))
        p.addLine(to: CGPoint(x: x + s, y: y + s / 2))
        p.addLine(to: CGPoint(x: x + s * 0.75, y: y + s))
        p.addLine(to: CGPoint(x: x + s * 0.25, y: y + s))
        p.addLine(to: CGPoint(x: x, y: y + s / 2))
        p.closeSubpath()
        return p`;
        case "plus":
            return `        let t = s / 3
        let a = (s - t) / 2
        let b = a + t
        var p = Path()
        p.move(to: CGPoint(x: x, y: y + a))
        p.addLine(to: CGPoint(x: x + a, y: y + a))
        p.addLine(to: CGPoint(x: x + a, y: y))
        p.addLine(to: CGPoint(x: x + b, y: y))
        p.addLine(to: CGPoint(x: x + b, y: y + a))
        p.addLine(to: CGPoint(x: x + s, y: y + a))
        p.addLine(to: CGPoint(x: x + s, y: y + b))
        p.addLine(to: CGPoint(x: x + b, y: y + b))
        p.addLine(to: CGPoint(x: x + b, y: y + s))
        p.addLine(to: CGPoint(x: x + a, y: y + s))
        p.addLine(to: CGPoint(x: x + a, y: y + b))
        p.addLine(to: CGPoint(x: x, y: y + b))
        p.closeSubpath()
        return p`;
    }
}

/** Body of a live HTML `dotEl(p, fill, opacity)` for clock / web-component exports. */
export function htmlDotElJs(cfg: Config, m: Model, opts: { glow: boolean; gR: string; gPct: number }): string {
    const s = n(m.dotSize);
    const r = n(m.dotSize / 2);
    const glowLine = opts.glow
        ? `if(opacity>=1) el.setAttribute("style","filter:drop-shadow(0 0 ${opts.gR}px color-mix(in srgb, "+fill+" ${opts.gPct}%, transparent))");`
        : "";
    const finish = `el.setAttribute("fill", fill);
  if(opacity<1) el.setAttribute("opacity", String(opacity));
  ${glowLine}
  return el;`;
    const ns = `const el=document.createElementNS("http://www.w3.org/2000/svg"`;
    switch (cfg.dotShape) {
        case "square":
            return `${ns},"rect");
  el.setAttribute("x", String(p.x));
  el.setAttribute("y", String(p.y));
  el.setAttribute("width","${s}");
  el.setAttribute("height","${s}");
  ${finish}`;
        case "rounded":
            return `${ns},"rect");
  el.setAttribute("x", String(p.x));
  el.setAttribute("y", String(p.y));
  el.setAttribute("width","${s}");
  el.setAttribute("height","${s}");
  el.setAttribute("rx","${n(m.cornerR)}");
  ${finish}`;
        case "round":
            return `${ns},"circle");
  el.setAttribute("cx", String(p.x+${r}));
  el.setAttribute("cy", String(p.y+${r}));
  el.setAttribute("r","${r}");
  ${finish}`;
        case "diamond":
            return `${ns},"polygon");
  el.setAttribute("points", (p.x+${r})+","+p.y+" "+(p.x+${s})+","+(p.y+${r})+" "+(p.x+${r})+","+(p.y+${s})+" "+p.x+","+(p.y+${r}));
  ${finish}`;
        case "hex": {
            const a = n(m.dotSize * 0.25);
            const b = n(m.dotSize * 0.75);
            return `${ns},"polygon");
  el.setAttribute("points", (p.x+${a})+","+p.y+" "+(p.x+${b})+","+p.y+" "+(p.x+${s})+","+(p.y+${r})+" "+(p.x+${b})+","+(p.y+${s})+" "+(p.x+${a})+","+(p.y+${s})+" "+p.x+","+(p.y+${r}));
  ${finish}`;
        }
        case "plus": {
            const a = n((m.dotSize - m.dotSize / 3) / 2);
            const b = n((m.dotSize - m.dotSize / 3) / 2 + m.dotSize / 3);
            return `${ns},"polygon");
  el.setAttribute("points", p.x+","+(p.y+${a})+" "+(p.x+${a})+","+(p.y+${a})+" "+(p.x+${a})+","+p.y+" "+(p.x+${b})+","+p.y+" "+(p.x+${b})+","+(p.y+${a})+" "+(p.x+${s})+","+(p.y+${a})+" "+(p.x+${s})+","+(p.y+${b})+" "+(p.x+${b})+","+(p.y+${b})+" "+(p.x+${b})+","+(p.y+${s})+" "+(p.x+${a})+","+(p.y+${s})+" "+(p.x+${a})+","+(p.y+${b})+" "+p.x+","+(p.y+${b}));
  ${finish}`;
        }
    }
}

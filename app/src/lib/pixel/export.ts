import { dotElement, glowPeak, glowRadius, litGroups, svgParts, renderSvg } from "./svg";
import { glowAmount, round } from "./model";
import type { Config, Model } from "./types";
import { isClock } from "./text-arts";
import { exportClockHtml, exportClockReact, exportClockSvg, exportClockSwift } from "./export-clock";
export type ExportFormat = "react" | "svg" | "html" | "swift";
export interface ExportOptions {
    name: string;
    size: number;
    reducedMotion: boolean;
}

const n = (v: number) => String(round(v, 2));
const n3 = (v: number) => String(round(v, 3));

export const pascal = (s: string) => {
    const w = s.replace(/[^a-zA-Z0-9]+/g, " ").trim().split(" ").filter(Boolean);
    const p = w.map((x) => x[0].toUpperCase() + x.slice(1)).join("");
    return /^[A-Za-z]/.test(p) ? p : "Pixel" + p;
};
export const kebab = (s: string) => {
    const k = pascal(s).replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
    return k.includes("-") ? k : "pixel-" + k;
};

export function exportSvg(cfg: Config, o: ExportOptions) {
    return renderSvg(cfg, { size: o.size, reducedMotion: o.reducedMotion, xmlns: true, title: o.name }).svg;
}

export function exportReact(cfg: Config, o: ExportOptions, model?: Model): string {
    const comp = pascal(o.name);
    const p = svgParts(cfg, { reducedMotion: o.reducedMotion }, model);
    const m = p.model;
    const animated = cfg.rhythm !== "none";
    const S = n(m.dotSize);
    const R = n(m.dotSize / 2);
    const row = (d: { x: number; y: number; fill?: string }) => `[${n(d.x)}, ${n(d.y)}${d.fill ? `, "${d.fill}"` : ""}]`;
    // Animated: [phase, speed, on colour | null, curve index, cells]. Cells sharing those live in
    // ONE animated <g> whose fill animates (the shapes inherit it): one animation per group instead of one per cell.
    const data = animated
        ? litGroups(m).map((g) => `[${g.p}, ${g.m}, ${g.fill ? `"${g.fill}"` : "null"}, ${g.ci ?? 0}, ${g.overlay ? 1 : 0}, [${g.dots.map((d) => `[${n(d.x)}, ${n(d.y)}]`).join(", ")}]]`).join(",\n    ")
        : m.lit.map(row).join(", ");
    const offData = m.off.map((d) => `[${n(d.x)}, ${n(d.y)}]`).join(", ");
    const shape = (fill: boolean): string => {
        const f = fill ? " fill={fill}" : "";
        switch (cfg.dotShape) {
            case "square": return `<rect key={i} x={x} y={y} width={${S}} height={${S}}${f} />`;
            case "rounded": return `<rect key={i} x={x} y={y} width={${S}} height={${S}} rx={${n(m.cornerR)}}${f} />`;
            case "round": return `<circle key={i} cx={x + ${R}} cy={y + ${R}} r={${R}}${f} />`;
            default: return `<polygon key={i} points={\`\${x + ${R}},\${y} \${x + ${S}},\${y + ${R}} \${x + ${R}},\${y + ${S}} \${x},\${y + ${R}}\`}${f} />`;
        }
    };
    const bg = p.bgRect ? `\n            ${p.bgRect}` : "";
    const offG = p.offOpen
        ? `\n            <g className="off" fill="${cfg.colorOff}"${cfg.offOpacity < 1 ? ` fillOpacity={${n(cfg.offOpacity)}}` : ""}>
                {OFF.map(([x, y], i) => (
                    ${shape(false)}
                ))}
            </g>`
        : "";
    const litJsx = animated
        ? `
            {GROUPS.map(([p, m, c, k, ov, ds], g) => (
                <g key={g} className="d" style={{ "--p": p, "--m": m, "--k": "${p.id}-k" + k, ...(c ? { "--on": c } : null), ...(ov ? { "--off": "transparent" } : null) } as CSSProperties}>
                    {ds.map(([x, y], i) => (
                        ${shape(false)}
                    ))}
                </g>
            ))}`
        : `
            <g className="on">
                {DOTS.map(([x, y, fill], i) => (
                    ${shape(true)}
                ))}
            </g>`;
    const cssBlock = `\nconst CSS = \`\n${p.css}\n\`;\n`;
    const src = `import type { CSSProperties } from "react";

// One layer of cells: every cell is a single shape. Lit cells animate their fill between the off colour and the on colour.
${animated
    ? `// [phase, speed multiplier, on colour (null = the \`color\` prop), curve index, [[x, y], ...]] — generated with pixel-lab
const GROUPS: [number, number, string | null, number, number, [number, number][]][] = [
    ${data},
];`
    : `// [x, y, fill?] — generated with pixel-lab
const DOTS: [number, number, string?][] = [${data}];`}
${p.offOpen ? `// Cells that are never lit.\nconst OFF: [number, number][] = [${offData}];\n` : ""}${cssBlock}
export interface ${comp}Props {
    /** Width in px. Height follows the grid's aspect ratio. */
    size?: number;
    /** On colour for single-colour palettes (multi-colour palettes carry their own colours). Any CSS colour, e.g. "currentColor". */
    color?: string;
    /** Seconds per loop. */
    duration?: number;
    className?: string;
    style?: CSSProperties;
    title?: string;
}

export function ${comp}({ size = ${n(o.size)}, color = "${cfg.colors[0]}", duration = ${n(cfg.duration)}, className, style, title = "${o.name.replace(/"/g, "")}" }: ${comp}Props) {
    return (
        <svg
            viewBox="${p.viewBox}"
            width={size}
            height={(size * ${n(m.viewH)}) / ${n(m.viewW)}}
            fill="none"
            role="img"
            aria-label={title}
            className={"${p.id}" + (className ? " " + className : "")}
            style={{ "--dur": \`\${duration}s\`, "--on": color, ...style } as CSSProperties}
        >
            <style>{CSS}</style>${bg}${offG}${litJsx}
        </svg>
    );
}
`;
    return src;
}

export function exportHtml(cfg: Config, o: ExportOptions, model?: Model): string {
    const tag = kebab(o.name);
    const cls = pascal(o.name);
    const { svg, model: m } = renderSvg(cfg, { reducedMotion: o.reducedMotion, themeVars: true, title: o.name }, model);
    const ratio = `${n(m.viewH)} / ${n(m.viewW)}`;
    return `<!-- Usage: <${tag} size="${n(o.size)}"></${tag}>
     Optional CSS: --pixel-on, --pixel-off, --pixel-duration -->
<script>
class ${cls} extends HTMLElement {
  static get observedAttributes() { return ["size"]; }
  connectedCallback() {
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" }).innerHTML =
        \`<style>:host{display:inline-block;line-height:0}</style>${svg.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${")}\`;
    }
    this._size();
  }
  attributeChangedCallback() { this._size(); }
  _size() {
    const svg = this.shadowRoot && this.shadowRoot.querySelector("svg");
    if (!svg) return;
    const s = parseFloat(this.getAttribute("size")) || ${n(o.size)};
    svg.setAttribute("width", s);
    svg.setAttribute("height", (s * ${ratio.split(" / ")[0]}) / ${ratio.split(" / ")[1]});
  }
}
customElements.define("${tag}", ${cls});
</script>

<${tag} size="${n(o.size)}"></${tag}>
`;
}

const hexToSwift = (c: string) => {
    const mm = /^#?([0-9a-f]{6})$/i.exec(c);
    if (!mm) return "Color.white";
    const v = parseInt(mm[1], 16);
    const f = (x: number) => (Math.round((x / 255) * 1000) / 1000).toString();
    return `Color(red: ${f((v >> 16) & 255)}, green: ${f((v >> 8) & 255)}, blue: ${f(v & 255)})`;
};
const hex32 = (c: string) => "0x" + c.replace("#", "").toUpperCase();

export function exportSwift(cfg: Config, o: ExportOptions, model?: Model): string {
    const comp = pascal(o.name);
    const { model: m } = svgParts(cfg, {}, model);
    const animated = cfg.rhythm !== "none";
    const useCurves = animated && m.curves.length > 0;
    const dots = m.lit
        .map((d) => `        Dot(x: ${n(d.x)}, y: ${n(d.y)}, p: ${d.p}, m: ${d.m}${d.fill ? `, c: ${hex32(d.fill)}` : ""}${useCurves && d.ci != null ? `, k: ${d.ci}` : ""}${d.overlay ? ", ov: true" : ""})`)
        .join(",\n");
    const kfLine = (s: { t: number; o: number }, pad: string) => `${pad}(t: ${n3(s.t)}, o: ${n3(s.o)})`;
    const kfs = (animated ? m.stops : [{ t: 0, o: 1 }, { t: 1, o: 1 }]).map((s) => kfLine(s, "        ")).join(",\n");
    const curvesBlock = useCurves
        ? m.curves.map((c) => `        [\n` + c.map((s) => kfLine(s, "            ")).join(",\n") + `\n        ]`).join(",\n")
        : "";
    // Keyframes are dense (the smoothing is baked in), so interpolation is always linear — or held for "steps".
    const easeBody = ((cfg.easing === "steps" || cfg.rhythm === "flyout") && animated) ? "        return 0" : "        return x";
    const shapeFn = (() => {
        switch (cfg.dotShape) {
            case "square": return `Path(CGRect(x: x, y: y, width: s, height: s))`;
            case "rounded": return `Path(roundedRect: CGRect(x: x, y: y, width: s, height: s), cornerRadius: s * 0.28)`;
            case "round": return `Path(ellipseIn: CGRect(x: x, y: y, width: s, height: s))`;
            case "diamond": return `var p = Path()
        p.move(to: CGPoint(x: x + s / 2, y: y))
        p.addLine(to: CGPoint(x: x + s, y: y + s / 2))
        p.addLine(to: CGPoint(x: x + s / 2, y: y + s))
        p.addLine(to: CGPoint(x: x, y: y + s / 2))
        p.closeSubpath()
        return p`;
        }
    })();
    const shapeBody = cfg.dotShape === "diamond" ? `        ${shapeFn}` : `        return ${shapeFn}`;
    const glowAmt = glowAmount(cfg);
    const glow = n(glowRadius(cfg) * 2); // SwiftUI shadow radius = 2 x the gaussian sigma
    return `import SwiftUI

/// ${o.name} — animated dot-matrix view generated with pixel-lab.
/// Drop it anywhere: \`${comp}(size: ${n(o.size)})\`
struct ${comp}: View {
    var size: CGFloat = ${n(o.size)}
    /// On colour for single-colour palettes (multi-colour palettes carry their own colours per dot).
    var color: Color = ${hexToSwift(cfg.colors[0])}
    /// On colour as 0xRRGGBB, used to blend each cell between its off and on colour.
    var colorHex: UInt32 = ${hex32(cfg.colors[0])}
    /// Seconds per loop.
    var duration: Double = ${n(cfg.duration)}

    @Environment(\\.accessibilityReduceMotion) private var reduceMotion

    private struct Dot {
        let x: Double, y: Double, p: Double, m: Double
        var c: UInt32? = nil
        var k: Int = 0
        var ov: Bool = false
    }

    // View-box geometry (units match the SVG export).
    private static let viewW: Double = ${n(m.viewW)}
    private static let viewH: Double = ${n(m.viewH)}
    private static let dotSize: Double = ${n(m.dotSize)}
    private static let cell: Double = ${n(m.cell)}
    private static let pad: Double = ${n(m.padPx)}
    private static let inset: Double = ${n(m.inset)}
    private static let cols: Int = ${cfg.cols}
    private static let rows: Int = ${cfg.rows}
    private static let glow: Double = ${glow}
    private static let glowPeak: Double = ${n(glowPeak(cfg))}
    private static let floorLevel: Double = ${n3(cfg.floor)}
    // Off colour and its opacity: a cell at brightness 0 is exactly this.
    private static let off: UInt32 = ${hex32(cfg.colorOff)}
    private static let offAlpha: Double = ${cfg.showOff ? n(cfg.offOpacity) : "0"}

    // x, y = top-left of each lit cell; p = phase (0–1); m = duration multiplier.
    private static let dots: [Dot] = [
${dots}
    ]
${cfg.showOff ? `
    // Cells that are never lit (x, y = top-left).
    private static let offCells: [(x: Double, y: Double)] = [
${m.off.map((d) => `        (${n(d.x)}, ${n(d.y)})`).join(",\n")}
    ]
` : ""}
    // Keyframes: t = time (0–1), o = brightness 0–1. Each cell's fill blends from the off colour (0) to its on colour (1).
${useCurves ? `    private static let curves: [[(t: Double, o: Double)]] = [
${curvesBlock}
    ]
` : `    private static let keyframes: [(t: Double, o: Double)] = [
${kfs}
    ]
`}
    private static func ease(_ x: Double) -> Double {
${easeBody}
    }

${useCurves ? `    private static func sample(_ u: Double, _ k: Int) -> Double {
        let keyframes = curves[min(max(k, 0), curves.count - 1)]
        var i = 0
        while i < keyframes.count - 2 && u >= keyframes[i + 1].t { i += 1 }
        let a = keyframes[i], b = keyframes[i + 1]
        let e = ease((u - a.t) / (b.t - a.t))
        return a.o + (b.o - a.o) * e
    }
` : `    private static func sample(_ u: Double) -> Double {
        var i = 0
        while i < keyframes.count - 2 && u >= keyframes[i + 1].t { i += 1 }
        let a = keyframes[i], b = keyframes[i + 1]
        let e = ease((u - a.t) / (b.t - a.t))
        return a.o + (b.o - a.o) * e
    }
`}

    private static func rgb(_ v: UInt32) -> Color {
        Color(red: Double((v >> 16) & 255) / 255, green: Double((v >> 8) & 255) / 255, blue: Double(v & 255) / 255)
    }

    private static func shape(_ x: Double, _ y: Double, _ s: Double) -> Path {
${shapeBody}
    }

    /// Fill for a cell at brightness o: the off colour blended into the on colour (premultiplied, like CSS color-mix).
    private static func blend(_ onHex: UInt32, _ o: Double, _ overlay: Bool = false) -> Color {
        func ch(_ v: UInt32, _ s: UInt32) -> Double { Double((v >> s) & 255) / 255 }
        if overlay {
            return Color(.sRGB, red: ch(onHex, 16), green: ch(onHex, 8), blue: ch(onHex, 0), opacity: o)
        }
        let a = offAlpha + (1 - offAlpha) * o
        func mix(_ s: UInt32) -> Double {
            let premul = ch(off, s) * offAlpha + (ch(onHex, s) - ch(off, s) * offAlpha) * o
            return a > 0 ? premul / a : ch(onHex, s)
        }
        return Color(.sRGB, red: mix(16), green: mix(8), blue: mix(0), opacity: a)
    }

    /// Draws every cell exactly once at time t. ONE layer: a lit cell is a single shape whose colour moves between off and on;
    /// nothing is drawn underneath it or on top of it.
    private func drawCells(_ ctx: inout GraphicsContext, t: Double, k: Double) {
${cfg.showOff ? `        for c in Self.offCells {
            ctx.fill(Self.shape(c.x, c.y, Self.dotSize), with: .color(Self.blend(Self.off, 0)))
        }
` : ""}        for d in Self.dots {
            var u = t / (duration * d.m) - d.p
            u -= floor(u)
            let o = reduceMotion ? 1.0 : ${useCurves ? "Self.sample(u, d.k)" : "Self.sample(u)"}
            let on = d.c ?? colorHex
            let path = Self.shape(d.x, d.y, Self.dotSize)
${glowAmt > 0 ? `            let g = reduceMotion ? 1.0 : max(0, (o - Self.floorLevel) / max(0.001, 1 - Self.floorLevel))
            ctx.drawLayer { layer in
                // glow = a soft shadow of THIS cell only (never a separate layer), strongest when the cell is on
                layer.addFilter(.shadow(color: Self.rgb(on).opacity(g * Self.glowPeak), radius: Self.glow * k, x: 0, y: 0))
                layer.fill(path, with: .color(Self.blend(on, o, d.ov)))
            }
` : `            ctx.fill(path, with: .color(Self.blend(on, o, d.ov)))
`}        }
    }

    var body: some View {
        graphic
    }

    @ViewBuilder private var graphic: some View {
        TimelineView(.animation(paused: reduceMotion)) { timeline in
            Canvas { ctx, canvasSize in
                let k = canvasSize.width / Self.viewW
                ctx.scaleBy(x: k, y: k)
                let t = timeline.date.timeIntervalSinceReferenceDate
${cfg.bg ? `                ctx.fill(Path(roundedRect: CGRect(x: 0, y: 0, width: Self.viewW, height: Self.viewH), cornerRadius: ${n(cfg.bgRadius * m.cell)}), with: .color(${hexToSwift(cfg.colorBg)}))\n` : ""}                drawCells(&ctx, t: t, k: k)
            }
            .frame(width: size, height: size * CGFloat(Self.viewH / Self.viewW))
        }
        .accessibilityLabel("${o.name.replace(/"/g, "")}")
    }
}

#Preview {
    ${comp}(size: 96)
        .padding()
}
`;
}


export function exportCode(format: ExportFormat, cfg: Config, o: ExportOptions): string {
    if (isClock(cfg)) {
        switch (format) {
            case "react": return exportClockReact(cfg, o);
            case "svg": return exportClockSvg(cfg, o);
            case "html": return exportClockHtml(cfg, o);
            case "swift": return exportClockSwift(cfg, o);
        }
    }
    switch (format) {
        case "react": return exportReact(cfg, o);
        case "svg": return exportSvg(cfg, o);
        case "html": return exportHtml(cfg, o);
        case "swift": return exportSwift(cfg, o);
    }
}

export const FORMAT_META: Record<ExportFormat, { label: string; ext: string; mime: string; file: (name: string) => string }> = {
    react: { label: "React", ext: "tsx", mime: "text/plain", file: (n) => `${pascal(n)}.tsx` },
    svg: { label: "SVG + CSS", ext: "svg", mime: "image/svg+xml", file: (n) => `${kebab(n)}.svg` },
    html: { label: "HTML", ext: "html", mime: "text/html", file: (n) => `${kebab(n)}.html` },
    swift: { label: "SwiftUI", ext: "swift", mime: "text/plain", file: (n) => `${pascal(n)}.swift` },
};

export { dotElement };

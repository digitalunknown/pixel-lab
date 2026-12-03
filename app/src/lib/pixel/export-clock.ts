import { buildModel, glowAmount, round } from "./model";
import { CLOCK_GAP, CLOCK_GLYPHS, CLOCK_H, CLOCK_W, formatClock, layoutClock } from "./pixel-font";
import { glowPeak, glowRadius } from "./svg";
import type { Config } from "./types";
import type { ExportOptions } from "./export";

const n = (v: number) => String(round(v, 2));

const pascal = (s: string) => {
    const w = s.replace(/[^a-zA-Z0-9]+/g, " ").trim().split(" ").filter(Boolean);
    const p = w.map((x) => x[0].toUpperCase() + x.slice(1)).join("");
    return /^[A-Za-z]/.test(p) ? p : "Pixel" + p;
};
const kebab = (s: string) => {
    const k = pascal(s).replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
    return k.includes("-") ? k : "pixel-" + k;
};

const DIGITS = "0123456789:";

function geom(cfg: Config) {
    const m = buildModel(cfg);
    return { m, viewW: m.viewW, viewH: m.viewH, dot: m.dotSize, cell: m.cell, pad: m.padPx, inset: m.inset };
}

function jsGlyphs(): string {
    return `{${[...DIGITS].map((ch) => `"${ch}":[${CLOCK_GLYPHS[ch].join(",")}]`).join(",")}}`;
}

const LIT_AT_JS = `function pad2(n){return String(n).padStart(2,"0")}
function cellPos(gx,gy){return {x:PAD+gx*CELL+INSET,y:PAD+gy*CELL+INSET}}
function glyphW(ch){return ch===":"||ch===" "?1:CLOCK_W}
function litAt(d){
  const text=pad2(d.getHours())+":"+pad2(d.getMinutes())+":"+pad2(d.getSeconds());
  let tw=0; for(let i=0;i<text.length;i++){tw+=glyphW(text[i]); if(i<text.length-1) tw+=CLOCK_GAP}
  const ox=Math.floor((COLS-tw)/2);
  const oy=Math.floor((ROWS-CLOCK_H)/2);
  const out=[]; let x=0;
  for (const ch of text){
    const g=GLYPHS[ch]||GLYPHS["0"];
    const gw=glyphW(ch);
    for(let row=0;row<CLOCK_H;row++){
      const bits=g[row]||0;
      for(let col=0;col<gw;col++) if(bits&(4>>col)) out.push(cellPos(ox+x+col,oy+row));
    }
    x+=gw+CLOCK_GAP;
  }
  return out;
}`;

export function exportClockReact(cfg: Config, o: ExportOptions): string {
    const comp = pascal(o.name);
    const { viewW, viewH, dot, cell, pad, inset } = geom(cfg);
    const on = cfg.colors[0] ?? "#c8f000";
    const off = cfg.colorOff;
    const offA = cfg.showOff ? cfg.offOpacity : 0;
    const glow = glowAmount(cfg) > 0;
    const gR = n(glowRadius(cfg));
    const gPct = Math.round(glowPeak(cfg) * 100);
    const r = n(dot / 2);
    return `import { useEffect, useMemo, useState, type CSSProperties } from "react";

// Local-time display generated with pixel-lab. Updates every 250ms (24-hour HH:MM:SS).
const GLYPHS: Record<string, number[]> = ${jsGlyphs()};
const CLOCK_W = ${CLOCK_W}, CLOCK_H = ${CLOCK_H}, CLOCK_GAP = ${CLOCK_GAP};
const COLS = ${cfg.cols}, ROWS = ${cfg.rows};
const PAD = ${n(pad)}, INSET = ${n(inset)}, CELL = ${n(cell)};
const SHOW_OFF = ${cfg.showOff ? "true" : "false"};
const OFF = "${off}";
const OFF_A = ${n(offA)};
${LIT_AT_JS}

export interface ${comp}Props {
    size?: number;
    color?: string;
    className?: string;
    style?: CSSProperties;
    title?: string;
}

export function ${comp}({ size = ${n(o.size)}, color = "${on}", className, style, title = ${JSON.stringify(o.name)} }: ${comp}Props) {
    const [now, setNow] = useState(() => new Date());
    useEffect(() => {
        const id = window.setInterval(() => setNow(new Date()), 250);
        return () => window.clearInterval(id);
    }, []);
    const lit = useMemo(() => litAt(now), [now]);
    const litKey = useMemo(() => new Set(lit.map((p) => p.x + "," + p.y)), [lit]);
    const cells = useMemo(() => {
        const list: { x: number; y: number }[] = [];
        for (let gy = 0; gy < ROWS; gy++) for (let gx = 0; gx < COLS; gx++) list.push(cellPos(gx, gy));
        return list;
    }, []);
    return (
        <svg viewBox="0 0 ${n(viewW)} ${n(viewH)}" width={size} height={(size * ${n(viewH)}) / ${n(viewW)}} fill="none" role="img" aria-label={title} className={className} style={style}>
            {cells.map((p, k) => {
                const isOn = litKey.has(p.x + "," + p.y);
                if (!isOn && !SHOW_OFF) return null;
                const fill = isOn ? color : OFF;
                const opacity = isOn ? 1 : OFF_A;
                const glow = ${glow ? "true" : "false"} && isOn ? { filter: \`drop-shadow(0 0 ${gR}px color-mix(in srgb, \${color} ${gPct}%, transparent))\` } : undefined;
                return <circle key={k} cx={p.x + ${r}} cy={p.y + ${r}} r={${r}} fill={fill} opacity={opacity} style={glow} />;
            })}
        </svg>
    );
}
`;
}

export function exportClockHtml(cfg: Config, o: ExportOptions): string {
    const tag = kebab(o.name);
    const cls = pascal(o.name);
    const { viewW, viewH, dot, cell, pad, inset } = geom(cfg);
    const on = cfg.colors[0] ?? "#c8f000";
    const off = cfg.colorOff;
    const offA = cfg.showOff ? cfg.offOpacity : 0;
    const glow = glowAmount(cfg) > 0;
    const gR = n(glowRadius(cfg));
    const gPct = Math.round(glowPeak(cfg) * 100);
    const r = n(dot / 2);
    return `<!-- Usage: <${tag} size="${n(o.size)}"></${tag}>
     Live local time (24-hour HH:MM:SS). Optional CSS: --pixel-on, --pixel-off -->
<script>
(function(){
const GLYPHS=${jsGlyphs()};
const CLOCK_W=${CLOCK_W},CLOCK_H=${CLOCK_H},CLOCK_GAP=${CLOCK_GAP},COLS=${cfg.cols},ROWS=${cfg.rows};
const PAD=${n(pad)},INSET=${n(inset)},CELL=${n(cell)},SHOW_OFF=${cfg.showOff ? "true" : "false"},OFF_A=${n(offA)};
${LIT_AT_JS}
function dotEl(p, fill, opacity){
  const c=document.createElementNS("http://www.w3.org/2000/svg","circle");
  c.setAttribute("cx", String(p.x+${r}));
  c.setAttribute("cy", String(p.y+${r}));
  c.setAttribute("r","${r}");
  c.setAttribute("fill", fill);
  if(opacity<1) c.setAttribute("opacity", String(opacity));
  ${glow ? `if(opacity>=1) c.setAttribute("style","filter:drop-shadow(0 0 ${gR}px color-mix(in srgb, "+fill+" ${gPct}%, transparent))");` : ""}
  return c;
}
class ${cls} extends HTMLElement {
  static get observedAttributes(){return ["size"]}
  connectedCallback(){
    if(!this.shadowRoot){
      this.attachShadow({mode:"open"});
      this._svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
      this._svg.setAttribute("viewBox","0 0 ${n(viewW)} ${n(viewH)}");
      this._svg.setAttribute("fill","none");
      this._svg.setAttribute("role","img");
      this._svg.setAttribute("aria-label",${JSON.stringify(o.name)});
      this.shadowRoot.appendChild(this._svg);
      this._tick();
      this._id=setInterval(()=>this._tick(),250);
    }
    this._size();
  }
  disconnectedCallback(){ if(this._id) clearInterval(this._id) }
  attributeChangedCallback(){ this._size() }
  _size(){
    const svg=this._svg; if(!svg) return;
    const s=parseFloat(this.getAttribute("size"))||${n(o.size)};
    svg.setAttribute("width", String(s));
    svg.setAttribute("height", String((s * ${n(viewH)}) / ${n(viewW)}));
  }
  _tick(){
    const svg=this._svg; if(!svg) return;
    const on=getComputedStyle(this).getPropertyValue("--pixel-on").trim()||"${on}";
    const off=getComputedStyle(this).getPropertyValue("--pixel-off").trim()||"${off}";
    const lit=litAt(new Date());
    const key=new Set(lit.map(p=>p.x+","+p.y));
    while(svg.firstChild) svg.removeChild(svg.firstChild);
    for(let gy=0;gy<ROWS;gy++)for(let gx=0;gx<COLS;gx++){
      const p=cellPos(gx,gy);
      const is=key.has(p.x+","+p.y);
      if(!is&&!SHOW_OFF) continue;
      svg.appendChild(dotEl(p,is?on:off,is?1:OFF_A));
    }
  }
}
customElements.define("${tag}", ${cls});
})();
</script>
<${tag} size="${n(o.size)}"></${tag}>
`;
}

export function exportClockSvg(cfg: Config, o: ExportOptions): string {
    const { viewW, viewH, dot, cell, pad, inset } = geom(cfg);
    const now = new Date();
    const on = cfg.colors[0] ?? "#c8f000";
    const off = cfg.colorOff;
    const offA = cfg.showOff ? cfg.offOpacity : 0;
    const glow = glowAmount(cfg) > 0;
    const gR = n(glowRadius(cfg));
    const gPct = Math.round(glowPeak(cfg) * 100);
    const r = n(dot / 2);
    const { cells, colon } = layoutClock(formatClock(now), cfg.cols, cfg.rows);
    const lit = new Set(cells.map((c) => `${c.x},${c.y}`));
    const col = new Set(colon.map((c) => `${c.x},${c.y}`));
    const dots: string[] = [];
    const glowF = (fill: string) => (glow ? ` style="filter:drop-shadow(0 0 ${gR}px color-mix(in srgb,${fill} ${gPct}%,transparent))"` : "");
    for (let gy = 0; gy < cfg.rows; gy++) {
        for (let gx = 0; gx < cfg.cols; gx++) {
            const x = pad + gx * cell + inset;
            const y = pad + gy * cell + inset;
            const isColon = col.has(`${gx},${gy}`);
            const isLit = lit.has(`${gx},${gy}`);
            if (!isLit && !isColon && !cfg.showOff) continue;
            const fill = isLit || isColon ? on : off;
            const op = isLit || isColon ? 1 : offA;
            const cls = "";
            dots.push(`  <circle cx="${n(x + dot / 2)}" cy="${n(y + dot / 2)}" r="${r}" fill="${fill}"${op < 1 ? ` opacity="${n(op)}"` : ""}${cls}${isLit || isColon ? glowF(on) : ""}/>`);
        }
    }
    return `<?xml version="1.0" encoding="UTF-8"?>
<!-- Live local time is supported in the React, HTML and SwiftUI exports. This SVG is a still of ${formatClock(now)} at export time, with a seconds. -->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n(viewW)} ${n(viewH)}" width="${n(o.size)}" height="${n((o.size * viewH) / viewW)}" fill="none" role="img" aria-label="${o.name.replace(/"/g, "")}">
${dots.join("\n")}
</svg>
`;
}

export function exportClockSwift(cfg: Config, o: ExportOptions): string {
    const comp = pascal(o.name);
    const { viewW, viewH, dot, cell, pad, inset } = geom(cfg);
    const on = cfg.colors[0] ?? "#c8f000";
    const hex = (c: string) => "0x" + c.replace("#", "").toUpperCase();
    const swiftColor = (c: string) => {
        const mm = /^#?([0-9a-f]{6})$/i.exec(c);
        if (!mm) return "Color.white";
        const v = parseInt(mm[1], 16);
        const f = (x: number) => (Math.round((x / 255) * 1000) / 1000).toString();
        return `Color(red: ${f((v >> 16) & 255)}, green: ${f((v >> 8) & 255)}, blue: ${f(v & 255)})`;
    };
    const glow = glowAmount(cfg) > 0;
    const gR = n(glowRadius(cfg) * 2);
    const gP = n(glowPeak(cfg));
    const offA = cfg.showOff ? n(cfg.offOpacity) : "0";
    const glyphs = [...DIGITS].map((ch) => `        "${ch}": [${CLOCK_GLYPHS[ch].join(", ")}]`).join(",\n");
    const glowDraw = glow
        ? `                    ctx.drawLayer { layer in
                        layer.addFilter(.shadow(color: color.opacity(Self.glowPeak), radius: Self.glow * k, x: 0, y: 0))
                        layer.fill(path, with: .color(color))
                    }`
        : `                    ctx.fill(path, with: .color(color))`;
    return `import SwiftUI

/// ${o.name} — live local time (24-hour HH:MM:SS) generated with pixel-lab.
/// Drop it anywhere: \`${comp}(size: ${n(o.size)})\`
struct ${comp}: View {
    var size: CGFloat = ${n(o.size)}
    var color: Color = ${swiftColor(on)}

    private static let viewW: Double = ${n(viewW)}
    private static let viewH: Double = ${n(viewH)}
    private static let dotSize: Double = ${n(dot)}
    private static let cell: Double = ${n(cell)}
    private static let pad: Double = ${n(pad)}
    private static let inset: Double = ${n(inset)}
    private static let cols: Int = ${cfg.cols}
    private static let rows: Int = ${cfg.rows}
    private static let fontW = ${CLOCK_W}, fontH = ${CLOCK_H}, fontGap = ${CLOCK_GAP}
    private static let off: UInt32 = ${hex(cfg.colorOff)}
    private static let offAlpha: Double = ${offA}
    private static let glow: Double = ${gR}
    private static let glowPeak: Double = ${gP}
    private static let glyphs: [Character: [Int]] = [
${glyphs}
    ]

    private static func pos(_ gx: Int, _ gy: Int) -> (x: Double, y: Double) {
        (pad + Double(gx) * cell + inset, pad + Double(gy) * cell + inset)
    }

    private static func lit(at date: Date) -> Set<String> {
        let cal = Calendar.current
        let h = cal.component(.hour, from: date)
        let m = cal.component(.minute, from: date)
        let s = cal.component(.second, from: date)
        let text = String(format: "%02d:%02d:%02d", h, m, s)
        func glyphW(_ ch: Character) -> Int { ch == ":" || ch == " " ? 1 : fontW }
        var tw = 0
        let chars = Array(text)
        for (i, ch) in chars.enumerated() {
            tw += glyphW(ch)
            if i < chars.count - 1 { tw += fontGap }
        }
        let ox = (cols - tw) / 2
        let oy = (rows - fontH) / 2
        var out = Set<String>()
        var x = 0
        for ch in text {
            let g = glyphs[ch] ?? glyphs["0"] ?? []
            let gw = glyphW(ch)
            for row in 0..<fontH {
                let bits = row < g.count ? g[row] : 0
                for col in 0..<gw where bits & (4 >> col) != 0 {
                    out.insert("\\(ox + x + col),\\(oy + row)")
                }
            }
            x += gw + fontGap
        }
        return out
    }

    private static func rgb(_ v: UInt32, _ a: Double) -> Color {
        Color(.sRGB, red: Double((v >> 16) & 255) / 255, green: Double((v >> 8) & 255) / 255, blue: Double(v & 255) / 255, opacity: a)
    }

    private static func shape(_ x: Double, _ y: Double) -> Path {
        Path(ellipseIn: CGRect(x: x, y: y, width: dotSize, height: dotSize))
    }

    var body: some View {
        TimelineView(.periodic(from: .now, by: 0.25)) { context in
            Canvas { ctx, canvasSize in
                let k = canvasSize.width / Self.viewW
                ctx.scaleBy(x: k, y: k)
                let on = Self.lit(at: context.date)
                for gy in 0..<Self.rows {
                    for gx in 0..<Self.cols {
                        let p = Self.pos(gx, gy)
                        let isOn = on.contains("\\(gx),\\(gy)")
                        let path = Self.shape(p.x, p.y)
                        if isOn {
${glowDraw}
                        } else if Self.offAlpha > 0 {
                            ctx.fill(path, with: .color(Self.rgb(Self.off, Self.offAlpha)))
                        }
                    }
                }
            }
            .frame(width: size, height: size * CGFloat(Self.viewH / Self.viewW))
        }
        .accessibilityLabel(${JSON.stringify(o.name)})
    }
}
`;
}

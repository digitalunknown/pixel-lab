import { exportHtml, exportReact, exportSvg, exportSwift } from "../app/src/lib/pixel/export";
import { exportClockHtml, exportClockReact, exportClockSvg, exportClockSwift } from "../app/src/lib/pixel/export-clock";
import { GALLERY_EXAMPLES } from "../app/src/lib/pixel/catalog";
import { DOT_SHAPES, dotElement, dotPathD, hexVertices, htmlDotElJs, isDotShape, plusVertices, reactDotJsx, swiftShapeBody } from "../app/src/lib/pixel/dot-shape";
import { normalize } from "../app/src/lib/pixel/library";
import { buildModel } from "../app/src/lib/pixel/model";
import { BASE, clampConfig, kindDefaults } from "../app/src/lib/pixel/presets";
import type { Config, DotShape } from "../app/src/lib/pixel/types";

const opt = { name: "Shape Lab", size: 96, reducedMotion: true };

function sample(shape: DotShape): Config {
  return clampConfig({ ...kindDefaults("loader"), art: "halo", rhythm: "none", cols: 9, rows: 9, showOff: true, glowOn: false, glow: 1, dotShape: shape });
}

function fail(msg: string, extra?: unknown) {
  return { ok: false, msg, extra };
}

export function check(): { ok: boolean; msg: string; extra?: unknown } {
  if (DOT_SHAPES.join(",") !== "square,rounded,round,diamond,hex,plus") return fail("DOT_SHAPES order", DOT_SHAPES);
  if (!isDotShape("hex") || !isDotShape("plus") || isDotShape("triangle") || isDotShape("star")) return fail("isDotShape");

  const keptHex = clampConfig({ ...BASE, dotShape: "hex" });
  const keptPlus = clampConfig({ ...BASE, dotShape: "plus" });
  if (keptHex.dotShape !== "hex" || keptPlus.dotShape !== "plus") return fail("clamp keeps hex/plus");
  const bad = clampConfig({ ...BASE, dotShape: "star" as Config["dotShape"] });
  if (bad.dotShape !== BASE.dotShape) return fail("unknown shape falls back to default", bad.dotShape);
  const old = normalize({ art: "halo", kind: "loader", colors: ["#fff"], colorOff: "#111", duration: 2, cols: 9, rows: 9, dotShape: "square" });
  if (old.dotShape !== "square") return fail("old square save stays square", old.dotShape);
  const legacy = normalize({ art: "halo", kind: "loader", colorOn: "#fff", duration: 2, cols: 9, rows: 9 } as never);
  if (legacy.dotShape !== BASE.dotShape) return fail("legacy save without shape uses default", legacy.dotShape);

  const s = 12, x = 3, y = 5;
  const hex = hexVertices(x, y, s);
  if (hex.length !== 6) return fail("hex has 6 vertices", hex.length);
  const hx = hex.map((p) => p[0]), hy = hex.map((p) => p[1]);
  if (Math.min(...hx) !== x || Math.max(...hx) !== x + s || Math.min(...hy) !== y || Math.max(...hy) !== y + s) return fail("hex fills the cell", { hx, hy });
  // Flat top: two vertices share y = top, two share y = bottom
  if (hy.filter((v) => v === y).length !== 2 || hy.filter((v) => v === y + s).length !== 2) return fail("hex is flat-top");

  const plus = plusVertices(x, y, s);
  if (plus.length !== 12) return fail("plus has 12 vertices", plus.length);
  const arm = s / 3;
  const a = (s - arm) / 2;
  // Horizontal bar height is arm (one third)
  const midY = plus.filter((p) => Math.abs(p[1] - (y + a)) < 1e-9 || Math.abs(p[1] - (y + a + arm)) < 1e-9);
  if (midY.length < 4) return fail("plus arm thickness", plus);
  if (Math.min(...plus.map((p) => p[0])) !== x || Math.max(...plus.map((p) => p[0])) !== x + s) return fail("plus spans cell width");

  const shapes: DotShape[] = ["hex", "plus"];
  for (const shape of shapes) {
    const cfg = sample(shape);
    const m = buildModel(cfg);
    const d = m.lit[0] || m.off[0];
    if (!d) return fail("no dots", shape);
    const path = dotPathD(m, [{ x: d.x, y: d.y }]);
    const el = dotElement(m, d, false);
    const jsx = reactDotJsx(cfg, m, true);
    const swift = swiftShapeBody(cfg);
    const html = htmlDotElJs(cfg, m, { glow: false, gR: "1", gPct: 50 });
    if (!path.startsWith("M") || !path.includes("z")) return fail("path d", { shape, path });
    if (!el.includes("polygon") || !el.includes("points=")) return fail("svg element", { shape, el });
    if (!jsx.includes("polygon") || !jsx.includes("points=")) return fail("react jsx", { shape, jsx });
    if (!swift.includes("var p = Path()") || !swift.includes("closeSubpath")) return fail("swift path", { shape, swift });
    if (!html.includes("polygon") || !html.includes("points")) return fail("html el", { shape, html });

    const react = exportReact(cfg, opt, m);
    const svg = exportSvg(cfg, opt);
    const htm = exportHtml(cfg, opt, m);
    const sw = exportSwift(cfg, opt, m);
    if (!react.includes("polygon") || !react.includes("points={`")) return fail("exportReact", shape);
    if (!svg.includes("polygon") || !svg.includes("points=")) return fail("exportSvg", shape);
    if (!htm.includes("polygon")) return fail("exportHtml", shape);
    if (shape === "hex" && (!sw.includes("var p = Path()") || !sw.includes("s * 0.25"))) return fail("exportSwift hex", shape);
    if (shape === "plus" && !sw.includes("let t = s / 3")) return fail("exportSwift plus", shape);
  }

  // Clock exports honor the chosen shape (gallery clock stays square; remix can change it).
  const clockBase = GALLERY_EXAMPLES.find((e) => e.id === "more:clock" || e.name === "Local time");
  if (!clockBase) return fail("missing clock example");
  if (clockBase.config.dotShape !== "square") return fail("gallery clock stays square", clockBase.config.dotShape);
  for (const shape of shapes) {
    const cfg = clampConfig({ ...clockBase.config, dotShape: shape });
    const react = exportClockReact(cfg, opt);
    const svg = exportClockSvg(cfg, opt);
    const htm = exportClockHtml(cfg, opt);
    const sw = exportClockSwift(cfg, opt);
    if (!react.includes("polygon")) return fail("clock react", shape);
    if (!svg.includes("polygon")) return fail("clock svg", shape);
    if (!htm.includes("polygon")) return fail("clock html", shape);
    if (shape === "hex" && !sw.includes("s * 0.25")) return fail("clock swift hex");
    if (shape === "plus" && !sw.includes("let t = s / 3")) return fail("clock swift plus");
  }

  const expected: Record<string, DotShape> = {
    "more:plasma": "round",
    "more:lava": "round",
    "more:globe": "round",
    "more:weather": "round",
    "more:clock": "square",
    "more:flame": "rounded",
    "loader:fireworks": "round",
    "loader:heartbeat": "round",
  };
  for (const [id, shape] of Object.entries(expected)) {
    const ex = GALLERY_EXAMPLES.find((e) => e.id === id || (id === "loader:heartbeat" && e.name === "Heartbeat") || (id === "more:clock" && e.name === "Local time"));
    if (!ex) return fail("missing gallery example " + id);
    if (ex.config.dotShape !== shape) return fail("gallery shape changed", { id: ex.id, got: ex.config.dotShape, want: shape });
  }

  return { ok: true, msg: "v2.52 hex and plus shapes, exports, clamp and gallery defaults" };
}

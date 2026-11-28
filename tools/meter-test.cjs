// Equalizer / meter rhythm: columns are vertical bars anchored at the bottom whose height
// rises and falls independently (peaks and valleys), not a left-to-right sweep.
// usage: node meter-test.cjs ./lib.cjs
const L = require(process.argv[2] || "./lib.cjs");
const fails = []; let checks = 0;
const ok = (c, msg) => { checks++; if (!c) fails.push(msg); };

const sampler = (stops) => (u) => {
  u = ((u % 1) + 1) % 1;
  let i = 0;
  while (i < stops.length - 2 && u >= stops[i + 1].t) i++;
  const a = stops[i], b = stops[i + 1];
  const span = b.t - a.t;
  return span <= 0 ? b.o : a.o + ((b.o - a.o) * (u - a.t)) / span;
};

const preset = L.LOADER_PRESETS.find((p) => p.id === "equalizer");
ok(!!preset && preset.config.rhythm === "meter", `equalizer preset rhythm is ${preset && preset.config.rhythm}, expected meter`);
ok(preset && preset.config.art === "bars", "equalizer uses the bars art");

const cfg = L.applyLoaderPreset(preset);
const m = L.buildModel(cfg);
ok(m.curves && m.curves.length >= cfg.rows, `expected at least ${cfg.rows} curves, got ${m.curves && m.curves.length}`);
ok(m.lit.length === Math.ceil(cfg.cols / 2) * cfg.rows, `full-height bars: lit=${m.lit.length}, expected ${Math.ceil(cfg.cols / 2) * cfg.rows}`);

// cells of one column share p and m; each row has its own curve
const byCol = new Map();
for (const d of m.lit) {
  const gx = Math.round((d.x - m.padPx - m.inset) / m.cell);
  const gy = Math.round((d.y - m.padPx - m.inset) / m.cell);
  if (!byCol.has(gx)) byCol.set(gx, []);
  byCol.get(gx).push({ ...d, gx, gy });
}
for (const [gx, dots] of byCol) {
  ok(dots.length === cfg.rows, `col ${gx} has ${dots.length} cells, expected ${cfg.rows}`);
  ok(new Set(dots.map((d) => d.p)).size === 1, `col ${gx} must share one phase`);
  ok(new Set(dots.map((d) => d.m)).size === 1, `col ${gx} must share one speed`);
  ok(dots.every((d) => d.m === 1 || d.m === 2), `col ${gx} speed ${dots[0].m} must be 1 or 2`);
  const cis = new Set(dots.map((d) => d.ci));
  ok(cis.size === dots.length, `col ${gx} every row needs its own curve, got ${cis.size}`);
}

// phases are not a left-to-right sequence
const colOrder = [...byCol.keys()].sort((a, b) => a - b);
const phases = colOrder.map((gx) => byCol.get(gx)[0].p);
const inc = phases.every((p, i) => i === 0 || p >= phases[i - 1] - 1e-9);
const dec = phases.every((p, i) => i === 0 || p <= phases[i - 1] + 1e-9);
ok(!(inc || dec), `column phases must not be monotonic L-R or R-L: ${phases.map((p) => p.toFixed(3)).join(",")}`);

const brightness = (d, T) => {
  const stops = d.ci != null && m.curves[d.ci] ? m.curves[d.ci] : m.stops;
  let u = T / (cfg.duration * d.m) - d.p;
  u -= Math.floor(u);
  return sampler(stops)(u);
};

// at any time, a column is a filled bar: lower cells are at least as bright as cells above
const times = [];
for (let i = 0; i <= 48; i++) times.push((i / 48) * cfg.duration);
let monoFails = 0;
for (const T of times) {
  for (const [gx, dots] of byCol) {
    const ranked = [...dots].sort((a, b) => b.gy - a.gy); // bottom first
    for (let i = 1; i < ranked.length; i++) {
      const lower = brightness(ranked[i - 1], T);
      const upper = brightness(ranked[i], T);
      if (lower + 1e-4 < upper) monoFails++;
    }
  }
}
ok(monoFails === 0, `column brightness not monotone from the bottom at some frame (${monoFails} inversions)`);

// seamless: t=0 agrees with t=duration for every cell
let seam = 0;
for (const d of m.lit) {
  const a = brightness(d, 0), b = brightness(d, cfg.duration);
  if (Math.abs(a - b) > 1e-6) seam++;
}
ok(seam === 0, `${seam} cells jump at the loop seam`);

// peaks and valleys: at a mid-loop frame, column heights are not all the same
const heightAt = (dots, T) => {
  const ranked = [...dots].sort((a, b) => b.gy - a.gy);
  let h = 0;
  for (const d of ranked) {
    if (brightness(d, T) > 0.5) h++;
    else break;
  }
  return h;
};
let varied = false;
for (const T of times) {
  const hs = colOrder.map((gx) => heightAt(byCol.get(gx), T));
  if (new Set(hs).size >= 3) { varied = true; break; }
}
ok(varied, "expected at least one frame with 3+ distinct column heights (peaks and valleys)");

// every curve loops and stays in [floor, 1]
for (const [i, st] of m.curves.entries()) {
  ok(st[0].t === 0 && st[st.length - 1].t === 1, `curve ${i} must span 0..1`);
  ok(Math.abs(st[0].o - st[st.length - 1].o) < 1e-6, `curve ${i} seam ${st[0].o} -> ${st[st.length - 1].o}`);
  ok(st.every((s) => s.o >= cfg.floor - 1e-6 && s.o <= 1 + 1e-6), `curve ${i} opacity out of range`);
}

// exports: multiple @keyframes, no transform, each cell once; React tuple includes curve index
const svg = L.renderSvg(cfg, { xmlns: true }).svg;
ok((svg.match(/@keyframes /g) || []).length === m.curves.length, `svg keyframes ${(svg.match(/@keyframes /g) || []).length} != curves ${m.curves.length}`);
ok(!/transform|scale\(|translate/.test(svg), "svg still has transforms");
ok(!/@keyframes[^}]*transform/.test(svg), "keyframes contain transform");
const shapes = (svg.match(/<(?:rect|circle|polygon)\b/g) || []).length - (cfg.bg ? 1 : 0);
ok(shapes === cfg.cols * cfg.rows, `svg shapes ${shapes} != ${cfg.cols * cfg.rows}`);

const react = L.exportReact(cfg, { name: "Eq", size: 48, reducedMotion: false });
ok(/\[number, number, string \| null, number, \[number, number\]\[\]\]/.test(react), "React GROUPS type should include curve index");
ok(/"--k":/.test(react), "React groups should set --k");

const swift = L.exportSwift(cfg, { name: "Eq", size: 48, reducedMotion: false });
ok(/private static let curves:/.test(swift), "Swift export should emit curves for meter");
ok(/Self\.sample\(u, d\.k\)/.test(swift), "Swift should sample the per-dot curve");
ok((swift.match(/Dot\(x:/g) || []).length === m.lit.length, "Swift should list each lit cell once");

// gradient presets exist and are 2–3 stop palettes
ok(L.GRADIENT_PRESETS.length >= 9, `expected >=9 gradient presets, got ${L.GRADIENT_PRESETS.length}`);
ok(L.GRADIENT_PRESETS[0].id === "neutral" && JSON.stringify(L.GRADIENT_PRESETS[0].colors) === JSON.stringify(["#ffffff"]) && L.GRADIENT_PRESETS[0].colorOff === "#4a4a4a", `Neutral should be first: white on gray, got ${JSON.stringify(L.GRADIENT_PRESETS[0])}`);
ok(L.BASE.colors[0] === "#ffffff" && L.BASE.colorOff === "#4a4a4a", `BASE default should be white / gray, got ${L.BASE.colors} ${L.BASE.colorOff}`);
for (const g of L.GRADIENT_PRESETS) {
  ok(g.colors.length >= 1 && g.colors.length <= 3, `${g.name} should have 1–3 colors`);
  ok(g.colors.every((c) => /^#[0-9a-f]{6}$/.test(c)), `${g.name} colors must be #rrggbb`);
  ok(/^#[0-9a-f]{6}$/.test(g.colorOff), `${g.name} needs a #rrggbb off colour`);
  ok(g.colorOff.toLowerCase() !== g.colors[0].toLowerCase(), `${g.name} off colour should differ from the first on colour`);
}
const names = L.GRADIENT_PRESETS.map((g) => g.name);
for (const n of ["Neutral", "Voltage", "Safety", "Violet", "Sunset", "Ocean", "Mint", "Magma", "Aurora"]) {
  ok(names.includes(n), `missing gradient preset ${n}`);
}

// Color-agnostic presets: applyLoaderPreset ignores baked colours and keeps the picker state
{
  const keep = { colors: ["#ff5a1f", "#ff9d3d", "#ffe3b3"], colorMap: "grid", colorOff: "#111111", colorBg: "#000000", offOpacity: 0.5, showOff: true, bg: true };
  const eq = L.applyLoaderPreset(L.LOADER_PRESETS.find((p) => p.id === "equalizer"), keep);
  const orb = L.applyLoaderPreset(L.LOADER_PRESETS.find((p) => p.id === "orbit"), keep);
  ok(eq.art === "bars" && eq.rhythm === "meter", "equalizer motion applied");
  ok(orb.art === "ring" && orb.rhythm === "orbit", "orbit motion applied");
  ok(JSON.stringify(eq.colors) === JSON.stringify(keep.colors) && eq.colorOff === keep.colorOff && eq.colorBg === keep.colorBg && eq.colorMap === "grid", "equalizer kept picker colours");
  ok(JSON.stringify(orb.colors) === JSON.stringify(keep.colors) && orb.colorOff === keep.colorOff && orb.colorBg === keep.colorBg, "orbit kept picker colours");
  const bare = L.applyLoaderPreset(L.LOADER_PRESETS.find((p) => p.id === "orbit"));
  ok(JSON.stringify(bare.colors) === JSON.stringify(["#ffffff"]), `bare preset uses default colours, got ${bare.colors}`);
}

console.log(JSON.stringify({ checks, failures: fails.length, cols: colOrder.length, curves: m.curves.length, phases }));
fails.forEach((f) => console.log("FAIL", f));
process.exit(fails.length ? 1 : 0);

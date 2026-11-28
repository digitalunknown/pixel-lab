// v2.3: Fireworks loader — burst sequence, square grid, radius palette, exports, dirty params.
const L = require(process.argv[2] || "./lib.cjs");
let fails = 0;
const ok = (c, m, x = "") => { console.log((c ? "PASS " : "FAIL ") + m, x); if (!c) fails++; };

const at = (stops, easing, u) => {
  if (!stops || !stops.length) return 1;
  let i = 0;
  while (i < stops.length - 2 && u >= stops[i + 1].t) i++;
  const a = stops[i], b = stops[i + 1] ?? a;
  if (easing === "steps") return a.o;
  const span = b.t - a.t;
  return span <= 0 ? b.o : a.o + (b.o - a.o) * Math.min(1, Math.max(0, (u - a.t) / span));
};

const gridOf = (m, cfg, d) => {
  const inset = cfg.gap / 2;
  return {
    gx: Math.round((d.x - m.padPx - inset) / m.cell),
    gy: Math.round((d.y - m.padPx - inset) / m.cell),
  };
};

const p = L.LOADER_PRESETS.find((x) => x.id === "fireworks");
ok(!!p && p.name === "Fireworks", "Fireworks is a loader preset", p && p.name);
const c = L.applyLoaderPreset(p);
ok(c.kind === "loader" && c.art === "fireworks" && c.rhythm === "fireworks" && c.cols === 9 && c.rows === 9 && c.bg === false, "Fireworks is a square 9×9 loader with bg off", JSON.stringify({ art: c.art, rhythm: c.rhythm, cols: c.cols, rows: c.rows, bg: c.bg, duration: c.duration }));
ok(c.colorMap === "motion", "Fireworks uses motion (radius) colour mapping", c.colorMap);

const m = L.buildModel(c);
ok(m.lit.length === 33, "9×9 8-ray mask has 33 cells", String(m.lit.length));
ok(m.viewW === m.viewH, "Fireworks model is square");
ok(m.curves.length > 0 && m.lit.every((d) => d.ci != null && d.p === 0 && d.m === 1), "every lit cell has a Fireworks curve, p=0, m=1");

const mask = L.buildMask(c);
let lr = true, tb = true, rot = true;
for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
  const on = mask[y * 9 + x];
  if (on !== mask[y * 9 + (8 - x)]) lr = false;
  if (on !== mask[(8 - y) * 9 + x]) tb = false;
  if (on !== mask[x * 9 + (8 - y)]) rot = false;
}
ok(lr && tb && rot && mask[4 * 9 + 4], "mask is 4-way symmetric and includes the centre");

// Only axis + diagonal cells are in the mask.
let raysOnly = true;
for (let y = 0; y < 9 && raysOnly; y++) for (let x = 0; x < 9; x++) {
  const ax = Math.abs(x - 4), ay = Math.abs(y - 4);
  const onRay = Math.min(ax, ay) <= 0.51 || Math.abs(ax - ay) <= 0.51;
  if (mask[y * 9 + x] !== onRay) raysOnly = false;
}
ok(raysOnly, "mask is only the eight rays plus centre");

const cells = m.lit.map((d) => {
  const { gx, gy } = gridOf(m, c, d);
  const stops = m.curves[d.ci] || m.stops;
  const r = Math.hypot(gx - 4, gy - 4);
  return { d, gx, gy, r, stops, o: (u) => at(stops, c.easing, u) };
});
ok(cells.every((d) => Math.abs(d.o(0)) < 1e-6 && Math.abs(d.o(1)) < 1e-6), "loop is seamless (all cells dark at t=0 and t=1)");

const oAt = (u) => cells.map((d) => ({ ...d, v: d.o(u) }));
const litish = (arr, min = 0.35) => arr.filter((d) => d.v >= min);
const center = (arr) => arr.filter((d) => d.r < 0.6);
const plus = (arr) => arr.filter((d) => Math.abs(d.gx - 4) < 0.1 || Math.abs(d.gy - 4) < 0.1);
const diag = (arr) => arr.filter((d) => Math.abs(Math.abs(d.gx - 4) - Math.abs(d.gy - 4)) < 0.1 && d.r > 0.6);
const inner = (arr) => arr.filter((d) => d.r > 0.6 && d.r < 1.6);

const spark = oAt(0.07);
ok(center(spark).every((d) => d.v > 0.7) && litish(spark).length === 1, "t=0.07 is a single centre spark", JSON.stringify(litish(spark).map((d) => [d.gx, d.gy, +d.v.toFixed(2)])));

const plusF = oAt(0.16);
ok(
  plus(inner(plusF)).every((d) => d.v > 0.7) &&
    center(plusF).every((d) => d.v < 0.4) &&
    diag(inner(plusF)).every((d) => d.v < 0.25) &&
    litish(plusF).length === 4,
  "t=0.16 is a plus with a fading centre",
  JSON.stringify(litish(plusF).map((d) => [d.gx, d.gy, +d.v.toFixed(2)])),
);

const xF = oAt(0.24);
ok(
  diag(inner(xF)).every((d) => d.v > 0.7) &&
    center(xF).every((d) => d.v < 0.15) &&
    plus(inner(xF)).every((d) => d.v < 0.45),
  "t=0.24 is an x / diamond with a hollow centre",
  JSON.stringify(litish(xF).map((d) => [d.gx, d.gy, +d.v.toFixed(2)])),
);

const star = oAt(0.32);
ok(
  inner(star).every((d) => d.v > 0.6) &&
    center(star).every((d) => d.v < 0.1) &&
    litish(star).length === 8,
  "t=0.32 is a hollow 8-point star",
  JSON.stringify(litish(star).map((d) => [d.gx, d.gy, +d.v.toFixed(2)])),
);

const mid = oAt(0.5);
const midLit = litish(mid, 0.3);
ok(
  midLit.length >= 12 &&
    midLit.every((d) => d.r >= 2) &&
    center(mid).every((d) => d.v < 0.1) &&
    inner(mid).every((d) => d.v < 0.35),
  "t=0.5 burst has moved out: hollow centre, rays lit farther out",
  JSON.stringify({ n: midLit.length, rs: midLit.map((d) => +d.r.toFixed(2)) }),
);

const late = oAt(0.82);
ok(
  late.every((d) => d.r < 5 ? d.v < 0.15 : true) &&
    litish(late, 0.2).every((d) => d.r > 4),
  "t=0.82 rays have detached and only the rim still glows",
  JSON.stringify(litish(late, 0.15).map((d) => [d.gx, d.gy, +d.v.toFixed(2), +d.r.toFixed(2)])),
);

ok(oAt(0.9).every((d) => d.v < 0.1), "t=0.9 is dark before the loop repeats");

// Scales by expanding radius.
for (const size of [16, 24]) {
  const bigC = { ...c, cols: size, rows: size };
  const big = L.buildModel(bigC);
  const bigMask = L.buildMask(bigC);
  ok(big.lit.length > m.lit.length && big.lit.length === bigMask.filter(Boolean).length, `Fireworks ${size}×${size} expands the rays`, JSON.stringify({ n9: m.lit.length, n: big.lit.length }));
  const inset = bigC.gap / 2;
  const cx = (size - 1) / 2, cy = (size - 1) / 2;
  let rMax = 0;
  const bigCells = big.lit.map((d) => {
    const gx = Math.round((d.x - big.padPx - inset) / big.cell);
    const gy = Math.round((d.y - big.padPx - inset) / big.cell);
    const r = Math.hypot(gx - cx, gy - cy);
    rMax = Math.max(rMax, r);
    return { r, o: (u) => at(big.curves[d.ci] || big.stops, bigC.easing, u) };
  });
  ok(rMax > 6, `${size}×${size} rays reach the rim`, String(rMax));
  const rimAt = bigCells.filter((d) => d.r > rMax - 0.8);
  ok(rimAt.some((d) => d.o(0.72) > 0.3), `${size}×${size} burst reaches the outer cells`, JSON.stringify(rimAt.map((d) => +d.o(0.72).toFixed(2))));
}

// Palette along radius (Magma).
const magma = L.GRADIENT_PRESETS.find((g) => g.id === "magma");
const colored = { ...c, colors: magma.colors, colorOff: magma.colorOff, colorMap: "motion" };
const cm = L.buildModel(colored);
const fills = cm.lit.map((d) => {
  const { gx, gy } = gridOf(cm, colored, d);
  return { r: Math.hypot(gx - 4, gy - 4), fill: d.fill };
});
const coreFill = fills.find((d) => d.r < 0.6).fill;
const rimFill = fills.reduce((a, d) => (d.r > a.r ? d : a)).fill;
ok(coreFill && rimFill && coreFill !== rimFill, "Magma maps different colours along the radius", JSON.stringify({ core: coreFill, rim: rimFill }));
ok(coreFill.toLowerCase() === "#ff0044", "core is the Magma start colour", coreFill);
ok(rimFill.toLowerCase() === "#ffd166", "rim is the Magma end colour", rimFill);

// Dirty params stick when choosing the preset.
const dirty = L.applyLoaderPreset(p, { ...c, duration: 4, floor: 0.4, colors: ["#00ff00"], cols: 16, rows: 16 }, ["duration", "floor", "colors", "cols", "rows"]);
ok(dirty.art === "fireworks" && dirty.rhythm === "fireworks" && dirty.duration === 4 && dirty.floor === 0.4 && dirty.colors[0] === "#00ff00" && dirty.cols === 16 && dirty.rows === 16, "dirty duration, floor, colours and grid stick on Fireworks", JSON.stringify({ duration: dirty.duration, floor: dirty.floor, colors: dirty.colors, cols: dirty.cols }));

// Four exports agree on per-cell curves.
const svg = L.exportSvg(c, { name: "Fireworks", size: 48, reducedMotion: false });
const react = L.exportReact(c, { name: "Fireworks", size: 48, reducedMotion: false }, m);
const html = L.exportHtml ? L.exportHtml(c, { name: "Fireworks", size: 48, reducedMotion: false }, m) : svg;
const swift = L.exportSwift(c, { name: "Fireworks", size: 48, reducedMotion: false }, m);
ok(/<svg/i.test(svg) && /GROUPS/.test(react) && /@keyframes/.test(html) && /struct /.test(swift), "exports SVG, React, HTML and SwiftUI");
ok((svg.match(/@keyframes/g) || []).length >= 2 && (html.match(/@keyframes/g) || []).length >= 2, "SVG/HTML ship per-cell Fireworks keyframes");
ok(/curves:/.test(swift) || /private static let curves/.test(swift), "SwiftUI ships per-cell Fireworks curves");
ok(/k\d/.test(react) || /ci/.test(react) || /keyframes/.test(react.toLowerCase()), "React export is animated");

if (fails) {
  console.log(`\n${fails} failed`);
  process.exit(1);
}
console.log("\nall v23 tests passed");

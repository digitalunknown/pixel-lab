// v2.2: new loader presets + Sparkle (and full-grid field loaders) on large grids.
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

const NEW = [
  { id: "bullseye", name: "Bullseye", art: "bullseye", rhythm: "ripple" },
  { id: "monitor", name: "Monitor", art: "ecg", rhythm: "scan" },
  { id: "dna", name: "DNA", art: "helix", rhythm: "wave" },
  { id: "arcs", name: "Arcs", art: "arcs", rhythm: "orbit" },
  { id: "triangle", name: "Triangle", art: "triangle", rhythm: "scan" },
];

for (const spec of NEW) {
  const p = L.LOADER_PRESETS.find((x) => x.id === spec.id);
  ok(!!p && p.name === spec.name, `${spec.name} is a loader preset`, p && p.name);
  const c = L.applyLoaderPreset(p);
  ok(c.kind === "loader" && c.art === spec.art && c.rhythm === spec.rhythm && c.cols === 9 && c.rows === 9 && c.bg === false, `${spec.name} is a square 9×9 loader with bg off`, JSON.stringify({ art: c.art, rhythm: c.rhythm, cols: c.cols, rows: c.rows, bg: c.bg }));
  const m = L.buildModel(c);
  ok(m.lit.length >= 8, `${spec.name} has a visible shape`, String(m.lit.length));
  ok(m.viewW === m.viewH, `${spec.name} model is square`);
  const stops = m.stops;
  ok(stops.length && Math.abs(stops[0].o - stops[stops.length - 1].o) < 1e-6, `${spec.name} loop is seamless`, JSON.stringify({ first: stops[0], last: stops[stops.length - 1] }));
  const svg = L.exportSvg(c, { name: spec.name, size: 48, reducedMotion: false });
  const react = L.exportReact(c, { name: spec.name, size: 48, reducedMotion: false }, m);
  const html = L.exportHtml ? L.exportHtml(c, { name: spec.name, size: 48, reducedMotion: false }, m) : svg;
  const swift = L.exportSwift(c, { name: spec.name, size: 48, reducedMotion: false }, m);
  ok(/<svg/i.test(svg) && /GROUPS/.test(react) && /@keyframes/.test(html) && /struct /.test(swift), `${spec.name} exports SVG, React, HTML and SwiftUI`);
  // Scales with the grid rather than staying a 9×9 stamp in the corner.
  const big = L.buildModel({ ...c, cols: 16, rows: 16 });
  ok(big.lit.length > m.lit.length, `${spec.name} gains lit cells on a 16×16 grid`, JSON.stringify({ n9: m.lit.length, n16: big.lit.length }));
  // Left-right symmetry on the default 9×9 mask where the shape is symmetric.
  if (spec.id !== "monitor") {
    const mask = L.buildMask(c);
    let sym = true;
    for (let y = 0; y < 9 && sym; y++) for (let x = 0; x < 5; x++) if (mask[y * 9 + x] !== mask[y * 9 + (8 - x)]) sym = false;
    ok(sym, `${spec.name} is left-right symmetric on 9×9`);
  }
}

// Arcs: the centre dot stays on while the half-circles orbit.
{
  const c = L.applyLoaderPreset(L.LOADER_PRESETS.find((p) => p.id === "arcs"));
  const m = L.buildModel(c);
  const inset = c.gap / 2;
  const centers = m.lit.filter((d) => {
    const gx = Math.round((d.x - m.padPx - inset) / m.cell);
    const gy = Math.round((d.y - m.padPx - inset) / m.cell);
    return Math.hypot(gx - 4, gy - 4) < 0.85;
  });
  ok(centers.length === 1 && centers.every((d) => (m.curves[d.ci] || []).every((s) => s.o === 1)), "Arcs centre dot stays fully on", JSON.stringify({ n: centers.length, ci: centers[0] && centers[0].ci }));
}

// Sparkle (and Typewriter) use every cell of the current grid, not a fixed 9×9 block.
for (const [id, label] of [["sparkle", "Sparkle"], ["type", "Typewriter"]]) {
  const p = L.LOADER_PRESETS.find((x) => x.id === id);
  const base = L.applyLoaderPreset(p);
  ok(base.art === "grid", `${label} preset uses the full-grid art`, base.art);
  for (const size of id === "sparkle" ? [9, 16, 24] : [16, 24]) {
    const c = { ...base, cols: size, rows: size };
    const m = L.buildModel(c);
    ok(m.lit.length === size * size, `${label} ${size}×${size} includes every cell`, String(m.lit.length));
    if (id !== "sparkle") continue;
    const seen = new Set();
    const samples = 120;
    for (let i = 0; i < samples; i++) {
      const u = i / samples;
      for (const d of m.lit) {
        const o = at(m.stops, c.easing, ((u - d.p) % 1 + 1) % 1);
        if (o > 0.5) {
          const g = gridOf(m, c, d);
          seen.add(`${g.gx},${g.gy}`);
        }
      }
    }
    ok(seen.size === size * size, `Sparkle ${size}×${size}: every cell lights at least once per loop`, JSON.stringify({ seen: seen.size, want: size * size }));
    ok(m.lit.every((d) => d.m === 1), `Sparkle ${size}×${size} loops in lockstep (m=1)`);
  }
}

// Patterns tile across the full grid (not a fixed 9×9 region).
{
  const pat = L.kindDefaults("pattern");
  for (const art of ["checker", "stripes-h", "dots"]) {
    const small = L.buildMask({ ...pat, art, cols: 9, rows: 9 });
    const big = L.buildMask({ ...pat, art, cols: 16, rows: 16 });
    const nSmall = small.filter(Boolean).length;
    const nBig = big.filter(Boolean).length;
    ok(big.length === 16 * 16 && nBig > nSmall, `pattern ${art} tiles across 16×16`, JSON.stringify({ n9: nSmall, n16: nBig, cells: big.length }));
  }
}

console.log(JSON.stringify({ checks: "done", presets: NEW.map((s) => s.id) }));
process.exit(fails ? 1 : 0);

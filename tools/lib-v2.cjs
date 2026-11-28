var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod2) => __copyProps(__defProp({}, "__esModule", { value: true }), mod2);

// lib-entry.ts
var lib_entry_exports = {};
__export(lib_entry_exports, {
  ARTS: () => ARTS,
  ART_BY_ID: () => ART_BY_ID,
  BASE: () => BASE,
  DIRECTIONS: () => DIRECTIONS,
  EASING_BEZIER: () => EASING_BEZIER,
  EASING_CSS: () => EASING_CSS,
  FORMAT_META: () => FORMAT_META,
  ICON_DEFAULTS: () => ICON_DEFAULTS,
  LOADER_PRESETS: () => LOADER_PRESETS,
  PATTERN_DEFAULTS: () => PATTERN_DEFAULTS,
  RHYTHMS: () => RHYTHMS,
  RHYTHM_BY_ID: () => RHYTHM_BY_ID,
  applyLoaderPreset: () => applyLoaderPreset,
  artsOfKind: () => artsOfKind,
  buildMask: () => buildMask,
  buildModel: () => buildModel,
  clampConfig: () => clampConfig,
  configId: () => configId,
  dotElement: () => dotElement,
  dotPathD: () => dotPathD,
  exportCode: () => exportCode,
  exportHtml: () => exportHtml,
  exportReact: () => exportReact,
  exportSvg: () => exportSvg,
  exportSwift: () => exportSwift,
  floorStops: () => floorStops,
  kebab: () => kebab,
  keyframesCss: () => keyframesCss,
  kindDefaults: () => kindDefaults,
  mixHex: () => mixHex,
  paletteAt: () => paletteAt,
  pascal: () => pascal,
  renderSvg: () => renderSvg,
  round: () => round,
  svgDataUri: () => svgDataUri,
  svgParts: () => svgParts
});
module.exports = __toCommonJS(lib_entry_exports);

// ../app/src/lib/pixel/rhythms.ts
var S = (t, o, s = 1) => ({ t, o, s });
var RHYTHMS = [
  { id: "breathe", label: "Breathe", defaultDirection: "outward", defaultStagger: 0.25, defaultDuration: 2.4, stops: [S(0, 0.15, 0.85), S(0.5, 1, 1), S(1, 0.15, 0.85)] },
  { id: "pulse", label: "Pulse", defaultDirection: "outward", defaultStagger: 0, defaultDuration: 1.4, stops: [S(0, 0.35, 0.8), S(0.12, 1, 1.15), S(0.28, 0.5, 0.9), S(0.42, 1, 1.1), S(0.75, 0.3, 0.8), S(1, 0.35, 0.8)] },
  { id: "wave", label: "Wave", defaultDirection: "right", defaultStagger: 1, defaultDuration: 1.6, stops: [S(0, 0.2, 0.8), S(0.25, 1, 1.12), S(0.5, 0.2, 0.8), S(0.75, 0.5, 0.92), S(1, 0.2, 0.8)] },
  { id: "scan", label: "Scan", defaultDirection: "right", defaultStagger: 1, defaultDuration: 1.6, stops: [S(0, 0, 0.8), S(0.05, 1, 1.1), S(0.22, 0.3, 0.95), S(0.5, 0, 0.8), S(1, 0, 0.8)] },
  { id: "orbit", label: "Orbit", defaultDirection: "cw", defaultStagger: 1, defaultDuration: 1.5, stops: [S(0, 1, 1.1), S(0.12, 0.85, 1), S(0.6, 0.15, 0.85), S(1, 0.04, 0.8)] },
  { id: "ripple", label: "Ripple", defaultDirection: "outward", defaultStagger: 1, defaultDuration: 1.8, stops: [S(0, 0, 0.6), S(0.1, 1, 1.25), S(0.35, 0.35, 1), S(0.6, 0, 0.8), S(1, 0, 0.6)] },
  { id: "sparkle", label: "Sparkle", defaultDirection: "right", defaultStagger: 1, defaultDuration: 1.8, stops: [S(0, 0, 0.4), S(0.07, 1, 1.2), S(0.22, 0.35, 0.9), S(0.42, 0, 0.5), S(1, 0, 0.4)] },
  { id: "typewriter", label: "Typewriter", defaultDirection: "right", defaultStagger: 1, defaultDuration: 2.4, stops: [S(0, 0, 0.6), S(0.04, 1, 1), S(0.66, 1, 1), S(0.78, 0, 0.7), S(1, 0, 0.6)] }
];
var RHYTHM_BY_ID = Object.fromEntries(RHYTHMS.map((r) => [r.id, r]));
var EASING_CSS = {
  linear: "linear",
  ease: "cubic-bezier(.25,.1,.25,1)",
  "ease-in": "cubic-bezier(.42,0,1,1)",
  "ease-out": "cubic-bezier(0,0,.58,1)",
  "ease-in-out": "cubic-bezier(.42,0,.58,1)",
  steps: "steps(3,end)"
};
var EASING_BEZIER = {
  linear: [0, 0, 1, 1],
  ease: [0.25, 0.1, 0.25, 1],
  "ease-in": [0.42, 0, 1, 1],
  "ease-out": [0, 0, 0.58, 1],
  "ease-in-out": [0.42, 0, 0.58, 1]
};
var DIRECTIONS = [
  { id: "right", label: "Right" },
  { id: "left", label: "Left" },
  { id: "down", label: "Down" },
  { id: "up", label: "Up" },
  { id: "diagonal", label: "Diagonal" },
  { id: "outward", label: "Outward" },
  { id: "inward", label: "Inward" },
  { id: "cw", label: "Clockwise" },
  { id: "ccw", label: "Counter-clockwise" }
];

// ../app/src/lib/pixel/rand.ts
function hash(seed, a, b = 0) {
  let h = seed * 374761393 + a * 668265263 + b * 2147483647 | 0;
  h = Math.imul(h ^ h >>> 13, 1274126177);
  h = h ^ h >>> 16;
  return (h >>> 0) % 1e5 / 1e5;
}

// ../app/src/lib/pixel/arts.ts
var geo = (c) => {
  const S2 = Math.min(c.cols, c.rows);
  const margin = S2 >= 9 ? 1 : 0.5;
  return { cols: c.cols, rows: c.rows, cx: Math.floor(c.cols / 2) + 0.5, cy: Math.floor(c.rows / 2) + 0.5, half: S2 / 2 - margin, w: c.weight };
};
var segDist = (px, py, a, b) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l2 = dx * dx + dy * dy;
  let t = l2 === 0 ? 0 : ((px - a[0]) * dx + (py - a[1]) * dy) / l2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (a[0] + t * dx), py - (a[1] + t * dy));
};
var inPoly = (px, py, poly) => {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > py !== yj > py && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
var rot = (pts, quarter) => pts.map(([x, y]) => {
  let [a, b] = [x, y];
  for (let i = 0; i < quarter; i++) [a, b] = [-b, a];
  return [a, b];
});
var raster = (c, build) => {
  const g = geo(c);
  const prim = build(g);
  const out = new Array(c.cols * c.rows).fill(false);
  const T = (p) => [g.cx + p[0] * g.half, g.cy + p[1] * g.half];
  const lines = (prim.lines ?? []).map((l) => l.map(T));
  const polys = (prim.polys ?? []).map((l) => l.map(T));
  const rings = (prim.rings ?? []).map((r) => ({ c: T(r.c), r: r.r * g.half }));
  const discs = (prim.discs ?? []).map((r) => ({ c: T(r.c), r: r.r * g.half }));
  const hw = g.w / 2 + 1e-6;
  for (let y = 0; y < c.rows; y++) {
    for (let x = 0; x < c.cols; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      let on = false;
      for (const l of lines) {
        for (let i = 0; i < l.length - 1 && !on; i++) if (segDist(px, py, l[i], l[i + 1]) <= hw) on = true;
        if (on) break;
      }
      if (!on) {
        for (const p of polys) if (inPoly(px, py, p)) {
          on = true;
          break;
        }
      }
      if (!on) {
        for (const r of rings) if (Math.abs(Math.hypot(px - r.c[0], py - r.c[1]) - r.r) <= hw) {
          on = true;
          break;
        }
      }
      if (!on) {
        for (const r of discs) if (Math.hypot(px - r.c[0], py - r.c[1]) <= r.r) {
          on = true;
          break;
        }
      }
      out[y * c.cols + x] = on;
    }
  }
  return out;
};
var ringR = (g) => (g.half - 0.5) / g.half;
var arrow = (q) => ({
  lines: [rot([[-0.85, 0], [0.85, 0]], q), rot([[0.1, -0.7], [0.85, 0], [0.1, 0.7]], q)]
});
var chevron = (q) => ({ lines: [rot([[-0.35, -0.75], [0.4, 0], [-0.35, 0.75]], q)] });
var heartPoly = () => {
  const pts = [];
  for (let i = 0; i < 48; i++) {
    const t = i / 48 * Math.PI * 2;
    const x = 16 * Math.sin(t) ** 3;
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    pts.push([x / 17 * 0.95, -y / 17 * 0.95 + 0.05]);
  }
  return pts;
};
var starPoly = () => {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.98 : 0.42;
    const a = -Math.PI / 2 + i * Math.PI / 5;
    pts.push([Math.cos(a) * r, Math.sin(a) * r + 0.05]);
  }
  return pts;
};
var iconPrims = {
  "arrow-right": () => arrow(0),
  "arrow-down": () => arrow(1),
  "arrow-left": () => arrow(2),
  "arrow-up": () => arrow(3),
  "chevron-right": () => chevron(0),
  "chevron-down": () => chevron(1),
  "chevron-left": () => chevron(2),
  "chevron-up": () => chevron(3),
  check: () => ({ lines: [[[-0.8, 0.05], [-0.25, 0.62], [0.85, -0.6]]] }),
  close: () => ({ lines: [[[-0.7, -0.7], [0.7, 0.7]], [[-0.7, 0.7], [0.7, -0.7]]] }),
  plus: () => ({ lines: [[[-0.8, 0], [0.8, 0]], [[0, -0.8], [0, 0.8]]] }),
  minus: () => ({ lines: [[[-0.8, 0], [0.8, 0]]] }),
  play: () => ({ polys: [[[-0.5, -0.8], [0.85, 0], [-0.5, 0.8]]] }),
  pause: () => ({ polys: [[[-0.6, -0.75], [-0.15, -0.75], [-0.15, 0.75], [-0.6, 0.75]], [[0.15, -0.75], [0.6, -0.75], [0.6, 0.75], [0.15, 0.75]]] }),
  stop: () => ({ polys: [[[-0.65, -0.65], [0.65, -0.65], [0.65, 0.65], [-0.65, 0.65]]] }),
  heart: () => ({ polys: [heartPoly()] }),
  star: () => ({ polys: [starPoly()] }),
  bolt: () => ({ polys: [[[0.15, -1], [-0.6, 0.15], [-0.05, 0.15], [-0.2, 1], [0.65, -0.2], [0.05, -0.2]]] }),
  sparkle: () => ({ polys: [[[0, -1], [0.2, -0.2], [1, 0], [0.2, 0.2], [0, 1], [-0.2, 0.2], [-1, 0], [-0.2, -0.2]]] }),
  search: () => ({ rings: [{ c: [-0.15, -0.15], r: 0.6 }], lines: [[[0.3, 0.3], [0.9, 0.9]]] }),
  menu: () => ({ lines: [[[-0.8, -0.6], [0.8, -0.6]], [[-0.8, 0], [0.8, 0]], [[-0.8, 0.6], [0.8, 0.6]]] }),
  ellipsis: () => ({ discs: [{ c: [-0.7, 0], r: 0.2 }, { c: [0, 0], r: 0.2 }, { c: [0.7, 0], r: 0.2 }] }),
  sun: () => {
    const lines = [];
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      lines.push([[Math.cos(a) * 0.62, Math.sin(a) * 0.62], [Math.cos(a) * 0.98, Math.sin(a) * 0.98]]);
    }
    return { rings: [{ c: [0, 0], r: 0.36 }], lines };
  },
  download: () => ({ lines: [[[0, -0.85], [0, 0.35]], [[-0.55, -0.2], [0, 0.4], [0.55, -0.2]], [[-0.8, 0.85], [0.8, 0.85]]] }),
  circle: (g) => ({ rings: [{ c: [0, 0], r: ringR(g) }] }),
  dot: () => ({ discs: [{ c: [0, 0], r: 0.3 }] })
};
var iconLabels = {
  "arrow-right": "Arrow right",
  "arrow-left": "Arrow left",
  "arrow-up": "Arrow up",
  "arrow-down": "Arrow down",
  "chevron-right": "Chevron right",
  "chevron-left": "Chevron left",
  "chevron-up": "Chevron up",
  "chevron-down": "Chevron down",
  check: "Check",
  close: "Close",
  plus: "Plus",
  minus: "Minus",
  play: "Play",
  pause: "Pause",
  stop: "Stop",
  heart: "Heart",
  star: "Star",
  bolt: "Bolt",
  sparkle: "Sparkle",
  search: "Search",
  menu: "Menu",
  ellipsis: "More",
  sun: "Sun",
  download: "Download",
  circle: "Circle",
  dot: "Dot"
};
var icons = Object.keys(iconPrims).map((id) => ({
  id,
  label: iconLabels[id],
  kind: "icon",
  params: ["weight"],
  mask: (c) => raster(c, iconPrims[id])
}));
var frameLines = (g) => {
  const r = (g.half - 0.5) / g.half;
  return { lines: [[[-r, -r], [r, -r], [r, r], [-r, r], [-r, -r]]] };
};
var loaderPrims = {
  ring: { label: "Ring", prim: (g) => ({ rings: [{ c: [0, 0], r: ringR(g) }] }) },
  frame: { label: "Frame", prim: frameLines },
  corner: {
    label: "Corner",
    prim: (g) => {
      const r = (g.half - 0.5) / g.half;
      return { lines: [[[-r, -r], [-r, r], [r, r]]] };
    }
  },
  target: { label: "Target", prim: (g) => ({ rings: [{ c: [0, 0], r: ringR(g) }], discs: [{ c: [0, 0], r: 0.2 }] }) },
  diamond: {
    label: "Diamond",
    prim: (g) => {
      const r = (g.half - 0.5) / g.half;
      return { lines: [[[0, -r], [r, 0], [0, r], [-r, 0], [0, -r]]] };
    }
  },
  arc: {
    label: "Arc",
    prim: (g) => {
      const r = ringR(g);
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const a = Math.PI * (0.12 + 0.76 * i / 24);
        pts.push([-Math.cos(a) * r, Math.sin(a) * r * 0.85 - 0.1]);
      }
      return { lines: [pts] };
    }
  },
  smile: {
    label: "Smile",
    prim: (g) => {
      const r = ringR(g);
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const a = Math.PI * (0.1 + 0.8 * i / 24);
        pts.push([-Math.cos(a) * r, Math.sin(a) * r * 0.55 + 0.05]);
      }
      return { lines: [pts], discs: [{ c: [-0.4, -0.45], r: 0.18 }, { c: [0.4, -0.45], r: 0.18 }] };
    }
  },
  spokes: {
    label: "Spokes",
    prim: (g) => {
      const lines = [];
      const R = ringR(g);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        lines.push([[Math.cos(a) * R * 0.62, Math.sin(a) * R * 0.62], [Math.cos(a) * R, Math.sin(a) * R]]);
      }
      return { lines };
    }
  },
  block: { label: "Block", prim: (g) => {
    const r = (g.half - 0.5) / g.half;
    return { polys: [[[-r - 0.2, -r - 0.2], [r + 0.2, -r - 0.2], [r + 0.2, r + 0.2], [-r - 0.2, r + 0.2]]] };
  } },
  disc: { label: "Disc", prim: (g) => ({ discs: [{ c: [0, 0], r: (g.half + 0.4) / g.half }] }) },
  row: { label: "Typing", prim: () => ({ discs: [{ c: [-0.62, 0], r: 0.18 }, { c: [0, 0], r: 0.18 }, { c: [0.62, 0], r: 0.18 }] }) },
  bars: {
    label: "Bars",
    prim: () => ({}),
    mask: (c) => {
      const out = new Array(c.cols * c.rows).fill(false);
      const heights = [0.35, 0.8, 0.55, 1, 0.45, 0.7, 0.3];
      const n3 = Math.max(1, Math.floor((c.cols + 1) / 2));
      for (let i = 0; i < n3; i++) {
        const x = i * 2;
        const h = Math.max(1, Math.round(heights[i % heights.length] * (c.rows - 1)));
        for (let y = c.rows - h; y < c.rows; y++) out[y * c.cols + x] = true;
      }
      return out;
    }
  },
  grid: { label: "Grid", prim: () => ({}), mask: (c) => new Array(c.cols * c.rows).fill(true) }
};
var loaders = Object.entries(loaderPrims).map(([id, v]) => ({
  id,
  label: v.label,
  kind: "loader",
  params: ["weight"],
  mask: v.mask ?? ((c) => raster(c, v.prim))
}));
var bayer4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5]
];
var mod = (a, n3) => (a % n3 + n3) % n3;
var patterns = {
  checker: { label: "Checker", params: ["scale"], fn: (x, y, c) => (Math.floor(x / c.scale) + Math.floor(y / c.scale)) % 2 === 0 },
  "stripes-h": { label: "Stripes H", params: ["scale", "density"], fn: (_x, y, c) => {
    const p = c.scale * 2;
    return mod(y, p) < Math.max(1, Math.round(p * c.density));
  } },
  "stripes-v": { label: "Stripes V", params: ["scale", "density"], fn: (x, _y, c) => {
    const p = c.scale * 2;
    return mod(x, p) < Math.max(1, Math.round(p * c.density));
  } },
  "stripes-d": { label: "Stripes diagonal", params: ["scale", "density"], fn: (x, y, c) => {
    const p = c.scale * 2;
    return mod(x + y, p) < Math.max(1, Math.round(p * c.density));
  } },
  dots: { label: "Dot lattice", params: ["scale"], fn: (x, y, c) => {
    const p = c.scale + 1;
    return mod(x, p) === 0 && mod(y, p) === 0;
  } },
  "dots-hex": { label: "Hex dots", params: ["scale"], fn: (x, y, c) => {
    const p = c.scale + 1;
    const r = Math.floor(y / p);
    return mod(y, p) === 0 && mod(x + r % 2 * Math.ceil(p / 2), p) === 0;
  } },
  bayer: { label: "Dither", params: ["density"], fn: (x, y, c) => bayer4[mod(y, 4)][mod(x, 4)] / 16 < c.density },
  noise: { label: "Noise", params: ["density"], fn: (x, y, c) => hash(c.seed, x, y) < c.density },
  gradient: { label: "Dither gradient", params: [], fn: (x, y, c) => bayer4[mod(y, 4)][mod(x, 4)] / 16 + 0.03 < x / Math.max(1, c.cols - 1) },
  vignette: { label: "Vignette", params: [], fn: (x, y, c) => {
    const dx = (x + 0.5 - c.cols / 2) / (c.cols / 2);
    const dy = (y + 0.5 - c.rows / 2) / (c.rows / 2);
    return bayer4[mod(y, 4)][mod(x, 4)] / 16 + 0.03 < Math.min(1, Math.hypot(dx, dy));
  } },
  "plus-grid": { label: "Plus grid", params: ["scale"], fn: (x, y, c) => {
    const p = c.scale + 3;
    const a = mod(x, p);
    const b = mod(y, p);
    return a === 1 && b <= 2 || b === 1 && a <= 2;
  } },
  zigzag: { label: "Zigzag", params: ["scale", "weight"], fn: (x, y, c) => {
    const s = c.scale + 1;
    const tw = Math.abs(mod(x, s * 2) - s);
    return mod(y + tw, s * 2 + 2) < Math.max(1, c.weight);
  } },
  waves: { label: "Waves", params: ["scale", "weight"], fn: (x, y, c) => {
    const A = c.scale;
    const P = 4 * c.scale + 4;
    return mod(Math.round(y - A * Math.sin(x * Math.PI * 2 / P)), P / 2 + 2) < Math.max(1, c.weight);
  } },
  bricks: { label: "Bricks", params: ["scale"], fn: (x, y, c) => {
    const h = c.scale + 1;
    const w = h * 2 + 1;
    const r = Math.floor(y / h);
    return mod(y, h) === 0 || mod(x + r % 2 * Math.ceil(w / 2), w) === 0;
  } },
  squares: { label: "Squares", params: ["scale"], fn: (x, y, c) => {
    const d = Math.max(Math.abs(x - Math.floor(c.cols / 2)), Math.abs(y - Math.floor(c.rows / 2)));
    return mod(d, c.scale * 2) < c.scale;
  } },
  diamonds: { label: "Diamonds", params: ["scale", "weight"], fn: (x, y, c) => {
    const d = Math.abs(x - Math.floor(c.cols / 2)) + Math.abs(y - Math.floor(c.rows / 2));
    return mod(d, c.scale + 2) < Math.max(1, c.weight);
  } },
  rings: { label: "Rings", params: ["scale"], fn: (x, y, c) => {
    const d = Math.hypot(x - Math.floor(c.cols / 2), y - Math.floor(c.rows / 2));
    return mod(Math.round(d), c.scale * 2) < c.scale;
  } },
  crosshatch: { label: "Crosshatch", params: ["scale"], fn: (x, y, c) => {
    const p = c.scale + 2;
    return mod(x + y, p) === 0 || mod(x - y, p) === 0;
  } }
};
var patternArts = Object.entries(patterns).map(([id, v]) => ({
  id,
  label: v.label,
  kind: "pattern",
  params: v.params,
  mask: (c) => {
    const out = new Array(c.cols * c.rows);
    for (let y = 0; y < c.rows; y++) for (let x = 0; x < c.cols; x++) out[y * c.cols + x] = v.fn(x, y, c);
    return out;
  }
}));
var ARTS = [...loaders, ...icons, ...patternArts];
var ART_BY_ID = Object.fromEntries(ARTS.map((a) => [a.id, a]));
var artsOfKind = (k) => ARTS.filter((a) => a.kind === k);
function buildMask(c) {
  const art = ART_BY_ID[c.art] ?? ARTS[0];
  let m = art.mask(c);
  if (c.flipX || c.flipY) {
    const o = new Array(m.length);
    for (let y = 0; y < c.rows; y++)
      for (let x = 0; x < c.cols; x++) o[y * c.cols + x] = m[(c.flipY ? c.rows - 1 - y : y) * c.cols + (c.flipX ? c.cols - 1 - x : x)];
    m = o;
  }
  if (c.invert) m = m.map((v) => !v);
  return m;
}

// ../app/src/lib/pixel/model.ts
var round = (n3, d = 2) => {
  const f = 10 ** d;
  return Math.round(n3 * f) / f;
};
var hex = (c) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(c.trim());
  if (!m) return [255, 255, 255];
  const v = parseInt(m[1], 16);
  return [v >> 16 & 255, v >> 8 & 255, v & 255];
};
var mixHex = (a, b, t) => {
  const A = hex(a);
  const B = hex(b);
  const m = A.map((v, i) => Math.round(v + (B[i] - v) * t));
  return "#" + m.map((v) => v.toString(16).padStart(2, "0")).join("");
};
function paletteAt(colors, t) {
  if (colors.length === 1) return colors[0];
  const x = Math.min(1, Math.max(0, t)) * (colors.length - 1);
  const i = Math.min(colors.length - 2, Math.floor(x));
  return mixHex(colors[i], colors[i + 1], x - i);
}
function floorStops(stops, floor) {
  return stops.map((s) => ({ t: s.t, o: round(floor + (1 - floor) * s.o, 3), s: s.s }));
}
function buildModel(cfg) {
  const { cols, rows } = cfg;
  const cell = cfg.dotSize + cfg.gap;
  const gridW = cols * cell - cfg.gap;
  const gridH = rows * cell - cfg.gap;
  const glowPad = cfg.rhythm === "none" && cfg.glow === 0 ? 0 : Math.ceil(cfg.glow * cfg.dotSize * 2.2);
  const rdef = RHYTHM_BY_ID[cfg.rhythm];
  const motionPad = rdef ? Math.max(...rdef.stops.map((s) => Math.max((s.s - 1) * cfg.dotSize / 2, 0))) : 0;
  const padPx = Math.max(cfg.padding * cell, glowPad, Math.ceil(motionPad * 10) / 10);
  const viewW = round(gridW + padPx * 2);
  const viewH = round(gridH + padPx * 2);
  const mask = buildMask(cfg);
  const all = [];
  const litCells = [];
  for (let gy = 0; gy < rows; gy++) {
    for (let gx = 0; gx < cols; gx++) {
      const x = round(padPx + gx * cell);
      const y = round(padPx + gy * cell);
      all.push({ x, y });
      if (mask[gy * cols + gx]) litCells.push({ cx: gx + 0.5, cy: gy + 0.5, gx, gy, x, y });
    }
  }
  const mx = cols / 2;
  const my = rows / 2;
  const angle = (c) => {
    const a = Math.atan2(c.cx - mx, -(c.cy - my));
    return (a < 0 ? a + Math.PI * 2 : a) / (Math.PI * 2);
  };
  const scalar = (c) => {
    switch (cfg.direction) {
      case "right":
        return c.cx;
      case "left":
        return -c.cx;
      case "down":
        return c.cy;
      case "up":
        return -c.cy;
      case "diagonal":
        return c.cx + c.cy;
      case "outward":
        return Math.hypot(c.cx - mx, c.cy - my);
      case "inward":
        return -Math.hypot(c.cx - mx, c.cy - my);
      case "cw":
        return angle(c);
      case "ccw":
        return 1 - angle(c);
    }
  };
  let raw = litCells.map(() => 0);
  let phases = litCells.map(() => 0);
  const angular = cfg.direction === "cw" || cfg.direction === "ccw";
  if (litCells.length) {
    if (cfg.rhythm === "typewriter" && !angular && !["diagonal", "outward", "inward"].includes(cfg.direction)) {
      const order = litCells.map((c, i) => ({ i, c }));
      const rowMajor = cfg.direction === "right" || cfg.direction === "left";
      order.sort((a, b) => rowMajor ? a.c.cy - b.c.cy || a.c.cx - b.c.cx : a.c.cx - b.c.cx || a.c.cy - b.c.cy);
      if (cfg.direction === "left" || cfg.direction === "up") order.reverse();
      order.forEach((o, rank) => raw[o.i] = rank / Math.max(1, order.length));
      phases = raw.map((r) => r * 0.92 * cfg.stagger);
    } else if (cfg.rhythm === "sparkle") {
      raw = litCells.map((c) => hash(cfg.seed, c.gx, c.gy));
      phases = raw.map((r) => r * cfg.stagger);
    } else {
      const vals = litCells.map(scalar);
      const lo = Math.min(...vals);
      const hi = Math.max(...vals);
      const span = hi - lo;
      raw = vals.map((v) => angular ? v : span === 0 ? 0 : (v - lo) / span);
      phases = raw.map((r) => r * cfg.stagger);
    }
    if (cfg.rhythm === "none") phases = phases.map(() => 0);
  }
  const palette = cfg.colors.length ? cfg.colors : ["#ffffff"];
  const lit = litCells.map((c, i) => {
    const d = { x: c.x, y: c.y, p: round((phases[i] % 1 + 1) % 1, 3), m: 1 };
    if (cfg.rhythm === "sparkle") d.m = round(0.75 + hash(cfg.seed + 11, c.gx, c.gy) * 0.6, 2);
    if (palette.length > 1) {
      const gridT = (c.cx / cols + c.cy / rows) / 2;
      if (cfg.colorMap === "scatter") d.fill = palette[Math.min(palette.length - 1, Math.floor(hash(cfg.seed + 23, c.gx, c.gy) * palette.length))];
      else if (cfg.colorMap === "grid" || cfg.rhythm === "none") d.fill = paletteAt(palette, gridT);
      else d.fill = paletteAt(palette, raw[i]);
    }
    return d;
  });
  const def = RHYTHM_BY_ID[cfg.rhythm];
  const stops = def ? floorStops(def.stops, cfg.floor) : [];
  const cornerR = cfg.dotShape === "rounded" ? round(cfg.dotSize * 0.28) : 0;
  return { viewW, viewH, cell, padPx, dotSize: cfg.dotSize, cornerR, lit, all, stops, cfg };
}

// ../app/src/lib/pixel/svg.ts
var n = (v) => String(round(v, 2));
function configId(cfg) {
  const s = JSON.stringify(cfg);
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = (h << 5) + h + s.charCodeAt(i) | 0;
  return "pxl-" + (h >>> 0).toString(36);
}
function dotPathD(m, pts) {
  const s = m.dotSize;
  const r = s / 2;
  const parts = [];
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
function dotElement(m, d, animated) {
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
function keyframesCss(m, name) {
  const frames = m.stops.map((s) => {
    const tf = [];
    tf.push(`scale(${n(s.s)})`);
    return `${n(s.t * 100)}%{opacity:${n(s.o)};transform:${tf.join(" ")}}`;
  }).join("");
  return `@keyframes ${name}{${frames}}`;
}
function svgParts(cfg, opts = {}, model) {
  const m = model ?? buildModel(cfg);
  const id = opts.id ?? configId(cfg);
  const animated = cfg.rhythm !== "none";
  const dur = `${n(cfg.duration)}s`;
  const css = [];
  const primary = cfg.colors[0] ?? "#ffffff";
  const on = opts.themeVars ? `var(--pixel-on,${primary})` : primary;
  const off = opts.themeVars ? `var(--pixel-off,${cfg.colorOff})` : cfg.colorOff;
  css.push(`.${id}{--dur:${opts.themeVars ? `var(--pixel-duration,${dur})` : dur};overflow:visible}`);
  if (opts.themeVars) css.push(`.${id} .on{fill:${on}}.${id} .off{fill:${off}}`);
  if (cfg.glow > 0) css.push(`.${id} filter{color-interpolation-filters:sRGB}`);
  if (animated) {
    css.push(
      `.${id} .d{animation:${id}-k var(--dur) ${EASING_CSS[cfg.easing]} infinite;animation-duration:calc(var(--dur)*var(--m,1));animation-delay:calc((var(--p) - 1)*var(--dur)*var(--m,1));transform-box:fill-box;transform-origin:center}`
    );
    css.push(keyframesCss(m, `${id}-k`));
    if (opts.reducedMotion) css.push(`@media (prefers-reduced-motion:reduce){.${id} .d{animation:none}}`);
  }
  const bgRect = cfg.bg ? `<rect width="${n(m.viewW)}" height="${n(m.viewH)}" rx="${n(cfg.bgRadius * m.cell)}" fill="${cfg.colorBg}"/>` : "";
  const offPts = cfg.showOff ? m.all : [];
  const offPath = offPts.length ? `<path class="off" fill="${cfg.colorOff}"${cfg.offOpacity < 1 ? ` fill-opacity="${n(cfg.offOpacity)}"` : ""} d="${dotPathD(m, offPts)}"/>` : "";
  const defs = cfg.glow > 0 ? `<defs><filter id="${id}-g" filterUnits="userSpaceOnUse" x="0" y="0" width="${n(m.viewW)}" height="${n(m.viewH)}"><feGaussianBlur in="SourceGraphic" stdDeviation="${n(cfg.glow * cfg.dotSize * 0.45)}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>` : "";
  const litOpen = `<g class="on" fill="${primary}"${cfg.glow > 0 ? ` filter="url(#${id}-g)"` : ""}>`;
  const dots = m.lit.map((d) => dotElement(m, d, animated));
  return { id, css: css.join("\n"), viewBox: `0 0 ${n(m.viewW)} ${n(m.viewH)}`, bgRect, offPath, defs, litOpen, dots, model: m };
}
function renderSvg(cfg, opts = {}, model) {
  const p = svgParts(cfg, opts, model);
  const m = p.model;
  const w = opts.size ?? 0;
  const h = w ? round(w * m.viewH / m.viewW, 2) : 0;
  const attrs = [
    opts.xmlns ? `xmlns="http://www.w3.org/2000/svg"` : "",
    `viewBox="${p.viewBox}"`,
    w ? `width="${n(w)}" height="${n(h)}"` : "",
    `fill="none"`,
    `role="img"`,
    `aria-label="${opts.title ?? "Pixel animation"}"`,
    `class="${p.id}"`
  ].filter(Boolean);
  const svg = [`<svg ${attrs.join(" ")}>`, `<style>`, p.css, `</style>`, p.defs, p.bgRect, p.offPath, p.litOpen, ...p.dots, `</g>`, `</svg>`].filter(Boolean).join("\n");
  return { svg, width: w, height: h, model: m };
}
var svgDataUri = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

// ../app/src/lib/pixel/export.ts
var n2 = (v) => String(round(v, 2));
var pascal = (s) => {
  const w = s.replace(/[^a-zA-Z0-9]+/g, " ").trim().split(" ").filter(Boolean);
  const p = w.map((x) => x[0].toUpperCase() + x.slice(1)).join("");
  return /^[A-Za-z]/.test(p) ? p : "Pixel" + p;
};
var kebab = (s) => {
  const k = pascal(s).replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
  return k.includes("-") ? k : "pixel-" + k;
};
function exportSvg(cfg, o) {
  return renderSvg(cfg, { size: o.size, reducedMotion: o.reducedMotion, xmlns: true, title: o.name }).svg;
}
function exportReact(cfg, o, model) {
  const comp = pascal(o.name);
  const p = svgParts(cfg, { reducedMotion: o.reducedMotion }, model);
  const m = p.model;
  const animated = cfg.rhythm !== "none";
  const S2 = n2(m.dotSize);
  const R = n2(m.dotSize / 2);
  const data = m.lit.map((d) => `[${n2(d.x)}, ${n2(d.y)}, ${d.p}, ${d.m}${d.fill ? `, "${d.fill}"` : ""}]`).join(", ");
  const anim = animated ? ` className="d" style={{ "--p": p, "--m": m } as CSSProperties}` : "";
  let el;
  switch (cfg.dotShape) {
    case "square":
      el = `<rect key={i} x={x} y={y} width={${S2}} height={${S2}} fill={fill}${anim} />`;
      break;
    case "rounded":
      el = `<rect key={i} x={x} y={y} width={${S2}} height={${S2}} rx={${n2(m.cornerR)}} fill={fill}${anim} />`;
      break;
    case "round":
      el = `<circle key={i} cx={x + ${R}} cy={y + ${R}} r={${R}} fill={fill}${anim} />`;
      break;
    default:
      el = `<polygon key={i} points={\`\${x + ${R}},\${y} \${x + ${S2}},\${y + ${R}} \${x + ${R}},\${y + ${S2}} \${x},\${y + ${R}}\`} fill={fill}${anim} />`;
  }
  const defs = p.defs ? `
            ${p.defs}` : "";
  const bg = p.bgRect ? `
            ${p.bgRect}` : "";
  const off = p.offPath ? `
            ${p.offPath.replace("class=", "className=").replace("fill-opacity=", "fillOpacity=")}` : "";
  const cssBlock = animated || cfg.glow > 0 ? `
const CSS = \`
${p.css}
\`;
` : `
const CSS = \`
${p.css}
\`;
`;
  return `import type { CSSProperties } from "react";

// [x, y, phase, speed multiplier, fill?] \u2014 generated with pixel-lab
const DOTS: [number, number, number, number, string?][] = [${data}];
${cssBlock}
export interface ${comp}Props {
    /** Width in px. Height follows the grid's aspect ratio. */
    size?: number;
    /** Lit dot colour for single-colour palettes (multi-colour palettes carry their own colours). Any CSS colour, e.g. "currentColor". */
    color?: string;
    /** Seconds per loop. */
    duration?: number;
    className?: string;
    style?: CSSProperties;
    title?: string;
}

export function ${comp}({ size = ${n2(o.size)}, color = "${cfg.colors[0]}", duration = ${n2(cfg.duration)}, className, style, title = "${o.name.replace(/"/g, "")}" }: ${comp}Props) {
    return (
        <svg
            viewBox="${p.viewBox}"
            width={size}
            height={(size * ${n2(m.viewH)}) / ${n2(m.viewW)}}
            fill="none"
            role="img"
            aria-label={title}
            className={"${p.id}" + (className ? " " + className : "")}
            style={{ "--dur": \`\${duration}s\`, ...style } as CSSProperties}
        >
            <style>{CSS}</style>${defs}${bg}${off}
            <g className="on" fill={color}${cfg.glow > 0 ? ` filter="url(#${p.id}-g)"` : ""}>
                {DOTS.map(([x, y, ${animated ? "p, m" : ", "}, fill], i) => (
                    ${el}
                ))}
            </g>
        </svg>
    );
}
`;
}
function exportHtml(cfg, o, model) {
  const tag = kebab(o.name);
  const cls = pascal(o.name);
  const { svg, model: m } = renderSvg(cfg, { reducedMotion: o.reducedMotion, themeVars: true, title: o.name }, model);
  const ratio = `${n2(m.viewH)} / ${n2(m.viewW)}`;
  return `<!-- Usage: <${tag} size="${n2(o.size)}"></${tag}>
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
    const s = parseFloat(this.getAttribute("size")) || ${n2(o.size)};
    svg.setAttribute("width", s);
    svg.setAttribute("height", (s * ${ratio.split(" / ")[0]}) / ${ratio.split(" / ")[1]});
  }
}
customElements.define("${tag}", ${cls});
</script>

<${tag} size="${n2(o.size)}"></${tag}>
`;
}
var hexToSwift = (c) => {
  const mm = /^#?([0-9a-f]{6})$/i.exec(c);
  if (!mm) return "Color.white";
  const v = parseInt(mm[1], 16);
  const f = (x) => (Math.round(x / 255 * 1e3) / 1e3).toString();
  return `Color(red: ${f(v >> 16 & 255)}, green: ${f(v >> 8 & 255)}, blue: ${f(v & 255)})`;
};
var hex32 = (c) => "0x" + c.replace("#", "").toUpperCase();
function exportSwift(cfg, o, model) {
  const comp = pascal(o.name);
  const { model: m } = svgParts(cfg, {}, model);
  const animated = cfg.rhythm !== "none";
  const dots = m.lit.map((d) => `        Dot(x: ${n2(d.x)}, y: ${n2(d.y)}, p: ${d.p}, m: ${d.m}${d.fill ? `, c: ${hex32(d.fill)}` : ""})`).join(",\n");
  const kfs = (animated ? m.stops : [{ t: 0, o: 1, s: 1 }, { t: 1, o: 1, s: 1 }]).map((s) => `        (t: ${n2(s.t)}, o: ${n2(s.o)}, s: ${n2(s.s)})`).join(",\n");
  let easeBody;
  if (cfg.easing === "linear" || !animated) easeBody = "        return x";
  else if (cfg.easing === "steps") easeBody = "        return floor(x * 3) / 3";
  else {
    const [x1, y1, x2, y2] = EASING_BEZIER[cfg.easing];
    easeBody = `        let x1: Double = ${x1}, y1: Double = ${y1}, x2: Double = ${x2}, y2: Double = ${y2}
        func bez(_ t: Double, _ a: Double, _ b: Double) -> Double {
            let u = 1 - t
            return 3 * u * u * t * a + 3 * u * t * t * b + t * t * t
        }
        var lo = 0.0, hi = 1.0, t = x
        for _ in 0..<24 {
            t = (lo + hi) / 2
            if bez(t, x1, x2) < x { lo = t } else { hi = t }
        }
        return bez(t, y1, y2)`;
  }
  const shapeFn = (() => {
    switch (cfg.dotShape) {
      case "square":
        return `Path(CGRect(x: x, y: y, width: s, height: s))`;
      case "rounded":
        return `Path(roundedRect: CGRect(x: x, y: y, width: s, height: s), cornerRadius: s * 0.28)`;
      case "round":
        return `Path(ellipseIn: CGRect(x: x, y: y, width: s, height: s))`;
      case "diamond":
        return `var p = Path()
        p.move(to: CGPoint(x: x + s / 2, y: y))
        p.addLine(to: CGPoint(x: x + s, y: y + s / 2))
        p.addLine(to: CGPoint(x: x + s / 2, y: y + s))
        p.addLine(to: CGPoint(x: x, y: y + s / 2))
        p.closeSubpath()
        return p`;
    }
  })();
  const shapeBody = cfg.dotShape === "diamond" ? `        ${shapeFn}` : `        return ${shapeFn}`;
  const glow = n2(cfg.glow * cfg.dotSize * 0.45);
  return `import SwiftUI

/// ${o.name} \u2014 animated dot-matrix view generated with pixel-lab.
/// Drop it anywhere: \`${comp}(size: ${n2(o.size)})\`
struct ${comp}: View {
    var size: CGFloat = ${n2(o.size)}
    var color: Color = ${hexToSwift(cfg.colors[0])}
    var offColor: Color = ${hexToSwift(cfg.colorOff)}
    /// Seconds per loop.
    var duration: Double = ${n2(cfg.duration)}

    @Environment(\\.accessibilityReduceMotion) private var reduceMotion

    private struct Dot {
        let x: Double, y: Double, p: Double, m: Double
        var c: UInt32? = nil
    }

    // View-box geometry (units match the SVG export).
    private static let viewW: Double = ${n2(m.viewW)}
    private static let viewH: Double = ${n2(m.viewH)}
    private static let dotSize: Double = ${n2(m.dotSize)}
    private static let cell: Double = ${n2(m.cell)}
    private static let pad: Double = ${n2(m.padPx)}
    private static let cols: Int = ${cfg.cols}
    private static let rows: Int = ${cfg.rows}
    private static let glow: Double = ${glow}

    // x, y = top-left of each lit dot; p = phase (0\u20131); m = duration multiplier.
    private static let dots: [Dot] = [
${dots}
    ]

    // Keyframes: t = time (0\u20131), o = opacity, s = scale (about the dot centre).
    private static let keyframes: [(t: Double, o: Double, s: Double)] = [
${kfs}
    ]

    private static func ease(_ x: Double) -> Double {
${easeBody}
    }

    private static func sample(_ u: Double) -> (o: Double, s: Double) {
        var i = 0
        while i < keyframes.count - 2 && u >= keyframes[i + 1].t { i += 1 }
        let a = keyframes[i], b = keyframes[i + 1]
        let e = ease((u - a.t) / (b.t - a.t))
        return (a.o + (b.o - a.o) * e, a.s + (b.s - a.s) * e)
    }

    private static func rgb(_ v: UInt32) -> Color {
        Color(red: Double((v >> 16) & 255) / 255, green: Double((v >> 8) & 255) / 255, blue: Double(v & 255) / 255)
    }

    private static func shape(_ x: Double, _ y: Double, _ s: Double) -> Path {
${shapeBody}
    }

    /// Draws every lit dot at time t. Dots only change opacity and scale (about their own centre), so they never leave their grid cell.
    private func drawDots(_ ctx: inout GraphicsContext, t: Double) {
        for d in Self.dots {
            var u = t / (duration * d.m) - d.p
            u -= floor(u)
            let f = reduceMotion ? (o: 1.0, s: 1.0) : Self.sample(u)
            let s = Self.dotSize * f.s
            let x = d.x + (Self.dotSize - s) / 2
            let y = d.y + (Self.dotSize - s) / 2
            let c = d.c.map { Self.rgb($0) } ?? color
            ctx.fill(Self.shape(x, y, s), with: .color(c.opacity(f.o)))
        }
    }

    var body: some View {
        TimelineView(.animation(paused: reduceMotion)) { timeline in
            Canvas { ctx, canvasSize in
                let k = canvasSize.width / Self.viewW
                ctx.scaleBy(x: k, y: k)
                let t = timeline.date.timeIntervalSinceReferenceDate
${cfg.bg ? `                ctx.fill(Path(roundedRect: CGRect(x: 0, y: 0, width: Self.viewW, height: Self.viewH), cornerRadius: ${n2(cfg.bgRadius * m.cell)}), with: .color(${hexToSwift(cfg.colorBg)}))
` : ""}${cfg.showOff ? `                for gy in 0..<Self.rows {
                    for gx in 0..<Self.cols {
                        let x = Self.pad + Double(gx) * Self.cell
                        let y = Self.pad + Double(gy) * Self.cell
                        ctx.fill(Self.shape(x, y, Self.dotSize), with: .color(offColor.opacity(${n2(cfg.offOpacity)})))
                    }
                }
` : ""}${cfg.glow > 0 ? `                ctx.drawLayer { layer in
                    layer.addFilter(.blur(radius: Self.glow * k))
                    drawDots(&layer, t: t)
                    drawDots(&layer, t: t)
                }
` : ""}                drawDots(&ctx, t: t)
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
function exportCode(format, cfg, o) {
  switch (format) {
    case "react":
      return exportReact(cfg, o);
    case "svg":
      return exportSvg(cfg, o);
    case "html":
      return exportHtml(cfg, o);
    case "swift":
      return exportSwift(cfg, o);
  }
}
var FORMAT_META = {
  react: { label: "React", ext: "tsx", mime: "text/plain", file: (n3) => `${pascal(n3)}.tsx` },
  svg: { label: "SVG + CSS", ext: "svg", mime: "image/svg+xml", file: (n3) => `${kebab(n3)}.svg` },
  html: { label: "HTML", ext: "html", mime: "text/html", file: (n3) => `${kebab(n3)}.html` },
  swift: { label: "SwiftUI", ext: "swift", mime: "text/plain", file: (n3) => `${pascal(n3)}.swift` }
};

// ../app/src/lib/pixel/presets.ts
var BASE = {
  kind: "loader",
  art: "ring",
  cols: 9,
  rows: 9,
  dotShape: "round",
  dotSize: 6,
  gap: 2,
  colors: ["#ffffff"],
  colorMap: "motion",
  colorOff: "#2a2a33",
  offOpacity: 1,
  showOff: true,
  bg: true,
  colorBg: "#0b0b10",
  bgRadius: 1.5,
  padding: 1,
  glow: 0.5,
  weight: 1,
  density: 0.5,
  scale: 2,
  flipX: false,
  flipY: false,
  invert: false,
  rhythm: "orbit",
  duration: 1.5,
  easing: "ease-in-out",
  stagger: 1,
  direction: "cw",
  floor: 0.05,
  seed: 7,
  size: 24
};
var withRhythm = (c, r) => {
  const d = RHYTHM_BY_ID[r];
  return { rhythm: r, direction: d.defaultDirection, stagger: d.defaultStagger, duration: d.defaultDuration, ...c };
};
var L = (id, name, art, rhythm, c) => ({
  id,
  name,
  config: { kind: "loader", art, ...withRhythm(c, rhythm) }
});
var LOADER_PRESETS = [
  L("orbit", "Orbit", "ring", "orbit", { colors: ["#ff5a1f", "#ff9d3d", "#ffe3b3"], colorOff: "#3a2412", colorBg: "#120b05", glow: 0.7, duration: 1.4 }),
  L("halo", "Halo", "ring", "orbit", { colors: ["#3f6fe0", "#8cc0ff"], colorOff: "#16233a", colorBg: "#060a12", direction: "ccw", duration: 2, glow: 0.8, weight: 1 }),
  L("sparkle", "Sparkle", "block", "sparkle", { colors: ["#ff5a52"], colorOff: "#3a1412", colorBg: "#12070a", glow: 0.7, duration: 2.2, seed: 11 }),
  L("seek", "Corner scan", "corner", "scan", { colors: ["#5aa2ff"], colorOff: "#14233f", colorBg: "#060913", direction: "diagonal", duration: 1.3 }),
  L("sonar", "Sonar", "target", "ripple", { colors: ["#ffb347"], colorOff: "#3a2a12", colorBg: "#120d05", duration: 1.8, glow: 0.8 }),
  L("smile", "Smile", "smile", "scan", { colors: ["#c4a8ff"], colorOff: "#241a44", colorBg: "#0a0714", duration: 1.5, stagger: 1, floor: 0.3 }),
  L("arrow", "Seek", "arrow-right", "scan", { colors: ["#ffb04a"], colorOff: "#3a2a12", colorBg: "#120d05", duration: 1.2, glow: 0.8, weight: 2 }),
  L("typing", "Typing", "row", "wave", { colors: ["#ffffff"], colorOff: "#2a2a33", cols: 9, rows: 5, duration: 1.2, stagger: 0.7 }),
  L("heartbeat", "Heartbeat", "heart", "pulse", { colors: ["#ff4d7a", "#ffa27a"], colorOff: "#3a1520", colorBg: "#12060a", duration: 1.3, glow: 0.8 }),
  L("equalizer", "Equalizer", "bars", "wave", { colors: ["#5eead4"], colorOff: "#10302c", colorBg: "#05100f", duration: 1, glow: 0.6, stagger: 0.8, dotShape: "rounded" }),
  L("spokes", "Spokes", "spokes", "orbit", { colors: ["#a78bfa"], colorOff: "#21173f", colorBg: "#08050f", duration: 1.8, glow: 0.8 }),
  L("breathe", "Breathe", "disc", "breathe", { colors: ["#9e77ed"], colorOff: "#241a44", colorBg: "#0a0714", duration: 2.8, stagger: 0.5, glow: 0.8 }),
  L("rain", "Rain", "grid", "scan", { colors: ["#7f56d9", "#c4a8ff"], colorOff: "#1e1636", colorBg: "#08050f", direction: "down", duration: 1.6, glow: 0.8, dotShape: "square", gap: 1.5 }),
  L("type", "Typewriter", "block", "typewriter", { colors: ["#ffffff"], colorOff: "#2a2a33", dotShape: "rounded", duration: 3.2, glow: 0.3 })
];
var ICON_DEFAULTS = {
  kind: "icon",
  art: "arrow-right",
  cols: 9,
  rows: 9,
  dotShape: "rounded",
  dotSize: 5,
  gap: 1,
  colors: ["#7f56d9"],
  colorOff: "#98a2b3",
  offOpacity: 0.28,
  colorBg: "#ffffff",
  bg: false,
  bgRadius: 1.5,
  padding: 0,
  glow: 0,
  weight: 1,
  ...withRhythm({}, "breathe"),
  duration: 2,
  stagger: 0.5,
  floor: 0.35
};
var PATTERN_DEFAULTS = {
  kind: "pattern",
  art: "checker",
  cols: 24,
  rows: 24,
  dotShape: "square",
  dotSize: 4,
  gap: 1,
  colors: ["#7f56d9"],
  colorOff: "#98a2b3",
  offOpacity: 0.22,
  colorBg: "#ffffff",
  bg: false,
  padding: 0,
  glow: 0,
  weight: 1,
  scale: 2,
  density: 0.5,
  ...withRhythm({}, "wave"),
  direction: "diagonal",
  duration: 3,
  stagger: 1,
  floor: 0.25
};
function kindDefaults(kind) {
  if (kind === "icon") return { ...BASE, ...ICON_DEFAULTS };
  if (kind === "pattern") return { ...BASE, ...PATTERN_DEFAULTS };
  return { ...BASE, ...LOADER_PRESETS[0].config };
}
function applyLoaderPreset(p) {
  return { ...BASE, ...p.config };
}
function clampConfig(c) {
  const cl = (v, a, b) => Math.min(b, Math.max(a, v));
  return {
    ...c,
    cols: Math.round(cl(c.cols, 3, 48)),
    rows: Math.round(cl(c.rows, 3, 48)),
    dotSize: cl(c.dotSize, 1, 16),
    gap: cl(c.gap, 0, 12),
    duration: cl(c.duration, 0.2, 10),
    stagger: cl(c.stagger, 0, 1),
    floor: cl(c.floor, 0, 1),
    glow: cl(c.glow, 0, 1.5),
    offOpacity: cl(c.offOpacity, 0, 1),
    weight: cl(c.weight, 1, 4),
    density: cl(c.density, 0, 1),
    scale: Math.round(cl(c.scale, 1, 8)),
    size: Math.round(cl(c.size, 8, 512)),
    colors: (c.colors?.length ? c.colors : ["#ffffff"]).slice(0, 3)
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ARTS,
  ART_BY_ID,
  BASE,
  DIRECTIONS,
  EASING_BEZIER,
  EASING_CSS,
  FORMAT_META,
  ICON_DEFAULTS,
  LOADER_PRESETS,
  PATTERN_DEFAULTS,
  RHYTHMS,
  RHYTHM_BY_ID,
  applyLoaderPreset,
  artsOfKind,
  buildMask,
  buildModel,
  clampConfig,
  configId,
  dotElement,
  dotPathD,
  exportCode,
  exportHtml,
  exportReact,
  exportSvg,
  exportSwift,
  floorStops,
  kebab,
  keyframesCss,
  kindDefaults,
  mixHex,
  paletteAt,
  pascal,
  renderSvg,
  round,
  svgDataUri,
  svgParts
});

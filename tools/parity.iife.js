var PX = (() => {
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

  // parity-entry.ts
  var parity_entry_exports = {};
  __export(parity_entry_exports, {
    buildModel: () => buildModel,
    buildScene: () => buildScene,
    drawScene: () => drawScene,
    groupOpacity: () => groupOpacity,
    renderSvg: () => renderSvg
  });

  // ../app/src/lib/pixel/rand.ts
  function hash(seed, a, b = 0) {
    let h = seed * 374761393 + a * 668265263 + b * 2147483647 | 0;
    h = Math.imul(h ^ h >>> 13, 1274126177);
    h = h ^ h >>> 16;
    return (h >>> 0) % 1e5 / 1e5;
  }

  // ../app/src/lib/pixel/arts.ts
  var geo = (c) => {
    const S = Math.min(c.cols, c.rows);
    const margin = S >= 9 ? 1 : 0.5;
    return { cols: c.cols, rows: c.rows, cx: c.cols / 2, cy: c.rows / 2, half: S / 2 - margin, w: c.weight };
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
  var chevron = (q) => ({ lines: [rot([[-0.75, -0.75], [0.75, 0], [-0.75, 0.75]], q)] });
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
  var shallowHeartNotch = (mask, cols, rows) => {
    const out = mask.slice();
    let top = -1;
    for (let y2 = 0; y2 < rows; y2++) {
      if (out.slice(y2 * cols, (y2 + 1) * cols).some(Boolean)) {
        top = y2;
        break;
      }
    }
    const y = top + 1;
    if (top < 0 || y >= rows) return out;
    const centers = cols % 2 === 0 ? [Math.floor(cols / 2) - 1, Math.floor(cols / 2)] : [Math.floor(cols / 2)];
    for (const x of centers) {
      if (!out[y * cols + x] && x > 0 && out[y * cols + x - 1] && x < cols - 1 && out[y * cols + x + 1]) {
        out[y * cols + x] = true;
      }
    }
    return out;
  };
  var icons = Object.keys(iconPrims).map((id) => ({
    id,
    label: iconLabels[id],
    kind: "icon",
    params: ["weight"],
    mask: (c) => {
      const m = raster(c, iconPrims[id]);
      return id === "heart" ? shallowHeartNotch(m, c.cols, c.rows) : m;
    }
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
      prim: () => ({}),
      // Canonical 9×9: eyes at (2,2)/(6,2), mouth a U with corners at the same height.
      // Scaled to any grid, then mirrored so the face stays left-right symmetric.
      mask: (c) => {
        const { cols, rows } = c;
        const out = new Array(cols * rows).fill(false);
        const set = (x, y) => {
          const xi = Math.round(x), yi = Math.round(y);
          if (xi >= 0 && xi < cols && yi >= 0 && yi < rows) out[yi * cols + xi] = true;
        };
        const canon = [[2, 2], [6, 2], [1, 5], [2, 6], [3, 7], [4, 7], [5, 7], [6, 6], [7, 5]];
        for (const [cx, cy] of canon) set(cx * (cols - 1) / 8, cy * (rows - 1) / 8);
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            const a = y * cols + x, b = y * cols + (cols - 1 - x);
            out[a] = out[b] = out[a] || out[b];
          }
        }
        return out;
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
    row: {
      label: "Typing",
      prim: () => ({ discs: [{ c: [-0.62, 0], r: 0.18 }, { c: [0, 0], r: 0.18 }, { c: [0.62, 0], r: 0.18 }] }),
      // Three dots centered on a square grid (9×9 → row 4, columns 2/4/6), so Typing is no longer a wide 9×5 strip.
      mask: (c) => {
        const { cols, rows } = c;
        const out = new Array(cols * rows).fill(false);
        const y = Math.floor(rows / 2);
        const mid = Math.floor(cols / 2);
        const span = Math.max(1, Math.round((cols - 1) / 4));
        for (const x of [mid - span, mid, mid + span]) {
          if (x >= 0 && x < cols) out[y * cols + x] = true;
        }
        return out;
      }
    },
    bars: {
      label: "Bars",
      prim: () => ({}),
      mask: (c) => {
        const out = new Array(c.cols * c.rows).fill(false);
        for (let x = 0; x < c.cols; x += 2)
          for (let y = 0; y < c.rows; y++) out[y * c.cols + x] = true;
        return out;
      }
    },
    grid: { label: "Grid", prim: () => ({}), mask: (c) => new Array(c.cols * c.rows).fill(true) },
    bullseye: {
      label: "Bullseye",
      prim: (g) => ({
        discs: [{ c: [0, 0], r: 0.2 }],
        rings: [
          { c: [0, 0], r: 0.55 },
          { c: [0, 0], r: ringR(g) }
        ]
      })
    },
    ecg: {
      label: "Monitor",
      prim: () => ({
        // Hospital ECG: baseline with a QRS blip. Scales with the grid.
        lines: [[[-1, 0.08], [-0.42, 0.08], [-0.28, -0.72], [-0.08, 0.95], [0.14, -0.08], [0.32, 0.08], [1, 0.08]]]
      })
    },
    helix: {
      label: "DNA",
      prim: () => {
        const left = [];
        const right = [];
        for (let i = 0; i <= 32; i++) {
          const t = i / 32;
          const y = t * 2 - 1;
          const a = Math.sin(t * Math.PI * 2) * 0.78;
          left.push([a, y]);
          right.push([-a, y]);
        }
        return { lines: [left, right] };
      }
    },
    arcs: {
      label: "Arcs",
      prim: (g) => {
        const r = ringR(g);
        const left = [];
        const right = [];
        const span = Math.PI * 0.58;
        for (let i = 0; i <= 20; i++) {
          const t = i / 20;
          const aL = Math.PI - span + 2 * span * t;
          const aR = -span + 2 * span * t;
          left.push([Math.cos(aL) * r, Math.sin(aL) * r]);
          right.push([Math.cos(aR) * r, Math.sin(aR) * r]);
        }
        return { lines: [left, right], discs: [{ c: [0, 0], r: 0.2 }] };
      }
    },
    triangle: {
      label: "Triangle",
      prim: (g) => {
        const r = ringR(g);
        const top = [0, -r];
        const br = [r * 0.95, r];
        const bl = [-r * 0.95, r];
        return { lines: [[top, br, bl, top]] };
      }
    }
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
  var mod = (a, n2) => (a % n2 + n2) % n2;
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

  // ../app/src/lib/pixel/rhythms.ts
  var RHYTHMS = [
    // Smooth sine-like breathing.
    { id: "breathe", label: "Breathe", defaultDirection: "outward", defaultStagger: 0.25, defaultDuration: 2.8, pts: [[0, 0], [0.5, 1], [1, 0]] },
    // "lub-dub" heartbeat: two soft beats, then rest.
    { id: "pulse", label: "Pulse", defaultDirection: "outward", defaultStagger: 0, defaultDuration: 1.4, pts: [[0, 0.1], [0.1, 1], [0.24, 0.3], [0.36, 0.8], [0.6, 0.08], [1, 0.1]] },
    // One soft bump travelling through the grid.
    { id: "wave", label: "Wave", defaultDirection: "right", defaultStagger: 0.7, defaultDuration: 1.4, pts: [[0, 0.05], [0.3, 1], [0.75, 0.05], [1, 0.05]] },
    // Bright head, fading tail.
    { id: "scan", label: "Scan", defaultDirection: "right", defaultStagger: 1, defaultDuration: 1.6, pts: [[0, 0], [0.05, 1], [0.16, 0.6], [0.32, 0.26], [0.52, 0.07], [0.75, 0.01], [1, 0]] },
    // Same head/tail idea with a longer tail (rings, spokes).
    { id: "orbit", label: "Orbit", defaultDirection: "cw", defaultStagger: 1, defaultDuration: 1.5, pts: [[0, 0], [0.04, 1], [0.12, 0.78], [0.3, 0.38], [0.5, 0.13], [0.75, 0.02], [1, 0]] },
    // Expanding ring that rings out.
    { id: "ripple", label: "Ripple", defaultDirection: "outward", defaultStagger: 1, defaultDuration: 1.8, pts: [[0, 0], [0.1, 1], [0.28, 0.42], [0.55, 0.06], [1, 0]] },
    // Short glints at random times.
    { id: "sparkle", label: "Sparkle", defaultDirection: "right", defaultStagger: 1, defaultDuration: 2.2, pts: [[0, 0], [0.07, 1], [0.2, 0.3], [0.4, 0.03], [1, 0]] },
    // Appear in order, hold, then fade out in order.
    { id: "typewriter", label: "Typewriter", defaultDirection: "right", defaultStagger: 1, defaultDuration: 3, pts: [[0, 0], [0.04, 1], [0.6, 1], [0.76, 0], [1, 0]] },
    // Each column is a vertical bar: height rises and falls (see meterLevel / meterStops). pts unused for baking.
    { id: "meter", label: "Meter", defaultDirection: "up", defaultStagger: 1, defaultDuration: 1.6, pts: [[0, 0.08], [0.18, 1], [0.4, 0.15], [0.55, 0.55], [0.75, 0.1], [0.82, 0.8], [1, 0.08]] },
    // Icons only: the bitmap steps into frame, holds, then steps out the far side. pts unused; see flyoutStops.
    { id: "flyout", label: "Fly out", defaultDirection: "right", defaultStagger: 0, defaultDuration: 2.4, pts: [[0, 0], [0.35, 1], [0.65, 1], [1, 0]] }
  ];
  var FLYOUT_ENTER = 0.35;
  var FLYOUT_HOLD = 0.3;
  var FLYOUT_EXIT = 0.35;
  var RHYTHM_BY_ID = Object.fromEntries(RHYTHMS.map((r) => [r.id, r]));
  var SAMPLES = 32;
  function pchip(pts) {
    const n2 = pts.length;
    const h = [];
    const d = [];
    for (let i = 0; i < n2 - 1; i++) {
      h.push(pts[i + 1][0] - pts[i][0]);
      d.push((pts[i + 1][1] - pts[i][1]) / h[i]);
    }
    const m = new Array(n2).fill(0);
    for (let i = 1; i < n2 - 1; i++) {
      if (d[i - 1] * d[i] <= 0) m[i] = 0;
      else {
        const w1 = 2 * h[i] + h[i - 1];
        const w2 = h[i] + 2 * h[i - 1];
        m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
      }
    }
    return (u) => {
      let i = 0;
      while (i < n2 - 2 && u > pts[i + 1][0]) i++;
      const t = (u - pts[i][0]) / h[i];
      const t2 = t * t;
      const t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * pts[i][1] + (t3 - 2 * t2 + t) * h[i] * m[i] + (-2 * t3 + 3 * t2) * pts[i + 1][1] + (t3 - t2) * h[i] * m[i + 1];
    };
  }
  var r3 = (v) => Math.round(v * 1e3) / 1e3;
  function sampleStops(pts, easing) {
    if (easing === "linear") return pts.map(([t, o]) => ({ t, o }));
    const f = pchip(pts);
    const us = new Set(pts.map((p) => p[0]));
    for (let i = 0; i <= SAMPLES; i++) us.add(r3(i / SAMPLES));
    const sorted = [...us].sort((a, b) => a - b);
    return sorted.map((t) => {
      let o = Math.min(1, Math.max(0, f(t)));
      if (easing === "steps") o = Math.round(o * 3) / 3;
      return { t, o: r3(o) };
    });
  }
  var EASING_CSS = {
    smooth: "linear",
    linear: "linear",
    steps: "step-end"
  };
  function meterLevel(u, variant) {
    const t = (u % 1 + 1) % 1;
    const pulse = (center, width, height) => {
      let d = Math.abs(t - center);
      if (d > 0.5) d = 1 - d;
      const x = d / width;
      if (x >= 1) return 0;
      return height * (0.5 + 0.5 * Math.cos(Math.PI * x));
    };
    const floor = 0.06;
    const v = variant & 1;
    const raw = v === 0 ? Math.max(pulse(0.18, 0.16, 0.94), pulse(0.55, 0.14, 0.55), pulse(0.82, 0.12, 0.78)) : Math.max(pulse(0.08, 0.13, 0.62), pulse(0.38, 0.15, 0.95), pulse(0.72, 0.13, 0.48));
    return floor + (1 - floor) * raw;
  }
  function meterBrightness(u, bottom, top, variant) {
    const L = meterLevel(u, variant);
    const span = Math.max(1e-6, top - bottom);
    return Math.min(1, Math.max(0, (L - bottom) / span));
  }
  function meterStops(bottom, top, variant, easing, floor) {
    const us = [];
    for (let i = 0; i <= SAMPLES; i++) us.push(r3(i / SAMPLES));
    let stops = us.map((t) => {
      let o = meterBrightness(t, bottom, top, variant);
      if (easing === "steps") o = Math.round(o * 3) / 3;
      return { t, o: r3(o) };
    });
    if (easing === "linear") {
    }
    const out = stops.map((s) => ({ t: s.t, o: r3(floor + (1 - floor) * s.o) }));
    if (out.length) out[out.length - 1] = { t: 1, o: out[0].o };
    return out;
  }
  function easeUnit(t, easing) {
    const x = Math.min(1, Math.max(0, t));
    if (easing === "linear") return x;
    if (easing === "steps") return Math.round(x * 3) / 3;
    return x * x * (3 - 2 * x);
  }
  function flyoutOffset(u, travel, easing) {
    const t = (u % 1 + 1) % 1;
    if (t < FLYOUT_ENTER) return Math.round(-travel + easeUnit(t / FLYOUT_ENTER, easing) * travel);
    if (t < FLYOUT_ENTER + FLYOUT_HOLD) return 0;
    return Math.round(easeUnit((t - FLYOUT_ENTER - FLYOUT_HOLD) / FLYOUT_EXIT, easing) * travel);
  }
  function flyoutShift(direction, offset) {
    switch (direction) {
      case "left":
        return { dx: -offset, dy: 0 };
      case "down":
        return { dx: 0, dy: offset };
      case "up":
        return { dx: 0, dy: -offset };
      default:
        return { dx: offset, dy: 0 };
    }
  }
  var FLYOUT_HOLD_U = FLYOUT_ENTER + FLYOUT_HOLD / 2;
  function flyoutStops(occupied, travel, easing, floor) {
    const times = /* @__PURE__ */ new Set([0, 1, FLYOUT_ENTER, r3(FLYOUT_ENTER + FLYOUT_HOLD)]);
    for (let i = 0; i <= 160; i++) times.add(r3(i / 160));
    const samples = [...times].sort((a, b) => a - b).map((t) => ({ t, on: occupied(flyoutOffset(t, travel, easing)) }));
    const raw = [];
    for (let i = 0; i < samples.length; i++) {
      const s = samples[i];
      const prev = samples[i - 1];
      if (!prev || prev.on !== s.on) {
        if (prev && s.t - prev.t > 8e-4) raw.push({ t: r3(Math.max(0, s.t - 1e-3)), o: prev.on ? 1 : 0 });
        raw.push({ t: s.t, o: s.on ? 1 : 0 });
      }
    }
    if (!raw.length || raw[0].t !== 0) raw.unshift({ t: 0, o: 0 });
    if (raw[raw.length - 1].t !== 1) raw.push({ t: 1, o: samples[samples.length - 1]?.on ? 1 : 0 });
    raw[0] = { t: 0, o: 0 };
    raw[raw.length - 1] = { t: 1, o: 0 };
    void floor;
    return raw.map((s) => ({ t: s.t, o: s.o ? 1 : 0 }));
  }

  // ../app/src/lib/pixel/model.ts
  var round = (n2, d = 2) => {
    const f = 10 ** d;
    return Math.round(n2 * f) / f;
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
    return stops.map((s) => ({ t: s.t, o: round(floor + (1 - floor) * s.o, 3) }));
  }
  var glowAmount = (cfg) => cfg.glowOn ? cfg.glow : 0;
  function denseRank(vals, tol) {
    const idx = vals.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v);
    const rank = new Array(vals.length).fill(0);
    let level = -1;
    let anchor = -Infinity;
    for (const e of idx) {
      if (e.v - anchor > tol) {
        level++;
        anchor = e.v;
      }
      rank[e.i] = level;
    }
    return { rank, levels: level + 1 };
  }
  function buildModel(cfg) {
    const { cols, rows } = cfg;
    const cell = cfg.dotSize + cfg.gap;
    const inset = cfg.gap / 2;
    const reach = cfg.glow * cfg.dotSize * 1.15;
    const padCells = Math.max(cfg.padding, Math.ceil(reach / cell * 2) / 2);
    const cellsX = cols + padCells * 2;
    const cellsY = rows + padCells * 2;
    const padPx = padCells * cell;
    const viewW = round(cellsX * cell);
    const viewH = round(cellsY * cell);
    const mask = buildMask(cfg);
    const all = [];
    const litCells = [];
    for (let gy = 0; gy < rows; gy++) {
      for (let gx = 0; gx < cols; gx++) {
        const x = round(padPx + gx * cell + inset, 3);
        const y = round(padPx + gy * cell + inset, 3);
        all.push({ x, y });
        if (mask[gy * cols + gx]) litCells.push({ cx: gx + 0.5, cy: gy + 0.5, gx, gy, x, y });
      }
    }
    const flyout = cfg.rhythm === "flyout";
    const flyoutTravel = flyout && (cfg.direction === "up" || cfg.direction === "down") ? rows : cols;
    if (flyout) {
      const ever = [];
      for (const c of all.map((cell2, i) => {
        const gx = i % cols;
        const gy = Math.floor(i / cols);
        return { cx: gx + 0.5, cy: gy + 0.5, gx, gy, x: cell2.x, y: cell2.y };
      })) {
        let hit = false;
        for (let off2 = -flyoutTravel; off2 <= flyoutTravel && !hit; off2++) {
          const { dx, dy } = flyoutShift(cfg.direction, off2);
          const sx = c.gx - dx;
          const sy = c.gy - dy;
          if (sx >= 0 && sy >= 0 && sx < cols && sy < rows && mask[sy * cols + sx]) hit = true;
        }
        if (hit) ever.push(c);
      }
      litCells.length = 0;
      litCells.push(...ever);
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
    const rectangularPerimeterOrder = (cells) => {
      if (cells.length < 4) return null;
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const c of cells) {
        if (c.gx < minX) minX = c.gx;
        if (c.gx > maxX) maxX = c.gx;
        if (c.gy < minY) minY = c.gy;
        if (c.gy > maxY) maxY = c.gy;
      }
      if (maxX - minX < 1 || maxY - minY < 1) return null;
      for (const c of cells) {
        if (c.gx !== minX && c.gx !== maxX && c.gy !== minY && c.gy !== maxY) return null;
      }
      const path = [];
      for (let x = minX; x < maxX; x++) path.push(`${x},${minY}`);
      for (let y = minY; y < maxY; y++) path.push(`${maxX},${y}`);
      for (let x = maxX; x > minX; x--) path.push(`${x},${maxY}`);
      for (let y = maxY; y > minY; y--) path.push(`${minX},${y}`);
      const index = new Map(path.map((k, i) => [k, i]));
      const order2 = [];
      for (const c of cells) {
        const i = index.get(`${c.gx},${c.gy}`);
        if (i == null) return null;
        order2.push(i);
      }
      return order2;
    };
    let raw = litCells.map(() => 0);
    let phases = litCells.map(() => 0);
    const angular = cfg.direction === "cw" || cfg.direction === "ccw";
    if (litCells.length) {
      if (cfg.rhythm === "typewriter" && !angular && !["diagonal", "outward", "inward"].includes(cfg.direction)) {
        const order2 = litCells.map((c, i) => ({ i, c }));
        const rowMajor = cfg.direction === "right" || cfg.direction === "left";
        order2.sort((a, b) => rowMajor ? a.c.cy - b.c.cy || a.c.cx - b.c.cx : a.c.cx - b.c.cx || a.c.cy - b.c.cy);
        if (cfg.direction === "left" || cfg.direction === "up") order2.reverse();
        order2.forEach((o, rank) => raw[o.i] = rank / Math.max(1, order2.length));
        phases = raw.map((r) => r * 0.9 * cfg.stagger);
      } else if (cfg.rhythm === "sparkle") {
        raw = litCells.map((c) => hash(cfg.seed, c.gx, c.gy));
        phases = raw.map((r) => r * cfg.stagger);
      } else if (cfg.rhythm === "meter") {
        const colsSeen = [];
        litCells.forEach((c) => {
          if (!colsSeen.includes(c.gx)) colsSeen.push(c.gx);
        });
        raw = litCells.map((c) => colsSeen.length <= 1 ? 0 : colsSeen.indexOf(c.gx) / (colsSeen.length - 1));
        phases = litCells.map((c) => hash(cfg.seed, c.gx, 3));
      } else {
        const peri = angular ? rectangularPerimeterOrder(litCells) : null;
        if (peri) {
          const max = Math.max(...peri);
          const ordered = cfg.direction === "ccw" ? peri.map((r) => max - r) : peri;
          const { rank, levels } = denseRank(ordered, 0.5);
          raw = rank.map((r) => r / Math.max(1, levels));
          phases = raw.map((r) => r * cfg.stagger);
        } else {
          const vals = litCells.map(scalar);
          const { rank, levels } = denseRank(vals, angular ? 0.012 : 1e-6);
          raw = rank.map((r) => angular ? r / Math.max(1, levels) : levels <= 1 ? 0 : r / (levels - 1));
          phases = raw.map((r) => r * cfg.stagger);
        }
      }
      if (cfg.art === "helix") {
        raw = litCells.map((c) => {
          const along = rows <= 1 ? 0 : c.gy / Math.max(1, rows - 1);
          const strand = c.cx < cols / 2 ? 0 : 0.5;
          return (along + strand) % 1;
        });
        phases = raw.map((r) => r * cfg.stagger);
      }
      if (cfg.rhythm === "none") phases = phases.map(() => 0);
    }
    const palette = cfg.colors.length ? cfg.colors : ["#ffffff"];
    const curves = [];
    const curveKeys = /* @__PURE__ */ new Map();
    const curveAt = (bottom, top, variant) => {
      const key = `${variant}|${bottom}|${top}`;
      let i = curveKeys.get(key);
      if (i == null) {
        i = curves.length;
        curveKeys.set(key, i);
        curves.push(meterStops(bottom, top, variant, cfg.easing, cfg.floor));
      }
      return i;
    };
    const lit = litCells.map((c, i) => {
      const d = { x: c.x, y: c.y, p: round((phases[i] % 1 + 1) % 1, 3), m: 1 };
      if (cfg.rhythm === "sparkle") d.m = 1;
      if (cfg.rhythm === "meter") {
        d.m = 1;
        d.p = round(hash(cfg.seed, c.gx, 3), 3);
        const variant = hash(cfg.seed + 9, c.gx, 2) < 0.5 ? 0 : 1;
        const bottom = (rows - 1 - c.gy) / rows;
        const top = (rows - c.gy) / rows;
        d.ci = curveAt(bottom, top, variant);
      }
      if (cfg.art === "arcs" && !flyout && cfg.rhythm !== "meter" && cfg.rhythm !== "none") {
        const mx2 = (cols - 1) / 2;
        const my2 = (rows - 1) / 2;
        if (Math.hypot(c.gx - mx2, c.gy - my2) < 0.85) {
          d.m = 1;
          d.p = 0;
          const key = "hold1";
          let hi = curveKeys.get(key);
          if (hi == null) {
            hi = curves.length;
            curveKeys.set(key, hi);
            curves.push([{ t: 0, o: 1 }, { t: 1, o: 1 }]);
          }
          d.ci = hi;
        }
      }
      if (flyout) {
        d.m = 1;
        d.p = 0;
        const occupied = (offset) => {
          const { dx, dy } = flyoutShift(cfg.direction, offset);
          const sx = c.gx - dx;
          const sy = c.gy - dy;
          return sx >= 0 && sy >= 0 && sx < cols && sy < rows && !!mask[sy * cols + sx];
        };
        let sig = "";
        for (let off2 = -flyoutTravel; off2 <= flyoutTravel; off2++) sig += occupied(off2) ? "1" : "0";
        const key = `fly|${sig}`;
        let i2 = curveKeys.get(key);
        if (i2 == null) {
          i2 = curves.length;
          curveKeys.set(key, i2);
          curves.push(flyoutStops(occupied, flyoutTravel, cfg.easing, cfg.floor));
        }
        d.ci = i2;
      }
      if (palette.length > 1) {
        const gridT = (c.cx / cols + c.cy / rows) / 2;
        if (cfg.colorMap === "scatter") d.fill = palette[Math.min(palette.length - 1, Math.floor(hash(cfg.seed + 23, c.gx, c.gy) * palette.length))];
        else if (cfg.colorMap === "grid" || cfg.rhythm === "none") d.fill = paletteAt(palette, gridT);
        else d.fill = paletteAt(palette, raw[i]);
      }
      return d;
    });
    const order = /* @__PURE__ */ new Map();
    lit.forEach((d) => {
      const k = `${d.p}|${d.m}|${d.fill ?? ""}|${d.ci ?? ""}`;
      if (!order.has(k)) order.set(k, order.size);
    });
    lit.sort((a, b) => order.get(`${a.p}|${a.m}|${a.fill ?? ""}|${a.ci ?? ""}`) - order.get(`${b.p}|${b.m}|${b.fill ?? ""}|${b.ci ?? ""}`));
    const def = RHYTHM_BY_ID[cfg.rhythm];
    const stops = cfg.rhythm === "meter" || flyout ? curves[0] ?? [] : def ? floorStops(sampleStops(def.pts, cfg.easing), cfg.floor) : [];
    const cornerR = cfg.dotShape === "rounded" ? round(cfg.dotSize * 0.28) : 0;
    const litKey = new Set(lit.map((d) => `${d.x},${d.y}`));
    const off = all.filter((c) => !litKey.has(`${c.x},${c.y}`));
    return { viewW, viewH, cell, padPx, inset, cellsX, cellsY, dotSize: cfg.dotSize, cornerR, lit, all, off, stops, curves, cfg };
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
  var lift = (o, floor) => floor >= 1 ? 0 : Math.max(0, Math.min(1, (o - floor) / (1 - floor)));
  var pct = (v) => `${round(v * 100, 1)}%`;
  var glowRadius = (cfg) => glowAmount(cfg) * cfg.dotSize * 0.45;
  var glowPeak = (cfg) => Math.min(1, 0.45 + glowAmount(cfg) * 0.5);
  function keyframesCssFromStops(m, stops, name) {
    const glow = glowAmount(m.cfg) > 0;
    const R = n(glowRadius(m.cfg));
    const frames = stops.map((s) => {
      const g = glow ? `;filter:drop-shadow(0 0 ${R}px color-mix(in srgb,var(--on) ${pct(lift(s.o, m.cfg.floor) * glowPeak(m.cfg))},transparent))` : "";
      return `${n(s.t * 100)}%{fill:color-mix(in srgb,var(--on) ${pct(s.o)},var(--off))${g}}`;
    }).join("");
    return `@keyframes ${name}{${frames}}`;
  }
  function litGroups(m) {
    const by = /* @__PURE__ */ new Map();
    for (const d of m.lit) {
      const k = `${d.p}|${d.m}|${d.fill ?? ""}|${d.ci ?? ""}`;
      let g = by.get(k);
      if (!g) by.set(k, g = { p: d.p, m: d.m, fill: d.fill, ci: d.ci, dots: [] });
      g.dots.push(d);
    }
    return [...by.values()];
  }
  var groupStyle = (g, id) => {
    let s = `--p:${g.p}`;
    if (g.m !== 1) s += `;--m:${g.m}`;
    if (g.fill) s += `;--on:${g.fill}`;
    if (id && g.ci != null) s += `;--k:${id}-k${g.ci}`;
    return s;
  };
  function svgParts(cfg, opts = {}, model) {
    const m = model ?? buildModel(cfg);
    const id = opts.id ?? configId(cfg);
    const animated = cfg.rhythm !== "none";
    const dur = `${n(cfg.duration)}s`;
    const css2 = [];
    const primary = cfg.colors[0] ?? "#ffffff";
    const on = opts.themeVars ? `var(--pixel-on,${primary})` : primary;
    const off = opts.themeVars ? `var(--pixel-off,${cfg.colorOff})` : cfg.colorOff;
    const offMix = !cfg.showOff ? "transparent" : cfg.offOpacity < 1 ? `color-mix(in srgb,${off} ${pct(cfg.offOpacity)},transparent)` : off;
    css2.push(`.${id}{--dur:${opts.themeVars ? `var(--pixel-duration,${dur})` : dur};--on:${on};--off:${offMix};overflow:visible}`);
    if (animated) {
      const frozen = typeof opts.freeze === "number";
      const shift = frozen ? ` - var(--dur)*var(--m,1)*${n(opts.freeze)}` : "";
      const ease = cfg.rhythm === "flyout" ? "step-end" : EASING_CSS[cfg.easing];
      css2.push(`.${id} .d{fill:var(--on);animation:var(--k,${id}-k0) var(--dur) ${ease} infinite;animation-duration:calc(var(--dur)*var(--m,1));animation-delay:calc((var(--p) - 1)*var(--dur)*var(--m,1)${shift})${frozen ? ";animation-play-state:paused" : ""}}`);
      if (m.curves.length) m.curves.forEach((stops, i) => css2.push(keyframesCssFromStops(m, stops, `${id}-k${i}`)));
      else css2.push(keyframesCssFromStops(m, m.stops, `${id}-k0`));
      if (opts.reducedMotion) css2.push(`@media (prefers-reduced-motion:reduce){.${id} .d{animation:none}}`);
    } else {
      css2.push(`.${id} .on{fill:var(--on)${glowAmount(cfg) > 0 ? `;filter:drop-shadow(0 0 ${n(glowRadius(cfg))}px color-mix(in srgb,var(--on) ${pct(glowPeak(cfg))},transparent))` : ""}}`);
    }
    const bgRect = cfg.bg ? `<rect width="${n(m.viewW)}" height="${n(m.viewH)}" rx="${n(cfg.bgRadius * m.cell)}" fill="${cfg.colorBg}"/>` : "";
    const offOpen = cfg.showOff && m.off.length ? `<g class="off" fill="${off}"${cfg.offOpacity < 1 ? ` fill-opacity="${n(cfg.offOpacity)}"` : ""}>` : "";
    const offCells = offOpen ? m.off.map((d) => dotElement(m, d, false)) : [];
    const lit = animated ? litGroups(m).map((g) => `<g class="d" style="${groupStyle(g, id)}">${g.dots.map((d) => dotElement(m, { x: d.x, y: d.y }, false)).join("")}</g>`) : m.lit.map((d) => dotElement(m, d, false));
    const litOpen = animated ? "" : `<g class="on">`;
    return { id, css: css2.join("\n"), viewBox: `0 0 ${n(m.viewW)} ${n(m.viewH)}`, bgRect, offOpen, offCells, litOpen, lit, model: m };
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
    const svg = [`<svg ${attrs.join(" ")}>`, `<style>`, p.css, `</style>`, p.bgRect, p.offOpen, ...p.offCells, p.offOpen ? `</g>` : "", p.litOpen, ...p.lit, p.litOpen ? `</g>` : ""].filter(Boolean).concat(`</svg>`).join("\n");
    return { svg, width: w, height: h, model: m };
  }

  // ../app/src/lib/pixel/canvas-scene.ts
  var rrect = (w, h, r) => `M${r} 0H${w - r}A${r} ${r} 0 0 1 ${w} ${r}V${h - r}A${r} ${r} 0 0 1 ${w - r} ${h}H${r}A${r} ${r} 0 0 1 0 ${h - r}V${r}A${r} ${r} 0 0 1 ${r} 0Z`;
  function buildScene(cfg, pxW) {
    const m = buildModel(cfg);
    const w = Math.max(1, Math.round(pxW));
    const scale = w / m.viewW;
    const h = Math.max(1, Math.round(m.viewH * scale));
    const primary = cfg.colors[0] ?? "#ffffff";
    const animated = cfg.rhythm !== "none";
    const by = /* @__PURE__ */ new Map();
    for (const d of m.lit) {
      const fill = d.fill ?? primary;
      const ci = d.ci ?? -1;
      const key = `${animated ? d.p : 0}|${animated ? d.m : 1}|${fill}|${ci}`;
      let g = by.get(key);
      if (!g) {
        const stops = ci >= 0 && m.curves[ci] ? m.curves[ci] : m.stops;
        by.set(key, g = { p: animated ? d.p : 0, m: animated ? d.m : 1, fill, on: rgb(fill), path: null, dots: [], stops });
      }
      g.dots.push({ cx: d.x + m.dotSize / 2, cy: d.y + m.dotSize / 2 });
    }
    const groups = [...by.values()];
    for (const g of groups) {
      g.path = new Path2D(dotPathD(m, g.dots.map((pt) => ({ x: pt.cx - m.dotSize / 2, y: pt.cy - m.dotSize / 2 }))));
    }
    const glowAmt = glowAmount(cfg);
    return {
      w,
      h,
      scale,
      model: m,
      groups,
      offPath: cfg.showOff && m.off.length ? new Path2D(dotPathD(m, m.off)) : null,
      bgPath: cfg.bg ? new Path2D(rrect(m.viewW, m.viewH, cfg.bgRadius * m.cell)) : null,
      glow: glowAmt > 0,
      glowBlur: glowRadius(cfg) * scale * 2,
      // canvas shadowBlur = 2 x the gaussian sigma
      glowPeak: glowPeak(cfg),
      offRgb: rgb(cfg.colorOff),
      offAlpha: cfg.showOff ? cfg.offOpacity : 0,
      dur: cfg.duration,
      animated,
      easing: cfg.easing
    };
  }
  var rgb = (c) => {
    const mm = /^#?([0-9a-f]{6})$/i.exec(c.trim());
    const v = mm ? parseInt(mm[1], 16) : 16777215;
    return [v >> 16 & 255, v >> 8 & 255, v & 255];
  };
  function blend(s, on, o) {
    const a = s.offAlpha + (1 - s.offAlpha) * o;
    const ch = (i) => {
      const premul = s.offRgb[i] * s.offAlpha + (on[i] - s.offRgb[i] * s.offAlpha) * o;
      return a > 0 ? premul / a : on[i];
    };
    return [ch(0), ch(1), ch(2), a];
  }
  function opacityAt(stops, easing, u, hold = false) {
    if (!stops.length) return 1;
    let i = 0;
    while (i < stops.length - 2 && u >= stops[i + 1].t) i++;
    const a = stops[i];
    const b = stops[i + 1] ?? a;
    if (hold || easing === "steps") return a.o;
    const span = b.t - a.t;
    return span <= 0 ? b.o : a.o + (b.o - a.o) * Math.min(1, Math.max(0, (u - a.t) / span));
  }
  function groupOpacity(s, g, T) {
    if (!s.animated) return 1;
    let u = T / (s.dur * g.m) - g.p;
    u -= Math.floor(u);
    const hold = s.model.cfg.rhythm === "flyout";
    return opacityAt(g.stops ?? s.model.stops, s.easing, u, hold);
  }
  var css = (c) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${c[3]})`;
  function drawScene(ctx, s, T) {
    const cfg = s.model.cfg;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.shadowBlur = 0;
    ctx.shadowColor = "transparent";
    ctx.clearRect(0, 0, s.w, s.h);
    ctx.setTransform(s.scale, 0, 0, s.scale, 0, 0);
    if (s.bgPath) {
      ctx.fillStyle = cfg.colorBg;
      ctx.fill(s.bgPath);
    }
    if (s.offPath) {
      ctx.fillStyle = css(blend(s, s.offRgb, 0));
      ctx.fill(s.offPath);
    }
    for (const g of s.groups) {
      const o = groupOpacity(s, g, T);
      const c = blend(s, g.on, o);
      if (s.glow) {
        const lift2 = Math.max(0, Math.min(1, (o - cfg.floor) / Math.max(1e-3, 1 - cfg.floor)));
        ctx.shadowBlur = s.glowBlur;
        ctx.shadowColor = `rgba(${g.on[0]},${g.on[1]},${g.on[2]},${(lift2 * s.glowPeak).toFixed(3)})`;
      }
      ctx.fillStyle = css(c);
      ctx.fill(g.path);
    }
    ctx.shadowBlur = 0;
    ctx.shadowColor = "transparent";
  }
  return __toCommonJS(parity_entry_exports);
})();

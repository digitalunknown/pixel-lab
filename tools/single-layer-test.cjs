// ONE layer of pixels. For every config, in WebKit and Chromium:
//  1. structure: the SVG export has exactly one shape per cell (rows*cols with "show off dots", else only the lit cells), every shape sits inside its
//     own cell, no two shapes overlap, and there is no separate glow / lit layer, filter element or per-dot stacking.
//  2. raster (SVG export AND the canvas renderer used by the main preview): over time, no pixel OUTSIDE a cell's own footprint changes
//     (glow off), and the colour at a lit cell's centre is exactly the off->on blend at that moment (nothing underneath showing through).
//  3. the React and SwiftUI exports emit each cell exactly once.
const pw = require("playwright-core"); const fs = require("fs"); const { PNG } = require("pngjs");
const L = require("./lib.cjs");
const src = fs.readFileSync(__dirname + "/parity.iife.js", "utf8");
const configs = [];
for (const p of L.LOADER_PRESETS) configs.push({ name: "loader-" + p.id, cfg: L.applyLoaderPreset(p) });
const icon = L.kindDefaults("icon"), pat = L.kindDefaults("pattern");
for (const shape of ["square", "rounded", "round", "diamond"]) for (const easing of ["smooth", "steps"]) configs.push({ name: `icon-heart-${shape}-${easing}`, cfg: { ...icon, art: "heart", dotShape: shape, easing, bg: true, colorBg: "#101018" } });
configs.push({ name: "pattern-noise-sparkle", cfg: { ...pat, art: "noise", rhythm: "sparkle", cols: 20, rows: 20 } });
configs.push({ name: "pattern-waves-typewriter", cfg: { ...pat, art: "waves", rhythm: "typewriter", direction: "down", cols: 20, rows: 14 } });
configs.push({ name: "palette3-orbit", cfg: { ...L.applyLoaderPreset(L.LOADER_PRESETS[0]), colors: ["#ff0044", "#ffee00", "#00ccff"], colorMap: "motion" } });
configs.push({ name: "palette3-scatter-offop", cfg: { ...pat, art: "checker", rhythm: "breathe", colors: ["#ff0044", "#ffee00", "#00ccff"], colorMap: "scatter", cols: 16, rows: 16, offOpacity: 0.4 } });
configs.push({ name: "rain-scan-9x9", cfg: L.applyLoaderPreset(L.LOADER_PRESETS.find((p) => p.id === "rain")) });
configs.push({ name: "no-off-dots", cfg: { ...L.applyLoaderPreset(L.LOADER_PRESETS[0]), showOff: false } });
configs.push({ name: "static-icon", cfg: { ...icon, art: "star", rhythm: "none" } });
for (const c of [...configs]) if (c.cfg.rhythm !== "none") configs.push({ name: c.name + "+glow", cfg: { ...c.cfg, glowOn: true, glow: 0.8 } });
const TS = [0, 0.21, 0.43, 0.66, 0.9, 1.15, 1.7];
let fails = 0, checks = 0; const bad = [];
const ok = (c, m) => { checks++; if (!c) { fails++; if (bad.length < 25) bad.push(m); } };
const decode = (b) => PNG.sync.read(b);
(async () => {
  for (const engine of ["webkit", "chromium"]) {
    const b = await pw[engine].launch(); const pg = await (await b.newContext({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 })).newPage();
    await pg.setContent(`<body style="margin:0;background:#808080"></body>`); await pg.addScriptTag({ content: src });
    for (const { name, cfg } of configs) {
      const glow = cfg.glowOn && cfg.glow > 0 && cfg.rhythm !== "none";
      const tag = `[${engine}] ${name}`;
      // ---- 1. structure ----
      const st = await pg.evaluate(({ cfg }) => {
        const model = PX.buildModel(cfg); const { svg } = PX.renderSvg(cfg, { xmlns: true, reducedMotion: false }, model);
        document.body.innerHTML = svg; const el = document.querySelector("svg");
        const shapes = [...el.querySelectorAll("rect,circle,polygon")].filter((s) => !(s.parentNode === el)); // direct-child rect = the background
        const boxes = shapes.map((s) => { const bb = s.getBBox(); return { x: bb.x, y: bb.y, w: bb.width, h: bb.height }; });
        const cell = model.cell, pad = model.padPx; const owner = new Map(); let outside = 0, dup = 0;
        boxes.forEach((bb) => { const gx = Math.floor((bb.x + bb.w / 2 - pad) / cell), gy = Math.floor((bb.y + bb.h / 2 - pad) / cell); const k = gx + "," + gy;
          if (owner.has(k)) dup++; owner.set(k, 1);
          if (bb.x < pad + gx * cell - 1e-3 || bb.y < pad + gy * cell - 1e-3 || bb.x + bb.w > pad + (gx + 1) * cell + 1e-3 || bb.y + bb.h > pad + (gy + 1) * cell + 1e-3) outside++; });
        let overlaps = 0; for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const a = boxes[i], c = boxes[j]; const ox = Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x), oy = Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y); if (ox > 1e-3 && oy > 1e-3) overlaps++; }
        return { shapes: shapes.length, lit: model.lit.length, off: model.off.length, cells: cfg.cols * cfg.rows, dup, outside, overlaps, filters: el.querySelectorAll("filter").length, glowLayers: el.querySelectorAll(".glow").length, animatedShapes: [...el.querySelectorAll("rect,circle,polygon")].filter((s) => s.style.animationName).length, hasOffClassLit: !!el.querySelector(".on rect, .on circle, .on polygon, .d ~ .off") };
      }, { cfg });
      const expected = cfg.showOff ? st.cells : st.lit;
      ok(st.lit + st.off === st.cells, `${tag}: lit(${st.lit}) + off(${st.off}) != rows*cols(${st.cells})`);
      ok(st.shapes === expected, `${tag}: ${st.shapes} cell shapes, expected ${expected}`);
      ok(st.dup === 0 && st.outside === 0 && st.overlaps === 0, `${tag}: dup=${st.dup} outsideCell=${st.outside} overlaps=${st.overlaps}`);
      ok(st.filters === 0 && st.glowLayers === 0, `${tag}: filters=${st.filters} glowLayers=${st.glowLayers} (must be 0: glow is never a separate layer)`);
      // ---- 3. exports emit each cell once ----
      const code = L.exportReact(cfg, { name: "T", size: 48, reducedMotion: true }); const sw = L.exportSwift(cfg, { name: "T", size: 48, reducedMotion: true });
      const reactCells = (code.match(/\[-?[\d.]+, -?[\d.]+(?:, "#[0-9a-f]{6}")?\]/gi) || []).length - (cfg.rhythm !== "none" ? 0 : 0);
      ok(reactCells === st.lit + (cfg.showOff ? st.off : 0), `${tag}: React export lists ${reactCells} cells, expected ${st.lit + (cfg.showOff ? st.off : 0)}`);
      const swiftLit = (sw.match(/Dot\(x:/g) || []).length, swiftOff = cfg.showOff ? (sw.match(/^\s+\(-?[\d.]+, -?[\d.]+\),?$/gm) || []).length : 0;
      ok(swiftLit === st.lit && swiftOff === (cfg.showOff ? st.off : 0), `${tag}: Swift lists lit=${swiftLit} off=${swiftOff}, expected ${st.lit}/${cfg.showOff ? st.off : 0}`);
      // ---- 2. raster ----
      const shots = { svg: [], canvas: [] }; let geom;
      for (const T of TS) {
        geom = await pg.evaluate(({ cfg, T }) => {
          const model = PX.buildModel(cfg); const half = Math.max(1, Math.round(260 / (model.cellsX * 2))); const pxW = half * model.cellsX * 2; const sc = PX.buildScene(cfg, pxW);
          document.body.innerHTML = '<div id=a style="position:absolute;left:0;top:0"></div><div id=b style="position:absolute;left:450px;top:0"></div>';
          const cv = document.createElement("canvas"); cv.width = sc.w; cv.height = sc.h; cv.style.cssText = `display:block;width:${sc.w}px;height:${sc.h}px`; document.getElementById("a").appendChild(cv); PX.drawScene(cv.getContext("2d"), sc, T);
          const { svg } = PX.renderSvg(cfg, { reducedMotion: false, xmlns: true }, model); const h = document.getElementById("b"); h.innerHTML = svg; const e = h.querySelector("svg"); e.setAttribute("width", sc.w); e.setAttribute("height", sc.h); e.style.display = "block";
          document.getAnimations().forEach((an) => { an.pause(); an.currentTime = T * 1000; });
          const boxes = [...model.lit.map((d) => ({ x: d.x, y: d.y, lit: true, d })), ...model.off.map((d) => ({ x: d.x, y: d.y }))].map((d) => ({ x0: Math.floor(d.x * sc.scale - 0.01), y0: Math.floor(d.y * sc.scale - 0.01), x1: Math.ceil((d.x + model.dotSize) * sc.scale + 0.01), y1: Math.ceil((d.y + model.dotSize) * sc.scale + 0.01), lit: !!d.lit, cx: Math.round((d.x + model.dotSize / 2) * sc.scale), cy: Math.round((d.y + model.dotSize / 2) * sc.scale), p: d.d && d.d.p, m: d.d && d.d.m, fill: d.d && d.d.fill, ci: d.d && d.d.ci }));
          return { w: sc.w, h: sc.h, boxes, stops: model.stops, curves: model.curves, dur: cfg.duration, easing: cfg.easing, offCol: cfg.colorOff, offOp: cfg.showOff ? cfg.offOpacity : 0, primary: cfg.colors[0], animated: cfg.rhythm !== "none" };
        }, { cfg, T });
        shots.canvas.push(decode(await pg.locator("#a").screenshot())); shots.svg.push(decode(await pg.locator("#b").screenshot()));
      }
      const mask = new Uint8Array(geom.w * geom.h); for (const bx of geom.boxes) for (let y = Math.max(0, bx.y0); y < Math.min(geom.h, bx.y1); y++) for (let x = Math.max(0, bx.x0); x < Math.min(geom.w, bx.x1); x++) mask[y * geom.w + x] = 1;
      for (const which of ["svg", "canvas"]) {
        let changed = 0; const ref = shots[which][0];
        for (let t = 1; t < TS.length; t++) { const im = shots[which][t]; for (let y = 0; y < geom.h; y++) for (let x = 0; x < geom.w; x++) { if (mask[y * geom.w + x]) continue; const i = (y * geom.w + x) * 4; if (im.data[i] !== ref.data[i] || im.data[i + 1] !== ref.data[i + 1] || im.data[i + 2] !== ref.data[i + 2]) changed++; } }
        // glow is the one allowed exception, and WebKit never renders SVG CSS filters at all
        if (glow && (which === "canvas" || engine === "chromium")) ok(true, ""); else ok(changed === 0, `${tag}: ${which} pixels changed OUTSIDE the cells over time: ${changed}`);
      }
      // centre of a lit cell == blend(off, on, brightness) exactly (nothing underneath / on top)
      if (!glow && geom.animated) {
        const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const off = hex(geom.offCol); let worst = 0, n = 0;
        TS.forEach((T, ti) => geom.boxes.filter((bx) => bx.lit).forEach((bx) => {
          let u = T / (geom.dur * bx.m) - bx.p; u -= Math.floor(u); const st = (bx.ci != null && geom.curves && geom.curves[bx.ci]) ? geom.curves[bx.ci] : geom.stops; let i = 0; while (i < st.length - 2 && u >= st[i + 1].t) i++; const a = st[i], c = st[i + 1];
          const o = geom.easing === "steps" ? a.o : a.o + (c.o - a.o) * Math.min(1, Math.max(0, (u - a.t) / (c.t - a.t))); const on = hex(bx.fill || geom.primary);
          const A = geom.offOp + (1 - geom.offOp) * o; const bgc = hex(cfg.bg ? cfg.colorBg : "#808080");
          const exp = on.map((_, k) => { const pre = off[k] * geom.offOp + (on[k] - off[k] * geom.offOp) * o; const col = A > 0 ? pre / A : on[k]; return col * A + bgc[k] * (1 - A); });
          for (const which of ["svg", "canvas"]) { const im = shots[which][ti]; const j = (bx.cy * geom.w + bx.cx) * 4; for (let k = 0; k < 3; k++) { const dd = Math.abs(im.data[j + k] - exp[k]); if (dd > worst) { worst = dd; if (process.env.DBG && dd > 5) console.log(name, which, T, o.toFixed(3), JSON.stringify(on), [...im.data.slice(j, j + 3)], exp.map((v) => v.toFixed(1))); } } n++; }
        }));
        ok(worst <= 8, `${tag}: lit-cell centre differs from the off->on blend by up to ${worst.toFixed(1)}/255 (an underlying layer is showing through?)`);
      }
    }
    await b.close();
  }
  console.log(JSON.stringify({ configs: configs.length, checks, failures: fails }));
  bad.forEach((m) => console.log("FAIL", m)); process.exit(fails ? 1 : 0);
})();

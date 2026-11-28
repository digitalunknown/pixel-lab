// Pixel parity: the canvas renderer (used for the main preview) vs the SVG export, with the animation paused at the same time T,
// in WebKit and Chromium. Reports, per config and pose: mean abs error, % of pixels differing by >32 (max channel), and the
// brightness error at each lit dot's centre (the part that proves the SAME curve is being sampled).
const pw = require("playwright-core"); const fs = require("fs"); const { PNG } = require("pngjs");
const L = require("./lib.cjs");
const OUTDIR = process.argv[2] || "../review/parity"; fs.mkdirSync(OUTDIR, { recursive: true });
const configs = [];
for (const p of L.LOADER_PRESETS) configs.push({ name: "loader-" + p.id, cfg: L.applyLoaderPreset(p) });
const icon = L.kindDefaults("icon"), pat = L.kindDefaults("pattern");
for (const [art, shape, easing] of [["check", "square", "linear"], ["heart", "diamond", "steps"], ["play", "round", "smooth"], ["sparkle", "rounded", "smooth"]])
  configs.push({ name: `icon-${art}-${shape}`, cfg: { ...icon, art, dotShape: shape, easing, glowOn: art !== "play", glow: 0.4, bg: art === "play", colorBg: "#101018" } });
configs.push({ name: "pattern-noise-sparkle", cfg: { ...pat, art: "noise", rhythm: "sparkle", cols: 20, rows: 20 } });
configs.push({ name: "pattern-waves-typewriter", cfg: { ...pat, art: "waves", rhythm: "typewriter", direction: "down", cols: 20, rows: 14 } });
configs.push({ name: "palette3-orbit-motion", cfg: { ...L.applyLoaderPreset(L.LOADER_PRESETS[0]), colors: ["#ff0044", "#ffee00", "#00ccff"], colorMap: "motion" } });
configs.push({ name: "palette2-icon-grid-glow", cfg: { ...icon, art: "heart", colors: ["#ff0044", "#3366ff"], colorMap: "grid", glowOn: true, glow: 0.8, bg: true, colorBg: "#101018" } });
configs.push({ name: "palette3-pattern-scatter", cfg: { ...pat, art: "checker", rhythm: "breathe", colors: ["#ff0044", "#ffee00", "#00ccff"], colorMap: "scatter", cols: 16, rows: 16, glowOn: true, glow: 0.5 } });
configs.push({ name: "palette3-static-grid", cfg: { ...icon, art: "star", rhythm: "none", colors: ["#ff0044", "#ffee00", "#00ccff"], colorMap: "motion" } });
configs.push({ name: "loader-orbit-glow-off", cfg: { ...L.applyLoaderPreset(L.LOADER_PRESETS[0]), glowOn: false } });
configs.push({ name: "loader-orbit-glow-max", cfg: { ...L.applyLoaderPreset(L.LOADER_PRESETS[0]), glowOn: true, glow: 1.5 } });
configs.push({ name: "static-icon", cfg: { ...icon, art: "star", rhythm: "none" } });
const TS = [0, 0.37, 0.91, 1.6];
const src = fs.readFileSync(__dirname + "/parity.iife.js", "utf8");
const decode = (buf) => PNG.sync.read(buf);
(async () => {
  const summary = []; let fail = 0;
  for (const engine of ["webkit", "chromium"]) {
    const b = await pw[engine].launch(); const ctx = await b.newContext({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 1 }); const pg = await ctx.newPage();
    await pg.setContent(`<body style="margin:0;background:#808080"></body>`); await pg.addScriptTag({ content: src });
    for (const { name, cfg: cfg0 } of configs) for (const T of TS) {
      // WebKit does not render CSS filters (drop-shadow) on SVG child elements at all, so the SVG export has no glow there:
      // compare the cells without glow in WebKit (they must still be identical); Chromium compares the glow too.
      const cfg = engine === "webkit" && cfg0.glowOn ? { ...cfg0, glowOn: false } : cfg0;
      const r = await pg.evaluate(({ cfg, T }) => {
        const model = PX.buildModel(cfg); const pxW = Math.round(Math.max(1, Math.round(300 / (model.cellsX * 2))) * model.cellsX * 2);
        const sc = PX.buildScene(cfg, pxW);
        document.body.innerHTML = '<div id=a style="position:absolute;left:0;top:0"></div><div id=b style="position:absolute;left:450px;top:0"></div>';
        const cv = document.createElement("canvas"); cv.width = sc.w; cv.height = sc.h; cv.style.cssText = `display:block;width:${sc.w}px;height:${sc.h}px`; document.getElementById("a").appendChild(cv);
        PX.drawScene(cv.getContext("2d"), sc, T);
        const { svg } = PX.renderSvg(cfg, { size: sc.w, reducedMotion: false, xmlns: true }, model);
        const holder = document.getElementById("b"); holder.innerHTML = svg; const el = holder.querySelector("svg"); el.setAttribute("width", sc.w); el.setAttribute("height", sc.h); el.style.display = "block";
        document.getAnimations().forEach((an) => { an.pause(); an.currentTime = T * 1000; });
        const cells = model.lit.map((d) => ({ x: (d.x + model.dotSize / 2) * sc.scale, y: (d.y + model.dotSize / 2) * sc.scale }));
        return { w: sc.w, h: sc.h, cells };
      }, { cfg, T });
      const A = decode(await pg.locator("#a").screenshot({ clip: undefined })); const B = decode(await pg.locator("#b").screenshot());
      const w = Math.min(A.width, B.width), h = Math.min(A.height, B.height);
      let sum = 0, bad = 0, mx = 0, n = 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * A.width + x) * 4, j = (y * B.width + x) * 4; let m = 0; for (let c = 0; c < 3; c++) { const d = Math.abs(A.data[i + c] - B.data[j + c]); sum += d; m = Math.max(m, d); } n += 3; if (m > 32) bad++; mx = Math.max(mx, m); }
      let cmax = 0; for (const c of r.cells) { const x = Math.min(w - 1, Math.max(0, Math.round(c.x))), y = Math.min(h - 1, Math.max(0, Math.round(c.y))); const i = (y * A.width + x) * 4, j = (y * B.width + x) * 4; for (let k = 0; k < 3; k++) cmax = Math.max(cmax, Math.abs(A.data[i + k] - B.data[j + k])); }
      const row = { engine, name, T, px: `${w}x${h}`, meanAbs: +(sum / n).toFixed(3), pctOver32: +((bad / (w * h)) * 100).toFixed(3), maxErr: mx, centreMaxErr: cmax };
      const glow = cfg.glowOn && cfg.glow > 0; row.glowCompared = glow; const ok = row.meanAbs < (glow ? 3 : 1.5) && row.pctOver32 < (glow ? 3 : 2.5) && row.centreMaxErr <= (glow ? 28 : 12);
      row.ok = ok; if (!ok) fail++; summary.push(row);
      if (T === TS[1] && ["loader-orbit", "icon-heart-diamond", "palette2-icon-grid-glow", "loader-orbit-glow-max"].includes(name)) { fs.writeFileSync(`${OUTDIR}/${engine}-${name}-canvas.png`, PNG.sync.write(A)); fs.writeFileSync(`${OUTDIR}/${engine}-${name}-svg.png`, PNG.sync.write(B)); }
    }
    await b.close();
  }
  fs.writeFileSync(`${OUTDIR}/parity.json`, JSON.stringify(summary, null, 1));
  const worst = (k) => Math.max(...summary.map((s) => s[k]));
  console.log(JSON.stringify({ cases: summary.length, failures: fail, worstMeanAbs: worst("meanAbs"), worstPctOver32: worst("pctOver32"), worstCentreErr: worst("centreMaxErr") }));
  for (const s of summary.filter((s) => !s.ok).slice(0, 15)) console.log("FAIL", JSON.stringify(s));
})();

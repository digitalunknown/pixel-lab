// Alignment test: lit dots must stay centred on grid cells at all times, sizes, shapes, rhythms.
// usage: node align-test.cjs ./lib.cjs
const L = require(process.argv[2] || "./lib.cjs"); const puppeteer = require("puppeteer-core"); const { PNG } = require("pngjs");
const TOL = 0.05; // user units (SVG height attr is rounded to 0.01px, worth ~0.03 units at 16px)
(async () => {
  const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"], headless: "new" });
  const pg = await b.newPage(); await pg.setViewport({ width: 700, height: 700 });
  const icon = L.kindDefaults("icon");
  const rhythms = ["breathe", "pulse", "wave", "scan", "orbit", "ripple", "sparkle", "typewriter"];
  const shapes = ["square", "rounded", "round", "diamond"];
  const variants = [{ dotSize: 5, gap: 1 }, { dotSize: 5.5, gap: 1.5 }, { dotSize: 3, gap: 0 }];
  const cssSizes = [16, 17.3, 33, 96, 301.7];
  const configs = [];
  for (const rh of rhythms) for (const sh of shapes) for (const v of variants) configs.push({ ...icon, art: "heart", cols: 9, rows: 9, rhythm: rh, direction: L.RHYTHM_BY_ID[rh].defaultDirection, stagger: 1, dotShape: sh, ...v, glow: 0.4 });
  // + every loader preset
  for (const p of L.LOADER_PRESETS) configs.push(L.applyLoaderPreset(p));
  // every config is tested with glow on AND off; the footprint (viewBox) must not change when glow is toggled
  const base0 = configs.splice(0, configs.length); let footprintFail = 0;
  for (const c of base0) { const on = { ...c, glowOn: true, glow: c.glow || 0.6 }, off = { ...c, glowOn: false, glow: on.glow }; configs.push(on, off);
    if (L.renderSvg(on, {}).svg.match(/viewBox="[^"]+"/)[0] !== L.renderSvg(off, {}).svg.match(/viewBox="[^"]+"/)[0]) footprintFail++; }
  let checked = 0, fails = [], worst = 0;
  if (footprintFail) fails.push(`glow toggle changes viewBox for ${footprintFail} configs`);
  for (const cfg of configs) {
    const model = L.buildModel(cfg);
    const cells = new Set(model.all.map((c) => `${c.x.toFixed(2)},${c.y.toFixed(2)}`));
    for (const px of cssSizes) {
      const { svg } = L.renderSvg(cfg, { size: px, xmlns: true }, model);
      await pg.setContent(`<body style="margin:0">${svg}</body>`);
      const r = await pg.evaluate((cellsArr) => {
        const cellSet = new Set(cellsArr); const svg = document.querySelector("svg"); const els = [...document.querySelectorAll(".d")];
        let maxDev = 0, offCell = 0, grown = 0, moved = 0;
        for (const T of [0, 170, 333, 500, 777, 1111, 1500]) {
          document.getAnimations().forEach((a) => { a.pause(); a.currentTime = T; });
          const r0 = svg.getBoundingClientRect(); const k = r0.width / svg.viewBox.baseVal.width;
          for (const e of els) {
            const bb = e.getBBox(); const rr = e.getBoundingClientRect();
            const cx = (rr.left + rr.right) / 2 - r0.left, cy = (rr.top + rr.bottom) / 2 - r0.top;
            maxDev = Math.max(maxDev, Math.hypot(cx - (bb.x + bb.width / 2) * k, cy - (bb.y + bb.height / 2) * k) / k);
            if (getComputedStyle(e).transform !== "none") moved++;
            if (Math.abs(rr.width - bb.width * k) > 0.02 || Math.abs(rr.height - bb.height * k) > 0.02) grown++;
            if (!cellSet.has(`${bb.x.toFixed(2)},${bb.y.toFixed(2)}`) && !cellSet.has(`${(bb.x).toFixed(2)},${(bb.y).toFixed(2)}`)) offCell++;
          }
        }
        return { maxDev, offCell, grown, moved, n: els.length };
      }, [...cells]);
      checked += r.n; worst = Math.max(worst, r.maxDev);
      if (r.maxDev > TOL || r.offCell || r.grown || r.moved) fails.push(`${cfg.rhythm}/${cfg.dotShape}/${cfg.dotSize}+${cfg.gap}@${px}px dev=${r.maxDev.toFixed(3)} offCell=${r.offCell} grown=${r.grown} moved=${r.moved}`);
    }
  }
  // Raster check: static lit dots (full opacity) must fall entirely on pixels covered by the off grid.
  let rasterFail = 0, rasterCfgs = 0;
  for (const sh of shapes) for (const px of [24, 37.3, 100]) {
    const base = { ...icon, art: "heart", cols: 11, rows: 11, rhythm: "none", dotShape: sh, dotSize: 5, gap: 1, glow: 0, bg: false, padding: 0 };
    const shot = async (cfg) => { const { svg } = L.renderSvg(cfg, { size: px, xmlns: true }); await pg.setViewport({ width: Math.ceil(px) + 20, height: Math.ceil(px) + 20 }); await pg.setContent(`<body style="margin:0;background:#000">${svg}</body>`); return PNG.sync.read(await pg.screenshot()); };
    const off = await shot({ ...base, art: "grid", colors: ["#000000"], colorOff: "#ffffff", offOpacity: 1, showOff: true, invert: true });
    const lit = await shot({ ...base, showOff: false, colors: ["#ffffff"] });
    let bad = 0; for (let i = 0; i < lit.data.length; i += 4) { if (lit.data[i] > 128 && off.data[i] < 32) bad++; }
    rasterCfgs++; if (bad) { rasterFail++; fails.push(`raster ${sh}@${px}: ${bad} lit pixels outside grid`); }
  }
  console.log(JSON.stringify({ configs: configs.length, cssSizes: cssSizes.length, dotsChecked: checked, worstDeviationUnits: +worst.toFixed(4), rasterCases: rasterCfgs, rasterFail, failures: fails.length }));
  fails.slice(0, 12).forEach((f) => console.log("FAIL", f));
  await b.close(); process.exit(fails.length ? 1 : 0);
})();

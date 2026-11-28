// NOTE: the glow is a CSS drop-shadow on the cells' own group; WebKit does not render CSS filters on SVG children at all, so the halo is only required in Chromium (the cells themselves must be identical everywhere).
// Cross-engine raster test: lit dots must sit inside the off-dot footprint, and the glow layer must never soften or move the crisp dots.
// usage: node wk-test.cjs <lib.cjs> [engine=webkit|chromium|both]
const L = require(process.argv[2] || "./lib.cjs"); const { PNG } = require("pngjs"); const pw = require("playwright-core");
const engines = process.argv[3] === "both" || !process.argv[3] ? ["webkit", "chromium"] : [process.argv[3]];
(async () => {
  const icon = L.kindDefaults("icon"); const shapes = ["square", "rounded", "round", "diamond"]; const out = []; let fails = 0;
  for (const engine of engines) {
    const b = await pw[engine].launch();
    for (const dpr of [1, 2]) {
      const pg = await b.newPage({ viewport: { width: 220, height: 220 }, deviceScaleFactor: dpr });
      const shot = async (cfg, px) => { const { svg } = L.renderSvg(cfg, { size: px, xmlns: true }); await pg.setContent(`<body style="margin:0;background:#000"><div style="width:${px}px;height:${px}px">${svg}</div></body>`); await pg.waitForTimeout(40); return PNG.sync.read(await pg.screenshot({ clip: { x: 0, y: 0, width: Math.ceil(px) + 4, height: Math.ceil(px) + 4 } })); };
      for (const sh of shapes) for (const px of [24, 37.3, 100, 160]) {
        const base = { ...icon, art: "heart", cols: 11, rows: 11, rhythm: "none", dotShape: sh, dotSize: 5, gap: 1, bg: false, padding: 0.5, glowOn: false, glow: 0.8 };
        const off = await shot({ ...base, art: "grid", colors: ["#000000"], colorOff: "#ffffff", offOpacity: 1, showOff: true, invert: true }, px);
        const lit = await shot({ ...base, showOff: false, colors: ["#ffffff"] }, px);
        let bad = 0; for (let i = 0; i < lit.data.length; i += 4) if (lit.data[i] > 128 && off.data[i] < 32) bad++;
        // glow on: crisp core must not be softened -> every pixel that is fully lit without glow stays >= 250 with glow
        const litGlow = await shot({ ...base, showOff: false, colors: ["#ffffff"], glowOn: true }, px);
        let soft = 0; for (let i = 0; i < lit.data.length; i += 4) if (lit.data[i] >= 253 && litGlow.data[i] < 250) soft++;
        // and glow actually draws something outside the dots
        let halo = 0; for (let i = 0; i < lit.data.length; i += 4) if (lit.data[i] === 0 && litGlow.data[i] > 8) halo++;
        const row = { engine, dpr, shape: sh, px, offGrid: bad, softened: soft, haloPx: halo };
        if (bad || soft || (px >= 37 && engine === "chromium" && halo < 20)) { fails++; out.push("FAIL " + JSON.stringify(row)); }
        out.push((bad || soft ? "" : "") && "");
      }
      await pg.close();
    }
    await b.close();
  }
  console.log(JSON.stringify({ engines, cases: engines.length * 2 * 4 * 4, failures: fails })); out.filter(Boolean).slice(0, 15).forEach((l) => console.log(l)); process.exit(fails ? 1 : 0);
})();

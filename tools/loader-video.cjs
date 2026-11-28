// usage: node loader-video.cjs <outDir> <engine> <dpr> [ids,comma]  -> writes frames for before(lib-v2)/after(lib) per loader, 2 seamless loops at 30fps
const fs = require("fs"); const pw = require("playwright-core");
const [out, engine = "webkit", dprS = "2", idsS = ""] = process.argv.slice(2); const dpr = +dprS;
const A = require("./lib.cjs"), B = require("./lib-v2.cjs"); const PX = 240;
(async () => {
  const ids = idsS ? idsS.split(",") : A.LOADER_PRESETS.map((p) => p.id);
  const b = await pw[engine].launch(); const pg = await b.newPage({ viewport: { width: PX, height: PX }, deviceScaleFactor: dpr });
  for (const id of ids) for (const [which, L] of [["before", B], ["after", A]]) {
    const p = L.LOADER_PRESETS.find((x) => x.id === id); const cfg = L.applyLoaderPreset(p); const { svg } = L.renderSvg(cfg, { size: PX, xmlns: true });
    await pg.setContent(`<body style="margin:0;background:#18181b;display:flex;align-items:center;justify-content:center;height:${PX}px">${svg}</body>`); await pg.waitForTimeout(100);
    const dir = `${out}/${id}/${which}`; fs.mkdirSync(dir, { recursive: true }); const N = Math.round(cfg.duration * 30 * 2);
    for (let f = 0; f < N; f++) { await pg.evaluate((t) => document.getAnimations().forEach((a) => { a.pause(); a.currentTime = t; }), (f / 30) * 1000); await pg.screenshot({ path: `${dir}/${String(f).padStart(4, "0")}.png` }); }
    console.log(id, which, N);
  }
  await b.close();
})();

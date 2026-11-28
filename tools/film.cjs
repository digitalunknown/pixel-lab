// usage: node film.cjs <lib.cjs> <outDir> [engine=chromium|webkit] [dpr=2] [opts json]
// Renders all 14 loaders in a grid. Writes: <outDir>/strips/<id>.png (12 frames over one loop each, one row per loader),
// <outDir>/video/%04d.png (grid at 30fps, 3 s) and bboxes.json.
const L = require(process.argv[2]); const fs = require("fs"); const path = require("path");
const out = process.argv[3]; const engine = process.argv[4] || "chromium"; const dpr = +(process.argv[5] || 2);
const opts = JSON.parse(process.argv[6] || "{}");
const FRAMES = opts.frames ?? 90, STRIP = 12, PX = 150, SECS = 3;
(async () => {
  const pw = require("playwright-core");
  fs.mkdirSync(out + "/strips", { recursive: true }); fs.mkdirSync(out + "/video", { recursive: true });
  const items = L.LOADER_PRESETS.map((p) => { let cfg = L.applyLoaderPreset(p); if (opts.glow === "off") cfg = { ...cfg, glowOn: false, glow: 0 }; const r = L.renderSvg(cfg, { size: PX, xmlns: true }); return { id: p.id, name: p.name, dur: cfg.duration, svg: r.svg }; });
  const cells = items.map((i) => `<div class="c" id="c-${i.id}"><div class="t">${i.name}</div>${i.svg}</div>`).join("");
  const html = `<body style="margin:0;background:#18181b;color:#a1a1aa;font:11px -apple-system,sans-serif"><style>.c{width:${PX}px;height:${PX + 20}px}.t{height:20px}</style><div style="display:grid;grid-template-columns:repeat(5,${PX}px);gap:12px;padding:12px">${cells}</div></body>`;
  const b = await pw[engine].launch(); const W = 5 * PX + 4 * 12 + 24, H = 3 * (PX + 20) + 2 * 12 + 24;
  const pg = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: dpr });
  await pg.setContent(html); await pg.waitForTimeout(300);
  const boxes = await pg.evaluate((ids) => Object.fromEntries(ids.map((id) => { const r = document.querySelector("#c-" + id + " svg").getBoundingClientRect(); return [id, { x: r.x, y: r.y, w: r.width, h: r.height }]; })), items.map((i) => i.id));
  fs.writeFileSync(out + "/bboxes.json", JSON.stringify({ boxes, dpr, W, H, items: items.map(({ id, name, dur }) => ({ id, name, dur })) }));
  const setT = (times) => pg.evaluate((times) => { document.getAnimations().forEach((a) => { const svg = a.effect.target.closest("svg"); const id = svg.parentElement.id.slice(2); a.pause(); a.currentTime = times[id] * 1000; }); }, times);
  // strips
  for (let k = 0; k < STRIP; k++) {
    const times = {}; items.forEach((i) => (times[i.id] = (k / STRIP) * i.dur)); await setT(times); await pg.waitForTimeout(120);
    await pg.screenshot({ path: `${out}/strips/_k${String(k).padStart(2, "0")}.png` });
  }
  for (let f = 0; f < FRAMES; f++) {
    const times = {}; items.forEach((i) => (times[i.id] = f / 30)); await setT(times);
    await pg.screenshot({ path: `${out}/video/${String(f).padStart(4, "0")}.png` });
  }
  await b.close();
})();

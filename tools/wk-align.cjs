// usage: node wk-align.cjs <lib.cjs> <out.png> [engine=webkit|chromium] [dpr=2] [glowOverride]
const L = require(process.argv[2]); const fs = require("fs");
const engine = process.argv[4] || "webkit"; const dpr = +(process.argv[5] || 2);
(async () => {
  const pw = require("playwright-core");
  const names = ["typing", "equalizer", "orbit", "heartbeat"]; const T = 400;
  const cells = names.map((n) => { const p = L.LOADER_PRESETS.find((x) => x.id === n); const cfg = { ...L.applyLoaderPreset(p) };
    const { svg } = L.renderSvg(cfg, { size: 330, xmlns: true });
    // as <img> data URI (what the app does) + inline copy
    const uri = L.svgDataUri(svg);
    return `<div class="c"><div class="t">${n}</div><img src="${uri}" width=330 /></div>`; });
  const html = `<body style="margin:0;background:#18181b;color:#aaa;font:12px sans-serif"><div style="display:grid;grid-template-columns:repeat(2,350px);gap:10px;padding:10px">${cells.join("")}</div></body>`;
  const b = await pw[engine].launch(); const pg = await b.newPage({ viewport: { width: 740, height: 800 }, deviceScaleFactor: dpr });
  await pg.setContent(html); await pg.waitForTimeout(700);
  await pg.screenshot({ path: process.argv[3] }); await b.close();
})();

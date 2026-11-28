const L = require("./lib.cjs");
const fs = require("fs");
const puppeteer = require("puppeteer-core");
(async () => {
  const times = [0, 250, 500, 750, 1000, 1250];
  const presets = L.LOADER_PRESETS;
  const cell = (cfg) => L.renderSvg(cfg, { size: 90, xmlns: true }).svg;
  const html = `<body style="margin:0;background:#18181b;font:12px sans-serif;color:#aaa"><div style="display:grid;grid-template-columns:110px repeat(${times.length},100px);gap:6px;padding:8px">` +
    presets.map(p => `<div>${p.name}</div>` + times.map(() => `<div class="c" data-p="${p.id}">${cell(L.applyLoaderPreset(p))}</div>`).join("")).join("") + `</div></body>`;
  fs.writeFileSync("sheet.html", html);
  const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"], headless: "new" });
  const pg = await b.newPage(); await pg.setViewport({ width: 110 + times.length * 106 + 20, height: presets.length * 100 + 30 });
  await pg.goto("file://" + process.cwd() + "/sheet.html");
  await pg.evaluate((times) => {
    const cells = [...document.querySelectorAll(".c")];
    cells.forEach((c, i) => { const t = times[i % times.length]; c.getAnimations({ subtree: true }).forEach(a => { a.pause(); a.currentTime = t; }); });
  }, times);
  await new Promise(r => setTimeout(r, 300));
  await pg.screenshot({ path: "../screenshots/05-loader-sheet.png" });
  await b.close();
})();

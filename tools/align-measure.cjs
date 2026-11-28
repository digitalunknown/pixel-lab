// Measures, for every lit dot at many times, the distance between the dot's rendered centre and its grid-cell centre.
const L = require(process.argv[2]); const puppeteer = require("puppeteer-core");
(async () => {
  const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"], headless: "new" });
  const pg = await b.newPage(); await pg.setViewport({ width: 700, height: 700 });
  const configs = L.LOADER_PRESETS.map((p) => ({ name: p.id, cfg: L.applyLoaderPreset(p) }));
  let worst = {};
  for (const { name, cfg } of configs) {
    const { svg, model } = L.renderSvg(cfg, { size: 400, xmlns: true });
    await pg.setContent(`<body style="margin:0">${svg}</body>`);
    const res = await pg.evaluate(() => {
      const svg = document.querySelector("svg"); const k = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width; const out = [];
      const els = [...document.querySelectorAll(".d")];
      for (const T of [0, 130, 270, 410, 560, 700, 900, 1100, 1300]) {
        document.getAnimations().forEach((a) => { a.pause(); a.currentTime = T; });
        const r0 = svg.getBoundingClientRect();
        let max = 0;
        for (const e of els) { const bb = e.getBBox(); const r = e.getBoundingClientRect(); const cx = (r.left + r.right) / 2 - r0.left, cy = (r.top + r.bottom) / 2 - r0.top; const ex = (bb.x + bb.width / 2) * k, ey = (bb.y + bb.height / 2) * k; max = Math.max(max, Math.hypot(cx - ex, cy - ey) / k); }
        out.push(max);
      }
      return Math.max(...out);
    });
    worst[name] = +res.toFixed(3);
  }
  console.log(JSON.stringify(worst)); await b.close();
})();

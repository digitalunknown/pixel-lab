// usage: node align-shot.cjs <lib.cjs> <out.png>
const L = require(process.argv[2]); const fs = require("fs"); const puppeteer = require("puppeteer-core");
(async () => {
  const names = ["typing", "equalizer", "orbit", "heartbeat"];
  const T = 400; // ms, paused
  const cells = names.map((n) => {
    const p = L.LOADER_PRESETS.find((x) => x.id === n); const cfg = { ...L.applyLoaderPreset(p) };
    const { svg, model } = L.renderSvg(cfg, { size: 330, xmlns: true });
    // overlay: crosshair at the centre of every lit cell (where the dot SHOULD be)
    const cross = model.lit.map((d) => { const cx = d.x + model.dotSize / 2, cy = d.y + model.dotSize / 2; return `<path d="M${cx - 1.2} ${cy}h2.4M${cx} ${cy - 1.2}v2.4" stroke="#00e5ff" stroke-width="0.35"/>`; }).join("");
    return `<div class="c"><div class="t">${n}</div>${svg.replace("</svg>", `<g style="animation:none">${cross}</g></svg>`)}</div>`;
  });
  fs.writeFileSync("align.html", `<body style="margin:0;background:#18181b;color:#aaa;font:12px sans-serif"><div style="display:grid;grid-template-columns:repeat(2,350px);gap:10px;padding:10px">${cells.join("")}</div></body>`);
  const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"], headless: "new" });
  const pg = await b.newPage(); await pg.setViewport({ width: 740, height: 800 });
  await pg.goto("file://" + process.cwd() + "/align.html");
  await pg.evaluate((T) => document.getAnimations().forEach((a) => { a.pause(); a.currentTime = T; }), T);
  await new Promise((r) => setTimeout(r, 300));
  await pg.screenshot({ path: process.argv[3] }); await b.close();
})();

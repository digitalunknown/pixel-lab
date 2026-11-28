// v2.35 review shot: Globe line-art frame strip.
const pw = require("playwright-core");
const L = require("./lib.cjs");
const fs = require("fs");
const path = require("path");
const OUT = process.argv[3] || "/workspace/pixel-lab/review/v235";
fs.mkdirSync(OUT, { recursive: true });

function stillSvg(cfg, t) {
  const { svg } = L.renderSvg(cfg, { size: 96, xmlns: true, freeze: t, reducedMotion: true });
  return svg;
}

function globeSheet() {
  const p = L.LOADER_PRESETS.find((x) => x.id === "globe");
  const cfg = L.clampConfig({ ...L.applyLoaderPreset(p), glowOn: true, showOff: true, size: 96 });
  const frames = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];
  const cells = frames.map((t) => `<figure><div class="icon">${stillSvg(cfg, t)}</div><figcaption>t=${t.toFixed(1)}</figcaption></figure>`).join("");
  return `<!doctype html><html><head><style>
    html,body{margin:0;background:#111;color:#ddd;font:12px/1.3 Inter,system-ui,sans-serif}
    h1{font-size:14px;font-weight:600;margin:0 0 8px;color:#fff}
    p{margin:0 0 16px;color:#aaa;font-size:12px}
    main{padding:24px;width:720px;box-sizing:border-box}
    .grid-icons{display:grid;grid-template-columns:repeat(5,1fr);gap:16px 12px}
    figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:8px}
    .icon{width:96px;height:96px;display:grid;place-items:center;background:#000;border-radius:8px}
    .icon svg{display:block}
    figcaption{font-size:11px;color:#aaa;text-align:center}
  </style></head><body><main>
    <h1>Globe — line art, two meridians, 9×9</h1>
    <p>A 1-dot circular outline and equator, with two meridians that sweep across the disc (foreshortened at the limbs). No interior or continent fill. Offset 90°, so at least one meridian stays clearly inside every frame.</p>
    <div class="grid-icons">${cells}</div>
  </main></body></html>`;
}

(async () => {
  const b = await pw.chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
  const pg = await b.newPage();
  const tmpHtml = "/tmp/globe-frames-v235.html";
  fs.writeFileSync(tmpHtml, globeSheet());
  await pg.setViewportSize({ width: 760, height: 520 });
  await pg.goto("file://" + tmpHtml, { waitUntil: "load" });
  const main = await pg.$("main");
  const out = path.join(OUT, "globe-frames.png");
  await main.screenshot({ path: out });
  console.log("wrote", out);
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

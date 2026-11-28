const pw = require("playwright-core");
const L = require("./lib.cjs");
const fs = require("fs");
const path = require("path");

const OUT = "/workspace/pixel-lab/review/v223";
const url = process.argv[2] || "http://127.0.0.1:4177/";

function stillSvg(cfg, t) {
  const { svg } = L.renderSvg(cfg, { size: 96, xmlns: true, freeze: t, reducedMotion: true });
  return svg;
}

function flameSheet() {
  const p = L.LOADER_PRESETS.find((x) => x.id === "flame");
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
    <h1>Flame — flickering fire on a 9×9 grid</h1>
    <p>Teardrop rising from the bottom centre. The core stays bright; the tip and edges flicker.</p>
    <div class="grid-icons">${cells}</div>
  </main></body></html>`;
}

function flagSheet() {
  const p = L.LOADER_PRESETS.find((x) => x.id === "usflag");
  const cfg = L.clampConfig({ ...L.applyLoaderPreset(p), glowOn: true, showOff: true, size: 96 });
  const m = L.buildModel(cfg);
  const frames = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9];
  const cells = frames.map((t) => `<figure><div class="icon">${stillSvg(cfg, t)}</div><figcaption>t=${t.toFixed(2)}</figcaption></figure>`).join("");
  return `<!doctype html><html><head><style>
    html,body{margin:0;background:#111;color:#ddd;font:12px/1.3 Inter,system-ui,sans-serif}
    h1{font-size:14px;font-weight:600;margin:0 0 8px;color:#fff}
    p{margin:0 0 16px;color:#aaa;font-size:12px}
    main{padding:24px;width:800px;box-sizing:border-box}
    .grid-icons{display:grid;grid-template-columns:repeat(7,1fr);gap:16px 12px}
    figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:8px}
    .icon{width:96px;height:96px;display:grid;place-items:center;background:#000;border-radius:8px}
    .icon svg{display:block}
    figcaption{font-size:11px;color:#aaa;text-align:center}
  </style></head><body><main>
    <h1>US Flag — 13×7 flag in a 13×13 square grid</h1>
    <p>View ${m.viewW.toFixed(1)}×${m.viewH.toFixed(1)}. Occupancy wave, content centered, off dots fill the padding.</p>
    <div class="grid-icons">${cells}</div>
  </main></body></html>`;
}


function sunsetSheet() {
  const p = L.LOADER_PRESETS.find((x) => x.id === "sunset");
  const cfg = L.clampConfig({ ...L.applyLoaderPreset(p), glowOn: true, showOff: true, size: 96 });
  const frames = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9];
  const cells = frames.map((t) => `<figure><div class="icon">${stillSvg(cfg, t)}</div><figcaption>t=${t.toFixed(2)}</figcaption></figure>`).join("");
  return `<!doctype html><html><head><style>
    html,body{margin:0;background:#111;color:#ddd;font:12px/1.3 Inter,system-ui,sans-serif}
    h1{font-size:14px;font-weight:600;margin:0 0 8px;color:#fff}
    p{margin:0 0 16px;color:#aaa;font-size:12px}
    main{padding:24px;width:800px;box-sizing:border-box}
    .grid-icons{display:grid;grid-template-columns:repeat(7,1fr);gap:16px 12px}
    figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:8px}
    .icon{width:96px;height:96px;display:grid;place-items:center;background:#000;border-radius:8px}
    .icon svg{display:block}
    figcaption{font-size:11px;color:#aaa;text-align:center}
  </style></head><body><main>
    <h1>Sunset — 80s sun on a 13×13 grid</h1>
    <p>Locked neon palette. Floor lines scroll toward the viewer, sun cuts drift down, stars twinkle.</p>
    <div class="grid-icons">${cells}</div>
  </main></body></html>`;
}

async function shot(pg, html, out, width, height) {
  const tmp = "/tmp/" + path.basename(out, ".png") + ".html";
  fs.writeFileSync(tmp, html);
  await pg.setViewportSize({ width, height });
  await pg.goto("file://" + tmp, { waitUntil: "load" });
  const main = await pg.$("main");
  await main.screenshot({ path: out });
  console.log("wrote", out);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await pw.chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
  const pg = await b.newPage();
  await shot(pg, flameSheet(), path.join(OUT, "flame-frames-96.png"), 760, 520);
  await shot(pg, flagSheet(), path.join(OUT, "flag-square-frames-96.png"), 840, 280);
  await shot(pg, sunsetSheet(), path.join(OUT, "sunset-frames-96.png"), 840, 280);
  await pg.close();

  const ctx = await b.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
  });
  const mobile = await ctx.newPage();
  await mobile.addInitScript(() => { localStorage.clear(); localStorage.setItem("ui-theme", "dark"); });
  await mobile.goto(url, { waitUntil: "networkidle" });
  await mobile.waitForTimeout(400);
  await mobile.getByRole("tab", { name: "More" }).click();
  await mobile.waitForTimeout(300);
  await mobile.locator("[data-testid=more-presets] [data-testid='thumb-US Flag']").click();
  await mobile.waitForTimeout(800);
  await mobile.locator("[data-testid=stage], [data-testid=main-preview-host]").first().screenshot({ path: path.join(OUT, "flag-mobile-square.png") });
  console.log("wrote", path.join(OUT, "flag-mobile-square.png"));
  await mobile.screenshot({ path: path.join(OUT, "flag-mobile.png"), fullPage: false });
  console.log("wrote", path.join(OUT, "flag-mobile.png"));

  await mobile.getByRole("tab", { name: "Loaders" }).click();
  await mobile.waitForTimeout(200);
  await mobile.locator("[data-testid='thumb-Flame']").scrollIntoViewIfNeeded();
  await mobile.locator("[data-testid='thumb-Flame']").click();
  await mobile.waitForTimeout(800);
  await mobile.locator("[data-testid=stage], [data-testid=main-preview-host]").first().screenshot({ path: path.join(OUT, "flame-mobile.png") });
  console.log("wrote", path.join(OUT, "flame-mobile.png"));
  await mobile.screenshot({ path: path.join(OUT, "flame-loaders-mobile.png"), fullPage: false });
  console.log("wrote", path.join(OUT, "flame-loaders-mobile.png"));

  await mobile.getByRole("tab", { name: "More" }).click();
  await mobile.waitForTimeout(200);
  await mobile.locator("[data-testid=more-presets] [data-testid='thumb-Sunset']").click();
  await mobile.waitForTimeout(800);
  await mobile.locator("[data-testid=stage], [data-testid=main-preview-host]").first().screenshot({ path: path.join(OUT, "sunset-mobile.png") });
  console.log("wrote", path.join(OUT, "sunset-mobile.png"));
  await mobile.screenshot({ path: path.join(OUT, "sunset-more-mobile.png"), fullPage: false });
  console.log("wrote", path.join(OUT, "sunset-more-mobile.png"));

  await ctx.close();
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

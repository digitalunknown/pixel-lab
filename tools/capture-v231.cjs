const pw = require("playwright-core");
const L = require("./lib.cjs");
const fs = require("fs");
const path = require("path");

const OUT = "/workspace/pixel-lab/review/v231";
const url = process.argv[2] || "http://127.0.0.1:4177/";

function stillSvg(cfg, t) {
  const { svg } = L.renderSvg(cfg, { size: 96, xmlns: true, freeze: t, reducedMotion: true });
  return svg;
}

function frameSheet() {
  const p = L.LOADER_PRESETS.find((x) => x.id === "flame");
  const cfg = L.clampConfig({ ...L.applyLoaderPreset(p), glowOn: true, showOff: true, size: 96 });
  const frames = [0, 0.08, 0.17, 0.25, 0.33, 0.42, 0.5, 0.58, 0.67, 0.75, 0.83, 0.92];
  const cells = frames.map((t) => `<figure><div class="icon">${stillSvg(cfg, t)}</div><figcaption>t=${t.toFixed(2)}</figcaption></figure>`).join("");
  return `<!doctype html><html><head><style>
    html,body{margin:0;background:#111;color:#ddd;font:12px/1.3 Inter,system-ui,sans-serif}
    h1{font-size:14px;font-weight:600;margin:0 0 8px;color:#fff}
    p{margin:0 0 16px;color:#aaa;font-size:12px}
    main{padding:24px;width:860px;box-sizing:border-box}
    .grid-icons{display:grid;grid-template-columns:repeat(6,1fr);gap:16px 12px}
    figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:8px}
    .icon{width:96px;height:96px;display:grid;place-items:center;background:#000;border-radius:8px}
    .icon svg{display:block}
    figcaption{font-size:11px;color:#aaa;text-align:center}
  </style></head><body><main>
    <h1>Flame — moving tops, 9×9</h1>
    <p>Forked tips rise, fall and sway between neighbouring columns on a 12-frame irregular loop. The base stays steady; embers still rise off the shoulders.</p>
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
  await shot(pg, frameSheet(), path.join(OUT, "flame-frames.png"), 900, 480);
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
  await mobile.locator("[data-testid=more-presets] [data-testid='thumb-Flame']").click();
  await mobile.waitForTimeout(800);
  await mobile.locator("[data-testid=stage], [data-testid=main-preview-host]").first().screenshot({ path: path.join(OUT, "flame-mobile.png") });
  console.log("wrote", path.join(OUT, "flame-mobile.png"));
  await ctx.close();
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

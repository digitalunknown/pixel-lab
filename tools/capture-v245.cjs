const pw = require("playwright-core");
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const outDir = process.argv[3] || "/workspace/pixel-lab/review/v245";
const url = process.argv[2] || "http://127.0.0.1:4185/";
fs.mkdirSync(outDir, { recursive: true });

const IPHONE = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
  userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
};

const bundle = "/tmp/sheet-v245.js";
execSync(
  `npx esbuild tools/sheet-v245-entry.ts --bundle --platform=browser --format=iife --global-name=Sheet --outfile=${bundle}`,
  { cwd: path.resolve(__dirname, ".."), stdio: "inherit" },
);
const js = fs.readFileSync(bundle, "utf8");

function frameHtml(title, ids, phases, scale) {
  const idList = JSON.stringify(ids);
  const phaseList = JSON.stringify(phases);
  return `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title>
<style>
html,body{margin:0;background:#0a0a0a;color:#c8c8c8;font:12px/1.3 Inter,system-ui,sans-serif}
.wrap{padding:20px}
h1{font-size:15px;color:#fff;margin:0 0 12px;font-weight:600}
.row{display:flex;gap:14px;flex-wrap:wrap;align-items:flex-end}
figure{margin:0;background:#171717;border-radius:16px;padding:12px;display:flex;flex-direction:column;align-items:center;gap:8px}
.well{background:#000;border-radius:10px;display:flex;align-items:center;justify-content:center;padding:16px 20px}
canvas{display:block}
figcaption{color:#888;font-variant-numeric:tabular-nums}
</style></head><body><div class="wrap" id="root"></div>
<script>${js}</script>
<script>
const ids = ${idList};
const phases = ${phaseList};
const scale = ${scale || 2};
const root = document.getElementById("root");
const h1 = document.createElement("h1");
h1.textContent = ${JSON.stringify(title)};
root.append(h1);
for (const id of ids) {
  const ex = Sheet.GALLERY_EXAMPLES.find(e => e.id === id);
  const rowTitle = document.createElement("h1");
  rowTitle.textContent = (ex && ex.name) || id;
  rowTitle.style.marginTop = "8px";
  const row = document.createElement("div");
  row.className = "row";
  for (const p of phases) {
    const fig = document.createElement("figure");
    const well = document.createElement("div");
    well.className = "well";
    const canvas = document.createElement("canvas");
    const base = ex ? Sheet.galleryArtSize(ex.config) : 80;
    const info = Sheet.drawExample(canvas, id, Math.round(base * scale), p);
    well.append(canvas);
    const cap = document.createElement("figcaption");
    cap.textContent = "t=" + p.toFixed(2) + (info ? " · " + info.cols + "×" + info.rows : "");
    fig.append(well, cap);
    row.append(fig);
  }
  root.append(rowTitle, row);
}
</script></body></html>`;
}

function writeHtml(name, html) {
  const p = "/tmp/" + name;
  fs.writeFileSync(p, html);
  return "file://" + p;
}

(async () => {
  const b = await pw.chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
  async function shot(name, opts, href, fullPage) {
    const ctx = await b.newContext(opts);
    const pg = await ctx.newPage();
    await pg.addInitScript(() => { try { localStorage.clear(); } catch {} });
    await pg.goto(href, { waitUntil: "networkidle" });
    await pg.waitForTimeout(href.startsWith("file:") ? 250 : 900);
    await pg.screenshot({ path: outDir + "/" + name, fullPage: !!fullPage });
    console.log("wrote", name);
    await ctx.close();
  }
  const desk = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: "dark" };
  await shot("desktop-gallery.png", desk, url, false);
  await shot("mobile-gallery.png", { ...IPHONE, colorScheme: "dark" }, url, false);

  const wide = { viewport: { width: 1600, height: 560 }, deviceScaleFactor: 2, colorScheme: "dark" };
  await shot("marquee-frames.png", wide, writeHtml("m.html", frameHtml("Marquee", ["more:marquee"], [0, 0.08, 0.16, 0.24, 0.32], 1.15)), true);
  await shot("time-frames.png", wide, writeHtml("t.html", frameHtml("Local time", ["more:clock"], [0, 0.25, 0.5, 0.75], 1.15)), true);
  await shot("aventador-frames.png", { viewport: { width: 1400, height: 420 }, deviceScaleFactor: 2, colorScheme: "dark" }, writeHtml("a.html", frameHtml("Aventador", ["loader:aventador"], [0, 0.12, 0.28, 0.5, 0.72, 0.9], 2.2)), true);
  await shot("more-scenes.png", { viewport: { width: 1400, height: 520 }, deviceScaleFactor: 2, colorScheme: "dark" }, writeHtml("ms.html", frameHtml("More scenes", ["more:pacman", "more:usflag", "more:rocket", "more:flame"], [0.15, 0.4, 0.65, 0.9], 2.4)), true);
  await shot("weather-frames.png", wide, writeHtml("w.html", frameHtml("Weather", ["more:weather"], [0.05, 0.2, 0.32, 0.45, 0.62, 0.78, 0.95], 1.8)), true);
  await shot("plasma-frames.png", wide, writeHtml("p.html", frameHtml("Plasma", ["more:plasma"], [0, 0.14, 0.28, 0.42, 0.56, 0.7, 0.85], 1.8)), true);
  await shot("lava-frames.png", wide, writeHtml("l.html", frameHtml("Lava lamp", ["more:lava"], [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9], 1.6)), true);
  await shot("earth-frames.png", wide, writeHtml("e.html", frameHtml("Earth", ["more:globe"], [0, 0.12, 0.25, 0.37, 0.5, 0.62, 0.75, 0.87], 1.8)), true);
  await shot("ai-thinking-frames.png", { viewport: { width: 1200, height: 360 }, deviceScaleFactor: 2, colorScheme: "dark" }, writeHtml("th.html", frameHtml("Thinking", ["loader:think"], [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9], 3)), true);
  await shot("surprise-frames.png", { viewport: { width: 1200, height: 400 }, deviceScaleFactor: 2, colorScheme: "dark" }, writeHtml("u.html", frameHtml("Upload", ["loader:upload"], [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9], 2.4)), true);

  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });

// font atlas is added in capture-font-v245; kept separate so this file stays valid.

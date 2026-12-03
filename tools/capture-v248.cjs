const pw = require("playwright-core");
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const outDir = process.argv[3] || "/workspace/pixel-lab/review/v248";
const url = process.argv[2] || "http://127.0.0.1:4188/";
fs.mkdirSync(outDir, { recursive: true });

const bundle = "/tmp/sheet-v248.js";
execSync(
  `npx esbuild tools/sheet-v245-entry.ts --bundle --platform=browser --format=iife --global-name=Sheet --outfile=${bundle}`,
  { cwd: path.resolve(__dirname, ".."), stdio: "inherit" },
);
const js = fs.readFileSync(bundle, "utf8");

function frameHtml(title, ids, phases, scale) {
  return `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title>
<style>
html,body{margin:0;background:#0a0a0a;color:#c8c8c8;font:12px/1.3 Inter,system-ui,sans-serif}
.wrap{padding:20px}
h1{font-size:15px;color:#fff;margin:0 0 12px;font-weight:600}
.row{display:flex;gap:14px;flex-wrap:wrap;align-items:flex-end}
figure{margin:0;background:#171717;border-radius:16px;padding:12px;display:flex;flex-direction:column;align-items:center;gap:8px}
.well{background:#000;border-radius:10px;display:flex;align-items:center;justify-content:center;padding:20px 24px}
canvas{display:block}
figcaption{color:#888;font-variant-numeric:tabular-nums}
</style></head><body><div class="wrap" id="root"></div>
<script>${js}</script>
<script>
const ids = ${JSON.stringify(ids)};
const phases = ${JSON.stringify(phases)};
const scale = ${scale || 2};
const root = document.getElementById("root");
const h1 = document.createElement("h1");
h1.textContent = ${JSON.stringify(title)};
root.append(h1);
for (const id of ids) {
  const ex = Sheet.GALLERY_EXAMPLES.find(e => e.id === id);
  const rowTitle = document.createElement("h1");
  rowTitle.textContent = (ex && ex.name) || id;
  const row = document.createElement("div");
  row.className = "row";
  for (const p of phases) {
    const fig = document.createElement("figure");
    const well = document.createElement("div");
    well.className = "well";
    const canvas = document.createElement("canvas");
    const base = ex ? Sheet.galleryArtSize(ex.config) : 80;
    Sheet.drawExample(canvas, id, Math.round(base * scale), p);
    well.append(canvas);
    const cap = document.createElement("figcaption");
    cap.textContent = "t=" + p.toFixed(2) + (ex ? " · " + ex.config.cols + "×" + ex.config.rows : "");
    fig.append(well, cap);
    row.append(fig);
  }
  root.append(rowTitle, row);
}
</script></body></html>`;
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

  // Dense enough to cover the taillight sweep / hold / breathe / fade.
  const phases = [0, 0.06, 0.12, 0.18, 0.24, 0.30, 0.36, 0.42, 0.50, 0.58, 0.66, 0.72, 0.80, 0.86, 0.92, 0.98];
  const html = "/tmp/p248.html";
  fs.writeFileSync(html, frameHtml("Aventador", ["loader:aventador"], phases, 2.6));
  await shot("aventador-frames.png", { viewport: { width: 1800, height: 1100 }, deviceScaleFactor: 2, colorScheme: "dark" }, "file://" + html, true);

  // Mobile gallery card crop
  const ctxM = await b.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    colorScheme: "dark",
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
  });
  const pM = await ctxM.newPage();
  await pM.addInitScript(() => { try { localStorage.clear(); } catch {} });
  await pM.goto(url, { waitUntil: "networkidle" });
  const card = pM.locator('[data-example="loader:aventador"]');
  await card.scrollIntoViewIfNeeded();
  await pM.waitForTimeout(900);
  await card.screenshot({ path: outDir + "/aventador-mobile-card.png" });
  await card.locator('[data-testid="gallery-preview"]').screenshot({ path: outDir + "/aventador-mobile-well.png" });
  console.log("wrote aventador-mobile-card.png, aventador-mobile-well.png");
  await ctxM.close();

  await shot("desktop-gallery.png", { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: "dark" }, url, false);
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });

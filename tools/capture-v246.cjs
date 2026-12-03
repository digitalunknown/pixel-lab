const pw = require("playwright-core");
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const outDir = process.argv[3] || "/workspace/pixel-lab/review/v246";
const url = process.argv[2] || "http://127.0.0.1:4186/";
fs.mkdirSync(outDir, { recursive: true });

const IPHONE = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
  userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
};

const bundle = "/tmp/sheet-v246.js";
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
.well{background:#000;border-radius:10px;display:flex;align-items:center;justify-content:center;padding:16px 20px}
canvas{display:block;image-rendering:pixelated}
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
  rowTitle.style.marginTop = "8px";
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
if (${JSON.stringify(title)}.indexOf("Local time") >= 0 && Sheet.CLOCK_GLYPHS) {
  const h = document.createElement("h1");
  h.textContent = "3×5 digits and single-dot colons";
  h.style.marginTop = "20px";
  const row = document.createElement("div");
  row.className = "row";
  const cell = 10, pad = 2, dpr = 2, W = Sheet.CLOCK_W, H = Sheet.CLOCK_H;
  function glyphFig(ch, gw, bit) {
    const fig = document.createElement("figure");
    const canvas = document.createElement("canvas");
    canvas.width = (gw + pad * 2) * cell * dpr;
    canvas.height = (H + pad * 2) * cell * dpr;
    canvas.style.width = ((gw + pad * 2) * cell) + "px";
    canvas.style.height = ((H + pad * 2) * cell) + "px";
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    ctx.fillStyle = "#000";
    ctx.fillRect(0,0,(gw+pad*2)*cell,(H+pad*2)*cell);
    const rows = Sheet.CLOCK_GLYPHS[ch] || [];
    for (let y=0;y<H;y++) {
      const bits = rows[y]||0;
      for (let x=0;x<gw;x++) {
        const on = bits & (bit >> x);
        ctx.fillStyle = on ? "#c8f000" : "#222818";
        const cx = (pad+x)*cell+cell/2, cy=(pad+y)*cell+cell/2, s=cell*0.72;
        ctx.beginPath(); ctx.roundRect(cx-s/2,cy-s/2,s,s,2); ctx.fill();
      }
    }
    const cap = document.createElement("figcaption");
    cap.textContent = ch === ":" ? "colon 1-wide" : ch + " · 3 wide";
    fig.append(canvas, cap);
    row.append(fig);
  }
  for (const ch of "0123456789") glyphFig(ch, Sheet.CLOCK_W, 4);
  glyphFig(":", 1, 4);
  root.append(h, row);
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
  const wide = { viewport: { width: 1600, height: 720 }, deviceScaleFactor: 2, colorScheme: "dark" };
  await shot("plasma-frames.png", wide, writeHtml("p246.html", frameHtml("Plasma", ["more:plasma"], [0, 0.08, 0.16, 0.28, 0.4, 0.52, 0.64, 0.76, 0.88], 2.1)), true);
  await shot("time-frames.png", { viewport: { width: 1500, height: 820 }, deviceScaleFactor: 2, colorScheme: "dark" }, writeHtml("t246.html", frameHtml("Local time", ["more:clock"], [0, 0.25, 0.5, 0.75], 2.4)), true);
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });

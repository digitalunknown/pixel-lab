// v2.50: Plasma 9×9 frames + compare against the v2.47–v2.49 15×15 orb.
const pw = require("playwright-core");
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const outDir = process.argv[3] || "/workspace/pixel-lab/review/v250";
const url = process.argv[2] || "http://127.0.0.1:4190/";
fs.mkdirSync(outDir, { recursive: true });

const bundle = "/tmp/sheet-v250.js";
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
  const opt = { viewport: { width: 1800, height: 1200 }, deviceScaleFactor: 2, colorScheme: "dark" };

  const phases = [0, 0.08, 0.16, 0.24, 0.32, 0.40, 0.50, 0.62, 0.74, 0.88];
  fs.writeFileSync("/tmp/p250-plasma.html", frameHtml("Plasma", ["more:plasma"], phases, 2.2));
  await shot("plasma-frames.png", opt, "file:///tmp/p250-plasma.html", true);

  await shot("desktop-gallery.png", { viewport: { width: 1440, height: 2200 }, deviceScaleFactor: 2, colorScheme: "dark" }, url, true);

  const before = "/workspace/pixel-lab/review/v247/plasma-frames.png";
  const after = path.join(outDir, "plasma-frames.png");
  const cmp = path.join(outDir, "plasma-compare.png");
  if (fs.existsSync(before) && fs.existsSync(after)) {
    try {
      execSync(`python3 - <<'PY'
from PIL import Image, ImageDraw, ImageFont
a = Image.open("${before}").convert("RGBA")
b = Image.open("${after}").convert("RGBA")
w = max(a.width, b.width)
pad = 64
out = Image.new("RGBA", (w, a.height + b.height + pad * 2), (10, 10, 10, 255))
draw = ImageDraw.Draw(out)
try:
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 28)
except Exception:
    font = ImageFont.load_default()
draw.text((24, 16), "v2.49 (15×15 Plasma)", fill=(200, 200, 200, 255), font=font)
out.paste(a, ((w - a.width) // 2, pad), a)
draw.text((24, pad + a.height + 16), "v2.50 (9×9 Plasma + hot-core falloff)", fill=(200, 200, 200, 255), font=font)
out.paste(b, ((w - b.width) // 2, pad * 2 + a.height), b)
out.convert("RGB").save("${cmp}", quality=95)
print("wrote plasma-compare.png", out.size)
PY`)
    } catch (e) {
      console.warn("compare failed", e.message || e);
    }
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });

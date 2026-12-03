const pw = require("playwright-core");
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const outDir = process.argv[3] || "/workspace/pixel-lab/review/v251";
const url = process.argv[2] || "http://127.0.0.1:4191/";
fs.mkdirSync(outDir, { recursive: true });

const bundle = "/tmp/sheet-v251.js";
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

function compare(before, after, cmp, labelA, labelB) {
  if (!fs.existsSync(before) || !fs.existsSync(after)) return;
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
draw.text((24, 16), "${labelA}", fill=(200, 200, 200, 255), font=font)
out.paste(a, ((w - a.width) // 2, pad), a)
draw.text((24, pad + a.height + 16), "${labelB}", fill=(200, 200, 200, 255), font=font)
out.paste(b, ((w - b.width) // 2, pad * 2 + a.height), b)
out.convert("RGB").save("${cmp}", quality=95)
print("wrote", "${path.basename(cmp)}", out.size)
PY`)
  } catch (e) {
    console.warn("compare failed", e.message || e);
  }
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
  const opt = { viewport: { width: 1800, height: 1400 }, deviceScaleFactor: 2, colorScheme: "dark" };
  const write = (name, title, ids, phases, scale) => {
    const file = `/tmp/p251-${name}.html`;
    fs.writeFileSync(file, frameHtml(title, ids, phases, scale));
    return file;
  };

  fs.writeFileSync("/tmp/p251-plasma.html", frameHtml("Plasma", ["more:plasma"], [0,0.08,0.16,0.24,0.32,0.40,0.50,0.62,0.74,0.88], 2.2));
  await shot("plasma-frames.png", opt, "file:///tmp/p251-plasma.html", true);
  fs.writeFileSync("/tmp/p251-flame.html", frameHtml("Flame", ["more:flame"], [0,0.12,0.24,0.36,0.48,0.60,0.72,0.84], 2.2));
  await shot("flame-frames.png", opt, "file:///tmp/p251-flame.html", true);
  fs.writeFileSync("/tmp/p251-fw.html", frameHtml("Fireworks", ["loader:fireworks"], [0,0.08,0.16,0.24,0.32,0.40,0.48,0.58,0.68,0.80,0.90], 1.6));
  await shot("fireworks-frames.png", opt, "file:///tmp/p251-fw.html", true);
  fs.writeFileSync("/tmp/p251-hb.html", frameHtml("Heartbeat", ["loader:heartbeat"], [0,0.08,0.12,0.18,0.24,0.36,0.50,0.70,0.90], 2.2));
  await shot("heartbeat-frames.png", opt, "file:///tmp/p251-hb.html", true);
  fs.writeFileSync("/tmp/p251-earth.html", frameHtml("Earth", ["more:globe"], [0,0.12,0.25,0.37,0.50,0.62,0.75,0.87], 2.2));
  await shot("earth-frames.png", opt, "file:///tmp/p251-earth.html", true);
  fs.writeFileSync("/tmp/p251-weather.html", frameHtml("Weather", ["more:weather"], [0,0.08,0.20,0.33,0.45,0.55,0.66,0.78,0.92], 2.2));
  await shot("weather-frames.png", opt, "file:///tmp/p251-weather.html", true);

  await shot("desktop-gallery.png", { viewport: { width: 1440, height: 2400 }, deviceScaleFactor: 2, colorScheme: "dark" }, url, true);

  const before = path.join(outDir, "before");
  compare(path.join(before, "plasma-frames.png"), path.join(outDir, "plasma-frames.png"), path.join(outDir, "plasma-compare.png"), "v2.50 (9×9 Plasma)", "v2.51 (beefed-up Plasma)");
  compare(path.join(before, "flame-frames.png"), path.join(outDir, "flame-frames.png"), path.join(outDir, "flame-compare.png"), "v2.50 Flame", "v2.51 Flame + halo");
  compare(path.join(before, "fireworks-frames.png"), path.join(outDir, "fireworks-frames.png"), path.join(outDir, "fireworks-compare.png"), "v2.50 Fireworks", "v2.51 Fireworks + halo");
  compare(path.join(before, "heartbeat-frames.png"), path.join(outDir, "heartbeat-frames.png"), path.join(outDir, "heartbeat-compare.png"), "v2.50 Heartbeat", "v2.51 Heartbeat + halo");
  compare(path.join(before, "earth-frames.png"), path.join(outDir, "earth-frames.png"), path.join(outDir, "earth-compare.png"), "v2.50 Earth 17×17", "v2.51 Earth 9×9 + terminator");
  compare(path.join(before, "weather-frames.png"), path.join(outDir, "weather-frames.png"), path.join(outDir, "weather-compare.png"), "v2.50 Weather 15×15", "v2.51 Weather 9×9 + halos");

  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });

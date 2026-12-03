const pw = require("playwright-core");
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");
const outDir = process.argv[2] || "/workspace/pixel-lab/review/v245";
const bundle = "/tmp/sheet-v245.js";
execSync(
  `npx esbuild tools/sheet-v245-entry.ts --bundle --platform=browser --format=iife --global-name=Sheet --outfile=${bundle}`,
  { cwd: path.resolve(__dirname, ".."), stdio: "inherit" },
);
const js = fs.readFileSync(bundle, "utf8");
const html = `<!doctype html><html><head><meta charset="utf-8"><title>Font atlas</title>
<style>
html,body{margin:0;background:#0a0a0a;color:#ccc;font:12px/1.3 Inter,system-ui,sans-serif}
.wrap{padding:20px}
h1{color:#fff;font-size:15px;margin:0 0 14px}
.grid{display:flex;flex-wrap:wrap;gap:12px}
figure{margin:0;background:#171717;border-radius:10px;padding:8px 10px;text-align:center}
canvas{display:block;image-rendering:pixelated}
figcaption{margin-top:6px;color:#aaa;font-family:ui-monospace,monospace}
</style></head><body><div class="wrap">
<h1>5×7 gallery font — A–Z 0–9</h1>
<div class="grid" id="g5"></div>
<h1 style="margin-top:22px">4×7 clock font — 0–9 and colon</h1>
<div class="grid" id="g4"></div>
</div>
<script>${js}</script>
<script>
function drawGlyph(target, glyphs, w, h, bit, ch, scale) {
  const fig = document.createElement("figure");
  const canvas = document.createElement("canvas");
  const pad = 1, cell = 8, dpr = 2;
  canvas.width = (w + pad * 2) * cell * dpr;
  canvas.height = (h + pad * 2) * cell * dpr;
  canvas.style.width = ((w + pad * 2) * cell) + "px";
  canvas.style.height = ((h + pad * 2) * cell) + "px";
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, (w + pad * 2) * cell, (h + pad * 2) * cell);
  const rows = glyphs[ch] || [];
  for (let y = 0; y < h; y++) {
    const bits = rows[y] || 0;
    for (let x = 0; x < w; x++) {
      const on = bits & (bit >> x);
      ctx.fillStyle = on ? "#ffd000" : "#2a2a20";
      const r = 1.5;
      const cx = (pad + x) * cell + cell / 2;
      const cy = (pad + y) * cell + cell / 2;
      ctx.beginPath();
      ctx.roundRect(cx - (cell * 0.75) / 2, cy - (cell * 0.75) / 2, cell * 0.75, cell * 0.75, r);
      ctx.fill();
    }
  }
  const cap = document.createElement("figcaption");
  cap.textContent = ch === ":" ? ":" : ch;
  fig.append(canvas, cap);
  target.append(fig);
}
const g5 = document.getElementById("g5");
for (const ch of "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789") {
  drawGlyph(g5, Sheet.GLYPHS, Sheet.FONT_W, Sheet.FONT_H, 16, ch, 8);
}
const sample = document.createElement("figure");
sample.innerHTML = "<figcaption style='margin:0'>NEW YORK · TOKYO</figcaption>";
// render a sample line
(function(){
  const text = "NEW YORK  TOKYO";
  const w = text.length * (Sheet.FONT_W + 1) - 1, h = Sheet.FONT_H, cell = 8, pad = 2, dpr = 2;
  const canvas = document.createElement("canvas");
  canvas.width = (w + pad * 2) * cell * dpr;
  canvas.height = (h + pad * 2) * cell * dpr;
  canvas.style.width = ((w + pad * 2) * cell) + "px";
  canvas.style.height = ((h + pad * 2) * cell) + "px";
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  ctx.fillStyle = "#000";
  ctx.fillRect(0,0,(w+pad*2)*cell,(h+pad*2)*cell);
  let ox = 0;
  for (const ch of text) {
    const rows = Sheet.GLYPHS[ch] || Sheet.GLYPHS[" "];
    for (let y=0;y<h;y++) {
      const bits = rows[y]||0;
      for (let x=0;x<Sheet.FONT_W;x++) {
        const on = bits & (16 >> x);
        ctx.fillStyle = on ? "#ffd000" : "#2a2a20";
        const cx = (pad + ox + x) * cell + cell/2;
        const cy = (pad + y) * cell + cell/2;
        ctx.beginPath();
        ctx.roundRect(cx - cell*0.75/2, cy - cell*0.75/2, cell*0.75, cell*0.75, 1.5);
        ctx.fill();
      }
    }
    ox += Sheet.FONT_W + 1;
  }
  sample.prepend(canvas);
  g5.append(sample);
})();
const g4 = document.getElementById("g4");
for (const ch of "0123456789:") {
  drawGlyph(g4, Sheet.CLOCK_GLYPHS, Sheet.CLOCK_W, Sheet.CLOCK_H, 8, ch, 8);
}
</script></body></html>`;
fs.writeFileSync("/tmp/font-atlas-v245.html", html);
(async () => {
  const b = await pw.chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
  const ctx = await b.newContext({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 2, colorScheme: "dark" });
  const pg = await ctx.newPage();
  await pg.goto("file:///tmp/font-atlas-v245.html", { waitUntil: "networkidle" });
  await pg.waitForTimeout(200);
  await pg.screenshot({ path: outDir + "/font-atlas.png", fullPage: true });
  console.log("wrote font-atlas.png");
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");
const root = path.resolve(__dirname, "..");
const bundle = "/tmp/sheet-v240.js";
execSync(
  `npx esbuild tools/sheet-v240-entry.ts --bundle --platform=browser --format=iife --global-name=Sheet --outfile=${bundle}`,
  { cwd: root, stdio: "inherit" },
);
const js = fs.readFileSync(bundle, "utf8");
const html = `<!doctype html>
<html><head><meta charset="utf-8"><title>Pixel Lab v2.40 contact sheet</title>
<style>
  html,body{margin:0;background:#000;color:#c8c8c8;font:12px/1.3 Inter,system-ui,sans-serif}
  h1{font-size:16px;font-weight:600;color:#fff;margin:0 0 4px}
  h2{font-size:12px;font-weight:600;color:#888;margin:24px 0 10px;letter-spacing:.04em;text-transform:uppercase}
  .meta{color:#666;margin-bottom:16px}
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px}
  figure{margin:0;background:#171717;border-radius:12px;padding:10px;display:flex;flex-direction:column;align-items:center;gap:8px}
  .well{width:100%;aspect-ratio:1;background:#000;border-radius:8px;display:flex;align-items:center;justify-content:center;overflow:hidden}
  canvas{display:block;background:transparent}
  figcaption{width:100%;text-align:center}
  .name{color:#fff;font-weight:500}
  .sub{color:#666;font-variant-numeric:tabular-nums;white-space:nowrap}
  .wrap{max-width:1280px;margin:0 auto;padding:24px}
</style></head>
<body><div class="wrap" id="root"></div>
<script>${js}</script>
<script>
  const root = document.getElementById("root");
  const examples = Sheet.GALLERY_EXAMPLES;
  const sections = Sheet.GALLERY_SECTIONS;
  const h1 = document.createElement("h1");
  h1.textContent = "Pixel Lab v2.40 — gallery pitch, true shape";
  const meta = document.createElement("p");
  meta.className = "meta";
  meta.textContent = examples.length + " examples at the Builder 96px / 9×9 pitch, centered in uniform cards. Still frame uses each example's baked phase (default 35%).";
  root.append(h1, meta);
  for (const s of sections) {
    const h2 = document.createElement("h2");
    h2.textContent = s.label;
    const grid = document.createElement("div");
    grid.className = "grid";
    for (const ex of examples.filter(e => e.tab === s.id)) {
      const fig = document.createElement("figure");
      const well = document.createElement("div");
      well.className = "well";
      const canvas = document.createElement("canvas");
      const info = Sheet.drawExample(canvas, ex.id);
      well.append(canvas);
      const cap = document.createElement("figcaption");
      cap.innerHTML = '<div class="name"></div><div class="sub"></div>';
      cap.querySelector(".name").textContent = ex.name;
      if (info) {
        const off = (ex.config && ex.config.showOff) ? "matrix" : "shape";
        cap.querySelector(".sub").textContent = info.cols + "×" + info.rows + " · " + info.duration + "s · " + info.color + " · " + Math.round(info.cssW) + "px · " + off;
      }
      fig.append(well, cap);
      grid.append(fig);
    }
    root.append(h2, grid);
  }
</script>
</body></html>`;
const outHtml = "/tmp/sheet-v240.html";
fs.writeFileSync(outHtml, html);
console.log("wrote", outHtml, "bytes", html.length);

const pw = require("playwright-core");
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const outDir = process.argv[3] || "/workspace/pixel-lab/review/v252";
const url = process.argv[2] || "http://127.0.0.1:4192/";
fs.mkdirSync(outDir, { recursive: true });

const bundle = "/tmp/sheet-v252.js";
execSync(
  `npx esbuild tools/v252-sheet-entry.ts --bundle --platform=browser --format=iife --global-name=Sheet --outfile=${bundle}`,
  { cwd: path.resolve(__dirname, ".."), stdio: "inherit" },
);
const js = fs.readFileSync(bundle, "utf8");

const html = `<!doctype html><html><head><meta charset="utf-8"><title>v2.52 shapes</title>
<style>
html,body{margin:0;background:#0a0a0a;color:#c8c8c8;font:12px/1.3 Inter,system-ui,sans-serif}
.wrap{padding:24px 28px 40px}
h1{font-size:16px;color:#fff;margin:0 0 6px;font-weight:600}
.sub{color:#888;margin:0 0 20px}
h2{font-size:13px;color:#fff;margin:22px 0 10px;font-weight:600}
.grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px}
figure{margin:0;background:#171717;border-radius:16px;padding:10px 10px 8px;display:flex;flex-direction:column;align-items:center;gap:8px}
.well{background:#000;border-radius:10px;display:flex;align-items:center;justify-content:center;padding:16px}
canvas{display:block}
figcaption{color:#888;font-size:11px;text-align:center}
</style></head><body><div class="wrap" id="root"></div>
<script>${js}</script>
<script>
const root = document.getElementById("root");
const h1 = document.createElement("h1");
h1.textContent = "Dot shapes — every option, with and without glow";
root.append(h1);
const sub = document.createElement("p");
sub.className = "sub";
sub.textContent = "Halo loader and Checker pattern. Gallery pitch (5px) and a larger 12px pitch.";
root.append(sub);

const kinds = [
  { id: "loader", label: "Halo" },
  { id: "pattern", label: "Checker" },
];
for (const kind of kinds) {
  for (const pitch of Sheet.PITCHES) {
    for (const glowOn of [false, true]) {
      const h2 = document.createElement("h2");
      h2.textContent = kind.label + " · " + pitch.label + " · " + (glowOn ? "Glow on" : "Glow off");
      const grid = document.createElement("div");
      grid.className = "grid";
      for (const shape of Sheet.SHAPES) {
        const fig = document.createElement("figure");
        const well = document.createElement("div");
        well.className = "well";
        const canvas = document.createElement("canvas");
        const cfg = Sheet.makeConfig(kind.id, shape.id, pitch.pitch, glowOn);
        const css = cfg.size;
        Sheet.renderToCanvas(canvas, cfg, css, 2, kind.id === "loader" ? 0.28 : 0);
        canvas.style.width = css + "px";
        canvas.style.height = (canvas.height / (canvas.width / css)) + "px";
        well.append(canvas);
        const cap = document.createElement("figcaption");
        cap.textContent = shape.label;
        fig.append(well, cap);
        grid.append(fig);
      }
      root.append(h2, grid);
    }
  }
}
</script></body></html>`;

(async () => {
  const b = await pw.chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
  const ctx = await b.newContext({ viewport: { width: 1440, height: 2200 }, deviceScaleFactor: 2 });
  const pg = await ctx.newPage();
  await pg.setContent(html, { waitUntil: "load" });
  await pg.waitForTimeout(200);
  const h = await pg.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight));
  await pg.setViewportSize({ width: 1440, height: Math.max(900, h + 20) });
  await pg.waitForTimeout(100);
  const dest = path.join(outDir, "shapes.png");
  await pg.screenshot({ path: dest, fullPage: true, type: "png" });
  console.log("wrote", dest);
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });

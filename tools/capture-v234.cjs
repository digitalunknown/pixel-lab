// v2.34 review shots: zoomed wrap crops for every pattern + Globe frame strip.
const pw = require("playwright-core");
const L = require("./lib.cjs");
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const url = process.argv[2] || "http://127.0.0.1:4177/";
const out = process.argv[3] || "/workspace/pixel-lab/review/v234";
fs.mkdirSync(out, { recursive: true });
const tmp = path.join(out, "_crops");
fs.mkdirSync(tmp, { recursive: true });

const ids = L.artsOfKind("pattern").map((a) => a.id);
const labels = Object.fromEntries(L.artsOfKind("pattern").map((a) => [a.id, a.label]));

function stillSvg(cfg, t) {
  const { svg } = L.renderSvg(cfg, { size: 96, xmlns: true, freeze: t, reducedMotion: true });
  return svg;
}

function globeSheet() {
  const p = L.LOADER_PRESETS.find((x) => x.id === "globe");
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
    <h1>Globe — spinning meridians, 9×9</h1>
    <p>A circular outline with an equator and meridians that travel across the disc (compressed at the limbs), plus dim continent bands. Occupancy only; colour and motion stay customisable.</p>
    <div class="grid-icons">${cells}</div>
  </main></body></html>`;
}

(async () => {
  const b = await pw.chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });

  {
    const pg = await b.newPage();
    const tmpHtml = "/tmp/globe-frames-v234.html";
    fs.writeFileSync(tmpHtml, globeSheet());
    await pg.setViewportSize({ width: 760, height: 520 });
    await pg.goto("file://" + tmpHtml, { waitUntil: "load" });
    const main = await pg.$("main");
    await main.screenshot({ path: path.join(out, "globe-frames.png") });
    console.log("wrote", path.join(out, "globe-frames.png"));
    await pg.close();
  }

  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const pg = await ctx.newPage();
  await pg.addInitScript(() => {
    localStorage.clear();
    localStorage.setItem("ui-theme", "dark");
  });
  await pg.goto(url, { waitUntil: "networkidle" });
  await pg.waitForTimeout(500);
  await pg.getByRole("tab", { name: "Patterns" }).click();
  await pg.waitForTimeout(350);
  await pg.locator("[data-testid=switch-preview-tile]").click();
  await pg.waitForTimeout(700);

  for (const id of ids) {
    const art = L.ART_BY_ID[id];
    const thumb = pg.locator(`[data-testid="thumb-${art.label}"]`);
    await thumb.scrollIntoViewIfNeeded();
    await thumb.click();
    await pg.waitForTimeout(350);
    const host = pg.locator("[data-testid=main-preview-host]");
    const box = await host.boundingBox();
    const periodX = Number(await host.getAttribute("data-period-x"));
    const cellPx = Number(await host.getAttribute("data-cell-px"));
    const px = await pg.locator("[data-testid=main-preview]").getAttribute("data-px");
    const destW = Number((px || "0x0").split("x")[0]);
    if (!box || !periodX || !destW) {
      console.warn("skip crop", id, { box, periodX, destW });
      continue;
    }
    const dpr = destW / box.width;
    const periodCss = periodX / dpr;
    const cellCss = cellPx / dpr;
    const clipW = Math.max(48, cellCss * 4);
    const clipH = Math.max(48, cellCss * 4);
    const clipX = box.x + periodCss - clipW / 2;
    const clipY = box.y + cellCss * 2;
    await pg.screenshot({
      path: path.join(tmp, `${id}.png`),
      clip: {
        x: Math.max(0, clipX),
        y: Math.max(0, clipY),
        width: clipW,
        height: clipH,
      },
    });
  }

  await b.close();

  const script = `
from PIL import Image, ImageDraw, ImageFont
import os
ids = ${JSON.stringify(ids)}
labels = ${JSON.stringify(labels)}
tmp = ${JSON.stringify(tmp)}
out = ${JSON.stringify(path.join(out, "patterns-wrap-contact.png"))}
cols, cell, labelH, pad = 6, 180, 22, 12
rows = (len(ids) + cols - 1) // cols
W = pad * 2 + cols * cell + (cols - 1) * pad
H = pad * 2 + rows * (cell + labelH) + (rows - 1) * pad
img = Image.new("RGB", (W, H), (10, 10, 10))
draw = ImageDraw.Draw(img)
try:
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 14)
except Exception:
    font = ImageFont.load_default()
for i, id in enumerate(ids):
    fp = os.path.join(tmp, id + ".png")
    if not os.path.exists(fp):
        continue
    r, c = divmod(i, cols)
    x = pad + c * (cell + pad)
    y = pad + r * (cell + labelH + pad)
    im = Image.open(fp).convert("RGB")
    im = im.resize((cell, cell), Image.Resampling.NEAREST)
    img.paste(im, (x, y))
    draw.rectangle([x, y, x + cell - 1, y + cell - 1], outline=(60, 60, 60))
    draw.line([(x + cell // 2, y), (x + cell // 2, y + cell - 1)], fill=(255, 80, 80), width=1)
    draw.text((x, y + cell + 4), labels.get(id, id), fill=(220, 220, 220), font=font)
img.save(out)
print("wrote", out, img.size)
`;
  execFileSync("python3", ["-c", script], { stdio: "inherit" });
  console.log("wrote", out);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

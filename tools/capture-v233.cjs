// v2.33 review shots: full-bleed desktop + zoomed seam crops for every pattern.
const pw = require("playwright-core");
const L = require("./lib.cjs");
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const url = process.argv[2] || "http://127.0.0.1:4177/";
const out = process.argv[3] || "/workspace/pixel-lab/review/v233";
fs.mkdirSync(out, { recursive: true });
const tmp = path.join(out, "_crops");
fs.mkdirSync(tmp, { recursive: true });

const ids = L.artsOfKind("pattern").map((a) => a.id);
const labels = Object.fromEntries(L.artsOfKind("pattern").map((a) => [a.id, a.label]));

(async () => {
  const b = await pw.chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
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

  const stage = pg.locator("[data-testid=stage]");
  await stage.screenshot({ path: path.join(out, "tiled-desktop.png") });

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

  const files = ids.map((id) => path.join(tmp, `${id}.png`)).filter((f) => fs.existsSync(f));
  const cols = 6;
  const rows = Math.ceil(files.length / cols);
  const cell = 180;
  const labelH = 22;
  const pad = 12;
  const script = `
from PIL import Image, ImageDraw, ImageFont
import os
ids = ${repr(ids)}
labels = ${repr(labels)}
tmp = ${repr(tmp)}
out = ${repr(path.join(out, "seams-contact.png"))}
cols, cell, labelH, pad = ${cols}, ${cell}, ${labelH}, ${pad}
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
    # mid crosshair at the tile boundary (crop is centered on period)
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

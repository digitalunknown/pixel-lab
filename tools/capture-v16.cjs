// Review shots for v1.6: equalizer frame strip (peaks/valleys) + mobile/desktop gradient UI.
const pw = require("playwright-core");
const fs = require("fs");
const path = require("path");
const { PNG } = require("pngjs");
const { execSync } = require("child_process");

const url = process.argv[2] || "http://127.0.0.1:5306/";
const OUT = path.resolve(__dirname, "../review/v16");
fs.mkdirSync(OUT, { recursive: true });
const src = fs.readFileSync(__dirname + "/parity.iife.js", "utf8");
const L = require("./lib.cjs");

const stitch = (images, gap, vertical) => {
  const w = vertical ? Math.max(...images.map((i) => i.width)) : images.reduce((a, i) => a + i.width, 0) + gap * (images.length - 1);
  const h = vertical ? images.reduce((a, i) => a + i.height, 0) + gap * (images.length - 1) : Math.max(...images.map((i) => i.height));
  const out = new PNG({ width: w, height: h });
  out.data.fill(0x12);
  let x = 0, y = 0;
  for (const im of images) {
    for (let yy = 0; yy < im.height; yy++) for (let xx = 0; xx < im.width; xx++) {
      const si = (yy * im.width + xx) * 4, di = ((y + yy) * w + (x + xx)) * 4;
      out.data[di] = im.data[si]; out.data[di + 1] = im.data[si + 1]; out.data[di + 2] = im.data[si + 2]; out.data[di + 3] = im.data[si + 3];
    }
    if (vertical) y += im.height + gap; else x += im.width + gap;
  }
  return out;
};

(async () => {
  const b = await pw.chromium.launch();
  const pg = await (await b.newContext({ viewport: { width: 900, height: 400 }, deviceScaleFactor: 1 })).newPage();
  await pg.setContent(`<body style="margin:0;background:#0b0b0f"></body>`);
  await pg.addScriptTag({ content: src });

  const cfg = L.applyLoaderPreset(L.LOADER_PRESETS.find((p) => p.id === "equalizer"));
  const frames = 8;
  const dur = cfg.duration;
  const images = [];
  for (let i = 0; i < frames; i++) {
    const T = (i / frames) * dur;
    const buf = await pg.evaluate(async ({ cfg, T }) => {
      const model = PX.buildModel(cfg);
      const pxW = 192;
      const sc = PX.buildScene(cfg, pxW);
      const cv = document.createElement("canvas");
      cv.width = sc.w; cv.height = sc.h;
      PX.drawScene(cv.getContext("2d"), sc, T);
      return cv.toDataURL("image/png");
    }, { cfg, T });
    const im = PNG.sync.read(Buffer.from(buf.split(",")[1], "base64"));
    images.push(im);
    fs.writeFileSync(path.join(OUT, `equalizer-frame-${String(i + 1).padStart(2, "0")}.png`), PNG.sync.write(im));
  }
  fs.writeFileSync(path.join(OUT, "equalizer-strip.png"), PNG.sync.write(stitch(images, 12, false)));

  // denser frames for a short looping gif
  const gifFramesDir = path.join(OUT, "eq-frames");
  fs.mkdirSync(gifFramesDir, { recursive: true });
  const N = 24;
  for (let i = 0; i < N; i++) {
    const T = (i / N) * dur;
    const buf = await pg.evaluate(async ({ cfg, T }) => {
      const pxW = 192;
      const sc = PX.buildScene(cfg, pxW);
      const cv = document.createElement("canvas");
      cv.width = sc.w; cv.height = sc.h;
      PX.drawScene(cv.getContext("2d"), sc, T);
      return cv.toDataURL("image/png");
    }, { cfg, T });
    fs.writeFileSync(path.join(gifFramesDir, `f${String(i).padStart(2, "0")}.png`), Buffer.from(buf.split(",")[1], "base64"));
  }
  try {
    execSync(`ffmpeg -y -framerate 15 -i ${gifFramesDir}/f%02d.png -vf "scale=192:-1:flags=neighbor,split[s0][s1];[s0]palettegen=max_colors=64[p];[s1][p]paletteuse=dither=none" ${OUT}/equalizer-loop.gif`, { stdio: "pipe" });
  } catch (e) { console.error("gif failed", e.message); }
  await b.close();

  // UI screenshots
  const shots = [
    ["chromium", "mobile", { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }],
    ["chromium", "desktop", { viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 2 }],
    ["webkit", "mobile", { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }],
  ];
  for (const [engine, profile, ctxOpts] of shots) {
    const headed = engine === "webkit"; // headless webkit blanks the worker canvas
    const br = await pw[engine].launch(headed ? { headless: false } : {});
    const page = await (await br.newContext(ctxOpts)).newPage();
    await page.goto(url);
    await page.waitForTimeout(700);
    await page.locator("[data-testid=thumb-Equalizer]").click();
    await page.waitForTimeout(400);
    if (profile === "mobile") {
      await page.click("[data-testid=size-control]");
      await page.waitForTimeout(200);
      await page.getByRole("menuitemradio").filter({ hasText: "64px" }).first().click();
      await page.waitForTimeout(300);
    }
    await page.screenshot({ path: path.join(OUT, `${engine}-${profile}-top.png`), fullPage: false });
    await page.screenshot({ path: path.join(OUT, `${engine}-${profile}-full.png`), fullPage: true });
    const pal = page.locator("[data-testid=gradient-presets]");
    await pal.scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    await pal.screenshot({ path: path.join(OUT, `${engine}-${profile}-gradients.png`) });
    const sw = page.locator("[data-testid=palette]");
    await sw.screenshot({ path: path.join(OUT, `${engine}-${profile}-palette.png`) });
    if (profile === "mobile" && engine === "chromium") {
      await page.locator("[data-testid=gradient-preset][data-gradient=voltage]").click();
      await page.waitForTimeout(300);
      await sw.screenshot({ path: path.join(OUT, "mobile-voltage-applied.png") });
      await page.locator("[data-testid=gradient-preset][data-gradient=sunset]").click();
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(OUT, "chromium-mobile-sunset.png"), fullPage: false });
    }
    await br.close();
  }
  console.log(JSON.stringify({ out: OUT, frames, gif: fs.existsSync(path.join(OUT, "equalizer-loop.gif")) }));
})();

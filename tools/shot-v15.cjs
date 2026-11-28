const pw = require("playwright-core");
const url = process.argv[2] || "http://127.0.0.1:5304";
const out = process.argv[3] || "../review/v15";
(async () => {
  for (const engine of ["chromium", "webkit"]) {
    for (const [profile, viewport, dpr] of [["desktop", { width: 1440, height: 1020 }, 2], ["mobile", { width: 390, height: 844 }, 3]]) {
      const b = await pw[engine].launch();
      const ctx = await b.newContext({
        viewport,
        deviceScaleFactor: dpr,
        ...(profile === "mobile" ? { isMobile: true, hasTouch: true } : {}),
      });
      const pg = await ctx.newPage();
      await pg.goto(url);
      await pg.waitForTimeout(900);
      await pg.screenshot({ path: `${out}/${engine}-${profile}-top.png`, fullPage: false });
      if (profile === "mobile") {
        await pg.locator("[data-testid=controls]").scrollIntoViewIfNeeded();
        await pg.waitForTimeout(200);
        await pg.screenshot({ path: `${out}/${engine}-${profile}-presets.png`, fullPage: false });
        const pal = pg.locator("[data-testid=palette]");
        await pal.scrollIntoViewIfNeeded();
        await pg.waitForTimeout(200);
        await pal.screenshot({ path: `${out}/${engine}-${profile}-swatches.png` });
        await pg.locator("[data-testid=export]").scrollIntoViewIfNeeded();
        await pg.waitForTimeout(200);
        await pg.screenshot({ path: `${out}/${engine}-${profile}-export.png`, fullPage: false });
      } else {
        await pg.locator("[data-testid=palette]").scrollIntoViewIfNeeded();
        await pg.waitForTimeout(200);
        await pg.locator("[data-testid=palette]").screenshot({ path: `${out}/${engine}-${profile}-swatches.png` });
      }
      await pg.screenshot({ path: `${out}/${engine}-${profile}-full.png`, fullPage: true });
      await b.close();
    }
  }
  // Headed WebKit so the worker canvas actually paints (headless WebKit leaves it blank)
  const b = await pw.webkit.launch({ headless: false });
  const pg = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })).newPage();
  await pg.goto(url);
  await pg.waitForTimeout(1200);
  const { execSync } = require("child_process");
  execSync("ffmpeg -y -loglevel error -f x11grab -video_size 1920x1200 -i $DISPLAY -frames:v 1 " + out + "/headed-webkit-mobile.png");
  await b.close();
  console.log("ok");
})();

// Review shots for v1.7 monochrome chrome: mobile 390x844 + desktop, Chromium + WebKit, light and dark.
const pw = require("playwright-core");
const fs = require("fs");
const path = require("path");
const url = process.argv[2] || "http://127.0.0.1:5307/";
const OUT = path.resolve(__dirname, "../review/v17");
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const shots = [
    ["chromium", "mobile", { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }],
    ["chromium", "desktop", { viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 2 }],
    ["webkit", "mobile", { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }],
    ["webkit", "desktop", { viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 2 }],
  ];
  for (const [engine, profile, ctxOpts] of shots) {
    for (const mode of ["light", "dark"]) {
      const headed = engine === "webkit";
      const br = await pw[engine].launch(headed ? { headless: false } : {});
      const page = await (await br.newContext(ctxOpts)).newPage();
      await page.addInitScript((m) => localStorage.setItem("ui-theme", m), mode);
      await page.goto(url);
      await page.waitForTimeout(800);
      const base = `${engine}-${profile}-${mode}`;
      await page.screenshot({ path: path.join(OUT, `${base}-top.png`), fullPage: false });
      await page.screenshot({ path: path.join(OUT, `${base}-full.png`), fullPage: true });
      // parameters (toggles + sliders) — the tokens most likely to still be purple
      const params = page.locator("text=Stroke weight").first();
      if (await params.count()) {
        await params.scrollIntoViewIfNeeded();
        await page.waitForTimeout(200);
        await page.screenshot({ path: path.join(OUT, `${base}-params.png`), fullPage: false });
      }
      const pal = page.locator("[data-testid=palette]");
      if (await pal.count()) {
        await pal.scrollIntoViewIfNeeded();
        await page.waitForTimeout(200);
        await pal.screenshot({ path: path.join(OUT, `${base}-palette.png`) });
      }
      await br.close();
    }
  }
  console.log(JSON.stringify({ out: OUT, files: fs.readdirSync(OUT).length }));
})();

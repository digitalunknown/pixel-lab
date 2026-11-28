// v2.17: mobile rectangular US Flag waving on a fixed grid (96px width).
const pw = require("playwright-core");
const fs = require("fs");
const path = require("path");
const url = process.argv[2] || "http://127.0.0.1:4173/";
const out = process.argv[3] || "/workspace/pixel-lab/review/v217";
fs.mkdirSync(out, { recursive: true });
const launch = () => pw.chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });

(async () => {
  const b = await launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const pg = await ctx.newPage();
  await pg.addInitScript(() => {
    localStorage.clear();
    localStorage.setItem("ui-theme", "dark");
  });
  await pg.goto(url, { waitUntil: "networkidle" });
  await pg.waitForTimeout(400);
  const flag = pg.locator("[data-testid='thumb-US Flag']");
  await flag.scrollIntoViewIfNeeded();
  await flag.click();
  await pg.waitForTimeout(800);
  await pg.locator("[data-testid=preview-frame]").screenshot({ path: path.join(out, "flag-grid-wave-mobile-96.png") });
  console.log("wrote", "flag-grid-wave-mobile-96");

  const tog = pg.locator("[data-testid=section-toggle-button]");
  await tog.scrollIntoViewIfNeeded();
  if ((await tog.getAttribute("aria-expanded")) === "false") {
    await tog.click();
    await pg.waitForTimeout(200);
  }
  const sw = pg.locator("[data-testid=switch-preview-as-button]");
  if ((await sw.locator("[data-selected]").count()) === 0) {
    await sw.click();
    await pg.waitForTimeout(500);
  }
  await pg.locator("[data-testid=preview-frame]").screenshot({ path: path.join(out, "flag-grid-wave-button-mobile-96.png") });
  console.log("wrote", "flag-grid-wave-button-mobile-96");
  await ctx.close();
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

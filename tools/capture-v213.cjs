// v2.13: default 96px preview on mobile (and with button on).
const pw = require("playwright-core");
const fs = require("fs");
const path = require("path");
const url = process.argv[2] || "http://127.0.0.1:4173/";
const out = process.argv[3] || "/workspace/pixel-lab/review/v213";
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
  await pg.waitForTimeout(500);
  await pg.locator("[data-testid=preview-frame]").screenshot({ path: path.join(out, "default-mobile-96.png") });
  console.log("wrote", "default-mobile-96");
  await pg.screenshot({ path: path.join(out, "full-mobile-96.png"), fullPage: true });
  console.log("wrote", "full-mobile-96");

  const t = pg.locator("[data-testid=section-toggle-button]");
  await t.scrollIntoViewIfNeeded();
  if ((await t.getAttribute("aria-expanded")) === "false") {
    await t.click();
    await pg.waitForTimeout(200);
  }
  const sw = pg.locator("[data-testid=switch-preview-as-button]");
  if ((await sw.locator("[data-selected]").count()) === 0) {
    await sw.click();
    await pg.waitForTimeout(300);
  }
  await pg.locator("[data-testid=preview-frame]").screenshot({ path: path.join(out, "button-mobile-96.png") });
  console.log("wrote", "button-mobile-96");
  await ctx.close();
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

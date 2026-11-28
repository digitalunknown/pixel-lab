// v2.14: mobile button at 96px — px gap, typographic label with no glow.
const pw = require("playwright-core");
const fs = require("fs");
const path = require("path");
const url = process.argv[2] || "http://127.0.0.1:4173/";
const out = process.argv[3] || "/workspace/pixel-lab/review/v214";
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
  const tog = pg.locator("[data-testid=section-toggle-button]");
  await tog.scrollIntoViewIfNeeded();
  if ((await tog.getAttribute("aria-expanded")) === "false") {
    await tog.click();
    await pg.waitForTimeout(200);
  }
  const sw = pg.locator("[data-testid=switch-preview-as-button]");
  if ((await sw.locator("[data-selected]").count()) === 0) {
    await sw.click();
    await pg.waitForTimeout(300);
  }
  await pg.locator("[data-testid=preview-frame]").screenshot({ path: path.join(out, "button-mobile-96-no-label-glow.png") });
  console.log("wrote", "button-mobile-96-no-label-glow");
  await ctx.close();
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

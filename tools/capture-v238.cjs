const pw = require("playwright-core");
const fs = require("fs");
const outDir = process.argv[3] || "/workspace/pixel-lab/review/v238";
const url = process.argv[2] || "http://127.0.0.1:4180/";
fs.mkdirSync(outDir, { recursive: true });

const IPHONE = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
  userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
};

(async () => {
  const b = await pw.chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });

  async function shot(name, opts, setup) {
    const ctx = await b.newContext(opts);
    const pg = await ctx.newPage();
    await pg.addInitScript(() => { try { localStorage.clear(); } catch {} });
    await pg.goto(url, { waitUntil: "networkidle" });
    await pg.waitForTimeout(800);
    if (setup) await setup(pg);
    await pg.waitForTimeout(600);
    const path = outDir + "/" + name;
    await pg.screenshot({ path, fullPage: false });
    console.log("wrote", path);
    await ctx.close();
  }

  const desk = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: "dark" };
  await shot("desktop-gallery.png", desk);
  await shot("desktop-builder.png", desk, async (pg) => {
    await pg.locator("[data-testid=view-nav]").getByRole("tab", { name: "Builder", exact: true }).click();
    await pg.waitForTimeout(600);
  });
  await shot("mobile-gallery.png", { ...IPHONE, colorScheme: "dark" });
  await shot("mobile-builder.png", { ...IPHONE, colorScheme: "dark" }, async (pg) => {
    await pg.locator("[data-testid=view-nav]").getByRole("tab", { name: "Builder", exact: true }).click();
    await pg.waitForTimeout(600);
  });

  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });

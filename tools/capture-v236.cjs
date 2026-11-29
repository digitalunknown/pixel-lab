// v2.36 review shots: always-dark desktop + mobile, including Patterns / Preview tile.
const pw = require("playwright-core");
const L = require("./lib.cjs");
const fs = require("fs");
const path = require("path");
const url = process.argv[2] || "http://127.0.0.1:4180/";
const out = process.argv[3] || "/workspace/pixel-lab/review/v236";
fs.mkdirSync(out, { recursive: true });

const orbitCfg = L.applyLoaderPreset(L.LOADER_PRESETS[0]);
const checkCfg = L.clampConfig({ ...L.kindDefaults("pattern"), art: "checker" });
const LIBRARY = [
  { id: "lib-orbit", name: "My orbit", createdAt: 2, updatedAt: 2, config: orbitCfg },
  { id: "lib-check", name: "Checker save", createdAt: 3, updatedAt: 3, config: checkCfg },
];

const IPHONE = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
  userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
};

async function seed(pg, items) {
  await pg.addInitScript((lib) => {
    localStorage.clear();
    localStorage.setItem("ui-theme", "light");
    localStorage.setItem("pixel-lab:library:v1", JSON.stringify(lib));
  }, items);
}

(async () => {
  const b = await pw.chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });

  {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: "light" });
    const pg = await ctx.newPage();
    await seed(pg, LIBRARY);
    await pg.goto(url, { waitUntil: "networkidle" });
    await pg.waitForTimeout(800);
    await pg.screenshot({ path: path.join(out, "desktop-dark.png"), fullPage: false });

    await pg.getByRole("tab", { name: "Patterns" }).click();
    await pg.waitForTimeout(400);
    await pg.locator("[data-testid=switch-preview-tile]").click();
    await pg.waitForTimeout(700);
    await pg.screenshot({ path: path.join(out, "desktop-patterns-tiled.png"), fullPage: false });
    await ctx.close();
  }

  {
    const ctx = await b.newContext({ ...IPHONE, colorScheme: "light" });
    const pg = await ctx.newPage();
    await seed(pg, LIBRARY);
    await pg.goto(url, { waitUntil: "networkidle" });
    await pg.waitForTimeout(800);
    await pg.screenshot({ path: path.join(out, "mobile-dark.png"), fullPage: false });

    await pg.getByRole("tab", { name: "Patterns" }).click();
    await pg.waitForTimeout(400);
    await pg.locator("[data-testid=switch-preview-tile]").scrollIntoViewIfNeeded();
    await pg.locator("[data-testid=switch-preview-tile]").click();
    await pg.waitForTimeout(700);
    await pg.evaluate(() => window.scrollTo(0, 0));
    await pg.waitForTimeout(200);
    await pg.screenshot({ path: path.join(out, "mobile-patterns-tiled.png"), fullPage: false });
    await ctx.close();
  }

  await b.close();
  console.log("wrote", out);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

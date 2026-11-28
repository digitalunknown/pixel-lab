// v2.11 review shots: pill-shaped matched button at 24px and 64px on mobile and desktop.
const pw = require("playwright-core");
const fs = require("fs");
const path = require("path");
const url = process.argv[2] || "http://127.0.0.1:4173/";
const out = process.argv[3] || "/workspace/pixel-lab/review/v211";
fs.mkdirSync(out, { recursive: true });

async function ensureTheme(pg, theme) {
  const current = await pg.evaluate(() => (document.documentElement.classList.contains("dark-mode") ? "dark" : "light"));
  if (current !== theme) {
    await pg.locator("[data-testid=theme-toggle]").click();
    await pg.waitForTimeout(150);
  }
}

async function openButton(pg) {
  const t = pg.locator("[data-testid=section-toggle-button]");
  await t.scrollIntoViewIfNeeded();
  if ((await t.getAttribute("aria-expanded")) === "false") {
    await t.click();
    await pg.waitForTimeout(200);
  }
  const sw = pg.locator("[data-testid=switch-preview-as-button]");
  const on = await sw.locator("[role=switch]").getAttribute("aria-checked");
  if (on !== "true") {
    await sw.click();
    await pg.waitForTimeout(200);
  }
}

async function setSize(pg, px) {
  const current = await pg.locator("[data-testid=canvas]").getAttribute("data-size");
  if (current === String(px)) return;
  await pg.click("[data-testid=size-control]");
  await pg.waitForTimeout(200);
  await pg.getByRole("menuitemradio").filter({ hasText: `${px}px` }).first().click();
  await pg.waitForTimeout(350);
}

(async () => {
  const b = await pw.chromium.launch();
  const shotFrame = async (pg, name) => {
    await pg.locator("[data-testid=preview-frame]").screenshot({ path: path.join(out, `${name}.png`) });
    console.log("wrote", name);
  };

  // Mobile (iPhone-ish) 24px and 64px — the reported bug case
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    const pg = await ctx.newPage();
    await pg.addInitScript(() => {
      localStorage.clear();
      localStorage.setItem("ui-theme", "dark");
    });
    await pg.goto(url, { waitUntil: "networkidle" });
    await pg.waitForTimeout(400);
    await ensureTheme(pg, "dark");
    await openButton(pg);
    await setSize(pg, 24);
    await shotFrame(pg, "button-pill-mobile-24");
    await pg.screenshot({ path: path.join(out, "full-mobile-24.png"), fullPage: true });
    console.log("wrote", "full-mobile-24");
    await setSize(pg, 64);
    await shotFrame(pg, "button-pill-mobile-64");
    await pg.screenshot({ path: path.join(out, "full-mobile-64.png"), fullPage: true });
    console.log("wrote", "full-mobile-64");
    await ctx.close();
  }

  // Desktop 24 / 64, four positions at 24, plus manual 100%
  {
    const ctx = await b.newContext({ viewport: { width: 1400, height: 1100 }, deviceScaleFactor: 2 });
    const pg = await ctx.newPage();
    await pg.addInitScript(() => {
      localStorage.clear();
      localStorage.setItem("ui-theme", "dark");
    });
    await pg.goto(url, { waitUntil: "networkidle" });
    await pg.waitForTimeout(400);
    await ensureTheme(pg, "dark");
    await openButton(pg);
    await setSize(pg, 24);
    await shotFrame(pg, "button-pill-desktop-24");
    for (const pos of ["left", "right", "top", "bottom"]) {
      await pg.locator(`[data-testid=button-pos] [data-pos=${pos}]`).click();
      await pg.waitForTimeout(150);
      await shotFrame(pg, `button-pill-desktop-24-${pos}`);
    }
    await pg.locator(`[data-testid=button-pos] [data-pos=left]`).click();
    await setSize(pg, 64);
    await shotFrame(pg, "button-pill-desktop-64");

    const matchSw = pg.locator("[data-testid=switch-match-pixels]");
    if (await matchSw.locator("[data-selected]").count()) {
      await matchSw.click();
      await pg.waitForTimeout(250);
    }
    const rad = pg.locator("[data-testid=slider-button-radius]");
    await rad.scrollIntoViewIfNeeded();
    await pg.locator("[data-testid=slider-button-radius-input]").click();
    await pg.waitForTimeout(150);
    const typable = rad.locator("input:not([type=range])").first();
    if (await typable.count()) {
      await typable.fill("100");
      await typable.press("Enter");
    } else {
      await pg.keyboard.type("100");
      await pg.keyboard.press("Enter");
    }
    await pg.waitForTimeout(250);
    await shotFrame(pg, "button-pill-desktop-64-manual-100");
    await ctx.close();
  }

  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

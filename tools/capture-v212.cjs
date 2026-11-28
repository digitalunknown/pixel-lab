// v2.12 review shots: typographic matched label + 30% fill, mobile 24 dark/light, desktop 64.
const pw = require("playwright-core");
const fs = require("fs");
const path = require("path");
const url = process.argv[2] || "http://127.0.0.1:4173/";
const out = process.argv[3] || "/workspace/pixel-lab/review/v212";
fs.mkdirSync(out, { recursive: true });

const launch = () => pw.chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });

async function ensureTheme(pg, theme) {
  const current = await pg.evaluate(() => (document.documentElement.classList.contains("dark-mode") ? "dark" : "light"));
  if (current !== theme) {
    await pg.locator("[data-testid=theme-toggle]").click();
    await pg.waitForTimeout(200);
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
  if ((await sw.locator("[data-selected]").count()) === 0) {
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
  const b = await launch();
  const shotFrame = async (pg, name) => {
    await pg.locator("[data-testid=preview-frame]").screenshot({ path: path.join(out, `${name}.png`) });
    console.log("wrote", name);
  };

  // Mobile 24px dark + light (Neutral, match on, default 30% fill)
  for (const theme of ["dark", "light"]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    const pg = await ctx.newPage();
    await pg.addInitScript((th) => {
      localStorage.clear();
      localStorage.setItem("ui-theme", th);
    }, theme);
    await pg.goto(url, { waitUntil: "networkidle" });
    await pg.waitForTimeout(400);
    await ensureTheme(pg, theme);
    await openButton(pg);
    await setSize(pg, 24);
    await shotFrame(pg, `button-mobile-24-${theme}`);
    await pg.screenshot({ path: path.join(out, `full-mobile-24-${theme}.png`), fullPage: true });
    console.log("wrote", `full-mobile-24-${theme}`);
    await ctx.close();
  }

  // Desktop 64px dark: default Neutral, magma, ocean, pacman, manual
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
    await setSize(pg, 64);
    await shotFrame(pg, "button-desktop-64");
    for (const preset of ["magma", "ocean"]) {
      const tile = pg.locator(`[data-testid=gradient-preset][data-gradient=${preset}]`);
      await tile.scrollIntoViewIfNeeded();
      await tile.click();
      await pg.waitForTimeout(200);
      await shotFrame(pg, `button-desktop-64-${preset}`);
    }
    await pg.locator("[data-testid=thumb-Pac-Man]").scrollIntoViewIfNeeded();
    await pg.locator("[data-testid=thumb-Pac-Man]").click();
    await pg.waitForTimeout(400);
    await shotFrame(pg, "button-desktop-64-pacman");

    // Back to Orbit + Neutral, manual mode
    await pg.locator("[data-testid=thumb-Orbit]").scrollIntoViewIfNeeded();
    await pg.locator("[data-testid=thumb-Orbit]").click();
    await pg.waitForTimeout(200);
    const neu = pg.locator("[data-testid=gradient-preset][data-gradient=neutral]");
    if (await neu.count()) {
      await neu.scrollIntoViewIfNeeded();
      await neu.click();
      await pg.waitForTimeout(150);
    }
    const matchSw = pg.locator("[data-testid=switch-match-pixels]");
    if (await matchSw.locator("[data-selected]").count()) {
      await matchSw.click();
      await pg.waitForTimeout(250);
    }
    await shotFrame(pg, "button-desktop-64-manual");
    await ctx.close();
  }

  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

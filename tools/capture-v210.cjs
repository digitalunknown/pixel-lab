// v2.10 review shots: hierarchy, density, motion tiles, matched button.
const pw = require("playwright-core");
const fs = require("fs");
const path = require("path");
const url = process.argv[2] || "http://127.0.0.1:4173/";
const out = process.argv[3] || "/workspace/pixel-lab/review/v210";
fs.mkdirSync(out, { recursive: true });

async function shotFullPane(pg, dest) {
  const pane = pg.locator("[data-testid=controls-pane]");
  await pg.evaluate(() => {
    const el = document.querySelector("[data-testid=controls-pane]");
    const chain = [];
    let n = el;
    while (n && n !== document.body) {
      chain.push({ el: n, height: n.style.height, maxHeight: n.style.maxHeight, overflow: n.style.overflow, overflowY: n.style.overflowY });
      n = n.parentElement;
    }
    window.__v210PaneRestore = chain;
    for (const c of chain) {
      c.el.style.height = "auto";
      c.el.style.maxHeight = "none";
      c.el.style.overflow = "visible";
      c.el.style.overflowY = "visible";
    }
    document.documentElement.style.height = "auto";
    document.body.style.height = "auto";
    document.body.style.overflow = "visible";
    el.style.width = "350px";
  });
  await pg.waitForTimeout(80);
  await pane.screenshot({ path: dest });
  console.log("wrote", path.basename(dest, ".png"));
  await pg.evaluate(() => {
    for (const c of window.__v210PaneRestore || []) {
      c.el.style.height = c.height;
      c.el.style.maxHeight = c.maxHeight;
      c.el.style.overflow = c.overflow;
      c.el.style.overflowY = c.overflowY;
    }
    document.documentElement.style.height = "";
    document.body.style.height = "";
    document.body.style.overflow = "";
  });
}

async function ensureTheme(pg, theme) {
  const current = await pg.evaluate(() => document.documentElement.classList.contains("dark-mode") ? "dark" : "light");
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

(async () => {
  const b = await pw.chromium.launch();

  // Desktop + mobile dark defaults
  for (const [profile, viewport, dpr, mobile] of [
    ["desktop", { width: 1400, height: 1100 }, 2, false],
    ["mobile", { width: 390, height: 844 }, 3, true],
  ]) {
    const ctx = await b.newContext({ viewport, deviceScaleFactor: dpr, isMobile: mobile, hasTouch: mobile });
    const pg = await ctx.newPage();
    await pg.addInitScript(() => { localStorage.clear(); localStorage.setItem("ui-theme", "dark"); });
    await pg.goto(url, { waitUntil: "networkidle" });
    await pg.waitForTimeout(500);
    await ensureTheme(pg, "dark");
    const shot = (name, opts = {}) =>
      pg.screenshot({ path: path.join(out, `${name}.png`), ...opts }).then(() => console.log("wrote", name));

    if (profile === "desktop") {
      await shotFullPane(pg, path.join(out, "panel-desktop-dark-default.png"));
      await shot("full-desktop-dark-default");
    } else {
      await shot("full-mobile-dark-default", { fullPage: true });
    }
    await ctx.close();
  }

  // Density airy / chunky + motion + matched button (desktop dark)
  const ctx = await b.newContext({ viewport: { width: 1400, height: 1100 }, deviceScaleFactor: 2 });
  const pg = await ctx.newPage();
  await pg.addInitScript(() => { localStorage.clear(); localStorage.setItem("ui-theme", "dark"); });
  await pg.goto(url, { waitUntil: "networkidle" });
  await pg.waitForTimeout(400);
  await ensureTheme(pg, "dark");

  const frame = pg.locator("[data-testid=preview-frame]");
  const dens = pg.locator("[data-testid=slider-density]");
  await dens.scrollIntoViewIfNeeded();
  let box = await dens.boundingBox();
  await pg.mouse.click(box.x + 8, box.y + box.height / 2);
  await pg.waitForTimeout(250);
  await frame.screenshot({ path: path.join(out, "density-airy.png") });
  console.log("wrote", "density-airy");
  box = await dens.boundingBox();
  await pg.mouse.click(box.x + box.width - 8, box.y + box.height / 2);
  await pg.waitForTimeout(250);
  await frame.screenshot({ path: path.join(out, "density-chunky.png") });
  console.log("wrote", "density-chunky");
  // Back to balanced (mid)
  box = await dens.boundingBox();
  await pg.mouse.click(box.x + box.width * 0.5, box.y + box.height / 2);
  await pg.waitForTimeout(200);

  const motion = pg.locator("[data-testid=motion-presets]");
  await motion.scrollIntoViewIfNeeded();
  await motion.screenshot({ path: path.join(out, "motion-tiles.png") });
  console.log("wrote", "motion-tiles");

  await openButton(pg);
  for (const pos of ["left", "right", "top", "bottom"]) {
    await pg.locator(`[data-testid=button-pos] [data-pos=${pos}]`).click();
    await pg.waitForTimeout(150);
    await frame.screenshot({ path: path.join(out, `button-match-${pos}.png`) });
    console.log("wrote", `button-match-${pos}`);
  }

  // Color presets on a matched left button
  await pg.locator(`[data-testid=button-pos] [data-pos=left]`).click();
  await pg.locator("[data-testid=section-toggle-color]").scrollIntoViewIfNeeded();
  for (const preset of ["magma", "ocean"]) {
    const tile = pg.locator(`[data-testid=gradient-preset][data-gradient=${preset}]`);
    await tile.scrollIntoViewIfNeeded();
    await tile.click();
    await pg.waitForTimeout(200);
    await frame.screenshot({ path: path.join(out, `button-match-${preset}.png`) });
    console.log("wrote", `button-match-${preset}`);
  }

  // Pac-Man matched button
  await pg.locator("[data-testid=thumb-Pac-Man]").scrollIntoViewIfNeeded();
  await pg.locator("[data-testid=thumb-Pac-Man]").click();
  await pg.waitForTimeout(300);
  await frame.screenshot({ path: path.join(out, "button-match-pacman.png") });
  console.log("wrote", "button-match-pacman");

  await ctx.close();

  // Mobile matched button, left
  const ctxM = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const pgM = await ctxM.newPage();
  await pgM.addInitScript(() => { localStorage.clear(); localStorage.setItem("ui-theme", "dark"); });
  await pgM.goto(url, { waitUntil: "networkidle" });
  await pgM.waitForTimeout(400);
  await ensureTheme(pgM, "dark");
  await openButton(pgM);
  await pgM.waitForTimeout(200);
  await pgM.locator("[data-testid=preview-frame]").screenshot({ path: path.join(out, "button-match-mobile-left.png") });
  console.log("wrote", "button-match-mobile-left");
  await ctxM.close();

  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });

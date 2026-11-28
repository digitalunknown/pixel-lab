const pw = require("playwright-core");
const fs = require("fs");
const path = require("path");
const url = process.argv[2] || "http://127.0.0.1:4173/";
const out = process.argv[3] || "/workspace/pixel-lab/review/v29";
fs.mkdirSync(out, { recursive: true });

(async () => {
  const b = await pw.chromium.launch();
  for (const [profile, viewport, dpr, mobile] of [
    ["desktop", { width: 1400, height: 1100 }, 2, false],
    ["mobile", { width: 390, height: 844 }, 3, true],
  ]) {
    for (const theme of ["dark", "light"]) {
      const ctx = await b.newContext({ viewport, deviceScaleFactor: dpr, isMobile: mobile, hasTouch: mobile });
      const pg = await ctx.newPage();
      await pg.addInitScript((t) => { localStorage.clear(); localStorage.setItem("ui-theme", t); }, theme);
      await pg.goto(url, { waitUntil: "networkidle" });
      await pg.waitForTimeout(400);
      const current = await pg.evaluate(() => document.documentElement.classList.contains("dark-mode") ? "dark" : "light");
      if (current !== theme) {
        await pg.locator("[data-testid=theme-toggle]").click();
        await pg.waitForTimeout(150);
      }
      const shot = (name, opts = {}) => pg.screenshot({ path: path.join(out, `${name}.png`), ...opts }).then(() => console.log("wrote", name));

      // Expanded pane / full page
      if (profile === "desktop") {
        const pane = pg.locator("[data-testid=controls-pane]");
        await pane.screenshot({ path: path.join(out, `panel-${profile}-${theme}-expanded.png`) });
        console.log("wrote", `panel-${profile}-${theme}-expanded`);
        await shot(`full-${profile}-${theme}`, {});
      } else {
        await shot(`full-${profile}-${theme}-expanded`, { fullPage: true });
      }

      // Collapse every section
      for (const id of ["presets", "color", "shape", "dots", "motion", "button", "export", "library"]) {
        const t = pg.locator(`[data-testid=section-toggle-${id}]`);
        if (await t.count()) {
          await t.scrollIntoViewIfNeeded();
          if ((await t.getAttribute("aria-expanded")) === "true") await t.click();
        }
      }
      await pg.waitForTimeout(300);
      if (profile === "desktop") {
        const pane = pg.locator("[data-testid=controls-pane]");
        await pane.screenshot({ path: path.join(out, `panel-${profile}-${theme}-collapsed.png`) });
        console.log("wrote", `panel-${profile}-${theme}-collapsed`);
        await shot(`full-${profile}-${theme}-collapsed`, {});
      } else {
        await shot(`full-${profile}-${theme}-collapsed`, { fullPage: true });
      }

      // Re-expand button + enable preview as button, four positions
      const bToggle = pg.locator("[data-testid=section-toggle-button]");
      await bToggle.scrollIntoViewIfNeeded();
      if ((await bToggle.getAttribute("aria-expanded")) === "false") await bToggle.click();
      await pg.waitForTimeout(150);
      const sw = pg.locator("[data-testid=switch-preview-as-button]");
      if ((await sw.getAttribute("data-selected")) !== "true" && (await sw.locator("[role=switch]").getAttribute("aria-checked")) !== "true") {
        await sw.click();
      }
      await pg.waitForTimeout(200);
      for (const pos of ["left", "right", "top", "bottom"]) {
        await pg.locator(`[data-testid=button-pos] [data-pos=${pos}]`).click();
        await pg.waitForTimeout(120);
        const frame = pg.locator("[data-testid=preview-frame]");
        await frame.screenshot({ path: path.join(out, `button-${profile}-${theme}-${pos}.png`) });
        console.log("wrote", `button-${profile}-${theme}-${pos}`);
      }

      await ctx.close();
    }
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });

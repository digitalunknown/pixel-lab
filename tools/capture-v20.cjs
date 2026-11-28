const pw = require("playwright-core");
const fs = require("fs");
const path = require("path");
const url = process.argv[2] || "http://127.0.0.1:5309/";
const out = process.argv[3] || "/workspace/pixel-lab/review/v20";
fs.mkdirSync(out, { recursive: true });

(async () => {
  for (const engine of ["chromium", "webkit"]) {
    for (const [profile, viewport, dpr, mobile] of [
      ["desktop", { width: 1400, height: 1000 }, 2, false],
      ["mobile", { width: 390, height: 844 }, 3, true],
    ]) {
      for (const mode of ["dark", "light"]) {
        const b = await pw[engine].launch();
        const ctx = await b.newContext({
          viewport,
          deviceScaleFactor: dpr,
          isMobile: mobile,
          hasTouch: mobile,
        });
        const pg = await ctx.newPage();
        await pg.addInitScript((m) => { localStorage.clear(); localStorage.setItem("ui-theme", m); }, mode);
        await pg.goto(url, { waitUntil: "networkidle" });
        await pg.waitForTimeout(800);

        // Top of page: square preview + Pixel Lab title / logo
        await pg.screenshot({ path: path.join(out, `${profile}-${mode}-${engine}-top.png`) });
        if (profile === "desktop" && mode === "dark" && engine === "chromium") {
          await pg.getByRole("button", { name: "Corner scan" }).click();
          await pg.waitForTimeout(700);
          await pg.screenshot({ path: path.join(out, "desktop-dark-corner-scan.png") });
          await pg.getByRole("button", { name: "Typing" }).click();
          await pg.waitForTimeout(700);
          await pg.screenshot({ path: path.join(out, "desktop-dark-typing.png") });
          await pg.getByRole("tab", { name: "Icons" }).click();
          await pg.waitForTimeout(400);
          await pg.locator("[data-testid=pick-rhythm] button").click();
          await pg.getByRole("option", { name: "Fly out" }).click();
          await pg.waitForTimeout(800);
          await pg.screenshot({ path: path.join(out, "desktop-dark-flyout.png") });
        }

        if (profile === "mobile" && mode === "dark") {
          await pg.screenshot({ path: path.join(out, `${profile}-${mode}-${engine}-full.png`), fullPage: true });
          await pg.locator("[data-section=Color]").scrollIntoViewIfNeeded();
          await pg.waitForTimeout(200);
          await pg.screenshot({ path: path.join(out, `${profile}-${mode}-${engine}-color.png`) });
        }
        if (profile === "desktop" && mode === "dark") {
          await pg.locator("[data-section=Color]").scrollIntoViewIfNeeded();
          await pg.waitForTimeout(200);
          await pg.screenshot({ path: path.join(out, `${profile}-${mode}-${engine}-color.png`) });
        }
        await b.close();
      }
    }
  }

  // Theme cycle stills: before/after clicks on mobile chromium
  {
    const b = await pw.chromium.launch();
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    const pg = await ctx.newPage();
    await pg.addInitScript(() => { localStorage.clear(); localStorage.setItem("ui-theme", "dark"); });
    await pg.goto(url, { waitUntil: "networkidle" });
    await pg.waitForTimeout(600);
    const header = await pg.locator("header").boundingBox();
    const clip = header && { x: Math.max(0, header.x), y: Math.max(0, header.y), width: header.width, height: header.height };
    if (clip) await pg.screenshot({ path: path.join(out, "theme-dark-header.png"), clip });
    await pg.click("[data-testid=theme-toggle]");
    await pg.waitForTimeout(300);
    if (clip) await pg.screenshot({ path: path.join(out, "theme-light-header.png"), clip });
    await pg.click("[data-testid=theme-toggle]");
    await pg.waitForTimeout(300);
    if (clip) await pg.screenshot({ path: path.join(out, "theme-dark-again-header.png"), clip });
    await b.close();
  }

  console.log("wrote\n" + fs.readdirSync(out).sort().join("\n"));
})();

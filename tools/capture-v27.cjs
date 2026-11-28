const pw = require("playwright-core");
const fs = require("fs");
const path = require("path");
const url = process.argv[2] || "http://127.0.0.1:4173/";
const out = process.argv[3] || "/workspace/pixel-lab/review/v27";
fs.mkdirSync(out, { recursive: true });

const sectionOf = (pg, testid) => pg.locator(testid).locator("xpath=ancestor::section[1]");

(async () => {
  const b = await pw.chromium.launch();
  for (const [profile, viewport, dpr, mobile] of [
    ["desktop", { width: 1400, height: 1000 }, 2, false],
    ["mobile", { width: 390, height: 844 }, 3, true],
  ]) {
    for (const theme of ["dark", "light"]) {
      const ctx = await b.newContext({ viewport, deviceScaleFactor: dpr, isMobile: mobile, hasTouch: mobile });
      const pg = await ctx.newPage();
      await pg.addInitScript((t) => { localStorage.clear(); localStorage.setItem("ui-theme", t); }, theme);
      await pg.goto(url, { waitUntil: "networkidle" });
      await pg.waitForTimeout(500);
      const current = await pg.evaluate(() => document.documentElement.classList.contains("dark-mode") ? "dark" : "light");
      if (current !== theme) {
        await pg.locator("[data-testid=theme-toggle]").click();
        await pg.waitForTimeout(200);
      }

      const crop = async (testid, name) => {
        const root = sectionOf(pg, testid);
        await root.scrollIntoViewIfNeeded();
        await pg.waitForTimeout(80);
        await root.screenshot({ path: path.join(out, `${name}.png`) });
        console.log("wrote", name);
      };

      await crop("[data-testid=gradient-presets]", `panel-${profile}-${theme}-color-presets`);
      await crop("[data-testid=switch-glow]", `panel-${profile}-${theme}-switches`);
      await crop("[data-testid=slider-columns]", `panel-${profile}-${theme}-shape`);
      await crop("[data-testid=slider-loop-duration]", `panel-${profile}-${theme}-motion-rest`);

      const bar = pg.locator("[data-testid=slider-loop-duration] [role=slider]");
      await bar.scrollIntoViewIfNeeded();
      const box = await bar.boundingBox();
      if (box) {
        await pg.mouse.move(box.x + box.width * 0.35, box.y + box.height / 2);
        await pg.mouse.down();
        await pg.mouse.move(box.x + box.width * 0.7, box.y + box.height / 2, { steps: 6 });
        await pg.waitForTimeout(80);
        await crop("[data-testid=slider-loop-duration]", `panel-${profile}-${theme}-motion-dragging`);
        await pg.mouse.up();
      }

      const valueBtn = pg.locator("[data-testid=slider-loop-duration-input] button");
      await valueBtn.scrollIntoViewIfNeeded();
      await valueBtn.click();
      await pg.waitForTimeout(80);
      await crop("[data-testid=slider-loop-duration]", `panel-${profile}-${theme}-motion-editing`);
      await pg.keyboard.press("Escape");

      if (profile === "desktop") {
        const pane = pg.locator("[data-testid=controls-pane], [data-testid=controls]");
        if (await pane.count()) {
          await pane.first().screenshot({ path: path.join(out, `panel-${profile}-${theme}-pane.png`) });
          console.log("wrote", `panel-${profile}-${theme}-pane`);
        }
      } else {
        await pg.screenshot({ path: path.join(out, `panel-${profile}-${theme}-full.png`), fullPage: true });
        console.log("wrote", `panel-${profile}-${theme}-full`);
        // hex field focused, for the iOS zoom case
        const hex = pg.locator("[data-testid=palette] input[type=text], [data-testid=palette] input:not([type=color])").first();
        if (await hex.count()) {
          await hex.scrollIntoViewIfNeeded();
          await hex.click();
          await pg.waitForTimeout(80);
          await sectionOf(pg, "[data-testid=palette]").screenshot({ path: path.join(out, `panel-${profile}-${theme}-hex-editing.png`) });
          console.log("wrote", `panel-${profile}-${theme}-hex-editing`);
          await pg.keyboard.press("Escape");
        }
      }
      await ctx.close();
    }
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });

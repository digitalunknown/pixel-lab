const pw = require("playwright-core");
const fs = require("fs");
const path = require("path");
const url = process.argv[2] || "http://127.0.0.1:4173/";
const out = process.argv[3] || "/workspace/pixel-lab/review/v26";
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

      await crop("[data-testid=gradient-presets]", `panel-${profile}-${theme}-color`);
      await crop("[data-testid=slider-columns]", `panel-${profile}-${theme}-shape`);
      await crop("[data-testid=slider-dot-size]", `panel-${profile}-${theme}-dots`);
      await crop("[data-testid=slider-loop-duration]", `panel-${profile}-${theme}-motion-rest`);

      const bar = pg.locator("[data-testid=slider-loop-duration] [role=slider]");
      await bar.scrollIntoViewIfNeeded();
      const box = await bar.boundingBox();
      if (box) {
        const y = box.y + box.height / 2;
        await pg.mouse.move(box.x + box.width * 0.35, y);
        await pg.mouse.down();
        await pg.mouse.move(box.x + box.width * 0.7, y, { steps: 6 });
        await pg.waitForTimeout(80);
        await crop("[data-testid=slider-loop-duration]", `panel-${profile}-${theme}-motion-dragging`);
        await pg.mouse.up();
      }

      const lib = pg.locator("[data-testid=library]");
      if (await lib.count()) {
        await lib.first().scrollIntoViewIfNeeded();
        await pg.waitForTimeout(80);
        await lib.first().screenshot({ path: path.join(out, `panel-${profile}-${theme}-library.png`) });
        console.log("wrote", `panel-${profile}-${theme}-library`);
      }

      if (profile === "desktop") {
        const pane = pg.locator("[data-testid=controls-pane], [data-testid=controls]");
        if (await pane.count()) {
          await pane.first().screenshot({ path: path.join(out, `panel-${profile}-${theme}-pane.png`) });
          console.log("wrote", `panel-${profile}-${theme}-pane`);
        }
      } else {
        await pg.screenshot({ path: path.join(out, `panel-${profile}-${theme}-full.png`), fullPage: true });
        console.log("wrote", `panel-${profile}-${theme}-full`);
      }
      await ctx.close();
    }
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });

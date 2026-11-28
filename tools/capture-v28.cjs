const pw = require("playwright-core");
const fs = require("fs");
const path = require("path");
const url = process.argv[2] || "http://127.0.0.1:4173/";
const out = process.argv[3] || "/workspace/pixel-lab/review/v28";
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
      await pg.waitForTimeout(400);
      const current = await pg.evaluate(() => document.documentElement.classList.contains("dark-mode") ? "dark" : "light");
      if (current !== theme) {
        await pg.locator("[data-testid=theme-toggle]").click();
        await pg.waitForTimeout(150);
      }
      const crop = async (testid, name) => {
        const root = sectionOf(pg, testid);
        await root.scrollIntoViewIfNeeded();
        await pg.waitForTimeout(80);
        await root.screenshot({ path: path.join(out, `${name}.png`) });
        console.log("wrote", name);
      };
      const clipGroup = async (startSel, endSel, name) => {
        const a = pg.locator(startSel).first();
        const bEl = pg.locator(endSel).first();
        await a.scrollIntoViewIfNeeded();
        await pg.waitForTimeout(60);
        const ra = await a.boundingBox();
        const rb = await bEl.boundingBox();
        if (!ra || !rb) return;
        const pad = 16;
        await pg.screenshot({
          path: path.join(out, `${name}.png`),
          clip: {
            x: Math.max(0, Math.min(ra.x, rb.x) - pad),
            y: Math.max(0, ra.y - pad),
            width: Math.max(ra.width, rb.width) + pad * 2,
            height: (rb.y + rb.height) - ra.y + pad * 2,
          },
        });
        console.log("wrote", name);
      };

      await crop("[data-testid=slider-columns]", `panel-${profile}-${theme}-shape`);
      await crop("[data-testid=slider-loop-duration]", `panel-${profile}-${theme}-motion`);
      // Drag Loop duration to show handle without ticks
      {
        const bar = pg.locator("[data-testid=slider-loop-duration] [role=slider]");
        await bar.scrollIntoViewIfNeeded();
        const box = await bar.boundingBox();
        if (box) {
          await pg.mouse.move(box.x + 30, box.y + box.height / 2);
          await pg.mouse.down();
          await pg.mouse.move(box.x + box.width * 0.65, box.y + box.height / 2, { steps: 4 });
          await pg.waitForTimeout(80);
          await sectionOf(pg, "[data-testid=slider-loop-duration]").screenshot({ path: path.join(out, `panel-${profile}-${theme}-motion-dragging.png`) });
          console.log("wrote", `panel-${profile}-${theme}-motion-dragging`);
          await pg.mouse.up();
        }
      }
      await crop("[data-testid=slider-dot-size]", `panel-${profile}-${theme}-dots`);
      await clipGroup("[data-testid=switch-show-off-dots]", "[data-testid=slider-padding]", `panel-${profile}-${theme}-color-pills`);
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

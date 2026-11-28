// Rest + dragging screenshots of the new pill sliders, mobile and desktop, light and dark.
const pw = require("playwright-core");
const fs = require("fs");
const path = require("path");
const url = process.argv[2] || "http://127.0.0.1:4173/";
const out = process.argv[3] || "/workspace/pixel-lab/review/v24";
fs.mkdirSync(out, { recursive: true });

(async () => {
  const b = await pw.chromium.launch();
  for (const [profile, viewport, dpr, mobile] of [
    ["desktop", { width: 1400, height: 1000 }, 2, false],
    ["mobile", { width: 390, height: 844 }, 3, true],
  ]) {
    for (const theme of ["dark", "light"]) {
      const ctx = await b.newContext({ viewport, deviceScaleFactor: dpr, isMobile: mobile, hasTouch: mobile });
      const pg = await ctx.newPage();
      await pg.addInitScript((t) => localStorage.setItem("ui-theme", t), theme);
      await pg.goto(url, { waitUntil: "networkidle" });
      await pg.waitForTimeout(600);
      const current = await pg.evaluate(() => document.documentElement.classList.contains("dark-mode") ? "dark" : "light");
      if (current !== theme) {
        await pg.locator("[data-testid=theme-toggle]").click();
        await pg.waitForTimeout(200);
      }

      const bar = pg.locator("[data-testid=slider-loop-duration] [role=slider]");
      await bar.scrollIntoViewIfNeeded();
      await pg.waitForTimeout(150);

      // Crop around the Motion sliders (duration is the first one).
      const crop = async (name) => {
        const root = pg.locator("[data-testid=slider-loop-duration]").locator("xpath=ancestor::section[1]");
        const target = (await root.count()) ? root : bar;
        await target.screenshot({ path: path.join(out, `${name}.png`) });
        console.log("wrote", name);
      };

      await crop(`sliders-${profile}-${theme}-rest`);

      const box = await bar.boundingBox();
      if (!box) throw new Error("no loop duration slider box");
      const y = box.y + box.height / 2;
      if (mobile) {
        await pg.touchscreen.tap(box.x + box.width * 0.35, y);
        // pointer drag via mouse fallback + touch
        await pg.evaluate(async ({ sx, sy, ex, ey }) => {
          const el = document.querySelector("[data-testid=slider-loop-duration] [role=slider]");
          const fire = (type, x, y, extra = {}) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, pointerType: "touch", clientX: x, clientY: y, buttons: type === "pointerup" ? 0 : 1, ...extra }));
          fire("pointerdown", sx, sy);
          fire("pointermove", ex, ey);
        }, { sx: box.x + box.width * 0.35, sy: y, ex: box.x + box.width * 0.7, ey: y });
        await pg.waitForTimeout(80);
        await crop(`sliders-${profile}-${theme}-dragging`);
        await pg.evaluate(() => {
          const el = document.querySelector("[data-testid=slider-loop-duration] [role=slider]");
          el.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, cancelable: true, pointerId: 1, pointerType: "touch", clientX: 0, clientY: 0, buttons: 0 }));
        });
      } else {
        await pg.mouse.move(box.x + box.width * 0.35, y);
        await pg.mouse.down();
        await pg.mouse.move(box.x + box.width * 0.7, y, { steps: 8 });
        await pg.waitForTimeout(80);
        await crop(`sliders-${profile}-${theme}-dragging`);
        await pg.mouse.up();
      }

      // Full-page context shot at rest after release (and a pane shot)
      if (profile === "desktop") {
        const pane = pg.locator("[data-testid=controls-pane], [data-testid=controls]");
        if (await pane.count()) await pane.first().screenshot({ path: path.join(out, `sliders-${profile}-${theme}-pane.png`) });
      } else {
        await pg.screenshot({ path: path.join(out, `sliders-${profile}-${theme}-full.png`), fullPage: false });
      }

      await ctx.close();
    }
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });

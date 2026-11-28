const pw = require("playwright-core");
const fs = require("fs");
const path = require("path");
const url = process.argv[2] || "http://127.0.0.1:5308/";
const out = process.argv[3] || "/workspace/pixel-lab/review/v18";
fs.mkdirSync(out, { recursive: true });

(async () => {
  // Mobile colour presets + off colour: Chromium and WebKit, dark (default bg)
  for (const engine of ["chromium", "webkit"]) {
    const b = await pw[engine].launch();
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    const pg = await ctx.newPage();
    await pg.addInitScript(() => { localStorage.clear(); localStorage.setItem("ui-theme", "dark"); });
    await pg.goto(url, { waitUntil: "networkidle" });
    await pg.waitForTimeout(800);
    await pg.screenshot({ path: path.join(out, `mobile-default-neutral-${engine}.png`), fullPage: true });

    await pg.locator("[data-testid=gradient-preset][data-gradient=sunset]").click();
    await pg.waitForTimeout(400);
    await pg.locator("[data-testid=palette]").scrollIntoViewIfNeeded();
    await pg.waitForTimeout(200);
    await pg.screenshot({ path: path.join(out, `mobile-sunset-off-${engine}.png`), fullPage: true });

    await pg.locator("[data-testid=gradient-preset][data-gradient=voltage]").click();
    await pg.waitForTimeout(300);
    await pg.screenshot({ path: path.join(out, `mobile-voltage-off-${engine}.png`), fullPage: true });

    await pg.locator("[data-testid=gradient-preset][data-gradient=violet]").click();
    await pg.waitForTimeout(300);
    await pg.screenshot({ path: path.join(out, `mobile-violet-off-${engine}.png`), fullPage: true });
    await b.close();
  }

  // Toggle on/off in light and dark — crop to the switch row. Use Chromium + WebKit, desktop.
  for (const engine of ["chromium", "webkit"]) {
    for (const mode of ["light", "dark"]) {
      const b = await pw[engine].launch();
      const ctx = await b.newContext({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 2 });
      const pg = await ctx.newPage();
      await pg.addInitScript((m) => { localStorage.clear(); localStorage.setItem("ui-theme", m); }, mode);
      await pg.goto(url, { waitUntil: "networkidle" });
      await pg.waitForTimeout(800);
      // Scroll the first switch into view so the clip is on-screen
      await pg.locator("text=Show off dots").scrollIntoViewIfNeeded();
      await pg.waitForTimeout(200);
      const boxes = await pg.evaluate(() => {
        const shots = [];
        for (const sw of document.querySelectorAll("input[role=switch]")) {
          const row = sw.closest("label") || sw.parentElement;
          const r = (row || sw).getBoundingClientRect();
          shots.push({ checked: sw.checked, label: (row && row.innerText || "").trim().split("\n")[0], x: r.x, y: r.y, width: r.width, height: r.height });
        }
        return shots;
      });
      const on = boxes.find((s) => s.checked);
      const off = boxes.find((s) => !s.checked);
      const pad = 16;
      const clipOf = (s) => ({
        x: Math.max(0, Math.floor(s.x - pad)),
        y: Math.max(0, Math.floor(s.y - pad)),
        width: Math.ceil(s.width + pad * 2),
        height: Math.ceil(s.height + pad * 2),
      });
      if (on) await pg.screenshot({ path: path.join(out, `toggle-on-${mode}-${engine}.png`), clip: clipOf(on) });
      if (off) await pg.screenshot({ path: path.join(out, `toggle-off-${mode}-${engine}.png`), clip: clipOf(off) });
      // also a full desktop frame of the parameters so we can see context
      await pg.locator("[data-testid=controls], [data-testid=palette]").first().scrollIntoViewIfNeeded().catch(() => {});
      await pg.screenshot({ path: path.join(out, `desktop-${mode}-${engine}.png`), fullPage: true });
      await b.close();
    }
  }
  console.log("wrote", fs.readdirSync(out).sort().join("\n"));
})();

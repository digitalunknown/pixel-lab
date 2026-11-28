// v2.13: default preview size is 96px; existing 24px drafts migrate once; 96px fits the mobile stage.
const pw = require("playwright-core");
const L = require("./lib.cjs");
const url = process.argv[2] || "http://127.0.0.1:4173/";
let failed = 0;
function ok(cond, msg, extra) {
  if (cond) console.log("ok  " + msg);
  else {
    failed++;
    console.log("FAIL " + msg + (extra !== undefined ? "  " + extra : ""));
  }
}
const launch = () => pw.chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });

{
  ok(L.DEFAULT_PREVIEW_SIZE === 96 && L.BASE.size === 96, "BASE default size is 96px", L.BASE.size);
  ok(L.clampConfig({ ...L.BASE, size: undefined }).size === 96, "missing size clamps to 96");
  ok(L.clampConfig({ ...L.BASE, size: 24 }).size === 24, "an explicit 24px size is kept by clamp");
  ok(L.applyLoaderPreset(L.LOADER_PRESETS[0]).size === 96, "Orbit preset default size is 96");
  ok(L.kindDefaults("icon").size === 96 && L.kindDefaults("pattern").size === 96, "icon and pattern defaults are 96");

  const store = () => {
    const m = new Map();
    return {
      getItem: (k) => (m.has(k) ? m.get(k) : null),
      setItem: (k, v) => m.set(k, v),
      _m: m,
    };
  };
  const s1 = store();
  const m24 = L.applyDefaultSizeMigration(L.clampConfig({ ...L.BASE, size: 24 }), s1);
  ok(m24.size === 96 && s1.getItem(L.SIZE_DEFAULT_KEY) === "1", "first migration bumps a 24px draft to 96px");
  const kept = L.applyDefaultSizeMigration(L.clampConfig({ ...L.BASE, size: 24 }), s1);
  ok(kept.size === 24, "a later explicit 24px is not migrated again");
  const s2 = store();
  const sixty = L.applyDefaultSizeMigration(L.clampConfig({ ...L.BASE, size: 64 }), s2);
  ok(sixty.size === 64 && s2.getItem(L.SIZE_DEFAULT_KEY) === "1", "a non-default size is kept, flag is still set");
}

(async () => {
  const b = await launch();

  // First load, empty storage
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    const pg = await ctx.newPage();
    await pg.addInitScript(() => {
      localStorage.clear();
      localStorage.setItem("ui-theme", "dark");
    });
    await pg.goto(url, { waitUntil: "networkidle" });
    await pg.waitForTimeout(400);
    const size = await pg.locator("[data-testid=canvas]").getAttribute("data-size");
    ok(size === "96", "first load default preview is 96px", size);

    const fit = await pg.evaluate(() => {
      const well = document.querySelector("[data-testid=preview-well]");
      const host = document.querySelector("[data-testid=main-preview-host]");
      const fitEl = document.querySelector("[data-testid=preview-fit]");
      if (!well || !host) return null;
      const w = well.getBoundingClientRect();
      const h = host.getBoundingClientRect();
      const f = fitEl ? fitEl.getBoundingClientRect() : h;
      return {
        wellW: +w.width.toFixed(2),
        wellH: +w.height.toFixed(2),
        hostW: +h.width.toFixed(2),
        hostH: +h.height.toFixed(2),
        fitW: +f.width.toFixed(2),
        fitH: +f.height.toFixed(2),
        scale: fitEl && fitEl.getAttribute("data-fit-scale"),
        overflow: h.right > w.right + 1 || h.bottom > w.bottom + 1 || h.left < w.left - 1 || h.top < w.top - 1,
      };
    });
    ok(!!fit, "preview well and host are in the DOM");
    if (fit) {
      ok(!fit.overflow && fit.hostW <= fit.wellW + 1 && fit.hostH <= fit.wellH + 1, "96px graphic fits the mobile well without overflow", JSON.stringify(fit));
      ok(Math.abs(fit.hostW - 96) / 96 <= 0.08, "96px preview is true-size in the mobile well", JSON.stringify(fit));
    }

    // Button on at 96px must also fit
    const t = pg.locator("[data-testid=section-toggle-button]");
    await t.scrollIntoViewIfNeeded();
    if ((await t.getAttribute("aria-expanded")) === "false") {
      await t.click();
      await pg.waitForTimeout(200);
    }
    const sw = pg.locator("[data-testid=switch-preview-as-button]");
    if ((await sw.locator("[data-selected]").count()) === 0) {
      await sw.click();
      await pg.waitForTimeout(300);
    }
    const btnFit = await pg.evaluate(() => {
      const well = document.querySelector("[data-testid=preview-well]");
      const btn = document.querySelector("[data-testid=preview-button]");
      const fitEl = document.querySelector("[data-testid=preview-fit]");
      if (!well || !btn || !fitEl) return null;
      const w = well.getBoundingClientRect();
      const b = btn.getBoundingClientRect();
      const f = fitEl.getBoundingClientRect();
      return {
        wellW: +w.width.toFixed(2),
        wellH: +w.height.toFixed(2),
        btnW: +b.width.toFixed(2),
        btnH: +b.height.toFixed(2),
        fitW: +f.width.toFixed(2),
        fitH: +f.height.toFixed(2),
        scale: fitEl.getAttribute("data-fit-scale"),
        overflow: f.right > w.right + 1.5 || f.bottom > w.bottom + 1.5 || f.left < w.left - 1.5 || f.top < w.top - 1.5,
      };
    });
    ok(!!btnFit, "button preview is in the DOM at 96px");
    if (btnFit) {
      ok(!btnFit.overflow && btnFit.fitW <= btnFit.wellW + 1.5 && btnFit.fitH <= btnFit.wellH + 1.5, "96px button preview fits the mobile well without overflow", JSON.stringify(btnFit));
    }

    // Reset returns to 96 (turn size to 48 first)
    await pg.click("[data-testid=size-control]");
    await pg.waitForTimeout(200);
    await pg.getByRole("menuitemradio").filter({ hasText: "48px" }).first().click();
    await pg.waitForTimeout(250);
    const mid = await pg.locator("[data-testid=canvas]").getAttribute("data-size");
    ok(mid === "48", "size can be changed to 48px", mid);
    await pg.locator("[data-testid=reset-button]").click();
    await pg.waitForTimeout(300);
    const after = await pg.locator("[data-testid=canvas]").getAttribute("data-size");
    ok(after === "96", "Reset to defaults restores 96px", after);

    await ctx.close();
  }

  // Existing 24px draft migrates once
  {
    const ctx = await b.newContext({ viewport: { width: 1400, height: 1100 }, deviceScaleFactor: 2 });
    const pg = await ctx.newPage();
    await pg.addInitScript(() => {
      localStorage.clear();
      localStorage.setItem("ui-theme", "dark");
      const cfg = { size: 24, kind: "loader", art: "ring" };
      localStorage.setItem("pixel-lab:draft:v1", JSON.stringify({ config: cfg, name: "Orbit", activeId: null }));
    });
    await pg.goto(url, { waitUntil: "networkidle" });
    await pg.waitForTimeout(400);
    const size = await pg.locator("[data-testid=canvas]").getAttribute("data-size");
    ok(size === "96", "existing 24px draft migrates to 96px on first load", size);
    const flag = await pg.evaluate(() => localStorage.getItem("pixel-lab:default-size-v213"));
    ok(flag === "1", "migration flag is set", flag);
    await ctx.close();
  }

  await b.close();
  if (failed) {
    console.log(`\n${failed} failed`);
    process.exit(1);
  }
  console.log("\nall passed");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

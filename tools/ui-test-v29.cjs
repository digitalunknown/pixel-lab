// v2.9: collapsible sections, button preview, Pac-Man lock, Ripple preset.
const pw = require("playwright-core");
const url = process.argv[2];
if (!url) { console.error("usage: node ui-test-v29.cjs <url>"); process.exit(2); }
let fails = 0;
const ok = (c, m, x = "") => { console.log((c ? "PASS " : "FAIL ") + m, x); if (!c) fails++; };

(async () => {
  const b = await pw.chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 2 });
  const pg = await ctx.newPage();
  await pg.addInitScript(() => {
    if (!sessionStorage.getItem("v29-inited")) {
      localStorage.clear();
      localStorage.setItem("ui-theme", "dark");
      sessionStorage.setItem("v29-inited", "1");
    }
  });
  await pg.goto(url, { waitUntil: "networkidle" });
  await pg.waitForTimeout(400);

  const ids = ["presets", "color", "shape", "dots", "motion", "button", "export", "library"];
  for (const id of ids) {
    const btn = pg.locator(`[data-testid=section-toggle-${id}]`);
    ok(await btn.count() === 1, `section toggle exists: ${id}`);
    const expanded = await btn.getAttribute("aria-expanded");
    ok(expanded === "true", `section ${id} defaults expanded`, expanded);
  }

  // Collapse Color, persist
  await pg.locator("[data-testid=section-toggle-color]").click();
  await pg.waitForTimeout(250);
  ok(await pg.locator("[data-testid=section-toggle-color]").getAttribute("aria-expanded") === "false", "color collapses");
  const stored = await pg.evaluate(() => JSON.parse(localStorage.getItem("pixel-lab-sections") || "{}"));
  ok(stored.color === false, "collapse persists to localStorage", JSON.stringify(stored));

  // Reload keeps it collapsed
  await pg.reload({ waitUntil: "networkidle" });
  await pg.waitForTimeout(300);
  ok(await pg.locator("[data-testid=section-toggle-color]").getAttribute("aria-expanded") === "false", "color stays collapsed after reload");
  await pg.locator("[data-testid=section-toggle-color]").click();
  await pg.waitForTimeout(200);
  ok(await pg.locator("[data-testid=section-toggle-color]").getAttribute("aria-expanded") === "true", "color expands again");

  // Button mode
  await pg.locator("[data-testid=section-toggle-button]").scrollIntoViewIfNeeded();
  ok(await pg.locator("[data-testid=preview-button]").count() === 0, "button chrome off by default");
  await pg.locator("[data-testid=switch-preview-as-button]").click();
  await pg.waitForTimeout(200);
  const btnPrev = pg.locator("[data-testid=preview-button]");
  ok(await btnPrev.count() === 1, "preview button appears");
  ok((await pg.locator("[data-testid=preview-button-label]").innerText()).trim() === "Loading", "default label is Loading");
  await pg.locator("[data-testid=button-label] input").fill("Get started");
  await pg.waitForTimeout(80);
  ok((await pg.locator("[data-testid=preview-button-label]").innerText()).trim() === "Get started", "label is typable");
  for (const pos of ["left", "right", "top", "bottom"]) {
    await pg.locator(`[data-testid=button-pos] [data-pos=${pos}]`).click();
    await pg.waitForTimeout(80);
    ok(await btnPrev.getAttribute("data-button-pos") === pos, `graphic position ${pos}`);
  }

  // Pac-Man
  await pg.locator("[data-testid=section-toggle-presets]").scrollIntoViewIfNeeded();
  await pg.locator("[data-testid=thumb-Pac-Man]").click();
  await pg.waitForTimeout(300);
  ok(await pg.locator("[data-testid=color-locked-note]").count() === 1, "Pac-Man shows locked-color note");
  const custom = pg.locator("[data-testid=color-custom]");
  ok(await custom.getAttribute("aria-disabled") === "true", "color customisation is disabled");
  // Switch to Orbit — unlock
  await pg.locator("[data-testid=thumb-Orbit]").click();
  await pg.waitForTimeout(200);
  ok(await pg.locator("[data-testid=color-locked-note]").count() === 0, "Orbit unlocks colors");

  // Ripple preset exists
  ok(await pg.locator("[data-testid=thumb-Ripple]").count() === 1, "Ripple preset tile exists");
  await pg.locator("[data-testid=thumb-Ripple]").click();
  await pg.waitForTimeout(200);
  ok(await pg.locator("[data-testid=color-locked-note]").count() === 0, "Ripple does not lock colors");

  await ctx.close();
  await b.close();
  if (fails) { console.log(`\n${fails} failed`); process.exit(1); }
  console.log("\nall v29 UI tests passed");
})().catch((e) => { console.error(e); process.exit(1); });

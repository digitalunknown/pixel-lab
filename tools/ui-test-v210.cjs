// v2.10: section order, Density pack, visual motion tiles, Match pixels.
const pw = require("playwright-core");
const L = require("./lib.cjs");
const url = process.argv[2];
if (!url) { console.error("usage: node ui-test-v210.cjs <url>"); process.exit(2); }
let fails = 0;
const ok = (c, m, x = "") => { console.log((c ? "PASS " : "FAIL ") + m, x); if (!c) fails++; };

const PANE_ORDER = ["presets", "color", "motion", "dots", "shape", "button", "export"];
const ALL = [...PANE_ORDER, "library"];
const COLLAPSED = new Set(["shape", "button"]); // Dots stays open so Density is visible

// --- unit: pack / font / exports ---
{
  ok(L.packFromT(0.5).dotSize === 6 && L.packFromT(0.5).gap === 2, "pack midpoint is the default 6/2");
  ok(L.tFromPack(6, 2) === 0.5, "default size/gap is Balanced");
  ok(L.packFromT(0).dotSize === 2 && L.packFromT(0).gap === 10, "Airy is small dots, wide gaps");
  ok(L.packFromT(1).dotSize === 16 && L.packFromT(1).gap === 0, "Chunky is big dots, no gap");
  ok(L.tFromPack(6, 3) === null, "off-curve size/gap is Custom");
  ok(L.packLabel(0) === "Airy" && L.packLabel(1) === "Chunky" && L.packLabel(0.5) === "Balanced", "pack labels");
  const lay = L.layoutLabel("Loading");
  ok(lay.cells.length > 20 && lay.rows === 7, "Loading lays out on a 5×7 grid", `${lay.cols}x${lay.rows} ${lay.cells.length} cells`);
  const cfg = L.clampConfig({ ...L.BASE, buttonOn: true });
  ok(cfg.buttonMatch === true, "buttonMatch defaults on");
  const svg = L.exportSvg(cfg, { size: 24, name: "Orbit" });
  ok(!svg.includes("<text ") && !svg.includes("Inter"), "matched SVG export uses a pixel label, not a text node");
  ok(/<circle|<rect|<polygon/.test(svg), "matched SVG export draws label dots");
  const svgOff = L.exportSvg({ ...cfg, buttonMatch: false }, { size: 24, name: "Orbit" });
  ok(svgOff.includes("<text ") && svgOff.includes("Inter"), "manual button SVG keeps typographic label");
  const react = L.exportReact(cfg, { size: 24, name: "Orbit" });
  ok(react.includes("PixelLabel") && react.includes("LABEL_CELLS"), "matched React export includes PixelLabel");
  const html = L.exportHtml(cfg, { size: 24, name: "Orbit" });
  ok(html.includes("data-button-match=\"on\"") && !html.includes("<span>Loading</span>"), "matched HTML export uses a pixel label");
  const swift = L.exportSwift(cfg, { size: 24, name: "Orbit" });
  ok(swift.includes("pixelLabel") && swift.includes("labelCells"), "matched Swift export draws a pixel label");
  const pac = L.clampConfig({ ...L.applyLoaderPreset(L.LOADER_PRESETS.find((p) => p.id === "pacman")), buttonOn: true, buttonMatch: true });
  const pal = [...new Set(L.buildPixelLabel(pac, 24).cells.map((d) => d.fill))].sort();
  ok(pal.includes("#ffd800") && pal.includes("#ffffff") && pal.includes("#ff0000"), "Pac-Man matched label uses locked colors", pal.join(","));
}

(async () => {
  const b = await pw.chromium.launch();

  const ctx = await b.newContext({ viewport: { width: 1400, height: 1100 }, deviceScaleFactor: 2 });
  const pg = await ctx.newPage();
  await pg.addInitScript(() => {
    if (!sessionStorage.getItem("v210-inited")) {
      localStorage.clear();
      localStorage.setItem("ui-theme", "dark");
      sessionStorage.setItem("v210-inited", "1");
    }
  });
  await pg.goto(url, { waitUntil: "networkidle" });
  await pg.waitForTimeout(400);

  for (const id of ALL) {
    const btn = pg.locator(`[data-testid=section-toggle-${id}]`);
    ok(await btn.count() === 1, `section toggle exists: ${id}`);
  }
  for (const id of ALL) {
    const expanded = await pg.locator(`[data-testid=section-toggle-${id}]`).getAttribute("aria-expanded");
    const want = COLLAPSED.has(id) ? "false" : "true";
    ok(expanded === want, `section ${id} default aria-expanded=${want}`, expanded);
  }

  const paneOrder = await pg.evaluate((ids) => {
    const pane = document.querySelector("[data-testid=controls-pane]");
    const inPane = ids.filter((id) => pane.querySelector(`[data-testid=section-toggle-${id}]`));
    const ranked = inPane
      .map((id) => {
        const r = pane.querySelector(`[data-testid=section-toggle-${id}]`).getBoundingClientRect();
        return { id, y: r.top, x: r.left };
      })
      .sort((a, b) => a.y - b.y || a.x - b.x)
      .map((d) => d.id);
    return { ranked, libInPane: !!pane.querySelector("[data-testid=section-toggle-library]") };
  }, ALL);
  ok(paneOrder.ranked.join(",") === PANE_ORDER.join(","), "controls-pane section order", paneOrder.ranked.join(","));
  ok(paneOrder.libInPane === false, "Library is not inside the side pane");
  ok(await pg.locator("[data-testid=toolbar]").count() === 1, "toolbar present");

  // Storage key is v3; v2.9 key is ignored
  const keys = await pg.evaluate(() => ({
    v1: localStorage.getItem("pixel-lab-sections"),
    v2: localStorage.getItem("pixel-lab-sections-v2"),
    v3: localStorage.getItem("pixel-lab-sections-v3"),
  }));
  ok(keys.v1 === null && keys.v2 === null, "old section keys are unused on a fresh visit");

  // Density
  const densVal = pg.locator("[data-testid=slider-density-input]");
  ok(await densVal.count() === 1, "Density slider is in the Dots section");
  ok((await densVal.innerText()).trim() === "Balanced", "default Density is Balanced", await densVal.innerText());
  // Fine-tune Gap → Custom
  const gap = pg.locator("[data-testid=slider-gap]");
  await gap.scrollIntoViewIfNeeded();
  const box = await gap.boundingBox();
  await pg.mouse.click(box.x + box.width * 0.8, box.y + box.height / 2);
  await pg.waitForTimeout(150);
  ok((await densVal.innerText()).trim() === "Custom", "hand-tuned Gap marks Density as Custom", await densVal.innerText());
  // Drag Density to Chunky
  await densVal.click();
  await pg.waitForTimeout(80);
  await pg.keyboard.type("100");
  await pg.keyboard.press("Enter");
  await pg.waitForTimeout(200);
  ok((await densVal.innerText()).trim() === "Chunky", "Density slider can set Chunky", await densVal.innerText());

  // Motion tiles replace the Rhythm dropdown
  ok(await pg.locator("[data-testid=motion-presets]").count() === 1, "motion preset grid exists");
  ok(await pg.locator("[data-testid=motion-thumb-breathe]").count() === 1, "Breathe tile exists");
  ok(await pg.locator("[data-testid=motion-thumb-pulse]").count() === 1, "Pulse tile exists");
  ok(await pg.locator("[data-testid=motion-thumb-wave]").count() === 1, "Wave tile exists");
  ok(await pg.locator("[data-testid=motion-thumb-sparkle]").count() === 1, "Sparkle tile exists");
  ok(await pg.locator("[data-testid=motion-thumb-flyout]").count() === 0, "Fly out is hidden for loaders");
  ok(await pg.locator("[data-testid=motion-thumb-fireworks]").count() === 0, "Fireworks is not a free-choice tile");
  ok(await pg.locator("[data-testid=motion-thumb-pacman]").count() === 0, "Pac-Man is not a free-choice tile");
  // No Rhythm dropdown
  const rhythmDropdown = await pg.evaluate(() => {
    const labels = [...document.querySelectorAll("[data-slider-label], [data-testid=controls-pane] label, [data-testid=controls-pane] span")];
    return labels.some((el) => (el.textContent || "").trim() === "Rhythm");
  });
  ok(!rhythmDropdown, "Rhythm dropdown is gone");

  await pg.locator("[data-testid=motion-thumb-breathe]").click();
  await pg.waitForTimeout(200);
  ok(await pg.locator("[data-testid=motion-thumb-breathe]").getAttribute("aria-pressed") === "true", "clicking Breathe selects it");

  // Icons tab shows Fly out
  await pg.locator("[data-testid=section-toggle-presets]").scrollIntoViewIfNeeded();
  await pg.getByRole("tab", { name: "Icons" }).click();
  await pg.waitForTimeout(300);
  ok(await pg.locator("[data-testid=motion-thumb-flyout]").count() === 1, "Fly out tile appears for icons");
  await pg.getByRole("tab", { name: "Loaders" }).click();
  await pg.waitForTimeout(300);

  // Locked motion for Pac-Man / Fireworks / Ripple
  await pg.locator("[data-testid=thumb-Pac-Man]").scrollIntoViewIfNeeded();
  await pg.locator("[data-testid=thumb-Pac-Man]").click();
  await pg.waitForTimeout(250);
  ok(await pg.locator("[data-testid=motion-locked-note]").count() === 1, "Pac-Man locks motion");
  ok(await pg.locator("[data-testid=motion-presets]").count() === 0, "Pac-Man hides motion tiles");
  await pg.locator("[data-testid=thumb-Fireworks]").click();
  await pg.waitForTimeout(200);
  ok(await pg.locator("[data-testid=motion-locked-note]").count() === 1, "Fireworks locks motion");
  await pg.locator("[data-testid=thumb-Ripple]").click();
  await pg.waitForTimeout(200);
  ok(await pg.locator("[data-testid=motion-locked-note]").count() === 1, "Ripple locks motion");
  await pg.locator("[data-testid=thumb-Orbit]").click();
  await pg.waitForTimeout(200);
  ok(await pg.locator("[data-testid=motion-presets]").count() === 1, "Orbit restores motion tiles");

  // Match pixels
  const bToggle = pg.locator("[data-testid=section-toggle-button]");
  await bToggle.scrollIntoViewIfNeeded();
  if ((await bToggle.getAttribute("aria-expanded")) === "false") await bToggle.click();
  await pg.waitForTimeout(200);
  await pg.locator("[data-testid=switch-preview-as-button]").click();
  await pg.waitForTimeout(250);
  ok(await pg.locator("[data-testid=preview-button]").count() === 1, "preview button appears");
  ok(await pg.locator("[data-testid=switch-match-pixels]").count() === 1, "Match pixels switch exists");
  const matchOn = await pg.locator("[data-testid=switch-match-pixels]").evaluate((el) => {
    const sw = el.querySelector("[role=switch], [aria-checked], input[type=checkbox]");
    return sw?.getAttribute("aria-checked") || sw?.getAttribute("aria-pressed") || (sw && "checked" in sw ? String(sw.checked) : null);
  });
  ok(matchOn === "true", "Match pixels is on by default", matchOn);
  ok(await pg.locator("[data-testid=preview-button]").getAttribute("data-button-match") === "on", "preview button is in match mode");
  ok(await pg.locator("[data-testid=preview-button-label][data-pixel-label=true]").count() === 1, "label is a pixel font");
  ok(await pg.locator("[data-testid=button-match-note]").count() === 1, "match note is shown");
  ok(await pg.locator("[data-testid=button-fill]").count() === 0, "manual fill is hidden while matching");
  ok(await pg.locator("[data-testid=slider-button-radius]").count() === 0, "radius is hidden while matching");
  ok(await pg.locator("[data-testid=slider-inner-padding]").count() === 1, "padding stays available");
  ok(await pg.locator("[data-testid=slider-button-gap]").count() === 1, "button gap stays available");

  for (const pos of ["left", "right", "top", "bottom"]) {
    await pg.locator(`[data-testid=button-pos] [data-pos=${pos}]`).click();
    await pg.waitForTimeout(80);
    ok(await pg.locator("[data-testid=preview-button]").getAttribute("data-button-pos") === pos, `match graphic position ${pos}`);
  }

  await pg.locator("[data-testid=switch-match-pixels]").click();
  await pg.waitForTimeout(200);
  ok(await pg.locator("[data-testid=preview-button]").getAttribute("data-button-match") === "off", "match can be turned off");
  ok(await pg.locator("[data-testid=button-fill]").count() === 1, "manual fill returns when match is off");
  ok(await pg.locator("[data-testid=preview-button-label][data-pixel-label=true]").count() === 0, "typographic label returns when match is off");

  await ctx.close();

  // Mobile defaults
  const ctxM = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const pgM = await ctxM.newPage();
  await pgM.addInitScript(() => { localStorage.clear(); localStorage.setItem("ui-theme", "dark"); });
  await pgM.goto(url, { waitUntil: "networkidle" });
  await pgM.waitForTimeout(400);
  for (const id of ALL) {
    const expanded = await pgM.locator(`[data-testid=section-toggle-${id}]`).getAttribute("aria-expanded");
    const want = COLLAPSED.has(id) ? "false" : "true";
    ok(expanded === want, `mobile section ${id} default aria-expanded=${want}`, expanded);
  }
  const mobileOrder = await pgM.evaluate((ids) => ids
    .map((id) => {
      const el = document.querySelector(`[data-testid=section-toggle-${id}]`);
      const r = el.getBoundingClientRect();
      return { id, y: r.top + window.scrollY, x: r.left + window.scrollX };
    })
    .sort((a, b) => a.y - b.y || a.x - b.x)
    .map((d) => d.id), ALL);
  ok(mobileOrder.join(",") === ALL.join(","), "mobile section order including Library last", mobileOrder.join(","));
  ok(await pgM.locator("[data-testid=slider-density]").count() === 1, "mobile Density slider is visible (Dots is open)");
  ok(await pgM.locator("[data-testid=motion-presets]").count() === 1, "mobile motion tiles are visible");

  await ctxM.close();
  await b.close();
  if (fails) { console.log(`\n${fails} failed`); process.exit(1); }
  console.log("\nall v210 UI tests passed");
})().catch((e) => { console.error(e); process.exit(1); });

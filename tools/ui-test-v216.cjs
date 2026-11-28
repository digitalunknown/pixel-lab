// v2.16 (updated v2.23): US Flag on a 13×13 square grid, 13×7 content centered.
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

const opacityAt = (stops, u) => {
  if (!stops?.length) return 0;
  let i = 0;
  while (i < stops.length - 2 && u >= stops[i + 1].t) i++;
  const a = stops[i], b = stops[i + 1] ?? a;
  const span = b.t - a.t;
  return span <= 0 ? b.o : a.o + (b.o - a.o) * Math.min(1, Math.max(0, (u - a.t) / span));
};
const offsetAt = (stops, u) => {
  if (!stops?.length) return 0;
  let i = 0;
  while (i < stops.length - 2 && u >= stops[i + 1].t) i++;
  const a = stops[i], b = stops[i + 1] ?? a;
  const ay = a.y ?? 0, by = b.y ?? 0;
  const span = b.t - a.t;
  return span <= 0 ? by : ay + (by - ay) * Math.min(1, Math.max(0, (u - a.t) / span));
};
const gxOf = (m, d) => Math.round((d.x - m.padPx - m.inset) / m.cell);
const gyOf = (m, d) => Math.round((d.y - m.padPx - m.inset) / m.cell);
const hasHex = (code, hex) => new RegExp(hex.replace("#", "#?"), "i").test(code) || new RegExp("0x" + hex.slice(1), "i").test(code);

{
  const p = L.LOADER_PRESETS.find((x) => x.id === "usflag");
  ok(!!p && p.name === "US Flag", "US Flag preset exists", p && p.name);
  const cfg = L.clampConfig(L.applyLoaderPreset(p));
  ok(L.isUsFlag(cfg) && L.isColorLocked(cfg), "preset is a locked US Flag");
  ok(cfg.cols === 13 && cfg.rows === 13, "flag grid is 13×13 (7 stripes centered in a square)", `${cfg.cols}x${cfg.rows}`);
  ok(cfg.size === 96, "default size is 96", cfg.size);

  const orbit = L.clampConfig(L.applyLoaderPreset(L.LOADER_PRESETS.find((x) => x.id === "orbit")));
  ok(orbit.cols === 9 && orbit.rows === 9, "Orbit stays 9×9");
  const legacy = L.clampConfig({ ...cfg, cols: 9, rows: 9 });
  ok(legacy.cols === 13 && legacy.rows === 13, "clamp forces 13×13 on an old 9×9 flag draft");
  const legacyWide = L.clampConfig({ ...cfg, cols: 13, rows: 9 });
  ok(legacyWide.cols === 13 && legacyWide.rows === 13, "clamp forces 13×13 on an old 13×9 flag draft");

  const m = L.buildModel(cfg);
  const gxOf0 = (d) => Math.round((d.x - m.padPx - m.inset) / m.cell);
  const gyOf0 = (d) => Math.round((d.y - m.padPx - m.inset) / m.cell);
  const positions = new Set(m.lit.map((d) => `${gxOf0(d)},${gyOf0(d)}`));
  ok(positions.size === 13 * 9, "overlays cover the 13×7 flag plus 1-row wave reach (not the outer padding)", positions.size);
  ok(Math.abs(m.viewW - m.viewH) < 0.05, "view is square", `${m.viewW}x${m.viewH}`);
  const aspect = m.viewW / m.viewH;
  ok(aspect > 0.98 && aspect < 1.02, "padded 13×13 view aspect is square", aspect.toFixed(3));
  const contentAspect = 13 / 7;
  ok(Math.abs(contentAspect - 1.857) < 0.01, "flag content is still ~1.86:1, close to 1.9", contentAspect.toFixed(3));

  const cssH = 96 * (m.viewH / m.viewW);
  ok(Math.abs(cssH - 96) < 0.5, "at 96px the preview is a 96px square", cssH.toFixed(1));

  const fills = new Set(m.lit.map((d) => (d.fill || "").toLowerCase()));
  ok(fills.has("#b22234") && fills.has("#ffffff") && fills.has("#3c3b6e") && fills.size === 3, "locked flag colours only", [...fills].join(","));

  const spare = L.flagSpare(cfg.rows);
  ok(spare === 3, "13-row grid has 3 spare rows above and below the 13×7 flag", spare);
  const gys = new Set(m.lit.map((d) => gyOf(m, d)));
  ok(Math.min(...gys) === 2 && Math.max(...gys) === 10, "overlays sit in rows 2–10 (content 3–9 plus wave reach)", `${Math.min(...gys)}–${Math.max(...gys)}`);
  const contentCells = new Set();
  for (const d of m.lit) {
    const cy = gyOf(m, d) - spare;
    if (cy >= 0 && cy < 7) contentCells.add(`${gxOf(m, d)},${cy}`);
  }
  ok(contentCells.size === 13 * 7, "every 13×7 content cell has an overlay", contentCells.size);
  ok(L.flagFill(0, 0, 13, 7).toLowerCase() === "#ffffff", "canton top-left is a white star");
  ok(L.flagFill(1, 0, 13, 7).toLowerCase() === "#3c3b6e", "canton neighbour is blue");
  ok(L.flagFill(12, 0, 13, 7).toLowerCase() === "#b22234", "top stripe (right of canton) is red");
  ok(L.flagFill(12, 6, 13, 7).toLowerCase() === "#b22234", "bottom stripe is red");
  const counts = { red: 0, white: 0, blue: 0 };
  for (let gy = 0; gy < 7; gy++) {
    for (let gx = 0; gx < 13; gx++) {
      const fill = L.flagFill(gx, gy, 13, 7).toLowerCase();
      if (fill === "#b22234") counts.red++;
      else if (fill === "#ffffff") counts.white++;
      else if (fill === "#3c3b6e") counts.blue++;
    }
  }
  ok(counts.blue === 12 && counts.red === 40 && counts.white === 39, "star/stripe counts on 13×7", JSON.stringify(counts));

  const col0 = m.lit.filter((d) => gxOf(m, d) === 0);
  const col12 = m.lit.filter((d) => gxOf(m, d) === 12);
  const rows0 = new Set(col0.map((d) => gyOf(m, d)));
  const rows12 = new Set(col12.map((d) => gyOf(m, d)));
  ok(rows0.size === 9 && rows12.size === 9, "each column covers content plus wave-reach rows", `${rows0.size}/${rows12.size}`);
  const sameP = (col) => col.every((d) => Math.abs((d.p ?? 0) - (col[0].p ?? 0)) < 0.001);
  ok(sameP(col0), "column 0 shares one phase delay");
  ok(sameP(col12), "column 12 shares one phase delay");
  ok(Math.abs((col0[0].p ?? 0) - (col12[0].p ?? 0)) > 0.2, "left and right columns have different phases");

  ok(m.curves.every((c) => c.every((s) => s.y == null)), "wave is occupancy only — no vertical offset");
  ok(L.flagRowOffset(0, 0, 13) === 0 && L.flagRowOffset(0.25, 0, 13) === 1, "column 0 is at rest then shifts down one row");
  ok(L.flagRowOffset(0.25, 0, 13) !== L.flagRowOffset(0.25, 12, 13), "left and right columns have different quantized offsets");

  const dirty = L.applyLoaderPreset(p, { ...cfg, colors: ["#00ff00"], colorOff: "#123456", cols: 9, rows: 9 }, ["colors", "colorOff", "cols", "rows"]);
  const d2 = L.clampConfig(dirty);
  ok(d2.cols === 13 && d2.rows === 13, "dirty 9×9 cannot override the flag grid");
  const fills2 = new Set(L.buildModel(d2).lit.map((d) => (d.fill || "").toLowerCase()));
  ok(fills2.has("#b22234") && !fills2.has("#00ff00"), "dirty colours do not override the flag");

  const after = L.clampConfig(L.applyLoaderPreset(L.LOADER_PRESETS.find((x) => x.id === "orbit"), d2, ["colors", "colorOff"]));
  ok(after.cols === 9 && after.rows === 9, "switching to Orbit without dirty cols restores 9×9");

  const btn = L.clampConfig({ ...cfg, buttonOn: true, buttonMatch: true, glowOn: true, size: 96 });
  const ch = L.resolveButtonChrome(btn, 96);
  ok(typeof ch === "object", "button chrome resolves");

  for (const fmt of ["react", "svg", "html", "swift"]) {
    const code = L.exportCode(fmt, btn, { name: "UsFlag", size: 96, reducedMotion: false });
    ok(hasHex(code, "#b22234") && hasHex(code, "#3c3b6e"), `${fmt} export has flag red and blue`);
    ok(/Loading/.test(code), `${fmt} button export includes the label`);
    ok(!/translateY/.test(code) && !/transform-box/.test(code) && !/\byOff\b/.test(code), `${fmt} export has no position transform`);
  }
}

(async () => {
  const b = await launch();
  const ctx = await b.newContext({ viewport: { width: 1400, height: 1100 }, deviceScaleFactor: 2 });
  const pg = await ctx.newPage();
  await pg.addInitScript(() => {
    localStorage.clear();
    localStorage.setItem("ui-theme", "dark");
  });
  await pg.goto(url, { waitUntil: "networkidle" });
  await pg.waitForTimeout(400);

  const moreTab = pg.getByRole("tab", { name: "More" });
  await moreTab.scrollIntoViewIfNeeded();
  await moreTab.click();
  await pg.waitForTimeout(300);
  const flagThumb = pg.locator("[data-testid=more-presets] [data-testid='thumb-US Flag']");
  ok(await flagThumb.count() === 1, "US Flag preset tile exists on the More tab");
  await flagThumb.scrollIntoViewIfNeeded();
  await flagThumb.click();
  await pg.waitForTimeout(400);
  ok(await pg.locator("[data-testid=color-locked-note]").count() === 1, "US Flag shows locked-color note");
  ok(await pg.locator("[data-testid=motion-locked-note]").count() === 1, "motion is locked");

  const host = pg.locator("[data-testid=main-preview-host]");
  const box = await host.boundingBox();
  ok(box && Math.abs(box.width - box.height) / box.width <= 0.08, "preview is square", box && `${Math.round(box.width)}x${Math.round(box.height)}`);
  ok(box && Math.abs(box.width - 96) / 96 <= 0.08, "preview is 96px (snapped within 8% for crisp cells)", box && box.width);

  const shapetog = pg.locator("[data-testid=section-toggle-shape]");
  await shapetog.scrollIntoViewIfNeeded();
  if ((await shapetog.getAttribute("aria-expanded")) === "false") {
    await shapetog.click();
    await pg.waitForTimeout(200);
  }
  ok(await pg.locator("[data-testid=grid-locked-note]").count() === 1, "Shape section notes the fixed 13×13 grid");
  ok((await pg.locator("[data-testid=grid-locked-note]").innerText()).includes("13×13"), "locked-grid copy says 13×13");

  const tog = pg.locator("[data-testid=section-toggle-button]");
  await tog.scrollIntoViewIfNeeded();
  if ((await tog.getAttribute("aria-expanded")) === "false") {
    await tog.click();
    await pg.waitForTimeout(200);
  }
  const sw = pg.locator("[data-testid=switch-preview-as-button]");
  if ((await sw.locator("[data-selected]").count()) === 0) {
    await sw.click();
    await pg.waitForTimeout(300);
  }
  ok(await pg.locator("[data-testid=preview-button]").count() === 1, "button mode wraps the flag");

  await pg.getByRole("tab", { name: "Loaders" }).click();
  await pg.waitForTimeout(200);
  await pg.locator("[data-testid=thumb-Orbit]").scrollIntoViewIfNeeded();
  await pg.locator("[data-testid=thumb-Orbit]").click();
  await pg.waitForTimeout(300);
  ok(await pg.locator("[data-testid=color-locked-note]").count() === 0, "Orbit unlocks colors");
  const cfg = await pg.locator("[data-testid=main-preview]").getAttribute("data-config");
  const parsed = JSON.parse(cfg || "{}");
  ok(parsed.cols === 9 && parsed.rows === 9, "Orbit preview is 9×9 after leaving the flag", `${parsed.cols}x${parsed.rows}`);

  await ctx.close();
  await b.close();
  if (failed) {
    console.log(`\n${failed} failed`);
    process.exit(1);
  }
  console.log("\nall v216 tests passed");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

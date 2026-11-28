// v2.18: US Flag select must stay cheap (no 1.6MB keyframe dumps) and not crash the page.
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
  u -= Math.floor(u);
  if (u <= stops[0].t) return stops[0].o;
  let i = 0;
  while (i < stops.length - 2 && u >= stops[i + 1].t) i++;
  const a = stops[i], b = stops[i + 1] ?? a;
  const span = b.t - a.t;
  return span <= 0 ? b.o : a.o + (b.o - a.o) * Math.min(1, Math.max(0, (u - a.t) / span));
};
const opacityAtDot = (m, d, t) => opacityAt(m.curves[d.ci], t - (d.p ?? 0));
const gxOf = (m, d) => Math.round((d.x - m.padPx - m.inset) / m.cell);
const gyOf = (m, d) => Math.round((d.y - m.padPx - m.inset) / m.cell);
const hasHex = (code, hex) => new RegExp(hex.replace("#", "#?"), "i").test(code) || new RegExp("0x" + hex.slice(1), "i").test(code);
const cellOn = (m, gx, gy, t) =>
  m.lit.filter((d) => gxOf(m, d) === gx && gyOf(m, d) === gy).reduce((o, d) => Math.max(o, opacityAtDot(m, d, t)), 0);
const cellColor = (m, gx, gy, t) => {
  let best = null, bestO = 0.15;
  for (const d of m.lit) {
    if (gxOf(m, d) !== gx || gyOf(m, d) !== gy) continue;
    const o = opacityAtDot(m, d, t);
    if (o > bestO) { bestO = o; best = (d.fill || "").toLowerCase(); }
  }
  return best;
};

{
  const p = L.LOADER_PRESETS.find((x) => x.id === "usflag");
  ok(!!p && p.name === "US Flag", "US Flag preset exists");
  const cfg = L.clampConfig(L.applyLoaderPreset(p));
  ok(cfg.cols === 13 && cfg.rows === 13, "flag grid is 13×13", `${cfg.cols}x${cfg.rows}`);
  ok(cfg.showOff === true, "off dots are on so unused cells stay on-grid");
  const m = L.buildModel(cfg);
  ok(m.off.length === 13 * 13, "full 13×13 off grid under the overlays", m.off.length);
  ok(m.lit.every((d) => d.overlay), "flag colours are overlays on fixed cells");
  ok(m.curves.every((c) => c.every((s) => s.y == null)), "no vertical offset on any stop");

  const positions = new Set(m.lit.map((d) => `${gxOf(m, d)},${gyOf(m, d)}`));
  ok(positions.size === 13 * 9, "overlays cover the waving rows (2–10), not the outer padding", positions.size);

  let snapped = true;
  for (const d of m.lit) {
    const gx = gxOf(m, d), gy = gyOf(m, d);
    const x = m.padPx + gx * m.cell + m.inset;
    const y = m.padPx + gy * m.cell + m.inset;
    if (Math.abs(d.x - x) > 0.02 || Math.abs(d.y - y) > 0.02) snapped = false;
  }
  ok(snapped, "every dot sits on a fixed grid position");

  ok(m.lit.some((d) => (d.p ?? 0) > 0), "columns share curves via phase delay (some p > 0)");
  const maxStops = Math.max(...m.curves.map((c) => c.length));
  ok(m.curves.length <= 40, "unique occupancy curves stay compact", m.curves.length);
  ok(maxStops <= 20, "each curve has a handful of stops, not 96 samples", maxStops);
  const ciShared = [...m.lit.reduce((map, d) => map.set(d.ci, (map.get(d.ci) || 0) + 1), new Map()).values()].some((n) => n > 1);
  ok(ciShared, "at least one curve is reused across cells");

  ok(L.flagRowOffset(0, 0, 13) === 0, "column 0 starts at offset 0");
  const restT = 0.6; // column 12 has delay 0.6, so t=0.6 is its rest pose
  ok(L.flagRowOffset(restT, 12, 13) === 0, "stripe column is at offset 0 at t=0.6");
  ok(cellOn(m, 12, 0, restT) < 0.15 && cellOn(m, 12, 12, restT) < 0.15, "outer padding rows of a rest column are off");
  ok(cellOn(m, 12, 2, restT) < 0.15 && cellOn(m, 12, 10, restT) < 0.15, "wave-reach rows of a rest column are off");
  ok(cellColor(m, 12, 3, restT) === "#b22234", "top stripe (right of canton) is red at rest", cellColor(m, 12, 3, restT));
  ok(cellColor(m, 12, 9, restT) === "#b22234", "bottom stripe is red at rest", cellColor(m, 12, 9, restT));
  ok(cellColor(m, 0, 3, 0) === "#ffffff", "canton top-left is a white star at rest", cellColor(m, 0, 3, 0));

  ok(L.flagRowOffset(0.25, 0, 13) === 1, "column 0 is shifted down 1 row at t=0.25");
  const crestT = 0.85, troughT = 0.35;
  ok(L.flagRowOffset(crestT, 12, 13) === 1, "stripe column is shifted down 1 row at its crest", L.flagRowOffset(crestT, 12, 13));
  ok(cellOn(m, 12, 2, crestT) < 0.15, "row above the lowered flag stays off when the flag shifts down");
  ok(cellColor(m, 12, 10, crestT) === "#b22234", "row below the flag lights the bottom stripe when shifted down", cellColor(m, 12, 10, crestT));
  ok(cellColor(m, 12, 4, crestT) === "#b22234", "top red stripe appears one row down", cellColor(m, 12, 4, crestT));
  ok(cellOn(m, 12, 3, crestT) < 0.15, "the rest-position top stripe cell goes off after the shift", cellOn(m, 12, 3, crestT));

  const offL = L.flagRowOffset(0.25, 0, 13);
  const offR = L.flagRowOffset(0.25, 12, 13);
  ok(offL !== offR, "left and right columns have different quantized offsets at t=0.25", `${offL} vs ${offR}`);

  const crestCell = cellOn(m, 12, 4, crestT);
  ok(L.flagRowOffset(troughT, 12, 13) === -1, "stripe column is shifted up at the trough");
  const troughCell = cellOn(m, 12, 2, troughT);
  ok(crestCell > 0.9 && troughCell > 0.5 && troughCell < 0.75, "fold shading is brighter at the crest than the trough", `${crestCell.toFixed(3)} vs ${troughCell.toFixed(3)}`);

  const frozen = L.renderSvg(cfg, { reducedMotion: false, xmlns: true, freeze: 0.35 }, m);
  ok(!/@keyframes/.test(frozen.svg), "still-frame SVG has no @keyframes");
  ok(frozen.svg.length < 30000, "still-frame thumb SVG stays small", frozen.svg.length);

  const btn = L.clampConfig({ ...cfg, buttonOn: true, buttonMatch: true, glowOn: true, size: 96 });
  const sizes = {};
  for (const fmt of ["react", "svg", "html", "swift"]) {
    const code = L.exportCode(fmt, btn, { name: "UsFlag", size: 96, reducedMotion: false });
    sizes[fmt] = code.length;
    ok(hasHex(code, "#b22234") && hasHex(code, "#3c3b6e"), `${fmt} export has flag red and blue`);
    ok(/Loading/.test(code), `${fmt} button export includes the label`);
    ok(!/translateY/.test(code) && !/transform-box/.test(code) && !/\byOff\b/.test(code), `${fmt} export has no position transform`, (code.match(/translateY|transform-box|yOff/) || [])[0]);
    ok(code.length < 120000, `${fmt} export stays well under the old 1.6MB dump`, code.length);
  }
  ok(/@keyframes/.test(L.exportCode("svg", btn, { name: "UsFlag", size: 96, reducedMotion: false })), "animated SVG export still has keyframes");
  console.log("    export sizes", sizes);

  const orbit = L.clampConfig(L.applyLoaderPreset(L.LOADER_PRESETS.find((x) => x.id === "orbit")));
  ok(orbit.cols === 9 && orbit.rows === 9, "Orbit stays 9×9");
}

(async () => {
  const b = await launch();
  const errors = [];
  const ctx = await b.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
  });
  const pg = await ctx.newPage();
  pg.on("pageerror", (e) => errors.push(String(e)));
  pg.on("crash", () => errors.push("page crashed"));
  await pg.addInitScript(() => {
    // Clear only on the first load of this tab so a later reload can restore the draft.
    if (!sessionStorage.getItem("v218-init")) {
      localStorage.clear();
      localStorage.setItem("ui-theme", "dark");
      sessionStorage.setItem("v218-init", "1");
    }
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
  await pg.waitForTimeout(800);
  ok(pg.url().startsWith(url.split("#")[0]) && (await pg.locator("[data-testid=app-title]").count()) === 1, "page is still alive after picking US Flag");
  ok((await pg.locator("[data-testid=error-boundary]").count()) === 0, "error boundary did not trip");
  ok(await pg.locator("[data-testid=color-locked-note]").count() === 1, "colors stay locked");
  ok(await pg.locator("[data-testid=motion-locked-note]").count() === 1, "motion stays locked");
  const host = pg.locator("[data-testid=main-preview-host]");
  const box = await host.boundingBox();
  ok(box && Math.abs(box.width - box.height) / box.width <= 0.08, "preview is square like the other presets", box && `${Math.round(box.width)}x${Math.round(box.height)}`);

  const heapAfterSelect = await pg.evaluate(() => performance.memory ? performance.memory.usedJSHeapSize : 0);
  if (heapAfterSelect) {
    ok(heapAfterSelect < 80 * 1024 * 1024, "JS heap stays modest after selecting the flag", Math.round(heapAfterSelect / 1024 / 1024) + "MB");
  } else {
    console.log("ok  JS heap (performance.memory unavailable in this browser)");
  }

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
  ok(await pg.locator("[data-testid=preview-button]").count() === 1, "button mode still wraps the flag");

  const glow = pg.locator("[data-testid=switch-glow]");
  if (await glow.count()) {
    await glow.scrollIntoViewIfNeeded();
    await glow.click();
    await pg.waitForTimeout(200);
    await glow.click();
    await pg.waitForTimeout(200);
  }
  ok((await pg.locator("[data-testid=app-title]").count()) === 1, "page is still alive after glow toggle");

  await pg.getByRole("tab", { name: "Loaders" }).click();
  await pg.waitForTimeout(200);
  const orbitThumb = pg.locator("[data-testid='thumb-Orbit']");
  await orbitThumb.scrollIntoViewIfNeeded();
  await orbitThumb.click();
  await pg.waitForTimeout(400);
  await pg.getByRole("tab", { name: "More" }).click();
  await pg.waitForTimeout(200);
  const flagAgain = pg.locator("[data-testid=more-presets] [data-testid='thumb-US Flag']");
  await flagAgain.scrollIntoViewIfNeeded();
  await flagAgain.click();
  await pg.waitForTimeout(600);
  ok((await pg.locator("[data-testid=color-locked-note]").count()) === 1, "switching away and back to the flag works");

  // Let the draft flush, then reload as if the previous visit had crashed mid-flag.
  await pg.waitForTimeout(2000);
  await pg.reload({ waitUntil: "networkidle" });
  await pg.waitForTimeout(600);
  ok((await pg.locator("[data-testid=error-boundary]").count()) === 0, "reload with a flag draft does not crash");
  ok((await pg.locator("[data-testid=color-locked-note]").count()) === 1, "flag draft is restored after reload");
  ok(errors.length === 0, "no page errors during the flag stress path", errors.join(" | "));

  await ctx.close();
  await b.close();
  if (failed) {
    console.log(`\n${failed} failed`);
    process.exit(1);
  }
  console.log("\nall v218 tests passed");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

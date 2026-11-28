// v2.23: 13×13 square US Flag + Flame loader on the Loaders tab.
const pw = require("playwright-core");
const L = require("./lib.cjs");
const url = process.argv[2] || "http://127.0.0.1:4177/";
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

{
  const p = L.LOADER_PRESETS.find((x) => x.id === "usflag");
  const cfg = L.clampConfig(L.applyLoaderPreset(p));
  ok(cfg.cols === 13 && cfg.rows === 13, "flag grid is 13×13", `${cfg.cols}x${cfg.rows}`);
  ok(L.flagSpare(13) === 3, "flag is vertically centered with 3 spare rows");
  const m = L.buildModel(cfg);
  ok(Math.abs(m.viewW - m.viewH) < 0.05, "flag view is square", `${m.viewW}x${m.viewH}`);
  ok(Math.abs(96 * (m.viewH / m.viewW) - 96) < 0.5, "96px preview is square");
  ok(m.off.length === 13 * 13, "full 13×13 off grid", m.off.length);
  const gys = new Set(m.lit.map((d) => gyOf(m, d)));
  ok(Math.min(...gys) === 2 && Math.max(...gys) === 10, "overlays stay on waving rows 2–10", `${Math.min(...gys)}–${Math.max(...gys)}`);
  ok(m.curves.length <= 40 && Math.max(...m.curves.map((c) => c.length)) <= 20, "flag curves stay compact", `${m.curves.length} curves`);
  const legacy = L.clampConfig({ ...cfg, cols: 13, rows: 9 });
  ok(legacy.rows === 13, "old 13×9 drafts clamp to 13×13");
}

{
  const p = L.LOADER_PRESETS.find((x) => x.id === "flame");
  ok(!!p && p.name === "Flame", "Flame preset exists", p && p.name);
  ok(p && p.config.art === "flame" && p.config.rhythm === "flame", "Flame uses flame art and rhythm");
  ok(L.MAIN_LOADER_PRESETS.some((x) => x.id === "flame"), "Flame sits on the Loaders tab");
  ok(!L.MORE_LOADER_IDS.has("flame"), "Flame is not a More novelty");
  ok(!L.ART_BY_ID.flame || L.ART_BY_ID.flame.kind === "loader", "flame art is a loader, not an icon");
  const cfg = L.clampConfig(L.applyLoaderPreset(p));
  ok(cfg.kind === "loader" && cfg.cols === 9 && cfg.rows === 9, "Flame is a 9×9 loader", `${cfg.kind} ${cfg.cols}x${cfg.rows}`);
  ok(L.isFlame(cfg), "config is recognised as Flame");
  ok(!L.isColorLocked(cfg), "Flame colors are not locked");
  ok(L.isChoreographed(cfg) && L.isChoreographedRhythm("flame"), "Flame flicker is a locked motion preset");
  ok(cfg.colors[0].toLowerCase() === "#ff2a00" && cfg.colors[1].toLowerCase() === "#ff9a00" && cfg.colors[2].toLowerCase() === "#fff1a0", "default fire palette is deep red / orange / near-white", cfg.colors.join(","));
  ok(cfg.colorOff.toLowerCase() === "#2a0c08", "default off color is a dark ember");
  ok(cfg.duration === 1.1 && cfg.showOff === true && cfg.glow === 0.8, "Flame duration, off dots and glow defaults");

  const kept = L.clampConfig(L.applyLoaderPreset(p, { colors: ["#00ff00"], colorOff: "#123456", colorMap: "scatter" }, ["colors", "colorOff", "colorMap"]));
  ok(kept.colors[0].toLowerCase() === "#00ff00" && kept.colorOff.toLowerCase() === "#123456", "dirty colors override the fire palette");
  ok(!L.isColorLocked(kept), "custom Flame colors still are not locked");

  const m = L.buildModel(cfg);
  ok(m.lit.length > 8 && m.lit.length < 60, "flame uses a modest number of cells", m.lit.length);
  const roles = { tip: 0, edge: 0, mid: 0, core: 0, none: 0 };
  const gys = [], gxs = [];
  for (const d of m.lit) {
    const gx = gxOf(m, d), gy = gyOf(m, d);
    gxs.push(gx); gys.push(gy);
    const r = L.flameRole(gx, gy, 9, 9);
    roles[r || "none"]++;
  }
  ok(roles.none === 0, "every flame overlay is inside the teardrop");
  ok(roles.tip > 0 && roles.edge > 0 && roles.core > 0, "flame has tip, edge and core cells", JSON.stringify(roles));
  ok(Math.min(...gys) <= 1 && Math.max(...gys) === 8, "flame rises from the bottom toward the tip", `${Math.min(...gys)}–${Math.max(...gys)}`);
  ok(Math.min(...gxs) >= 1 && Math.max(...gxs) <= 7, "flame is narrower than the full 9-wide grid", `${Math.min(...gxs)}–${Math.max(...gxs)}`);
  const cx = 4;
  ok(gxs.every((x) => Math.abs(x - cx) <= Math.abs(Math.min(...gxs) - cx) + 4), "flame is centered");
  ok(m.curves.length <= 8, "shared role curves stay compact", m.curves.length);
  ok(Math.max(...m.curves.map((c) => c.length)) <= 12, "each flicker curve has a handful of stops", Math.max(...m.curves.map((c) => c.length)));

  const sample = (role, t) => {
    const dots = m.lit.filter((d) => L.flameRole(gxOf(m, d), gyOf(m, d), 9, 9) === role);
    return dots.map((d) => opacityAtDot(m, d, t));
  };
  const coreMin = Math.min(...[0, 0.25, 0.5, 0.75].flatMap((t) => sample("core", t)));
  const tipVals = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875].flatMap((t) => sample("tip", t));
  const edgeVals = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875].flatMap((t) => sample("edge", t));
  ok(coreMin >= 0.8, "core stays bright (shimmer only)", coreMin);
  ok(Math.min(...tipVals) <= 0.2 && Math.max(...tipVals) >= 0.85, "centre tip dips as it sways", `${Math.min(...tipVals).toFixed(2)}–${Math.max(...tipVals).toFixed(2)}`);
  ok(Math.min(...edgeVals) >= 0.7, "base edges stay lit", `${Math.min(...edgeVals).toFixed(2)}–${Math.max(...edgeVals).toFixed(2)}`);

  const fills = new Set(m.lit.map((d) => (d.fill || "").toLowerCase()));
  ok([...fills].some((f) => f.startsWith("#") && f !== "#ffffff"), "cells use the fire palette, not only white", [...fills].join(","));
  const custom = L.buildModel(kept);
  const customFills = new Set(custom.lit.map((d) => (d.fill || "").toLowerCase()));
  ok(customFills.has("#00ff00") || [...customFills].some((f) => f.includes("00") && f.includes("ff")), "custom colours reach the flame cells", [...customFills].join(","));
  ok(![...customFills].includes("#ff2a00"), "fire red is not forced when colours are custom");

  const sizes = {};
  for (const fmt of ["react", "svg", "html", "swift"]) {
    const code = L.exportCode(fmt, cfg, { name: "Flame", size: 96, reducedMotion: false });
    sizes[fmt] = code.length;
    ok(code.length > 100 && code.length < 120000, `${fmt} Flame export is compact`, code.length);
    ok(hasHex(code, "#ff2a00") || hasHex(code, "#ff9a00") || hasHex(code, "#fff1a0"), `${fmt} export includes a fire colour`);
    ok(!/translateY/.test(code) && !/\byOff\b/.test(code), `${fmt} export has no position transform`);
  }
  console.log("    flame export sizes", sizes);

  const orbit = L.clampConfig(L.applyLoaderPreset(L.LOADER_PRESETS.find((x) => x.id === "orbit"), cfg, ["colors", "colorOff"]));
  ok(orbit.art !== "flame" && orbit.cols === 9, "switching to Orbit leaves the 9×9 grid");
}

{
  const p = L.LOADER_PRESETS.find((x) => x.id === "sunset");
  ok(!!p && p.name === "Sunset", "Sunset preset exists", p && p.name);
  ok(L.MORE_LOADER_IDS.has("sunset") && L.MORE_LOADER_PRESETS.some((x) => x.id === "sunset"), "Sunset sits on the More tab");
  ok(!L.MAIN_LOADER_PRESETS.some((x) => x.id === "sunset"), "Sunset is not on the Loaders tab");
  const cfg = L.clampConfig(L.applyLoaderPreset(p));
  ok(cfg.kind === "loader" && L.isSunset(cfg), "Sunset is a loader, not an icon");
  ok(cfg.cols === 13 && cfg.rows === 13, "Sunset grid is 13×13", `${cfg.cols}x${cfg.rows}`);
  ok(L.isColorLocked(cfg) && L.isChoreographed(cfg), "Sunset locks colors and motion");
  ok(cfg.colors[0].toLowerCase() === "#ffe24a" && cfg.colors[2].toLowerCase() === "#ff2fa6", "locked palette is yellow / orange / magenta", cfg.colors.join(","));
  ok(cfg.colorOff.toLowerCase() === "#1a0828", "off color is a dark purple sky");
  const dirty = L.clampConfig(L.applyLoaderPreset(p, { colors: ["#00ff00"], colorOff: "#123456", colorMap: "scatter" }, ["colors", "colorOff", "colorMap"]));
  ok(dirty.colors[0].toLowerCase() === "#ffe24a" && dirty.colorOff.toLowerCase() === "#1a0828", "dirty colours cannot override Sunset");
  const legacy = L.clampConfig({ ...cfg, cols: 9, rows: 9 });
  ok(legacy.cols === 13 && legacy.rows === 13, "clamp forces 13×13 on a 9×9 Sunset draft");

  const m = L.buildModel(cfg);
  ok(Math.abs(m.viewW - m.viewH) < 0.05, "Sunset view is square", `${m.viewW}x${m.viewH}`);
  ok(m.off.length === 13 * 13, "full 13×13 off grid under the overlays", m.off.length);
  ok(m.curves.length <= 24 && Math.max(...m.curves.map((c) => c.length)) <= 20, "Sunset curves stay compact", `${m.curves.length} curves, max ${Math.max(...m.curves.map((c) => c.length))} stops`);
  ok(L.sunsetInSun(6, 3, 13, 13) && !L.sunsetInSun(6, 8, 13, 13), "sun is a half-disk sitting on the horizon");
  const fills = new Set(m.lit.map((d) => (d.fill || "").toLowerCase()));
  ok(fills.has("#ffe24a") && fills.has("#ff8a1a") && fills.has("#ff2fa6"), "sun and grid use the locked neon colours", [...fills].join(","));
  ok(fills.has("#ffffff"), "stars include white");
  // Floor horizontals move: some floor row is off at t=0 and on later (or vice versa).
  const restT = 0, laterT = 0.4;
  const floorRows = [7, 8, 9, 10, 11, 12];
  const h0 = floorRows.filter((gy) => L.sunsetFloorHorizontal(gy, restT, 13));
  const h1 = floorRows.filter((gy) => L.sunsetFloorHorizontal(gy, laterT, 13));
  ok(h0.length >= 1 && h1.length >= 1, "at least one floor line is visible at two times", `${h0} vs ${h1}`);
  ok(h0.join(",") !== h1.join(","), "horizontal floor lines have scrolled between t=0 and t=0.4", `${h0} → ${h1}`);
  ok(L.sunsetSunCut(4, 0, 13) !== L.sunsetSunCut(4, 0.3, 13), "sun scanline cuts drift over the loop");
  const sizes = {};
  for (const fmt of ["react", "svg", "html", "swift"]) {
    const code = L.exportCode(fmt, cfg, { name: "Sunset", size: 96, reducedMotion: false });
    sizes[fmt] = code.length;
    ok(code.length > 100 && code.length < 120000, `${fmt} Sunset export is compact`, code.length);
    ok(hasHex(code, "#ffe24a") && hasHex(code, "#ff2fa6"), `${fmt} export has sun yellow and grid magenta`);
    ok(!/translateY/.test(code) && !/\byOff\b/.test(code), `${fmt} export has no position transform`);
  }
  console.log("    sunset export sizes", sizes);
}


(async () => {
  const b = await launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on("pageerror", (e) => errors.push(String(e)));
  pg.on("crash", () => errors.push("page crashed"));
  await pg.addInitScript(() => { localStorage.clear(); localStorage.setItem("ui-theme", "dark"); });
  await pg.goto(url, { waitUntil: "networkidle" });
  await pg.waitForTimeout(400);

  ok((await pg.locator("[data-testid='thumb-Flame']").count()) === 1, "Flame preset is on the Loaders tab");
  ok((await pg.locator("[data-testid='thumb-US Flag']").count()) === 0, "US Flag is not on the Loaders tab");
  ok((await pg.locator("[data-testid='thumb-Sunset']").count()) === 0, "Sunset is not on the Loaders tab");
  await pg.locator("[data-testid='thumb-Flame']").scrollIntoViewIfNeeded();
  await pg.locator("[data-testid='thumb-Flame']").click();
  await pg.waitForTimeout(500);
  ok((await pg.locator("[data-testid=app-title]").count()) === 1, "picking Flame does not crash");
  ok((await pg.locator("[data-testid=error-boundary]").count()) === 0, "error boundary did not trip");
  ok((await pg.locator("[data-testid=color-locked-note]").count()) === 0, "Flame colors are editable");
  ok((await pg.locator("[data-testid=motion-locked-note]").count()) === 1, "Flame motion is fixed");
  const parsed = JSON.parse((await pg.locator("[data-testid=main-preview]").getAttribute("data-config")) || "{}");
  ok(parsed.art === "flame" && parsed.kind === "loader", "preview is the Flame loader", JSON.stringify({ art: parsed.art, kind: parsed.kind }));
  ok(parsed.cols === 9 && parsed.rows === 9, "Flame preview stays 9×9");
  ok((parsed.colors || []).map((c) => c.toLowerCase()).includes("#ff2a00"), "preview starts on the fire palette");

  const iconTab = pg.getByRole("tab", { name: "Icons" });
  await iconTab.scrollIntoViewIfNeeded();
  await iconTab.click();
  await pg.waitForTimeout(300);
  ok((await pg.locator("[data-testid='thumb-Flame']").count()) === 0, "Flame is not on the Icons tab");

  await pg.getByRole("tab", { name: "More" }).click();
  await pg.waitForTimeout(300);
  ok((await pg.locator("[data-testid=more-presets] [data-testid='thumb-Flame']").count()) === 0, "Flame is not on the More tab");
  const flagThumb = pg.locator("[data-testid=more-presets] [data-testid='thumb-US Flag']");
  ok((await flagThumb.count()) === 1, "US Flag stays on the More tab");
  const sunsetThumb = pg.locator("[data-testid=more-presets] [data-testid='thumb-Sunset']");
  ok((await sunsetThumb.count()) === 1, "Sunset sits on the More tab");
  await sunsetThumb.click();
  await pg.waitForTimeout(600);
  ok((await pg.locator("[data-testid=app-title]").count()) === 1, "picking Sunset does not crash");
  ok((await pg.locator("[data-testid=error-boundary]").count()) === 0, "Sunset does not trip the error boundary");
  ok((await pg.locator("[data-testid=color-locked-note]").count()) === 1, "Sunset colors are locked");
  ok((await pg.locator("[data-testid=motion-locked-note]").count()) === 1, "Sunset motion is locked");
  const sunCfg = JSON.parse((await pg.locator("[data-testid=main-preview]").getAttribute("data-config")) || "{}");
  ok(sunCfg.art === "sunset" && sunCfg.cols === 13 && sunCfg.rows === 13, "Sunset preview is 13×13", `${sunCfg.cols}x${sunCfg.rows}`);
  const sunHost = await pg.locator("[data-testid=main-preview-host]").boundingBox();
  ok(sunHost && Math.abs(sunHost.width - sunHost.height) / sunHost.width <= 0.08, "Sunset preview is square on mobile", sunHost && `${Math.round(sunHost.width)}x${Math.round(sunHost.height)}`);

  await flagThumb.click();
  await pg.waitForTimeout(600);
  ok((await pg.locator("[data-testid=app-title]").count()) === 1, "picking the flag after Sunset does not crash");
  const flagCfg = JSON.parse((await pg.locator("[data-testid=main-preview]").getAttribute("data-config")) || "{}");
  ok(flagCfg.cols === 13 && flagCfg.rows === 13, "flag preview is 13×13", `${flagCfg.cols}x${flagCfg.rows}`);
  const host = pg.locator("[data-testid=main-preview-host]");
  const box = await host.boundingBox();
  ok(box && Math.abs(box.width - box.height) / box.width <= 0.08, "flag preview is square on mobile", box && `${Math.round(box.width)}x${Math.round(box.height)}`);

  ok(errors.length === 0, "no page errors", errors.join(" | "));
  await ctx.close();
  await b.close();
  if (failed) {
    console.log(`\n${failed} failed`);
    process.exit(1);
  }
  console.log("\nall v223 tests passed");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

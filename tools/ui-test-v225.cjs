// v2.25: shared 9×9 grid, Flame on More with locked colors + embers,
// static Sunset sun, icon fixes (arrows/heart/check/bolt), no star, no Filled switch.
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
const preset = (id) => L.clampConfig(L.applyLoaderPreset(L.LOADER_PRESETS.find((x) => x.id === id)));
const sampleRole = (m, role, t) =>
  m.lit.filter((d) => L.flameRole(gxOf(m, d), gyOf(m, d), 9, 9) === role).map((d) => opacityAtDot(m, d, t));

{
  // Shared 9×9 grid + same pitch
  const ids = ["orbit", "pacman", "usflag", "sunset", "flame", "wave", "heartbeat"];
  const pitches = [];
  for (const id of ids) {
    const cfg = preset(id);
    ok(cfg.cols === 9 && cfg.rows === 9, `${id} is on the shared 9×9 grid`, `${cfg.cols}x${cfg.rows}`);
    ok(cfg.dotSize === L.DOT_SIZE && cfg.gap === L.GAP, `${id} uses the shared density`, `${cfg.dotSize}/${cfg.gap}`);
    pitches.push(L.screenPitch(cfg, 96));
    const m = L.buildModel({ ...cfg, showOff: true, size: 96 });
    const occupancy = id === "usflag" || id === "sunset" || id === "flame";
    if (occupancy) ok(m.off.length === 81, `${id} has a full 9×9 off-dot grid`, m.off.length);
    else ok(cfg.showOff && m.off.length > 0, `${id} shows off dots on empty cells`, m.off.length);
  }
  ok(pitches.every((p) => Math.abs(p - pitches[0]) < 1e-9), "all listed presets share the same screen pitch at 96px", pitches.join(", "));

  const legacyFlag = L.clampConfig({ ...L.BASE, art: "usflag", rhythm: "usflag", cols: 13, rows: 13 });
  const legacySunset = L.clampConfig({ ...L.BASE, art: "sunset", rhythm: "sunset", cols: 13, rows: 9 });
  ok(legacyFlag.cols === 9 && legacyFlag.rows === 9, "old 13×13 flag drafts clamp to 9×9");
  ok(legacySunset.cols === 9 && legacySunset.rows === 9, "old 13×9 sunset drafts clamp to 9×9");
}

{
  // Flag: 9×7 content in 9×9 with canton + occupancy wave
  const cfg = preset("usflag");
  ok(L.MORE_LOADER_IDS.has("usflag"), "US Flag sits on the More tab");
  ok(L.isColorLocked(cfg) && cfg.colors[0].toLowerCase() === L.FLAG_RED, "flag colors are locked");
  const canton = L.flagCanton(9, 7);
  ok(canton.w === 4 && canton.h === 3, "9×7 flag has a 4×3 canton", JSON.stringify(canton));
  ok(L.flagSpare(9) === 1, "one spare row above and below the 9×7 flag");
  const rest = L.flagSample(0, 1, 0, 9, 9);
  ok(rest.fill && rest.fill.toLowerCase() === L.FLAG_WHITE.toLowerCase() || rest.fill && rest.fill.toLowerCase() === L.FLAG_BLUE.toLowerCase(), "hoist, first content row is in the canton");
  // Wave actually changes occupancy on some cells
  const m = L.buildModel(cfg);
  const ts = [0, 0.25, 0.5, 0.75];
  let changed = 0;
  for (const d of m.lit) {
    const vals = ts.map((t) => opacityAtDot(m, d, t) > 0.2);
    if (vals.some((v) => v !== vals[0])) changed++;
  }
  ok(changed >= 8, "flag occupancy wave turns cells on and off", String(changed));
  const sizes = {};
  for (const fmt of ["react", "svg", "html", "swift"]) {
    const code = L.exportCode(fmt, cfg, { name: "Flag", size: 96, reducedMotion: false });
    sizes[fmt] = code.length;
    ok(code.length > 100 && code.length < 80000, `${fmt} flag export is compact`, code.length);
    ok(hasHex(code, L.FLAG_RED) || hasHex(code, L.FLAG_BLUE), `${fmt} flag export includes a flag colour`);
  }
  console.log("    flag export sizes", sizes);
}

{
  // Flame: definition, embers, locked colors, More tab
  const cfg = preset("flame");
  ok(L.MORE_LOADER_IDS.has("flame") && !L.MAIN_LOADER_PRESETS.some((x) => x.id === "flame"), "Flame sits on the More tab, not Loaders");
  ok(L.isColorLocked(cfg), "Flame colors are locked");
  ok(cfg.colors[0].toLowerCase() === "#ff2a00" && cfg.colors[2].toLowerCase() === "#fff1a0", "Flame uses the fire palette", cfg.colors.join(","));
  ok(L.flameRole(4, 3, 9, 9) === null, "forked tip has a dark gap between the tongues");
  ok(L.flameRole(3, 3, 9, 9) === "tipL" && L.flameRole(5, 3, 9, 9) === "tipR" && L.flameRole(4, 2, 9, 9) === "tip", "distinct left/right tips and a centre tip");
  ok(L.flameRole(2, 4, 9, 9) === "tongue" && L.flameRole(6, 4, 9, 9) === "tongue", "side tongues lick beside the body");
  ok(L.flameRole(3, 4, 9, 9) === null && L.flameRole(5, 4, 9, 9) === null, "dark gaps sit between side tongues and the body");
  const embers = [];
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (L.flameRole(x, y, 9, 9) === "ember") embers.push([x, y]);
  ok(embers.length === 4, "two ember tracks (start + end cells)", JSON.stringify(embers));
  ok(embers.every(([, y]) => y <= 1), "embers rise from the tip toward the top of the grid");

  const m = L.buildModel(cfg);
  ok(m.off.length === 81, "Flame has a full 9×9 off-dot grid", m.off.length);
  const bodyMax = Math.max(...[5, 6, 7, 8].map((y) => new Set(m.lit.filter((d) => gyOf(m, d) === y && L.flameRole(gxOf(m, d), gyOf(m, d), 9, 9) !== "ember").map((d) => gxOf(m, d))).size));
  ok(bodyMax <= 5, "flame body stays narrow (≤5 cells wide)", String(bodyMax));
  const cores = m.lit.filter((d) => L.flameRole(gxOf(m, d), gyOf(m, d), 9, 9) === "core");
  ok(cores.length >= 5 && Math.min(...cores.map((d) => gyOf(m, d))) >= 6, "hot core sits low in the body");

  const ts = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875];
  const emberOn = ts.map((t) => sampleRole(m, "ember", t).filter((o) => o > 0.4).length);
  ok(Math.max(...emberOn) >= 1 && Math.max(...emberOn) <= 3, "1–2 embers are visibly flying at once", emberOn.join(","));
  ok(Math.min(...emberOn) === 0, "embers fade off");
  // A higher ember cell lights after its lower neighbour on the same track.
  const lower = m.lit.find((d) => L.flameRole(gxOf(m, d), gyOf(m, d), 9, 9) === "ember" && gyOf(m, d) === 1 && gxOf(m, d) === 4);
  const upper = m.lit.find((d) => L.flameRole(gxOf(m, d), gyOf(m, d), 9, 9) === "ember" && gyOf(m, d) === 0 && gxOf(m, d) === 3);
  if (lower && upper) {
    const tLow = ts.find((t) => opacityAtDot(m, lower, t) > 0.6);
    const tUp = ts.find((t) => opacityAtDot(m, upper, t) > 0.6);
    ok(tLow != null && tUp != null && tUp !== tLow, "an ember rises from the tip to the top", `low@${tLow} up@${tUp}`);
  } else {
    ok(false, "ember track cells exist in the model");
  }
  const tong = ts.flatMap((t) => sampleRole(m, "tongue", t));
  ok(Math.min(...tong) <= 0.2 && Math.max(...tong) >= 0.7, "side tongues lick on and off", `${Math.min(...tong).toFixed(2)}–${Math.max(...tong).toFixed(2)}`);
  ok(m.curves.length <= 10 && Math.max(...m.curves.map((c) => c.length)) <= 12, "shared flame curves stay compact", `${m.curves.length} curves`);
  const sizes = {};
  for (const fmt of ["react", "svg", "html", "swift"]) {
    const code = L.exportCode(fmt, cfg, { name: "Flame", size: 96, reducedMotion: false });
    sizes[fmt] = code.length;
    ok(code.length > 100 && code.length < 80000, `${fmt} Flame export is compact`, code.length);
    ok(hasHex(code, "#ff2a00") || hasHex(code, "#fff1a0"), `${fmt} export includes a fire colour`);
  }
  console.log("    flame export sizes", sizes);
}

{
  // Sunset: static sun, moving floor, 9×9
  const cfg = preset("sunset");
  ok(L.MORE_LOADER_IDS.has("sunset") && L.isColorLocked(cfg), "Sunset is a color-locked More preset");
  ok(cfg.cols === 9 && cfg.rows === 9, "Sunset is on the shared 9×9 grid");
  ok(L.sunsetInSun(4, 1, 9, 9) && L.sunsetInSun(4, 4, 9, 9) && !L.sunsetInSun(4, 5, 9, 9), "sun sits above the horizon");
  ok(L.sunsetSunCut(3, 9) && !L.sunsetSunCut(2, 9) && !L.sunsetSunCut(4, 9), "one fixed stripe cut in the lower sun");
  const m = L.buildModel(cfg);
  ok(m.off.length === 81, "Sunset has a full 9×9 off-dot grid", m.off.length);

  const sunDots = m.lit.filter((d) => {
    const gx = gxOf(m, d), gy = gyOf(m, d);
    return L.sunsetInSun(gx, gy, 9, 9);
  });
  const ts = [0, 0.2, 0.4, 0.6, 0.8];
  const sunSig = (t) => sunDots.map((d) => `${gxOf(m, d)},${gyOf(m, d)}:${opacityAtDot(m, d, t).toFixed(3)}`).join("|");
  ok(ts.every((t) => sunSig(t) === sunSig(0)), "sun cells stay completely still (no drifting cuts)");

  const floorRowsLit = ts.map((t) => {
    const rows = new Set();
    for (let y = 6; y < 9; y++) if (L.sunsetFloorHorizontal(y, t, 9)) rows.add(y);
    return [...rows].sort().join(",");
  });
  ok(new Set(floorRowsLit).size >= 2, "floor horizontals scroll toward the viewer", floorRowsLit.join(" / "));

  const sizes = {};
  for (const fmt of ["react", "svg", "html", "swift"]) {
    const code = L.exportCode(fmt, cfg, { name: "Sunset", size: 96, reducedMotion: false });
    sizes[fmt] = code.length;
    ok(code.length > 100 && code.length < 80000, `${fmt} Sunset export is compact`, code.length);
    ok(hasHex(code, L.SUNSET_YELLOW) || hasHex(code, L.SUNSET_MAGENTA), `${fmt} sunset export includes a scene colour`);
  }
  console.log("    sunset export sizes", sizes);
}

{
  // Icons
  const icons = L.ARTS.filter((a) => a.kind === "icon");
  ok(!icons.some((a) => a.id === "star"), "star icon is gone from the set");
  const mask = (id, kind = "icon") => {
    const art = icons.find((a) => a.id === id);
    return art.mask(L.clampConfig({ ...L.BASE, ...L.ICON_DEFAULTS, kind, art: id, rhythm: kind === "icon" ? "none" : "pulse", cols: 9, rows: 9 }));
  };
  const cell = (m, x, y) => m[y * 9 + x];
  ok(cell(mask("arrow-down"), 4, 5), "arrow-down head centre is present");
  ok(cell(mask("arrow-right"), 4, 4) && cell(mask("arrow-right"), 5, 4) && cell(mask("arrow-right"), 6, 4), "arrow-right shaft meets the tip with no gap");
  ok(cell(mask("arrow-left"), 2, 4) && cell(mask("arrow-left"), 3, 4) && cell(mask("arrow-left"), 4, 4), "arrow-left shaft meets the tip with no gap");
  ok(cell(mask("arrow-up"), 4, 3), "arrow-up head centre is present");
  ok(cell(mask("heart"), 2, 2) && cell(mask("heart"), 3, 2) && cell(mask("heart"), 5, 2) && cell(mask("heart"), 6, 2), "outline heart has both top lobes");
  ok(cell(mask("heart"), 4, 3), "outline heart traces the filled silhouette (notch floor)");
  const fh = mask("heart", "loader");
  ok(cell(fh, 2, 2) && cell(fh, 6, 2) && cell(fh, 4, 3), "Heartbeat still uses the filled heart with both lobes");
}

(async () => {
  const b = await launch();
  const ctx = await b.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
  });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on("pageerror", (e) => errors.push(String(e)));
  await pg.addInitScript(() => { localStorage.clear(); localStorage.setItem("ui-theme", "dark"); });
  await pg.goto(url, { waitUntil: "networkidle" });
  await pg.waitForTimeout(400);

  ok((await pg.locator("[data-testid='thumb-Flame']").count()) === 0, "Flame is not on the Loaders tab");
  await pg.getByRole("tab", { name: "More" }).click();
  await pg.waitForTimeout(300);
  ok((await pg.locator("[data-testid=more-presets] [data-testid='thumb-Flame']").count()) === 1, "Flame is on the More tab");
  ok((await pg.locator("[data-testid=more-presets] [data-testid='thumb-US Flag']").count()) === 1, "US Flag is on the More tab");
  ok((await pg.locator("[data-testid=more-presets] [data-testid='thumb-Sunset']").count()) === 1, "Sunset is on the More tab");
  ok((await pg.locator("[data-testid=more-presets] [data-testid='thumb-Pac-Man']").count()) === 1, "Pac-Man is on the More tab");

  await pg.locator("[data-testid=more-presets] [data-testid='thumb-Flame']").click();
  await pg.waitForTimeout(500);
  ok((await pg.locator("[data-testid=app-title]").count()) === 1, "picking Flame does not crash");
  let parsed = JSON.parse((await pg.locator("[data-testid=main-preview]").getAttribute("data-config")) || "{}");
  ok(parsed.art === "flame" && parsed.cols === 9 && parsed.rows === 9, "Flame preview is 9×9", JSON.stringify({ art: parsed.art, cols: parsed.cols, rows: parsed.rows }));
  ok((await pg.locator("[data-testid=color-locked-note]").innerText()).toLowerCase().includes("flame"), "Flame shows a locked-color note");
  ok((await pg.locator("[data-testid=grid-locked-note]").innerText()).includes("9×9"), "Flame notes the shared 9×9 grid");

  await pg.locator("[data-testid=more-presets] [data-testid='thumb-Sunset']").click();
  await pg.waitForTimeout(400);
  parsed = JSON.parse((await pg.locator("[data-testid=main-preview]").getAttribute("data-config")) || "{}");
  ok(parsed.art === "sunset" && parsed.cols === 9 && parsed.rows === 9, "Sunset preview is 9×9");

  await pg.locator("[data-testid=more-presets] [data-testid='thumb-US Flag']").click();
  await pg.waitForTimeout(400);
  parsed = JSON.parse((await pg.locator("[data-testid=main-preview]").getAttribute("data-config")) || "{}");
  ok(parsed.art === "usflag" && parsed.cols === 9 && parsed.rows === 9, "Flag preview is 9×9");

  await pg.getByRole("tab", { name: "Icons" }).click();
  await pg.waitForTimeout(300);
  ok((await pg.locator("[data-testid='thumb-Star']").count()) === 0, "Star icon is not listed");
  ok((await pg.locator("[data-testid='thumb-Heart']").count()) === 1, "Heart icon is listed");
  ok((await pg.getByText("Filled", { exact: true }).count()) === 0, "Filled switch is gone");
  ok(errors.length === 0, "no page errors", errors.join(" | "));

  await ctx.close();
  await b.close();
  if (failed) {
    console.log(`\n${failed} failed`);
    process.exit(1);
  }
  console.log("\nall v225 tests passed");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

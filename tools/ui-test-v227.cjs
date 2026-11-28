// v2.27: rocket red nose is a stepped point tapering to a single-cell tip.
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
const BUTTON_CHROME_RE = /buttonChrome|preview-button|buttonOn|PixelLabel|Match pixels|<button\b/i;
const RETIRED = L.RETIRED_BUTTON_KEYS;

{
  ok(!L.LOADER_PRESETS.some((p) => p.id === "sunset"), "Sunset is not a loader preset");
  ok(!L.MORE_LOADER_IDS.has("sunset"), "Sunset is not on the More tab");
  ok(!L.ARTS.some((a) => a.id === "sunset"), "Sunset art is gone");
  ok(L.MORE_LOADER_IDS.has("rocket") && L.MORE_LOADER_IDS.has("flame") && L.MORE_LOADER_IDS.has("usflag") && L.MORE_LOADER_IDS.has("pacman"), "More tab is Pac-Man, US Flag, Rocket and Flame");
  ok(L.MORE_LOADER_PRESETS.length === 4 && L.MORE_LOADER_PRESETS.every((p) => L.MORE_LOADER_IDS.has(p.id)), "More list has four scenes", L.MORE_LOADER_PRESETS.map((p) => p.id).join(","));
  ok(L.MORE_LOADER_PRESETS.some((p) => p.id === "rocket" && p.name === "Rocket"), "Rocket is labelled Rocket");
}

{
  const ids = ["orbit", "pacman", "usflag", "rocket", "flame", "wave", "heartbeat"];
  const pitches = [];
  for (const id of ids) {
    const cfg = preset(id);
    ok(cfg.cols === 9 && cfg.rows === 9, `${id} is on the shared 9×9 grid`, `${cfg.cols}x${cfg.rows}`);
    ok(cfg.dotSize === L.DOT_SIZE && cfg.gap === L.GAP, `${id} uses the shared density`, `${cfg.dotSize}/${cfg.gap}`);
    pitches.push(L.screenPitch(cfg, 96));
    const m = L.buildModel({ ...cfg, showOff: true, size: 96 });
    const occupancy = id === "usflag" || id === "rocket" || id === "flame";
    if (occupancy) ok(m.off.length === 81, `${id} has a full 9×9 off-dot grid`, m.off.length);
    else ok(cfg.showOff && m.off.length > 0, `${id} shows off dots on empty cells`, m.off.length);
  }
  ok(pitches.every((p) => Math.abs(p - pitches[0]) < 1e-9), "all listed presets share the same screen pitch at 96px", pitches.join(", "));
}

{
  const cfg = preset("rocket");
  ok(L.isRocket(cfg) && L.isColorLocked(cfg), "Rocket is a locked More scene");
  ok(cfg.colors[0].toLowerCase() === L.ROCKET_BODY && cfg.colors[1].toLowerCase() === L.ROCKET_RED && cfg.colors[2].toLowerCase() === L.ROCKET_BLUE, "Rocket palette is locked", cfg.colors.join(","));
  ok(cfg.colorOff.toLowerCase() === L.ROCKET_OFF, "Rocket off colour is locked");
  ok(L.rocketRole(6, 3, 9, 9) === "nose" && L.rocketRole(4, 4, 9, 9) === "window" && L.rocketRole(4, 2, 9, 9) === "fin" && L.rocketRole(3, 4, 9, 9) === "body", "Rocket silhouette: nose, window, fin, body");
  ok(L.rocketRole(2, 4, 9, 9) === "exhaust" || L.rocketRole(1, 4, 9, 9) === "exhaustTip", "Rocket has exhaust behind the body");
  ok(!L.rocketRole(0, 0, 9, 9) && !L.rocketRole(8, 8, 9, 9), "corners are reserved for stars, not the ship");
  ok(L.rocketRole(6, 3, 9, 9) === "nose" && L.rocketRole(6, 4, 9, 9) === "nose" && L.rocketRole(6, 5, 9, 9) === "nose", "red nose is 3 cells tall at the body");
  ok(L.rocketRole(7, 4, 9, 9) === "nose", "nose tapers to a single-cell tip on the middle row");
  ok(!L.rocketRole(7, 3, 9, 9) && !L.rocketRole(7, 5, 9, 9) && !L.rocketRole(8, 4, 9, 9), "the tip is one cell — not a blunt 3-wide or 3-tall block at the point");
  ok(L.rocketRole(5, 4, 9, 9) === "body" && L.rocketRole(4, 4, 9, 9) === "window", "body and window stay readable behind the pointed nose");


  const m = L.buildModel(cfg);
  ok(m.curves.length <= 12, "Rocket uses a compact shared-curve set", m.curves.length);
  const ts = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9];
  const shipRoles = new Set(["body", "nose", "fin", "window"]);
  let shipDrift = 0;
  for (const d of m.lit) {
    const role = L.rocketRole(gxOf(m, d), gyOf(m, d), 9, 9);
    if (!shipRoles.has(role)) continue;
    const vals = ts.map((t) => opacityAtDot(m, d, t));
    const span = Math.max(...vals) - Math.min(...vals);
    if (span > shipDrift) shipDrift = span;
  }
  ok(shipDrift < 0.05, "the rocket ship stays still", shipDrift.toFixed(4));

  const exhaustVals = [];
  for (const d of m.lit) {
    const role = L.rocketRole(gxOf(m, d), gyOf(m, d), 9, 9);
    if (role !== "exhaust" && role !== "exhaustTip") continue;
    exhaustVals.push(...ts.map((t) => opacityAtDot(m, d, t)));
  }
  ok(Math.min(...exhaustVals) <= 0.4 && Math.max(...exhaustVals) >= 0.7, "exhaust flickers", `${Math.min(...exhaustVals).toFixed(2)}–${Math.max(...exhaustVals).toFixed(2)}`);

  // Stars streak left: the brightest star in an empty row moves to a lower (or wrapped) column.
  const starRow = 0;
  const centroid = (t) => {
    let w = 0, sx = 0;
    for (const d of m.lit) {
      if (gyOf(m, d) !== starRow) continue;
      if (L.rocketRole(gxOf(m, d), gyOf(m, d), 9, 9)) continue;
      const o = opacityAtDot(m, d, t);
      if (o < 0.15) continue;
      w += o;
      sx += gxOf(m, d) * o;
    }
    return w ? sx / w : null;
  };
  const c0 = centroid(0);
  const c1 = centroid(0.25);
  ok(c0 != null && c1 != null, "stars light empty rows", `${c0},${c1}`);
  // Unwrapped leftward motion: c1 should be less than c0, or have wrapped (c0 near 0, c1 near 8).
  const movedLeft = c1 < c0 - 0.3 || (c0 <= 2 && c1 >= 6);
  ok(movedLeft, "stars streak left (parallax)", `t0=${c0 && c0.toFixed(2)} t0.25=${c1 && c1.toFixed(2)}`);

  let dimSeen = false, brightSeen = false;
  for (const d of m.lit) {
    if (L.rocketRole(gxOf(m, d), gyOf(m, d), 9, 9)) continue;
    if ((d.fill || "").toLowerCase() === L.ROCKET_STAR) brightSeen = true;
    if ((d.fill || "").toLowerCase() === L.ROCKET_STAR_DIM) dimSeen = true;
  }
  ok(brightSeen && dimSeen, "stars include bright and dim tracks");

  const sizes = {};
  for (const fmt of ["react", "svg", "html", "swift"]) {
    const code = L.exportCode(fmt, cfg, { name: "Rocket", size: 96, reducedMotion: false });
    sizes[fmt] = code.length;
    ok(code.length > 100 && code.length < 80000, `${fmt} rocket export is compact`, code.length);
    ok(!BUTTON_CHROME_RE.test(code), `${fmt} rocket export has no button chrome`);
    ok(hasHex(code, L.ROCKET_BODY) || hasHex(code, L.ROCKET_RED) || hasHex(code, L.ROCKET_BLUE), `${fmt} rocket export includes a rocket colour`);
  }
  console.log("rocket export sizes", sizes);
}

{
  const dirty = L.clampConfig({
    ...L.BASE,
    art: "sunset",
    rhythm: "sunset",
    cols: 13,
    rows: 13,
    colors: ["#ffe24a"],
    buttonOn: true,
    buttonLabel: "Hi",
    buttonMatch: false,
    buttonPos: "top",
    buttonColor: "#111",
    buttonLabelColor: "#fff",
    buttonRadius: 12,
    buttonPadding: 8,
    buttonGap: 4,
    buttonFillOpacity: 0.3,
  });
  ok(dirty.art === "rocket" && dirty.rhythm === "rocket", "sunset drafts migrate to Rocket");
  ok(dirty.cols === 9 && dirty.rows === 9, "migrated sunset drafts clamp to 9×9");
  ok(dirty.colors[0].toLowerCase() === L.ROCKET_BODY && dirty.colorOff.toLowerCase() === L.ROCKET_OFF, "migrated sunset drafts get the locked Rocket palette");
  ok(RETIRED.every((k) => !(k in dirty)), "clampConfig strips retired button fields", RETIRED.filter((k) => k in dirty).join(","));

  const n = L.normalize({
    art: "sunset",
    rhythm: "sunset",
    kind: "loader",
    buttonOn: true,
    buttonMatch: true,
    buttonLabel: "Loading",
    colors: ["#ffe24a"],
  });
  ok(n.art === "rocket" && n.colors[0].toLowerCase() === L.ROCKET_BODY && !("buttonOn" in n), "normalize migrates sunset and strips button fields");
  ok(L.isLegacy({ art: "sunset", rhythm: "sunset", colors: ["#fff"], glowOn: true, easing: "smooth" }), "isLegacy flags sunset drafts");
  ok(L.isLegacy({ art: "ring", rhythm: "orbit", colors: ["#fff"], glowOn: true, easing: "smooth", buttonOn: true }), "isLegacy flags drafts that still have button fields");
}

{
  const cfg = preset("orbit");
  for (const fmt of ["react", "svg", "html", "swift"]) {
    const code = L.exportCode(fmt, cfg, { name: "Orbit", size: 96, reducedMotion: false });
    ok(!BUTTON_CHROME_RE.test(code), `${fmt} orbit export has no button chrome`);
  }
  ok(!("buttonOn" in L.BASE) && !("buttonLabel" in L.BASE), "BASE no longer carries button fields");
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

  ok((await pg.locator("[data-testid='thumb-Sunset']").count()) === 0, "Sunset is not listed on Loaders");
  await pg.getByRole("tab", { name: "More" }).click();
  await pg.waitForTimeout(300);
  ok((await pg.locator("[data-testid=more-presets] [data-testid='thumb-Sunset']").count()) === 0, "Sunset is not on the More tab");
  ok((await pg.locator("[data-testid=more-presets] [data-testid='thumb-Rocket']").count()) === 1, "Rocket is on the More tab");
  ok((await pg.locator("[data-testid=more-presets] [data-testid='thumb-Flame']").count()) === 1, "Flame is on the More tab");
  ok((await pg.locator("[data-testid=more-presets] [data-testid='thumb-US Flag']").count()) === 1, "US Flag is on the More tab");
  ok((await pg.locator("[data-testid=more-presets] [data-testid='thumb-Pac-Man']").count()) === 1, "Pac-Man is on the More tab");

  await pg.locator("[data-testid=more-presets] [data-testid='thumb-Rocket']").click();
  await pg.waitForTimeout(500);
  ok((await pg.locator("[data-testid=app-title]").count()) === 1, "picking Rocket does not crash");
  const parsed = JSON.parse((await pg.locator("[data-testid=main-preview]").getAttribute("data-config")) || "{}");
  ok(parsed.art === "rocket" && parsed.cols === 9 && parsed.rows === 9, "Rocket preview is 9×9", JSON.stringify({ art: parsed.art, cols: parsed.cols, rows: parsed.rows }));
  ok((await pg.locator("[data-testid=color-locked-note]").innerText()).toLowerCase().includes("rocket"), "Rocket shows a locked-color note");
  ok((await pg.locator("[data-testid=grid-locked-note]").innerText()).includes("9×9"), "Rocket notes the shared 9×9 grid");

  ok((await pg.locator("[data-testid=preview-button]").count()) === 0, "preview is not wrapped as a button");
  ok((await pg.getByText("Preview as button", { exact: true }).count()) === 0, "Preview as button switch is gone");
  ok((await pg.getByRole("heading", { name: "Button", exact: true }).count()) === 0, "Button section heading is gone");
  // Section ids become testids in Untitled Section — assert the Button pane is absent.
  const sectionIds = await pg.locator("[data-section], [data-testid^=section-]").evaluateAll((els) => els.map((e) => e.getAttribute("data-section") || e.getAttribute("data-testid")));
  ok(!sectionIds.some((id) => /button/i.test(id || "")), "no Button section in the pane", sectionIds.join(","));
  const headings = await pg.locator("h2, h3, [data-testid^=section-]").allInnerTexts();
  const pane = headings.map((h) => h.trim()).filter(Boolean);
  ok(!pane.some((h) => /^Button$/i.test(h)), "pane order has no Button section", pane.join(" | "));

  await pg.getByRole("tab", { name: "Icons" }).click();
  await pg.waitForTimeout(300);
  ok((await pg.locator("[data-testid='thumb-Star']").count()) === 0, "Star icon is not listed");
  ok((await pg.getByText("Filled", { exact: true }).count()) === 0, "Filled switch is gone");
  ok(errors.length === 0, "no page errors", errors.join(" | "));

  await ctx.close();
  await b.close();
  if (failed) {
    console.log(`\n${failed} failed`);
    process.exit(1);
  }
  console.log("\nall v227 tests passed");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

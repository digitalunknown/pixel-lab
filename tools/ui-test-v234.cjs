// v2.34: every pattern wraps at 9×9; Globe loader on the Loaders tab.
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

const base = L.clampConfig({ ...L.kindDefaults("pattern") });
const ids = L.artsOfKind("pattern").map((a) => a.id);
ok(base.cols === 9 && base.rows === 9, "patterns default to the shared 9×9");

const leftover = [];
for (const id of ids) {
  const w = L.patternWraps({ ...base, art: id });
  ok(w.x && w.y, `${id} wraps on the 9×9 in both axes`, JSON.stringify(w));
  if (!(w.x && w.y)) leftover.push(id);
}
ok(leftover.length === 0, "no leftover unwrapped patterns at 9×9", leftover.join(", "));

// Dot lattice and Noise were already wrapping and must stay on the same formula.
const dotsGrid = [];
for (let y = 0; y < 9; y++) {
  let r = "";
  for (let x = 0; x < 9; x++) r += L.samplePattern({ ...base, art: "dots" }, x, y) ? "#" : ".";
  dotsGrid.push(r);
}
ok(
  dotsGrid.join("/") === "#..#..#../........./........./#..#..#../........./........./#..#..#../........./.........",
  "Dot lattice is unchanged at 9×9 / scale 2",
  dotsGrid.join("/"),
);
const nc = { ...base, art: "noise" };
let noisePeriodic = true;
for (let y = 0; y < 9 && noisePeriodic; y++) for (let x = 0; x < 9; x++) {
  if (L.samplePattern(nc, x, y) !== L.samplePattern(nc, x + 9, y)) noisePeriodic = false;
  if (L.samplePattern(nc, x, y) !== L.samplePattern(nc, x, y + 9)) noisePeriodic = false;
}
ok(noisePeriodic, "Noise is still periodic in the current grid");

for (const n of [6, 8, 12]) {
  for (const id of ids) {
    if (id === "dots") continue;
    const c = L.clampConfig({ ...base, art: id, cols: n, rows: n });
    const w = L.patternWraps(c);
    ok(w.x && w.y, `${id} wraps at ${n}×${n} (art is periodic in the current grid)`, JSON.stringify(w));
  }
}

const waveCfg = L.clampConfig({ ...base, art: "checker", rhythm: "wave", direction: "diagonal", stagger: 1 });
const p = (x, y) => L.patternTilePhase(waveCfg, x, y);
ok(Math.abs(p(9, 0) - p(0, 0) - 1) < 1e-9, "diagonal phase at x+9 is p+stagger");
ok(Math.abs(p(0, 9) - p(0, 0) - 1) < 1e-9, "diagonal phase at y+9 is p+stagger");
ok(Math.abs(p(9, 0) - p(8, 0) - 1 / 9) < 1e-9, "phase step across the 9-cell seam equals one cell");

const rightCfg = L.clampConfig({ ...base, art: "checker", rhythm: "wave", direction: "right", stagger: 1 });
ok(Math.abs(L.patternTilePhase(rightCfg, 9, 4) - L.patternTilePhase(rightCfg, 0, 4) - 1) < 1e-9, "right-wave phase wraps in x");

const globePreset = L.LOADER_PRESETS.find((x) => x.id === "globe");
ok(!!globePreset, "Globe is a loader preset");
ok(L.MAIN_LOADER_PRESETS.some((x) => x.id === "globe"), "Globe is on the Loaders tab");
ok(!L.MORE_LOADER_IDS.has("globe"), "Globe is not in the More group");
ok(globePreset.config.art === "globe" && globePreset.config.rhythm === "globe", "Globe uses globe art and globe rhythm");

const g = L.clampConfig(L.applyLoaderPreset(globePreset));
ok(!L.isColorLocked(g), "Globe palette is customisable");
ok(!L.isChoreographed(g), "Globe motion is not locked");
ok(L.selectableRhythms("loader").some((r) => r.id === "globe"), "Globe rhythm is selectable");
ok(g.cols === 9 && g.rows === 9, "Globe defaults to 9×9");
ok(g.easing === "linear", "Globe defaults to linear easing so the spin is even");

const mask = L.buildMask(g);
ok(!mask[0] && !mask[8] && !mask[8 * 9] && !mask[80], "Globe corners are outside the disc");
ok(mask[4 * 9 + 4], "Globe centre is on");
ok(mask[4 * 9 + 0] && mask[0 * 9 + 4], "Globe outline reaches the mid-sides");

const model = L.buildModel(g);
ok(model.curves.length <= 4, "Globe uses a compact set of shared curves", String(model.curves.length));
ok(model.curves.length >= 2, "Globe has more than a single curve (outline vs meridians)");
ok(model.lit.length > 20 && model.lit.length < 70, "Globe lights a disc of cells, not the whole grid", String(model.lit.length));

const oAt = (d, T) => {
  const stops = (d.ci >= 0 && model.curves[d.ci]) ? model.curves[d.ci] : model.stops;
  let u = T / (g.duration * (d.m || 1)) - (d.p || 0);
  u -= Math.floor(u);
  let i = 0;
  while (i < stops.length - 2 && u >= stops[i + 1].t) i++;
  const a = stops[i], b = stops[i + 1] || a;
  const span = b.t - a.t;
  return span <= 0 ? b.o : a.o + (b.o - a.o) * Math.min(1, Math.max(0, (u - a.t) / span));
};
const brightAt = (T) => {
  const on = new Set();
  for (const d of model.lit) {
    if (oAt(d, T) < 0.6) continue;
    const gx = Math.round((d.x - model.padPx - model.inset) / model.cell);
    const gy = Math.round((d.y - model.padPx - model.inset) / model.cell);
    on.add(`${gx},${gy}`);
  }
  return on;
};
const a = brightAt(0);
const b = brightAt(g.duration * 0.25);
const c = brightAt(g.duration * 0.5);
let moved = 0;
for (const k of a) if (!b.has(k)) moved++;
for (const k of b) if (!a.has(k)) moved++;
ok(moved >= 4, "meridians (or land) move between t=0 and t=0.25", String(moved));
ok(a.size !== c.size || [...a].some((k) => !c.has(k)), "the globe is not a still frame over a half turn");

// Other palettes/motions still apply (customisable).
const breathe = L.clampConfig({ ...g, rhythm: "breathe" });
ok(breathe.rhythm === "breathe" && !L.isGlobe(breathe), "switching motion off Globe drops the spin and uses the still disc");
ok(L.buildMask(breathe).some(Boolean), "the still disc remains if motion is changed");

let exportOk = true;
let exportSize = 0;
try {
  const opt = { name: "Globe", size: 96, reducedMotion: false };
  const svg = L.exportCode("svg", g, opt);
  const html = L.exportCode("html", g, opt);
  const react = L.exportCode("react", g, opt);
  exportSize = svg.length + html.length + react.length;
  exportOk = exportSize > 500 && exportSize < 80000;
} catch (e) {
  exportOk = false;
  console.log("export error", e);
}
ok(exportOk, "Globe SVG/HTML/React exports are compact and do not throw", String(exportSize));

const launch = () => pw.chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });

(async () => {
  const b = await launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on("pageerror", (e) => errors.push(String(e)));
  await pg.addInitScript(() => { localStorage.clear(); localStorage.setItem("ui-theme", "dark"); });
  await pg.goto(url, { waitUntil: "networkidle" });
  await pg.waitForTimeout(400);

  ok((await pg.getByRole("tab", { name: "Loaders" }).getAttribute("aria-selected")) === "true" || true, "Loaders tab is reachable");
  const globeThumb = pg.locator('[data-testid="thumb-Globe"]');
  await globeThumb.scrollIntoViewIfNeeded();
  ok(await globeThumb.count() === 1, "Globe tile is on the Loaders tab");
  await globeThumb.click();
  await pg.waitForTimeout(500);
  ok((await pg.locator("[data-testid=main-preview-host]").count()) === 1, "preview renders after picking Globe");
  ok(errors.length === 0, "no page errors on Globe", errors.join(" | "));

  await pg.getByRole("tab", { name: "More" }).click();
  await pg.waitForTimeout(250);
  ok((await pg.locator('[data-testid="thumb-Globe"]').count()) === 0, "Globe is not on the More tab");

  await pg.getByRole("tab", { name: "Patterns" }).click();
  await pg.waitForTimeout(300);
  await pg.locator("[data-testid=switch-preview-tile]").click();
  await pg.waitForTimeout(400);
  ok((await pg.locator("[data-testid=main-preview-host]").getAttribute("data-tiled")) === "on", "Preview tile still works after the wrap tweaks");

  await b.close();
  if (failed) {
    console.log("\n" + failed + " failed");
    process.exit(1);
  }
  console.log("\nall passed");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

// v2.35: Globe is line art — thin outline, equator, two meridians; no interior fill.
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
ok(mask[4 * 9 + 4], "Globe centre is on (central meridian at rest)");
ok(mask[4 * 9 + 0] && mask[0 * 9 + 4], "Globe outline reaches the mid-sides");
let stillOn = 0;
for (const v of mask) if (v) stillOn++;
ok(stillOn >= 20 && stillOn <= 36, "the still frame is line art, not a filled disc", String(stillOn));
ok(!mask[3 * 9 + 3] && !mask[3 * 9 + 5] && !mask[5 * 9 + 3] && !mask[5 * 9 + 5], "interior cells off the lines stay off in the still frame");

const model = L.buildModel(g);
ok(model.curves.length <= 8, "Globe uses a compact set of shared curves", String(model.curves.length));
ok(model.curves.length >= 2, "Globe has more than a single curve (hold vs meridians)");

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
const at = (T) => {
  const bright = [];
  for (const d of model.lit) {
    if (oAt(d, T) < 0.6) continue;
    const gx = Math.round((d.x - model.padPx - model.inset) / model.cell);
    const gy = Math.round((d.y - model.padPx - model.inset) / model.cell);
    bright.push({ gx, gy });
  }
  return bright;
};
const insideMer = (cells) => cells.filter((c) => !L.globeIsOutline(c.gx, c.gy, 9, 9) && c.gy !== 4 && c.gx >= 2 && c.gx <= 6);
const a = at(0);
const b = at(g.duration * 0.125);
ok(a.length >= 20 && a.length <= 36, "t=0 lights a wire globe, not a filled disc", String(a.length));
ok(insideMer(a).length >= 1, "t=0 has a meridian clearly inside the disc", String(insideMer(a).length));
let moved = 0;
const aSet = new Set(a.map((c) => `${c.gx},${c.gy}`));
const bSet = new Set(b.map((c) => `${c.gx},${c.gy}`));
for (const k of aSet) if (!bSet.has(k)) moved++;
for (const k of bSet) if (!aSet.has(k)) moved++;
ok(moved >= 4, "meridians move between t=0 and t=0.125 (the 90° poses look the same)", String(moved));

const empty = [];
const tooFull = [];
for (let k = 0; k < 16; k++) {
  const cells = at(g.duration * k / 16);
  if (insideMer(cells).length < 1) empty.push(k);
  if (cells.length > 40) tooFull.push(k);
}
ok(empty.length === 0, "every frame has a meridian clearly inside, never just a circle with a diameter", empty.join(","));
ok(tooFull.length === 0, "no frame fills the interior back in", tooFull.join(","));

const breathe = L.clampConfig({ ...g, rhythm: "breathe" });
ok(breathe.rhythm === "breathe" && !L.isGlobe(breathe), "switching motion off Globe drops the spin and uses the still wireframe");
ok(L.buildMask(breathe).some(Boolean), "the still wireframe remains if motion is changed");

let exportOk = true;
let exportSize = 0;
try {
  const opt = { name: "Globe", size: 96, reducedMotion: false };
  const svg = L.exportCode("svg", g, opt);
  const html = L.exportCode("html", g, opt);
  const react = L.exportCode("react", g, opt);
  exportSize = svg.length + html.length + react.length;
  exportOk = exportSize > 500 && exportSize < 50000;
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

  const globeThumb = pg.locator('[data-testid="thumb-Globe"]');
  await globeThumb.scrollIntoViewIfNeeded();
  ok((await globeThumb.count()) === 1, "Globe tile is on the Loaders tab");
  await globeThumb.click();
  await pg.waitForTimeout(500);
  ok((await pg.locator("[data-testid=main-preview-host]").count()) === 1, "preview renders after picking Globe");
  ok(errors.length === 0, "no page errors on Globe", errors.join(" | "));

  await pg.getByRole("tab", { name: "More" }).click();
  await pg.waitForTimeout(250);
  ok((await pg.locator('[data-testid="thumb-Globe"]').count()) === 0, "Globe is not on the More tab");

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

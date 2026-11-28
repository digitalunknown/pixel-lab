// v2.21: centered outline icons + Filled switch, More as a tab, Wave loader (loading.dev).
const pw = require("playwright-core");
const L = require("./lib.cjs");
const url = process.argv[2] || "http://127.0.0.1:4175/";
let failed = 0;
function ok(cond, msg, extra) {
  if (cond) console.log("ok  " + msg);
  else {
    failed++;
    console.log("FAIL " + msg + (extra !== undefined ? "  " + extra : ""));
  }
}
const launch = () => pw.chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });

const wave = L.LOADER_PRESETS.find((p) => p.id === "wave");
ok(!!wave, "Wave is a loader preset");
ok(wave && wave.config.rhythm === "barwave" && wave.config.duration === 0.9, "Wave defaults to barwave at 900ms");
ok(wave && wave.config.stagger === 1 && wave.config.direction === "outward", "Wave default stagger and center origin");
ok(L.MAIN_LOADER_PRESETS.some((p) => p.id === "wave"), "Wave sits on the Loaders tab, not More");
ok(!L.MORE_LOADER_IDS.has("wave"), "Wave is not a More novelty");
ok(!L.isChoreographedRhythm("barwave") && !L.isChoreographed({ rhythm: "barwave" }), "Wave motion is not locked");
ok(typeof L.barwaveLevel === "function" && Math.abs(L.barwaveLevel(0, "smooth") - 0.3) < 1e-6, "bar height is 30% at t=0");
ok(Math.abs(L.barwaveLevel(0.5, "smooth") - 1) < 1e-6, "bar height is 100% at t=0.5");
ok(Math.abs(L.barwaveLevel(1, "smooth") - 0.3) < 1e-6, "bar height returns to 30% at t=1");
ok(L.barwaveOrigin("outward") === "center" && L.barwaveOrigin("up") === "bottom" && L.barwaveOrigin("down") === "top", "origin follows direction");

const cfg = L.applyLoaderPreset(wave);
const model = L.buildModel(cfg);
const cols = [...new Set(model.lit.map((d) => d.x))].sort((a, b) => a - b);
ok(cols.length === 5, "Wave has five bars on the 9×9 grid", String(cols.length));
const phases = [...new Set(model.lit.map((d) => d.p))].sort((a, b) => a - b);
ok(phases.length === 5, "each bar has its own phase", JSON.stringify(phases));
ok(Math.abs(phases[1] - phases[0] - 0.2) < 1e-6 && Math.abs(phases[4] - 0.8) < 1e-6, "stagger is 1/5 of the loop (0, 0.2, …, 0.8)", JSON.stringify(phases));
ok(model.curves.length > 0, "Wave bakes per-cell height curves for exports");

const exportsCode = ["react", "svg", "html", "swift"].map((fmt) => {
  try {
    return { fmt, out: L.exportCode(fmt, cfg, { name: "Wave", size: 96, reducedMotion: false }) };
  } catch (e) {
    return { fmt, err: String(e) };
  }
});
for (const e of exportsCode) {
  ok(!e.err && e.out && e.out.length > 100, `${e.fmt} export includes the Wave animation`, e.err || (e.out && e.out.length));
}

(async () => {
  const b = await launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on("pageerror", (e) => errors.push(String(e)));
  await pg.addInitScript(() => { localStorage.clear(); localStorage.setItem("ui-theme", "dark"); });
  await pg.goto(url, { waitUntil: "networkidle" });
  await pg.waitForTimeout(400);

  ok((await pg.getByRole("tab", { name: "More" }).count()) === 1, "More tab is visible next to Loaders / Icons / Patterns");
  ok((await pg.locator("[data-testid='thumb-Wave']").count()) === 1, "Wave preset is on the Loaders tab");
  await pg.locator("[data-testid='thumb-Wave']").scrollIntoViewIfNeeded();
  await pg.locator("[data-testid='thumb-Wave']").click();
  await pg.waitForTimeout(400);
  ok((await pg.locator("[data-testid=color-locked-note]").count()) === 0, "Wave colors are not locked");
  ok((await pg.locator("[data-testid=motion-locked-note]").count()) === 0, "Wave motion is not locked");
  ok((await pg.locator("[data-testid=app-title]").count()) === 1, "picking Wave does not crash");

  const iconTab = pg.getByRole("tab", { name: "Icons" });
  await iconTab.scrollIntoViewIfNeeded();
  await iconTab.click();
  await pg.waitForTimeout(400);
  const filled = pg.locator("[data-testid=switch-filled]");
  ok((await filled.count()) === 1, "Icons tab shows a Filled switch");
  const plusBefore = await pg.locator("[data-testid='thumb-Plus']").count();
  ok(plusBefore === 1, "Icons tab lists Plus");
  const filledState = async () => filled.evaluate((el) => {
    const sw = el.querySelector("[role=switch], [aria-label=Filled], [data-selected], input[type=checkbox]");
    if (!sw) return null;
    return sw.getAttribute("aria-checked") || sw.getAttribute("data-selected") || (sw.hasAttribute("data-selected") ? "true" : null) || String(!!sw.checked);
  });
  const before = await filledState();
  ok(before === "false" || before === "null" || before === null || before === "false", "Filled is off by default", String(before));
  await filled.click();
  await pg.waitForTimeout(300);
  const after = await filledState();
  ok(after === "true" || after === "", "Filled switch turns on", String(after));
  ok((await pg.locator("[data-testid='thumb-Star']").count()) === 1, "icons stay listed after toggling Filled");

  ok(errors.length === 0, "no page errors", errors.join(" | "));
  await ctx.close();
  await b.close();
  if (failed) {
    console.log(`\n${failed} failed`);
    process.exit(1);
  }
  console.log("\nall v221 tests passed");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

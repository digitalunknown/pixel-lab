// v2.19 / v2.21: Pac-Man and US Flag live on a top-level More tab.
const pw = require("playwright-core");
const L = require("./lib.cjs");
const url = process.argv[2] || "http://127.0.0.1:4174/";
let failed = 0;
function ok(cond, msg, extra) {
  if (cond) console.log("ok  " + msg);
  else {
    failed++;
    console.log("FAIL " + msg + (extra !== undefined ? "  " + extra : ""));
  }
}
const launch = () => pw.chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });

ok(L.MORE_LOADER_IDS.has("pacman") && L.MORE_LOADER_IDS.has("usflag") && L.MORE_LOADER_IDS.has("sunset") && L.MORE_LOADER_IDS.has("flame"), "Pac-Man, US Flag, Sunset and Flame are marked as More loaders");
ok(L.MORE_LOADER_PRESETS.length === 4 && L.MORE_LOADER_PRESETS.every((p) => L.MORE_LOADER_IDS.has(p.id)), "More list is Pac-Man, US Flag, Sunset and Flame");
ok(!L.MAIN_LOADER_PRESETS.some((p) => p.id === "pacman" || p.id === "usflag"), "main loader grid does not include Pac-Man or US Flag");
ok(L.LOADER_PRESETS.some((p) => p.id === "pacman") && L.LOADER_PRESETS.some((p) => p.id === "usflag"), "full preset list still includes both");

(async () => {
  const b = await launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on("pageerror", (e) => errors.push(String(e)));
  await pg.addInitScript(() => { localStorage.clear(); localStorage.setItem("ui-theme", "dark"); });
  await pg.goto(url, { waitUntil: "networkidle" });
  await pg.waitForTimeout(400);

  const moreTab = pg.getByRole("tab", { name: "More" });
  ok((await moreTab.count()) === 1, "More is a top-level preset tab");
  ok((await pg.locator("[data-testid=more-presets]").count()) === 0, "More presets are hidden on the Loaders tab");
  const mainGrid = pg.locator("[role=group][aria-label=Presets]");
  ok((await mainGrid.locator("[data-testid='thumb-Pac-Man']").count()) === 0, "Pac-Man is not in the main preset grid");
  ok((await mainGrid.locator("[data-testid='thumb-US Flag']").count()) === 0, "US Flag is not in the main preset grid");
  ok((await mainGrid.locator("[data-testid='thumb-Sunset']").count()) === 0, "Sunset is not in the main preset grid");
  ok((await mainGrid.locator("[data-testid='thumb-Orbit']").count()) === 1, "Orbit stays in the main grid");

  await moreTab.scrollIntoViewIfNeeded();
  await moreTab.click();
  await pg.waitForTimeout(300);
  const more = pg.locator("[data-testid=more-presets]");
  ok((await more.count()) === 1, "More tab shows the More presets");
  ok((await more.locator("[data-testid='thumb-Pac-Man']").count()) === 1, "Pac-Man sits in More");
  ok((await more.locator("[data-testid='thumb-US Flag']").count()) === 1, "US Flag sits in More");
  ok((await more.locator("[data-testid='thumb-Sunset']").count()) === 1, "Sunset sits in More");
  ok((await pg.locator("[data-testid='thumb-Orbit']").count()) === 0, "Orbit is not on the More tab");
  ok((await pg.locator("[data-testid='thumb-Flame']").count()) === 0, "Flame is not on the More tab");

  await more.locator("[data-testid='thumb-Pac-Man']").scrollIntoViewIfNeeded();
  await more.locator("[data-testid='thumb-Pac-Man']").click();
  await pg.waitForTimeout(400);
  ok((await pg.locator("[data-testid=color-locked-note]").count()) === 1, "Pac-Man from More still locks colors");
  ok((await pg.locator("[data-testid=motion-locked-note]").count()) === 1, "Pac-Man from More still locks motion");

  await more.locator("[data-testid='thumb-US Flag']").click();
  await pg.waitForTimeout(600);
  ok((await pg.locator("[data-testid=app-title]").count()) === 1, "picking US Flag from More does not crash");
  ok((await pg.locator("[data-testid=color-locked-note]").count()) === 1, "US Flag from More still locks colors");

  await pg.locator("[data-testid='tab-item-icon'], [id$='icon'], [data-key=icon]").count();
  // Untitled UI Tabs items — the kind tab label is "Icons"
  const iconTab = pg.getByRole("tab", { name: "Icons" });
  await iconTab.scrollIntoViewIfNeeded();
  await iconTab.click();
  await pg.waitForTimeout(400);
  ok((await pg.locator("[data-testid='thumb-Plus']").count()) === 1, "Icons tab still lists Plus");
  ok((await pg.locator("[data-testid='thumb-Sparkle']").count()) === 1, "Icons tab still lists Sparkle");
  ok((await pg.locator("[data-testid=more-presets]").count()) === 0, "More presets are hidden on the Icons tab");

  ok(errors.length === 0, "no page errors", errors.join(" | "));
  await ctx.close();
  await b.close();
  if (failed) {
    console.log(`\n${failed} failed`);
    process.exit(1);
  }
  console.log("\nall v219 tests passed");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

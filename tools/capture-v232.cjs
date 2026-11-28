// Screenshots for v2.32: presets label at 1440, library tiles, tiled pattern preview.
const pw = require("playwright-core");
const L = require("./lib.cjs");
const fs = require("fs");
const path = require("path");
const url = process.argv[2] || "http://127.0.0.1:4177/";
const out = process.argv[3] || "/workspace/pixel-lab/review/v232";
fs.mkdirSync(out, { recursive: true });

const smileCfg = L.normalize({ ...L.BASE, kind: "loader", art: "smile", rhythm: "breathe" });
const orbitCfg = L.applyLoaderPreset(L.LOADER_PRESETS[0]);
const checkCfg = L.clampConfig({ ...L.kindDefaults("pattern"), art: "checker" });
const waveCfg = L.clampConfig({ ...L.kindDefaults("pattern"), art: "stripes-d" });
const LIBRARY = [
  { id: "lib-smile", name: "Old smile", createdAt: 1, updatedAt: 1, config: smileCfg },
  { id: "lib-orbit", name: "My orbit", createdAt: 2, updatedAt: 2, config: orbitCfg },
  { id: "lib-check", name: "Checker save", createdAt: 3, updatedAt: 3, config: checkCfg },
  { id: "lib-wave", name: "Diagonal", createdAt: 4, updatedAt: 4, config: waveCfg },
];

(async () => {
  const b = await pw.chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const pg = await ctx.newPage();
  await pg.addInitScript((items) => {
    localStorage.clear();
    localStorage.setItem("ui-theme", "dark");
    localStorage.setItem("pixel-lab:library:v1", JSON.stringify(items));
  }, LIBRARY);
  await pg.goto(url, { waitUntil: "networkidle" });
  await pg.waitForTimeout(700);

  const presets = pg.locator("[data-testid=section-presets]");
  await presets.scrollIntoViewIfNeeded();
  await presets.screenshot({ path: path.join(out, "presets-label-desktop.png") });

  const lib = pg.locator("[data-testid=library]");
  await lib.scrollIntoViewIfNeeded();
  await pg.waitForTimeout(200);
  await lib.screenshot({ path: path.join(out, "library-tiles.png") });

  await pg.getByRole("tab", { name: "Patterns" }).click();
  await pg.waitForTimeout(400);
  await pg.locator("[data-testid=switch-preview-tile]").click();
  await pg.waitForTimeout(700);
  const stage = pg.locator("[data-testid=stage]");
  await stage.screenshot({ path: path.join(out, "pattern-tiled.png") });

  await b.close();
  console.log("wrote", out);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

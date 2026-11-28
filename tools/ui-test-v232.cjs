// v2.32: drop Smile, static "Presets" label, library tiles, pattern Preview tile switch.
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

{
  ok(!L.LOADER_PRESETS.some((p) => p.id === "smile" || p.name === "Smile"), "Smile is not a loader preset");
  ok(!L.MAIN_LOADER_PRESETS.some((p) => p.id === "smile"), "Smile is not on the Loaders tab list");
  ok(!L.MORE_LOADER_PRESETS.some((p) => p.id === "smile"), "Smile is not on the More tab list");

  const smile = L.normalize({ ...L.BASE, kind: "loader", art: "smile", rhythm: "breathe", duration: 2, stagger: 0, floor: 0.25 });
  ok(smile.art === "smile", "a saved Smile item keeps its art so it still renders");
  const mask = L.buildMask(smile);
  ok(mask.filter(Boolean).length >= 8, "the retired Smile art still has a face", mask.filter(Boolean).length);
  const model = L.buildModel(smile);
  ok(model.lit.length >= 8, "buildModel does not crash on a saved Smile item", model.lit.length);

  const unknown = L.normalize({ ...L.BASE, kind: "loader", art: "not-a-real-art" });
  ok(unknown.art === "ring", "an unknown art falls back to ring instead of crashing", unknown.art);

  const iconUnknown = L.normalize({ ...L.kindDefaults("icon"), art: "nope" });
  ok(iconUnknown.art === "arrow-right", "an unknown icon art falls back to the icon default", iconUnknown.art);
}

const smileCfg = L.normalize({ ...L.BASE, kind: "loader", art: "smile", rhythm: "breathe" });
const orbitCfg = L.applyLoaderPreset(L.LOADER_PRESETS[0]);
const checkCfg = L.clampConfig({ ...L.kindDefaults("pattern"), art: "checker" });
const LIBRARY = [
  { id: "lib-smile", name: "Old smile", createdAt: 1, updatedAt: 1, config: smileCfg },
  { id: "lib-orbit", name: "My orbit", createdAt: 2, updatedAt: 2, config: orbitCfg },
  { id: "lib-check", name: "Checker save", createdAt: 3, updatedAt: 3, config: checkCfg },
];

const sectionTitle = (pg) => pg.locator("[data-testid=section-presets]").first().getAttribute("data-section");

(async () => {
  const b = await launch();

  // Desktop 1440
  {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
    const pg = await ctx.newPage();
    const errors = [];
    pg.on("pageerror", (e) => errors.push(String(e)));
    await pg.addInitScript((items) => {
      localStorage.clear();
      localStorage.setItem("ui-theme", "dark");
      localStorage.setItem("pixel-lab:library:v1", JSON.stringify(items));
    }, LIBRARY);
    await pg.goto(url, { waitUntil: "networkidle" });
    await pg.waitForTimeout(500);

    const sw = await pg.evaluate(async () => {
      if (!("serviceWorker" in navigator)) return { supported: false, regs: 0, controller: false };
      const regs = await navigator.serviceWorker.getRegistrations();
      return { supported: true, regs: regs.length, controller: !!navigator.serviceWorker.controller };
    });
    ok(sw.regs === 0 && !sw.controller, "no service worker is registered or controlling the page", JSON.stringify(sw));

    ok((await sectionTitle(pg)) === "Presets", "desktop pane label is Presets", await sectionTitle(pg));
    const presetWords = await pg.evaluate(() => {
      const out = [];
      const walk = (el) => {
        if (el.nodeType === 3) {
          const t = el.textContent.trim();
          if (t && /preset/i.test(t)) out.push(t);
        } else if (el.nodeType === 1 && !["SCRIPT", "STYLE"].includes(el.tagName)) {
          for (const c of el.childNodes) walk(c);
        }
      };
      walk(document.body);
      return out;
    });
    ok(presetWords.every((t) => t === "Presets" || t === "More presets" || t === "Color presets"), "no visible singular 'Preset' label on desktop", JSON.stringify(presetWords));
    ok((await pg.locator("[data-testid='thumb-Smile']").count()) === 0, "Smile is gone from the Loaders tiles");

    const libCount = await pg.locator("[data-testid=library-item]").count();
    ok(libCount === 3, "saved library items all load as tiles", libCount);
    ok((await pg.locator("[data-testid=library-grid] [data-preset-tile]").count()) === 3, "library tiles use the same PresetTile component");
    ok((await pg.getByText("Old smile").count()) >= 1, "a saved Smile item still appears in the library");

    const presetTile = pg.locator("[data-testid=section-presets] [data-preset-tile]").first();
    const libTile = pg.locator("[data-testid=library-item]").first();
    const pwBox = await presetTile.boundingBox();
    const lwBox = await libTile.boundingBox();
    ok(!!pwBox && !!lwBox, "preset and library tiles have boxes");
    if (pwBox && lwBox) {
      ok(Math.abs(pwBox.width - lwBox.width) <= 4, "library tiles are the same width as preset tiles", `${pwBox.width.toFixed(1)} vs ${lwBox.width.toFixed(1)}`);
      ok(Math.abs(pwBox.height - lwBox.height) <= 8, "library tiles are the same height as preset tiles", `${pwBox.height.toFixed(1)} vs ${lwBox.height.toFixed(1)}`);
    }

    // Load the saved Smile item — must not crash.
    await pg.locator("[data-testid='library-tile-lib-smile']").click();
    await pg.waitForTimeout(400);
    ok((await pg.locator("[data-testid=app-title]").count()) === 1, "loading a saved Smile item does not crash");
    const loaded = JSON.parse((await pg.locator("[data-testid=main-preview]").getAttribute("data-config")) || "{}");
    ok(loaded.art === "smile", "the saved Smile item still previews as a smile", loaded.art);

    await pg.locator("[data-testid=library-item]").filter({ hasText: "My orbit" }).locator("[data-testid=library-item-menu]").click();
    await pg.waitForTimeout(200);
    ok((await pg.getByRole("menuitem", { name: "Rename" }).count()) === 1, "tile menu has Rename");
    ok((await pg.getByRole("menuitem", { name: "Duplicate" }).count()) === 1, "tile menu has Duplicate");
    ok((await pg.getByRole("menuitem", { name: "Delete" }).count()) === 1, "tile menu has Delete");
    await pg.keyboard.press("Escape");

    ok((await pg.locator("[data-testid=switch-preview-tile]").count()) === 0, "Preview tile switch is hidden on the Loaders tab");

    await pg.getByRole("tab", { name: "Icons" }).click();
    await pg.waitForTimeout(250);
    ok((await sectionTitle(pg)) === "Presets", "desktop pane label stays Presets on Icons");
    ok((await pg.locator("[data-testid=switch-preview-tile]").count()) === 0, "Preview tile switch is hidden on Icons");

    await pg.getByRole("tab", { name: "Patterns" }).click();
    await pg.waitForTimeout(400);
    ok((await sectionTitle(pg)) === "Presets", "desktop pane label stays Presets on Patterns");
    ok((await pg.locator("[data-testid=switch-preview-tile]").count()) === 1, "Preview tile switch is at the bottom of the Patterns presets pane");
    const swOn = await pg.locator("[data-testid=switch-preview-tile] [role=switch]").isChecked();
    ok(swOn === false, "Preview tile is off by default", swOn);
    ok((await pg.locator("[data-testid=main-preview-host]").getAttribute("data-tiled")) === "off", "preview is a single tile when the switch is off");

    const well = await pg.locator("[data-testid=canvas]").boundingBox();
    const hostOff = await pg.locator("[data-testid=main-preview-host]").boundingBox();
    ok(!!well && !!hostOff && hostOff.width < well.width * 0.5, "the single-tile preview is smaller than the well", hostOff && well && `${hostOff.width} in ${well.width}`);

    await pg.locator("[data-testid=switch-preview-tile]").click();
    await pg.waitForTimeout(500);
    ok((await pg.locator("[data-testid=main-preview-host]").getAttribute("data-tiled")) === "on", "preview host is marked tiled when the switch is on");
    ok((await pg.locator("[data-testid=canvas]").getAttribute("data-tiled")) === "on", "the well is marked tiled");
    const hostOn = await pg.locator("[data-testid=main-preview-host]").boundingBox();
    ok(!!well && !!hostOn && hostOn.width > well.width * 0.85 && hostOn.height > well.height * 0.85, "the tiled preview fills the well", hostOn && well && `${hostOn.width}x${hostOn.height} in ${well.width}x${well.height}`);
    const tiledCfg = JSON.parse((await pg.locator("[data-testid=main-preview]").getAttribute("data-config")) || "{}");
    ok(tiledCfg.cols === 9 && tiledCfg.rows === 9 && tiledCfg.kind === "pattern", "the preview config stays a single 9×9 tile", JSON.stringify({ cols: tiledCfg.cols, rows: tiledCfg.rows, kind: tiledCfg.kind }));

    // Export stays a single tile.
    const exportToggle = pg.locator("[data-testid=section-toggle-export]");
    if ((await pg.locator("[data-testid=export]").getAttribute("data-expanded")) !== "true") {
      await exportToggle.click();
      await pg.waitForTimeout(500);
    }
    await pg.waitForTimeout(400);
    const code = (await pg.locator("[data-testid=code]").textContent()) || "";
    ok(code.length > 40 && !/Generating export/.test(code), "export code is generated while tiled preview is on");
    const litMentions = (code.match(/9/g) || []).length;
    ok(code.length < 80000, "export stays compact (single tile, not a repeated grid)", code.length);
    ok(!/tilePreview|fillWell|repeatX/.test(code), "export code does not mention the preview-only tile switch");

    await pg.getByRole("tab", { name: "More" }).click();
    await pg.waitForTimeout(250);
    ok((await sectionTitle(pg)) === "Presets", "desktop pane label stays Presets on More");
    ok((await pg.locator("[data-testid=switch-preview-tile]").count()) === 0, "Preview tile switch is hidden on More");
    ok((await pg.locator("[data-testid=main-preview-host]").getAttribute("data-tiled")) === "off", "tiling turns off when leaving Patterns");

    ok(errors.length === 0, "no page errors on desktop", errors.join(" | "));
    await ctx.close();
  }

  // Mobile
  {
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
    await pg.addInitScript(() => {
      localStorage.clear();
      localStorage.setItem("ui-theme", "dark");
    });
    await pg.goto(url, { waitUntil: "networkidle" });
    await pg.waitForTimeout(400);
    ok((await sectionTitle(pg)) === "Presets", "mobile pane label is Presets", await sectionTitle(pg));
    ok((await pg.locator("[data-testid='thumb-Smile']").count()) === 0, "Smile is gone on mobile");
    await pg.getByRole("tab", { name: "Patterns" }).click();
    await pg.waitForTimeout(300);
    ok((await sectionTitle(pg)) === "Presets", "mobile pane label stays Presets on Patterns");
    ok((await pg.locator("[data-testid=switch-preview-tile]").count()) === 1, "Preview tile switch is on the Patterns tab on mobile");
    ok(errors.length === 0, "no page errors on mobile", errors.join(" | "));
    await ctx.close();
  }

  await b.close();
  if (failed) {
    console.log(`\n${failed} failed`);
    process.exit(1);
  }
  console.log("\nall v232 tests passed");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

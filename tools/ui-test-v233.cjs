// v2.33: full-bleed tiled preview + seamless cell-pitch repeat; wrap audit.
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

const base = L.clampConfig({ ...L.kindDefaults("pattern") });
const ids = L.artsOfKind("pattern").map((a) => a.id);
const wrapAudit = {};
{
  ok(base.cols === 9 && base.rows === 9, "patterns default to the shared 9×9");
  const already = [];
  const fixed = [];
  const leftover = [];
  for (const id of ids) {
    const c = { ...base, art: id };
    const w = L.patternWraps(c);
    wrapAudit[id] = w;
    const wraps = w.x && w.y;
    if (id === "noise") {
      ok(wraps, "Noise now wraps on the 9×9 (hash is periodic in the grid)");
      if (wraps) fixed.push(id);
    } else if (wraps) {
      already.push(id);
    } else leftover.push(id);
  }
  ok(already.includes("dots"), "Dot lattice already wrapped on 9×9 and was left unchanged");
  ok(fixed.includes("noise"), "Noise is in the fixed set");
  const nc = { ...base, art: "noise" };
  let periodic = true;
  for (let y = 0; y < 9 && periodic; y++) for (let x = 0; x < 9; x++) {
    if (L.samplePattern(nc, x, y) !== L.samplePattern(nc, x + 9, y)) periodic = false;
    if (L.samplePattern(nc, x, y) !== L.samplePattern(nc, x, y + 9)) periodic = false;
  }
  ok(periodic, "Noise at x+9 equals Noise at x (and same in y)");
  console.log("wrap already:", already.join(", ") || "(none besides checks)");
  console.log("wrap fixed:  ", fixed.join(", "));
  console.log("wrap leftover:", leftover.map((id) => `${id} (x=${+wrapAudit[id].x} y=${+wrapAudit[id].y})`).join(", "));

  const m = L.tileGridMetrics(base, 192, 1600, 900);
  ok(m.periodX === m.cellPx * 9 && m.periodY === m.cellPx * 9, "tile period is 9 cells at the preview pitch", JSON.stringify({ cellPx: m.cellPx, periodX: m.periodX }));
  ok(m.padPx > 0, "the single-tile view still has padding, but it is not part of the period");
  ok(m.cellPx >= 1, "cell pitch is at least one device pixel");
}

const sectionTitle = (pg) => pg.locator("[data-testid=section-presets]").first().getAttribute("data-section");

(async () => {
  const b = await launch();

  {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
    const pg = await ctx.newPage();
    const errors = [];
    pg.on("pageerror", (e) => errors.push(String(e)));
    await pg.addInitScript(() => { localStorage.clear(); localStorage.setItem("ui-theme", "dark"); });
    await pg.goto(url, { waitUntil: "networkidle" });
    await pg.waitForTimeout(400);

    await pg.getByRole("tab", { name: "Patterns" }).click();
    await pg.waitForTimeout(300);
    ok((await sectionTitle(pg)) === "Presets", "Presets label stays on Patterns");
    await pg.locator("[data-testid=switch-preview-tile]").click();
    await pg.waitForTimeout(600);

    ok((await pg.locator("[data-testid=main-preview-host]").getAttribute("data-tiled")) === "on", "preview is tiled");
    ok((await pg.locator("[data-testid=canvas]").getAttribute("data-tiled")) === "on", "well is marked tiled");
    ok((await pg.locator("[data-testid=stage]").getAttribute("data-tiled")) === "on", "stage is in tiled layout");

    const frame = await pg.locator("[data-testid=preview-frame]").boundingBox();
    const canvas = await pg.locator("[data-testid=canvas]").boundingBox();
    const host = await pg.locator("[data-testid=main-preview-host]").boundingBox();
    const stage = await pg.locator("[data-testid=stage]").boundingBox();
    ok(!!frame && !!canvas && !!host && !!stage, "layout boxes exist");
    if (frame && canvas && host && stage) {
      ok(Math.abs(canvas.width - frame.width) <= 2 && Math.abs(canvas.height - frame.height) <= 2, "the tiled well fills the preview frame", `${canvas.width}x${canvas.height} vs frame ${frame.width}x${frame.height}`);
      ok(Math.abs(host.width - canvas.width) <= 2 && Math.abs(host.height - canvas.height) <= 2, "the preview canvas fills the well edge to edge", `${host.width}x${host.height} vs canvas ${canvas.width}x${canvas.height}`);
      ok(Math.abs(canvas.x - stage.x) <= 2, "the tiled field reaches the left edge of the stage", `canvas.x=${canvas.x} stage.x=${stage.x}`);
      ok(Math.abs(canvas.x + canvas.width - (stage.x + stage.width)) <= 2, "the tiled field reaches the right edge of the stage", `right canvas=${canvas.x + canvas.width} stage=${stage.x + stage.width}`);
      ok(canvas.width > canvas.height * 1.05, "on desktop the tiled field is a wide rectangle, not a centered square", `${canvas.width}x${canvas.height}`);
    }

    const periodX = Number(await pg.locator("[data-testid=main-preview-host]").getAttribute("data-period-x"));
    const cellPx = Number(await pg.locator("[data-testid=main-preview-host]").getAttribute("data-cell-px"));
    ok(periodX > 0 && cellPx > 0 && Math.abs(periodX - cellPx * 9) < 0.5, "period is 9 cell pitches", `period=${periodX} cell=${cellPx}`);

    const tiledCfg = JSON.parse((await pg.locator("[data-testid=main-preview]").getAttribute("data-config")) || "{}");
    ok(tiledCfg.cols === 9 && tiledCfg.rows === 9 && tiledCfg.kind === "pattern", "export/preview config stays a single 9×9 tile");

    const exportToggle = pg.locator("[data-testid=section-toggle-export]");
    if ((await pg.locator("[data-testid=export]").getAttribute("data-expanded")) !== "true") {
      await exportToggle.click();
      await pg.waitForTimeout(500);
    }
    await pg.waitForTimeout(400);
    const code = (await pg.locator("[data-testid=code]").textContent()) || "";
    ok(code.length > 40 && code.length < 80000 && !/tilePreview|fillWell/.test(code), "export stays a compact single tile");

    ok(errors.length === 0, "no page errors on desktop", errors.join(" | "));
    await ctx.close();
  }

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
    await pg.addInitScript(() => { localStorage.clear(); localStorage.setItem("ui-theme", "dark"); });
    await pg.goto(url, { waitUntil: "networkidle" });
    await pg.waitForTimeout(400);
    await pg.getByRole("tab", { name: "Patterns" }).click();
    await pg.waitForTimeout(300);
    await pg.locator("[data-testid=switch-preview-tile]").click();
    await pg.waitForTimeout(600);
    const frame = await pg.locator("[data-testid=preview-frame]").boundingBox();
    const host = await pg.locator("[data-testid=main-preview-host]").boundingBox();
    const stage = await pg.locator("[data-testid=stage]").boundingBox();
    ok(!!frame && !!host && !!stage, "mobile boxes exist");
    if (frame && host && stage) {
      ok(Math.abs(host.width - frame.width) <= 3, "on mobile the tiled preview fills the frame width", `${host.width} vs ${frame.width}`);
      ok(Math.abs(host.x - stage.x) <= 3, "on mobile the tiled field reaches the left edge of the stage", `host.x=${host.x} stage.x=${stage.x}`);
      ok(Math.abs(host.x + host.width - (stage.x + stage.width)) <= 3, "on mobile the tiled field reaches the right edge of the stage");
    }
    ok(errors.length === 0, "no page errors on mobile", errors.join(" | "));
    await ctx.close();
  }

  await b.close();
  if (failed) {
    console.log(`\n${failed} failed`);
    process.exit(1);
  }
  console.log("\nall v233 tests passed");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

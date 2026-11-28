// v2.15: US Flag preset — locked colours, column wave, 96px, button + four exports.
const pw = require("playwright-core");
const L = require("./lib.cjs");
const url = process.argv[2] || "http://127.0.0.1:4173/";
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
  let i = 0;
  while (i < stops.length - 2 && u >= stops[i + 1].t) i++;
  const a = stops[i], b = stops[i + 1] ?? a;
  const span = b.t - a.t;
  return span <= 0 ? b.o : a.o + (b.o - a.o) * Math.min(1, Math.max(0, (u - a.t) / span));
};
const gxOf = (m, d) => Math.round((d.x - m.padPx - m.inset) / m.cell);
const gyOf = (m, d) => Math.round((d.y - m.padPx - m.inset) / m.cell);
const hasHex = (code, hex) => new RegExp(hex.replace("#", "#?"), "i").test(code) || new RegExp("0x" + hex.slice(1), "i").test(code);

{
  const p = L.LOADER_PRESETS.find((x) => x.id === "usflag");
  ok(!!p && p.name === "US Flag", "US Flag preset exists", p && p.name);
  ok(L.isChoreographedRhythm("usflag") && L.isChoreographed({ rhythm: "usflag" }), "US Flag motion is choreographed");
  const cfg = L.applyLoaderPreset(p);
  ok(L.isUsFlag(cfg) && L.isColorLocked(cfg), "preset is a locked US Flag", `${cfg.art}/${cfg.rhythm}`);
  ok(cfg.cols === 9 && cfg.rows === 9, "flag uses the 9×9 grid", `${cfg.cols}x${cfg.rows}`);
  ok(cfg.size === 96, "default size is 96", cfg.size);

  const m = L.buildModel(cfg);
  ok(m.lit.length === 81, "all 81 cells are lit", m.lit.length);
  const fills = new Set(m.lit.map((d) => (d.fill || "").toLowerCase()));
  ok(fills.has("#b22234") && fills.has("#ffffff") && fills.has("#3c3b6e"), "locked flag colours only", [...fills].join(","));
  ok(fills.size === 3, "no extra fills", [...fills].join(","));

  const canton = { w: 5, h: 4 };
  let cantonOk = true, stripesOk = true, counts = { red: 0, white: 0, blue: 0 };
  for (const d of m.lit) {
    const gx = gxOf(m, d), gy = gyOf(m, d);
    const fill = (d.fill || "").toLowerCase();
    const expected = L.flagFill(gx, gy, 9, 9);
    if (fill !== expected) {
      if (gx < canton.w && gy < canton.h) cantonOk = false;
      else stripesOk = false;
    }
    if (fill === "#b22234") counts.red++;
    else if (fill === "#ffffff") counts.white++;
    else if (fill === "#3c3b6e") counts.blue++;
  }
  ok(cantonOk, "canton is blue field with white stars");
  ok(stripesOk, "stripes outside the canton alternate red/white, red on top");
  ok(counts.blue === 10 && counts.red === 35 && counts.white === 36, "star/stripe counts on 9×9", JSON.stringify(counts));

  // Same column shares a wave curve; neighbouring columns are phase-shifted.
  const col0 = m.lit.filter((d) => gxOf(m, d) === 0);
  const col8 = m.lit.filter((d) => gxOf(m, d) === 8);
  ok(col0.length === 9 && col8.length === 9, "full-height columns");
  const sameWave = (a, b) => JSON.stringify(m.curves[a.ci]) === JSON.stringify(m.curves[b.ci]);
  ok(col0.every((d) => sameWave(d, col0[0])), "column 0 shares one wave");
  ok(col8.every((d) => sameWave(d, col8[0])), "column 8 shares one wave");
  ok(!sameWave(col0[0], col8[0]), "left and right columns have different phases");
  const o0 = (u) => opacityAt(m.curves[col0[0].ci], u);
  const o8 = (u) => opacityAt(m.curves[col8[0].ci], u);
  // At t=0 the left edge is at the crest; the right edge (half-cycle later) is at the trough.
  ok(o0(0.25) > 0.95 && o8(0.25) < 0.65, "wave crests on the left, troughs on the right at t=0.25", `${o0(0.25).toFixed(3)}/${o8(0.25).toFixed(3)}`);
  ok(o0(0.75) < 0.65 && o8(0.75) > 0.95, "wave has crossed to the right at t=0.75", `${o0(0.75).toFixed(3)}/${o8(0.75).toFixed(3)}`);
  const samples = [];
  for (let i = 0; i <= 20; i++) samples.push(o0(i / 20), o8(i / 20));
  ok(Math.min(...samples) >= 0.57 && Math.max(...samples) <= 1.001, "wave stays in a readable 0.58–1.00 range", `${Math.min(...samples).toFixed(3)}–${Math.max(...samples).toFixed(3)}`);
  ok(Math.abs(o0(0) - o0(1)) < 0.02, "wave loops seamlessly");

  const dirty = L.applyLoaderPreset(p, { ...cfg, colors: ["#00ff00"], colorOff: "#123456" }, ["colors", "colorOff"]);
  const m2 = L.buildModel(dirty);
  const fills2 = new Set(m2.lit.map((d) => (d.fill || "").toLowerCase()));
  ok(fills2.has("#b22234") && fills2.has("#3c3b6e") && fills2.has("#ffffff") && !fills2.has("#00ff00"), "dirty colours do not override the flag");

  const pal = L.effectivePalette(cfg);
  ok(pal.colors.map((x) => x.toLowerCase()).join() === "#b22234,#ffffff,#3c3b6e", "effective palette is locked RWB", pal.colors.join());
  const label = L.matchLabelStyle({ ...cfg, buttonOn: true, buttonMatch: true, glowOn: true, glow: 0.7, size: 96 }, 96);
  ok(label.gradient && label.colors.length === 3 && label.glowOn === false, "matched label is a typographic RWB gradient with no glow");

  const btn = L.clampConfig({ ...cfg, buttonOn: true, buttonMatch: true, glowOn: true, size: 96 });
  for (const fmt of ["react", "svg", "html", "swift"]) {
    const code = L.exportCode(fmt, btn, { name: "UsFlag", size: 96, reducedMotion: false });
    ok(hasHex(code, "#b22234"), `${fmt} export has flag red`);
    ok(hasHex(code, "#3c3b6e"), `${fmt} export has flag blue`);
    ok(/Loading/.test(code), `${fmt} button export includes the label`);
    const labelChunk = code.includes("labelStyle") ? (code.match(/labelStyle[\s\S]{0,400}/) || [""])[0] : code;
    const hasLabelGlow = /text-shadow|textShadow|\.shadow\(/i.test(labelChunk) && /preview-button-label|labelStyle|foregroundStyle/.test(code);
    // Don't flag graphic drop-shadow / glow as label glow: inspect typographic label only for react.
    if (fmt === "react") {
      ok(!/textShadow/.test((code.match(/const labelStyle[\s\S]*?};/) || [""])[0]), "React label has no textShadow");
    }
    if (fmt === "svg") {
      ok(!/<text[^>]*filter=/.test(code), "SVG typographic label has no glow filter");
    }
    if (fmt === "html") {
      const span = (code.match(/<span[^>]*>Loading<\/span>/) || [""])[0];
      ok(!/text-shadow/i.test(span), "HTML label has no text-shadow");
    }
    if (fmt === "swift") {
      ok(!/\.shadow\(/.test(code) || !/Text\(/.test(code) || !code.slice(code.indexOf("Text("), code.indexOf("Text(") + 400).includes(".shadow("), "Swift label has no shadow");
    }
  }
}

(async () => {
  const b = await launch();
  const ctx = await b.newContext({ viewport: { width: 1400, height: 1100 }, deviceScaleFactor: 2 });
  const pg = await ctx.newPage();
  await pg.addInitScript(() => {
    localStorage.clear();
    localStorage.setItem("ui-theme", "dark");
  });
  await pg.goto(url, { waitUntil: "networkidle" });
  await pg.waitForTimeout(400);

  const flagThumb = pg.locator("[data-testid='thumb-US Flag']");
  ok(await flagThumb.count() === 1, "US Flag preset tile exists");
  await flagThumb.scrollIntoViewIfNeeded();
  await flagThumb.click();
  await pg.waitForTimeout(400);
  ok(await pg.locator("[data-testid=color-locked-note]").count() === 1, "US Flag shows locked-color note");
  ok((await pg.locator("[data-testid=color-locked-note]").innerText()).includes("US Flag"), "note names the US Flag");
  ok(await pg.locator("[data-testid=color-custom]").getAttribute("aria-disabled") === "true", "color customisation is disabled");
  ok(await pg.locator("[data-testid=motion-locked-note]").count() === 1, "motion is locked");
  ok(await pg.locator("[data-testid=motion-thumb-usflag]").count() === 0, "US Flag is not a free-choice motion tile");

  // Glow still applies (default on) — canvas is present.
  ok(await pg.locator("[data-testid=canvas]").count() === 1, "preview canvas is present");

  // Button mode
  const tog = pg.locator("[data-testid=section-toggle-button]");
  await tog.scrollIntoViewIfNeeded();
  if ((await tog.getAttribute("aria-expanded")) === "false") {
    await tog.click();
    await pg.waitForTimeout(200);
  }
  const sw = pg.locator("[data-testid=switch-preview-as-button]");
  if ((await sw.locator("[data-selected]").count()) === 0) {
    await sw.click();
    await pg.waitForTimeout(300);
  }
  ok(await pg.locator("[data-testid=preview-button]").count() === 1, "button mode wraps the flag");
  ok((await pg.locator("[data-testid=preview-button-label]").innerText()).trim() === "Loading", "button label is typographic Loading");

  // Switching away restores colour editing
  await pg.locator("[data-testid=thumb-Orbit]").scrollIntoViewIfNeeded();
  await pg.locator("[data-testid=thumb-Orbit]").click();
  await pg.waitForTimeout(250);
  ok(await pg.locator("[data-testid=color-locked-note]").count() === 0, "Orbit unlocks colors");
  ok(await pg.locator("[data-testid=color-custom]").getAttribute("aria-disabled") !== "true", "color customisation re-enabled");

  await ctx.close();
  await b.close();
  if (failed) {
    console.log(`\n${failed} failed`);
    process.exit(1);
  }
  console.log("\nall v215 tests passed");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

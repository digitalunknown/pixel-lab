// v2.12: lower default button fill opacity + typographic matched label (no pixel font).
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

function base(over = {}) {
  return L.clampConfig({ ...L.BASE, buttonOn: true, buttonMatch: true, size: 24, ...over });
}

{
  const c = base();
  ok(c.buttonFillOpacity === 30, "default fill opacity is 30%", c.buttonFillOpacity);
  ok(L.clampConfig({ ...L.BASE, buttonOn: true }).buttonFillOpacity === 30, "missing field clamps to 30");
  ok(L.clampConfig({ ...L.BASE, buttonOn: true, buttonFillOpacity: 0 }).buttonFillOpacity === 0, "explicit 0 is preserved");
  const ch = L.resolveButtonChrome(c, 24);
  ok(Math.abs(ch.fillOpacity - 0.3) < 1e-9, "chrome fillOpacity is 0.3", ch.fillOpacity);
  const st = L.buttonChromeStyle(c, 24);
  ok(st.background === "rgba(74, 74, 74, 0.3)", "preview CSS uses rgba at 30%", st.background);

  const lab = L.matchLabelStyle(c, 24);
  ok(lab.fontSize === 14 && lab.fontWeight === 500, "matched label is 14px medium at 24px", JSON.stringify({ fontSize: lab.fontSize, fontWeight: lab.fontWeight }));
  ok(lab.color === "#ffffff" && lab.gradient === false, "Neutral matched label is solid white");
  ok(lab.glowOn === true && lab.glowR > 0, "glow is applied as a text glow when Glow is on");

  const svg = L.exportSvg(c, { size: 24, name: "Orbit" });
  ok(/fill-opacity="0\.3"/.test(svg), "SVG export sets fill-opacity 0.3");
  ok(/<text[\s\S]*font-weight="500"/.test(svg) && /<text[\s\S]*Loading/.test(svg), "SVG matched label is typographic text");
  ok(!/<g transform="translate\([^)]+\)">\s*<(circle|rect|polygon)/.test(svg), "SVG export has no pixel-font glyphs");

  const html = L.exportHtml(c, { size: 24, name: "Orbit" });
  ok(html.includes("rgba(74, 74, 74, 0.3)"), "HTML button fill uses rgba 30%");
  ok(/<span style=/.test(html) && html.includes("font-weight:500"), "HTML matched label is a typographic span");
  ok(!html.includes("<img ") && !/LABEL_CELLS/.test(html), "HTML export has no pixel-font image");

  const react = L.exportReact(c, { size: 24, name: "Orbit" });
  ok(react.includes("BUTTON_FILL_OPACITY") && react.includes("labelStyle(size)"), "React export has fill opacity and typographic labelStyle");
  ok(!react.includes("function PixelLabel") && !react.includes("LABEL_CELLS"), "React export has no PixelLabel glyph canvas");

  const swift = L.exportSwift(c, { size: 24, name: "Orbit" });
  ok(swift.includes(".opacity(") && /fillOpacity|opacity\(0\.3\)/.test(swift), "Swift export applies fill .opacity");
  ok(swift.includes("Text(label)") && swift.includes("weight: .medium") && swift.includes("foregroundStyle"), "Swift matched label is Text with medium foregroundStyle");
  ok(!swift.includes("labelCells") && !swift.includes("pixelLabel"), "Swift export has no pixel-font canvas");

  const magma = base({ colors: ["#ff0044", "#ff6b00", "#ffd166"], colorOff: "#542830" });
  const ml = L.matchLabelStyle(magma, 24);
  ok(ml.gradient && ml.colors.length === 3, "multi-colour palettes use a gradient label", ml.colors.join(","));
  ok(L.exportSvg(magma, { size: 24, name: "Orbit" }).includes("linearGradient"), "SVG gradient label uses linearGradient");
  ok(L.exportReact(magma, { size: 24, name: "Orbit" }).includes("backgroundClip"), "React gradient label uses background-clip");
  ok(L.exportSwift(magma, { size: 24, name: "Orbit" }).includes("LinearGradient"), "Swift gradient label uses LinearGradient");

  const pac = L.clampConfig({ ...L.applyLoaderPreset(L.LOADER_PRESETS.find((p) => p.id === "pacman")), buttonOn: true, buttonMatch: true, size: 24 });
  const pl = L.matchLabelStyle(pac, 24);
  ok(pl.gradient === false && pl.color === "#ffd800", "Pac-Man matched label is solid yellow", pl.color);

  const man = L.clampConfig({ ...L.BASE, buttonOn: true, buttonMatch: false, buttonFillOpacity: 30, size: 24 });
  ok(L.buttonChromeStyle(man, 24).background.startsWith("rgba(255, 255, 255, 0.3)"), "manual mode also uses 30% fill by default", L.buttonChromeStyle(man, 24).background);
  const svgMan = L.exportSvg(man, { size: 24, name: "Orbit" });
  ok(/fill-opacity="0\.3"/.test(svgMan), "manual SVG also has fill-opacity 0.3");

  const lab64 = L.matchLabelStyle(base({ size: 64 }), 64);
  ok(lab64.fontSize === 37.33 || Math.abs(lab64.fontSize - 64 * 14 / 24) < 0.02, "label size scales with the graphic", lab64.fontSize);
}

async function openButton(pg) {
  const t = pg.locator("[data-testid=section-toggle-button]");
  await t.scrollIntoViewIfNeeded();
  if ((await t.getAttribute("aria-expanded")) === "false") {
    await t.click();
    await pg.waitForTimeout(200);
  }
  const sw = pg.locator("[data-testid=switch-preview-as-button]");
  if ((await sw.locator("[data-selected]").count()) === 0) {
    await sw.click();
    await pg.waitForTimeout(200);
  }
}

(async () => {
  const b = await launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const pg = await ctx.newPage();
  await pg.addInitScript(() => {
    localStorage.clear();
    localStorage.setItem("ui-theme", "dark");
  });
  await pg.goto(url, { waitUntil: "networkidle" });
  await pg.waitForTimeout(400);
  await openButton(pg);

  const slider = pg.locator("[data-testid=slider-fill-opacity]");
  ok((await slider.count()) === 1, "Fill opacity slider is visible in match mode");
  const val = await slider.locator("[role=slider]").getAttribute("aria-valuenow");
  ok(val === "30", "Fill opacity slider defaults to 30", val);

  const metrics = await pg.evaluate(() => {
    const btn = document.querySelector("[data-testid=preview-button]");
    const label = document.querySelector("[data-testid=preview-button-label]");
    if (!btn || !label) return null;
    const bs = getComputedStyle(btn);
    const ls = getComputedStyle(label);
    const bg = bs.backgroundColor;
    const m = bg.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/);
    return {
      bg,
      alpha: m && m[4] != null ? parseFloat(m[4]) : 1,
      match: btn.getAttribute("data-button-match"),
      kind: label.getAttribute("data-match-label"),
      tag: label.tagName,
      fontWeight: ls.fontWeight,
      fontSize: parseFloat(ls.fontSize),
      hasImg: !!label.querySelector("img, svg"),
      text: (label.textContent || "").trim(),
    };
  });
  ok(!!metrics, "preview button and label are in the DOM");
  if (metrics) {
    ok(metrics.match === "on", "Match pixels is on");
    ok(metrics.kind === "type" && metrics.tag === "SPAN" && metrics.text === "Loading" && !metrics.hasImg, "preview label is typographic text, not a pixel font", JSON.stringify(metrics));
    ok(metrics.fontWeight === "500" || metrics.fontWeight === "medium", "preview label is medium weight", metrics.fontWeight);
    ok(Math.abs(metrics.fontSize - 14) < 0.6, "preview label is ~14px at 24px", metrics.fontSize);
    ok(Math.abs(metrics.alpha - 0.3) < 0.04, "preview fill alpha is ~0.3", `${metrics.bg} alpha=${metrics.alpha}`);
  }

  // Slider still present after turning match off
  const matchSw = pg.locator("[data-testid=switch-match-pixels]");
  if (await matchSw.locator("[data-selected]").count()) {
    await matchSw.click();
    await pg.waitForTimeout(200);
  }
  ok((await pg.locator("[data-testid=slider-fill-opacity]").count()) === 1, "Fill opacity slider stays visible in manual mode");

  await ctx.close();
  await b.close();
  if (failed) {
    console.log(`\n${failed} failed`);
    process.exit(1);
  }
  console.log("\nall passed");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

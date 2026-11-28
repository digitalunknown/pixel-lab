// v2.14: button gap/padding in px; typographic label has no glow.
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

{
  const c = L.clampConfig({ ...L.BASE, buttonOn: true, buttonMatch: true, glowOn: true, glow: 0.7, size: 96 });
  ok(c.buttonGap === 8 && c.buttonPadding === 12, "defaults are 8px gap and 12px padding", `${c.buttonGap}/${c.buttonPadding}`);
  const ch24 = L.resolveButtonChrome(c, 24);
  const ch96 = L.resolveButtonChrome({ ...c, size: 96 }, 96);
  ok(ch24.gap === 8 && ch96.gap === 8, "gap is 8px in match mode at any size", `${ch24.gap} @24, ${ch96.gap} @96`);
  ok(ch24.padY === 12 && ch96.padY === 12, "padding is 12px in match mode at any size", `${ch24.padY} @24, ${ch96.padY} @96`);
  const man = L.resolveButtonChrome(L.clampConfig({ ...c, buttonMatch: false }), 96);
  ok(man.gap === 8 && man.padY === 12, "manual mode also uses px gap and padding");

  const lab = L.matchLabelStyle(c, 96);
  ok(lab.glowOn === false && lab.glowR === 0, "matched label style has no glow even when Glow is on");
  const css = L.matchLabelCss(c, 96);
  ok(!css.textShadow && !css.filter && !css.WebkitFilter, "matched label CSS has no text-shadow or drop-shadow", JSON.stringify(css));

  const svg = L.exportSvg(c, { size: 96, name: "Orbit" });
  ok(!/btn-label-glow|feGaussianBlur/.test(svg) && !/<text[^>]*filter=/.test(svg), "SVG label has no glow filter");
  ok(/<text[\s\S]*Loading/.test(svg), "SVG still exports typographic text");

  const html = L.exportHtml(c, { size: 96, name: "Orbit" });
  const htmlLabel = (html.match(/<span style="([^"]*)">Loading<\/span>/) || [])[1] || "";
  ok(htmlLabel.length > 0 && !/text-shadow|drop-shadow|filter:/.test(htmlLabel), "HTML label span has no glow", htmlLabel);
  ok(/gap:\s*8px/.test(html) && /padding:\s*12px/.test(html), "HTML chrome uses 8px gap and 12px padding", (html.match(/gap:[^;]+|padding:[^;]+/g) || []).join(" | "));

  const react = L.exportReact(c, { size: 96, name: "Orbit" });
  const labelFn = (react.split("function labelStyle")[1] || "").split("function buttonStyle")[0];
  ok(!/LABEL_GLOW/.test(react) && !/textShadow|drop-shadow/.test(labelFn), "React labelStyle has no glow");
  ok(/const gap = BUTTON_GAP/.test(react) && /const padY = BUTTON_PAD/.test(react), "React uses gap/padding as px, not pitch-scaled");
  ok(!/BUTTON_GAP \/ 8/.test(react) && !/BUTTON_PAD \/ 8/.test(react), "React does not scale gap/pad by pitch");

  const swift = L.exportSwift(c, { size: 96, name: "Orbit" });
  ok(!/\.shadow\(/.test(swift) || !swift.includes("labelText") || !swift.split("labelText")[1].split("buttonChrome")[0].includes(".shadow("), "Swift labelText has no shadow");
  ok(swift.includes("let gap = Self.buttonGap") && swift.includes("let padY = Self.buttonPad"), "Swift uses gap/padding as px");
  ok(!/buttonGap \/ 8/.test(swift) && !/buttonPad \/ 8/.test(swift), "Swift does not scale gap/pad by pitch");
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

  const tog = pg.locator("[data-testid=section-toggle-button]");
  await tog.scrollIntoViewIfNeeded();
  if ((await tog.getAttribute("aria-expanded")) === "false") {
    await tog.click();
    await pg.waitForTimeout(200);
  }
  const sw = pg.locator("[data-testid=switch-preview-as-button]");
  if ((await sw.locator("[data-selected]").count()) === 0) {
    await sw.click();
    await pg.waitForTimeout(250);
  }

  const gap = pg.locator("[data-testid=slider-button-gap]");
  ok((await gap.count()) === 1, "Gap slider is visible");
  const gapText = await gap.locator("[role=slider]").getAttribute("aria-valuetext");
  ok(gapText && /px/i.test(gapText) && !/dot/i.test(gapText), "Gap slider is in px, not dots", gapText);
  const pad = pg.locator("[data-testid=slider-inner-padding]");
  const padText = await pad.locator("[role=slider]").getAttribute("aria-valuetext");
  ok(padText && /px/i.test(padText) && !/dot/i.test(padText), "Inner padding slider is in px, not dots", padText);

  const metrics = await pg.evaluate(() => {
    const label = document.querySelector("[data-testid=preview-button-label]");
    const btn = document.querySelector("[data-testid=preview-button]");
    if (!label || !btn) return null;
    const ls = getComputedStyle(label);
    const bs = getComputedStyle(btn);
    return {
      textShadow: ls.textShadow,
      filter: ls.filter,
      webkitFilter: ls.webkitFilter,
      gap: bs.gap,
      padding: bs.padding,
      fontSize: ls.fontSize,
    };
  });
  ok(!!metrics, "preview button and label are in the DOM");
  if (metrics) {
    const noShadow = !metrics.textShadow || metrics.textShadow === "none";
    const noFilter = !metrics.filter || metrics.filter === "none";
    ok(noShadow && noFilter, "preview label has no glow", JSON.stringify(metrics));
    ok(metrics.gap === "8px", "preview gap is 8px", metrics.gap);
  }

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

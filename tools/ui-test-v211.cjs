// v2.11: matched / 100% buttons are pills (px radius, never a mid-percentage), with comfortable padX.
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

function base(over = {}) {
  return L.clampConfig({ ...L.BASE, buttonOn: true, buttonMatch: true, size: 24, ...over });
}

// --- unit ---
{
  const c24 = base();
  const ch = L.resolveButtonChrome(c24, 24);
  ok(ch.pill === true && ch.radiusPct === 100, "match chrome is a pill at 100%", JSON.stringify({ pill: ch.pill, radiusPct: ch.radiusPct }));
  ok(ch.padX >= ch.padY * 1.5 - 1e-6, "match padX is at least 1.5× padY at 24px", `${ch.padX} / ${ch.padY}`);
  ok(ch.padY >= 4, "match padY has a 4px floor at 24px", ch.padY);

  const st = L.buttonChromeStyle(c24, 24);
  ok(st.borderRadius === "9999px", "preview CSS uses 9999px, not a percentage", st.borderRadius);
  ok(!/%/.test(st.borderRadius), "preview CSS border-radius has no %");
  ok(st.padding === `${ch.padY}px ${ch.padX}px`, "preview CSS uses asymmetric padY padX", st.padding);

  const sq = base({ dotShape: "square" });
  ok(L.resolveButtonChrome(sq, 24).pill === true, "match is a pill even with square dots");
  ok(L.buttonChromeStyle(sq, 24).borderRadius === "9999px", "square-dot match still uses 9999px");

  const ch64 = L.resolveButtonChrome(base({ size: 64 }), 64);
  ok(ch64.pill && ch64.padX >= ch64.padY * 1.5 - 1e-6, "match padX is at least 1.5× padY at 64px", `${ch64.padX} / ${ch64.padY}`);

  const svg = L.exportSvg(c24, { size: 24, name: "Orbit" });
  const rx = Number((svg.match(/<rect[^>]*rx="([^"]+)"/) || [])[1]);
  const vbH = Number((svg.match(/viewBox="0 0 [^ ]+ ([^"]+)"/) || [])[1]);
  ok(Number.isFinite(rx) && Math.abs(rx - vbH / 2) < 0.05, "SVG rx equals height/2", `rx=${rx} h=${vbH}`);
  ok(!/border-radius:\s*[^;]*%/.test(svg) && !/rx="[^"]*%"/.test(svg), "SVG export has no percentage radius");

  const html = L.exportHtml(c24, { size: 24, name: "Orbit" });
  ok(html.includes("border-radius:9999px") || html.includes("border-radius: 9999px"), "HTML export uses 9999px", (html.match(/border-radius:[^;]+/) || [])[0]);
  ok(/padding:\s*[\d.]+px\s+[\d.]+px/.test(html), "HTML export uses padY padX", (html.match(/padding:[^;]+/) || [])[0]);

  const react = L.exportReact(c24, { size: 24, name: "Orbit" });
  ok(react.includes("borderRadius: 9999") || react.includes("borderRadius:9999"), "React export uses 9999");
  ok(!/borderRadius:\s*`\$\{[^}]+\}%`/.test(react) && !/borderRadius:\s*["'][^"']*%["']/.test(react), "React export has no percentage radius");
  ok(react.includes("VIEW_CELLS_Y") && /padX/.test(react) && /padY/.test(react), "React export recomputes padX/padY from size");

  const swift = L.exportSwift(c24, { size: 24, name: "Orbit" });
  ok(swift.includes("clipShape(Capsule())"), "Swift export uses Capsule()");
  ok(swift.includes(".padding(.vertical") && swift.includes(".padding(.horizontal"), "Swift export uses vertical + horizontal padding");

  const man100 = L.clampConfig({ ...L.BASE, buttonOn: true, buttonMatch: false, buttonRadius: 100, size: 24 });
  const manSt = L.buttonChromeStyle(man100, 24);
  const manCh = L.resolveButtonChrome(man100, 24);
  ok(manCh.pill === true && manSt.borderRadius === "9999px", "manual 100% is a pill in px, not %", manSt.borderRadius);
  const svg100 = L.exportSvg(man100, { size: 24, name: "Orbit" });
  const rx100 = Number((svg100.match(/<rect[^>]*rx="([^"]+)"/) || [])[1]);
  const h100 = Number((svg100.match(/viewBox="0 0 [^ ]+ ([^"]+)"/) || [])[1]);
  ok(Math.abs(rx100 - h100 / 2) < 0.05, "manual 100% SVG rx equals height/2", `rx=${rx100} h=${h100}`);
  const swift100 = L.exportSwift(man100, { size: 24, name: "Orbit" });
  ok(swift100.includes("clipShape(Capsule())"), "manual 100% Swift uses Capsule()");
  ok(manCh.padX >= manCh.padY * 1.5 - 1e-6, "manual 100% pill also gets comfortable padX", `${manCh.padX} / ${manCh.padY}`);

  const man40 = L.clampConfig({ ...L.BASE, buttonOn: true, buttonMatch: false, buttonRadius: 40, size: 24 });
  ok(L.buttonChromeStyle(man40, 24).borderRadius === "40%", "manual mid-radius still uses a percentage", L.buttonChromeStyle(man40, 24).borderRadius);
  ok(L.resolveButtonChrome(man40, 24).pill === false, "manual 40% is not a pill");
}

function pillMetrics() {
  const el = document.querySelector("[data-testid=preview-button]");
  if (!el) return null;
  const s = getComputedStyle(el);
  const r = el.getBoundingClientRect();
  return {
    w: +r.width.toFixed(2),
    h: +r.height.toFixed(2),
    radius: s.borderRadius,
    padL: parseFloat(s.paddingLeft),
    padR: parseFloat(s.paddingRight),
    padT: parseFloat(s.paddingTop),
    padB: parseFloat(s.paddingBottom),
    match: el.getAttribute("data-button-match"),
  };
}

function assertPill(m, tag) {
  ok(!!m, `${tag} preview button is in the DOM`);
  if (!m) return;
  ok(!/%/.test(m.radius), `${tag} computed border-radius is not a percentage`, m.radius);
  // An ellipse from 48% would have unequal rx/ry like "70px / 16px".
  const parts = m.radius.split("/").map((p) => p.trim());
  if (parts.length === 2) {
    const rx = parseFloat(parts[0]);
    const ry = parseFloat(parts[1]);
    ok(Math.abs(rx - ry) < 1 || Math.abs(rx - m.h / 2) < 1.5, `${tag} radius is circular (not elliptical)`, m.radius);
  } else {
    const nums = m.radius.split(/\s+/).map(parseFloat).filter((n) => !Number.isNaN(n));
    const half = m.h / 2;
    ok(nums.every((n) => n >= half - 1.5), `${tag} radius is at least height/2 (pill)`, `${m.radius} h=${m.h}`);
  }
  ok(m.padL >= m.padT * 1.5 - 0.6 && m.padR >= m.padT * 1.5 - 0.6, `${tag} horizontal padding >= 1.5× vertical`, JSON.stringify(m));
  ok(Math.abs(m.w - m.h) > 8, `${tag} button is a wide pill, not a circle/ellipse blob`, `w=${m.w} h=${m.h}`);
}

(async () => {
  const b = await pw.chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const pg = await ctx.newPage();
  await pg.addInitScript(() => {
    localStorage.clear();
    localStorage.setItem("ui-theme", "dark");
  });
  await pg.goto(url, { waitUntil: "networkidle" });
  await pg.waitForTimeout(400);

  const btnToggle = pg.locator("[data-testid=section-toggle-button]");
  await btnToggle.scrollIntoViewIfNeeded();
  if ((await btnToggle.getAttribute("aria-expanded")) === "false") {
    await btnToggle.click();
    await pg.waitForTimeout(200);
  }
  const sw = pg.locator("[data-testid=switch-preview-as-button]");
  const on = await sw.locator("[role=switch]").getAttribute("aria-checked");
  if (on !== "true") {
    await sw.click();
    await pg.waitForTimeout(250);
  }

  const size24 = await pg.locator("[data-testid=canvas]").getAttribute("data-size");
  ok(size24 === "24", "default preview size is 24px", size24);
  let m = await pg.evaluate(pillMetrics);
  ok(m && m.match === "on", "Match pixels is on at 24px", m && m.match);
  assertPill(m, "mobile 24px");

  await pg.click("[data-testid=size-control]");
  await pg.waitForTimeout(200);
  await pg.getByRole("menuitemradio").filter({ hasText: "64px" }).first().click();
  await pg.waitForTimeout(400);
  const size64 = await pg.locator("[data-testid=canvas]").getAttribute("data-size");
  ok(size64 === "64", "size menu switches to 64px", size64);
  m = await pg.evaluate(pillMetrics);
  assertPill(m, "mobile 64px");

  // Manual 100% also a pill. React Aria exposes data-selected, not aria-checked.
  const matchSw = pg.locator("[data-testid=switch-match-pixels]");
  const selected = await matchSw.locator("[data-selected]").count();
  if (selected) {
    await matchSw.click();
    await pg.waitForTimeout(250);
  }
  const rad = pg.locator("[data-testid=slider-button-radius]");
  await rad.scrollIntoViewIfNeeded();
  await pg.locator("[data-testid=slider-button-radius-input]").click();
  await pg.waitForTimeout(150);
  const typable = rad.locator("input:not([type=range])").first();
  if (await typable.count()) {
    await typable.fill("100");
    await typable.press("Enter");
  } else {
    await pg.keyboard.type("100");
    await pg.keyboard.press("Enter");
  }
  await pg.waitForTimeout(250);
  m = await pg.evaluate(pillMetrics);
  ok(m && m.match === "off", "Match pixels is off for manual 100%", m && m.match);
  assertPill(m, "mobile 64px manual 100%");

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

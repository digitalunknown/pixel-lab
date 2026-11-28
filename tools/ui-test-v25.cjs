// v2.5: borderless stacked pill sliders.
const pw = require("playwright-core");
const url = process.argv[2];
if (!url) { console.error("usage: node ui-test-v25.cjs <url>"); process.exit(2); }
let fails = 0;
const ok = (c, m, x = "") => { console.log((c ? "PASS " : "FAIL ") + m, x); if (!c) fails++; };

const noStroke = (st) => {
  const shadow = String(st.boxShadow || "").replace(/\s+/g, " ").toLowerCase();
  const noShadow = !shadow || shadow === "none";
  const bw = String(st.borderWidth || "0");
  const noBorder = !bw || bw === "0px" || bw.split(" ").every((p) => p === "0px");
  const ow = String(st.outlineWidth || "0");
  const os = String(st.outlineStyle || "none").toLowerCase();
  const noOutline = !ow || ow === "0px" || os === "none";
  return noShadow && noBorder && noOutline;
};

(async () => {
  for (const [profile, viewport, dpr, mobile] of [
    ["desktop", { width: 1400, height: 1000 }, 2, false],
    ["mobile", { width: 390, height: 844 }, 3, true],
  ]) {
    const b = await pw.chromium.launch();
    const pg = await (await b.newContext({ viewport, deviceScaleFactor: dpr, isMobile: mobile, hasTouch: mobile })).newPage();
    await pg.addInitScript(() => { localStorage.clear(); localStorage.setItem("ui-theme", "dark"); });
    await pg.goto(url, { waitUntil: "networkidle" });
    await pg.waitForTimeout(600);
    const tag = `[chromium/${profile}]`;

    const bars = pg.locator("[data-testid^=slider-] [role=slider]");
    const n = await bars.count();
    ok(n >= 4, `${tag} found slider rows`, String(n));

    for (let i = 0; i < n; i++) {
      const bar = bars.nth(i);
      await bar.scrollIntoViewIfNeeded();
      const st = await bar.evaluate((el) => {
        const cs = getComputedStyle(el);
        return { boxShadow: cs.boxShadow, borderWidth: cs.borderWidth, borderStyle: cs.borderStyle, outlineWidth: cs.outlineWidth, outlineStyle: cs.outlineStyle, outlineColor: cs.outlineColor };
      });
      ok(noStroke(st), `${tag} slider ${i} has no outer stroke at rest`, JSON.stringify(st));
    }

    const boxOf = async (sel) => {
      const el = pg.locator(sel).first();
      await el.scrollIntoViewIfNeeded();
      const r = await el.boundingBox();
      return r && { x: r.x, y: r.y, w: r.width, h: r.height, b: r.y + r.height, r: r.x + r.width };
    };

    const pairs = [
      ["columns", "rows", "Columns / Rows"],
      ["dot-size", "gap", "Dot size / Gap"],
    ];
    for (const [a, bId, name] of pairs) {
      const A = await boxOf(`[data-testid=slider-${a}]`);
      const B = await boxOf(`[data-testid=slider-${bId}]`);
      ok(A && B, `${tag} ${name} sliders exist`);
      if (!A || !B) continue;
      ok(Math.abs(A.x - B.x) <= 2, `${tag} ${name} share the same left edge (stacked, not two-up)`, JSON.stringify({ A, B }));
      ok(B.y >= A.b - 1, `${tag} ${name} stack vertically`, JSON.stringify({ A, B }));
      ok(Math.abs(A.w - B.w) <= 2 && A.w > (mobile ? 280 : 250), `${tag} ${name} are full width`, JSON.stringify({ A, B }));
    }


    // Dropdown triggers match slider row height, radius, and have no outer stroke.
    const sliderBar = pg.locator("[data-testid=slider-loop-duration] [role=slider]");
    await sliderBar.scrollIntoViewIfNeeded();
    const sliderM = await sliderBar.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return { h: r.height, radius: cs.borderRadius, boxShadow: cs.boxShadow, borderWidth: cs.borderWidth, outlineStyle: cs.outlineStyle };
    });
    ok(Math.abs(sliderM.h - 40) <= 1, `${tag} slider row is 40px tall`, String(sliderM.h));

    const picks = ["pick-rhythm", "pick-easing", "pick-direction", "pick-dot-shape"];
    for (const id of picks) {
      const loc = pg.locator(`[data-testid=${id}] button`).first();
      if (!(await loc.count())) continue;
      await loc.scrollIntoViewIfNeeded();
      const m = await loc.evaluate((el) => {
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        return { h: r.height, radius: cs.borderRadius, boxShadow: cs.boxShadow, borderWidth: cs.borderWidth, outlineStyle: cs.outlineStyle, outlineWidth: cs.outlineWidth };
      });
      ok(Math.abs(m.h - sliderM.h) <= 1, `${tag} ${id} is the same height as the slider row`, JSON.stringify({ dropdown: m.h, slider: sliderM.h }));
      ok(parseFloat(m.radius) === parseFloat(sliderM.radius), `${tag} ${id} uses the same radius`, JSON.stringify({ dropdown: m.radius, slider: sliderM.radius }));
      ok(noStroke(m), `${tag} ${id} has no outer stroke at rest`, JSON.stringify(m));
    }

    await pg.close();
    await b.close();
  }
  if (fails) { console.log(`\n${fails} failed`); process.exit(1); }
  console.log("\nall v25 UI tests passed");
})().catch((e) => { console.error(e); process.exit(1); });

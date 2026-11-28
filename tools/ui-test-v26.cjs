// v2.6: label alignment, 40px seed shuffle, no empty-library text, grouped controls.
const pw = require("playwright-core");
const url = process.argv[2];
if (!url) { console.error("usage: node ui-test-v26.cjs <url>"); process.exit(2); }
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

    const boxOf = async (sel) => {
      const el = pg.locator(sel).first();
      if (!(await el.count())) return null;
      await el.scrollIntoViewIfNeeded();
      const r = await el.boundingBox();
      return r && { x: r.x, y: r.y, w: r.width, h: r.height, b: r.y + r.height, r: r.x + r.width };
    };

    // --- v2.5 carried forward: no stroke, stacked full-width sliders, matching dropdowns ---
    const bars = pg.locator("[data-testid^=slider-] [role=slider]");
    const n = await bars.count();
    ok(n >= 4, `${tag} found slider rows`, String(n));
    for (let i = 0; i < n; i++) {
      const bar = bars.nth(i);
      await bar.scrollIntoViewIfNeeded();
      const st = await bar.evaluate((el) => {
        const cs = getComputedStyle(el);
        return { boxShadow: cs.boxShadow, borderWidth: cs.borderWidth, borderStyle: cs.borderStyle, outlineWidth: cs.outlineWidth, outlineStyle: cs.outlineStyle };
      });
      ok(noStroke(st), `${tag} slider ${i} has no outer stroke at rest`, JSON.stringify(st));
    }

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

    // --- t255u: dropdown and slider labels share the same left inset ---
    const sliderLabel = pg.locator("[data-testid=slider-loop-duration] [data-slider-label]");
    await sliderLabel.scrollIntoViewIfNeeded();
    const sliderLabelBox = await sliderLabel.boundingBox();
    ok(!!sliderLabelBox, `${tag} slider label is measurable`);
    for (const id of ["pick-rhythm", "pick-easing", "pick-direction", "pick-dot-shape"]) {
      const val = pg.locator(`[data-testid=${id}] [data-select-value]`).first();
      if (!(await val.count())) continue;
      await val.scrollIntoViewIfNeeded();
      const vb = await val.boundingBox();
      if (!sliderLabelBox || !vb) continue;
      ok(Math.abs(vb.x - sliderLabelBox.x) <= 1, `${tag} ${id} value is left-aligned with slider labels`, JSON.stringify({ dropdown: vb.x, slider: sliderLabelBox.x, id }));
    }

    // --- t256u: seed shuffle is a 40x40 pill aligned with the Seed slider ---
    const seedBar = pg.locator("[data-testid=slider-seed] [role=slider]");
    const shuffle = pg.locator("[data-testid=seed-shuffle]");
    await seedBar.scrollIntoViewIfNeeded();
    ok((await shuffle.count()) > 0, `${tag} seed shuffle button exists`);
    const seedM = await seedBar.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return { x: r.x, y: r.y, w: r.width, h: r.height, b: r.bottom, radius: cs.borderRadius, boxShadow: cs.boxShadow, borderWidth: cs.borderWidth, outlineStyle: cs.outlineStyle, outlineWidth: cs.outlineWidth };
    });
    const shufM = await shuffle.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return { x: r.x, y: r.y, w: r.width, h: r.height, b: r.bottom, radius: cs.borderRadius, boxShadow: cs.boxShadow, borderWidth: cs.borderWidth, outlineStyle: cs.outlineStyle, outlineWidth: cs.outlineWidth };
    });
    ok(Math.abs(shufM.h - 40) <= 1 && Math.abs(shufM.w - 40) <= 1, `${tag} shuffle button is 40x40`, JSON.stringify(shufM));
    ok(Math.abs(shufM.h - seedM.h) <= 1, `${tag} shuffle height matches the Seed slider`, JSON.stringify({ shuffle: shufM.h, slider: seedM.h }));
    ok(parseFloat(shufM.radius) === parseFloat(seedM.radius), `${tag} shuffle uses the same radius`, JSON.stringify({ shuffle: shufM.radius, slider: seedM.radius }));
    ok(noStroke(shufM), `${tag} shuffle has no outer stroke at rest`, JSON.stringify(shufM));
    ok(Math.abs(shufM.y - seedM.y) <= 1, `${tag} shuffle is vertically aligned with the Seed slider`, JSON.stringify({ shuffle: shufM.y, slider: seedM.y }));

    // --- t257u: no empty-state "Nothing saved" text ---
    const libText = await pg.locator("[data-testid=library]").innerText();
    ok(!/nothing saved/i.test(libText), `${tag} library has no empty-state placeholder text`, JSON.stringify(libText.slice(0, 200)));
    ok((await pg.locator("[data-testid=library-item]").count()) === 0, `${tag} library is empty in this session`);
    ok(await pg.locator("[data-testid=library]").getByText("My library").count(), `${tag} library heading is still present`);

    // --- t258u: like controls are grouped (swatches, switches, dropdowns, sliders) ---
    const sectionPos = async (sel) => {
      return pg.evaluate((s) => {
        const el = document.querySelector(s);
        if (!el) return null;
        const section = el.closest("section") || el;
        const er = el.getBoundingClientRect();
        const sr = section.getBoundingClientRect();
        return { x: er.left - sr.left, y: er.top - sr.top, w: er.width, h: er.height, b: er.bottom - sr.top };
      }, sel);
    };

    const orderOk = async (name, selectors) => {
      const boxes = [];
      for (const sel of selectors) {
        const loc = pg.locator(sel).first();
        if (await loc.count()) await loc.scrollIntoViewIfNeeded();
        boxes.push({ sel, b: await sectionPos(sel) });
      }
      const present = boxes.filter((x) => x.b);
      ok(present.length >= 2, `${tag} ${name} group has measurable controls`, JSON.stringify(boxes.map((x) => [x.sel, !!x.b])));
      for (let i = 1; i < present.length; i++) {
        const prev = present[i - 1].b;
        const next = present[i].b;
        ok(next.y >= prev.y - 1, `${tag} ${name}: ${present[i].sel} follows ${present[i - 1].sel}`, JSON.stringify({ prev, next }));
      }
    };

    await orderOk("Color", [
      "[data-section=Color] [data-testid=gradient-presets]",
      "[data-section=Color] [data-testid=palette]",
      "[data-section=Color] [data-testid=color-off-field]",
      "[data-section=Color] [data-testid=bg-swatches]",
      "[data-section=Color] [data-testid=color-off]",
      "[data-section=Color] [data-testid=color-glow]",
      "[data-section=Color] [data-testid=slider-off-opacity]",
      "[data-section=Color] [data-testid=slider-padding]",
    ]);

    // Color mapping sits with dropdowns, after switches and before sliders (when a multi-color preset is on).
    const magma = pg.locator("[data-testid=gradient-preset][data-gradient=magma], [data-testid=gradient-preset][aria-label=Magma]").first();
    if (await magma.count()) {
      await magma.click();
      await pg.waitForTimeout(200);
    } else {
      const tiles = pg.locator("[data-testid=gradient-preset]");
      // click a later preset that's likely multi-color
      if (await tiles.count() > 1) await tiles.nth(1).click();
      await pg.waitForTimeout(200);
    }
    const mapping = await sectionPos("[data-testid=pick-color-mapping]");
    const glow = await sectionPos("[data-section=Color] [data-testid=color-glow]");
    const offOp = await sectionPos("[data-section=Color] [data-testid=slider-off-opacity]");
    ok(!!mapping, `${tag} Color mapping dropdown appears for a multi-color preset`);
    if (mapping && glow) ok(mapping.y >= glow.b - 1, `${tag} Color mapping sits after Color switches`, JSON.stringify({ glow, mapping }));
    if (mapping && offOp) ok(offOp.y >= mapping.b - 1, `${tag} Color mapping sits before Color sliders`, JSON.stringify({ mapping, offOp }));

    const flips = await sectionPos("[data-section=Shape] [role=switch]");
    const cols = await sectionPos("[data-testid=slider-columns]");
    ok(flips && cols, `${tag} Shape switches and Columns exist`);
    if (flips && cols) ok(cols.y >= flips.b - 1, `${tag} Shape switches sit above Shape sliders`, JSON.stringify({ flips, cols }));

    await orderOk("Motion dropdowns then sliders", [
      "[data-testid=pick-rhythm]",
      "[data-testid=pick-easing]",
      "[data-testid=pick-direction]",
      "[data-testid=slider-loop-duration]",
      "[data-testid=slider-stagger]",
      "[data-testid=slider-dim-level]",
      "[data-testid=slider-seed]",
    ]);
    const direction = await sectionPos("[data-testid=pick-direction]");
    const duration = await sectionPos("[data-testid=slider-loop-duration]");
    if (direction && duration) ok(duration.y >= direction.b - 1, `${tag} Direction stays with dropdowns, above Loop duration`, JSON.stringify({ direction, duration }));

    await orderOk("Dots", [
      "[data-testid=pick-dot-shape]",
      "[data-testid=slider-dot-size]",
      "[data-testid=slider-gap]",
    ]);

    await pg.close();
    await b.close();
  }
  if (fails) { console.log(`\n${fails} failed`); process.exit(1); }
  console.log("\nall v26 UI tests passed");
})().catch((e) => { console.error(e); process.exit(1); });

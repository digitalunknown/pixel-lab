// v2.8: 4px gap within pill groups, ~16px between groups, no slider ticks.
const pw = require("playwright-core");
const url = process.argv[2];
if (!url) { console.error("usage: node ui-test-v28.cjs <url>"); process.exit(2); }
let fails = 0;
const ok = (c, m, x = "") => { console.log((c ? "PASS " : "FAIL ") + m, x); if (!c) fails++; };

(async () => {
  for (const [profile, viewport, dpr, mobile] of [
    ["desktop", { width: 1400, height: 1000 }, 2, false],
    ["mobile", { width: 390, height: 844 }, 3, true],
  ]) {
    const b = await pw.chromium.launch();
    const pg = await (await b.newContext({ viewport, deviceScaleFactor: dpr, isMobile: mobile, hasTouch: mobile })).newPage();
    await pg.addInitScript(() => { localStorage.clear(); localStorage.setItem("ui-theme", "dark"); });
    await pg.goto(url, { waitUntil: "networkidle" });
    await pg.waitForTimeout(500);
    const tag = `[chromium/${profile}]`;

    const gapOf = async (a, b) => {
      await pg.locator(a).first().scrollIntoViewIfNeeded();
      await pg.locator(b).first().scrollIntoViewIfNeeded();
      return pg.evaluate(([sa, sb]) => {
        const A = document.querySelector(sa);
        const B = document.querySelector(sb);
        if (!A || !B) return null;
        const ar = A.getBoundingClientRect();
        const br = B.getBoundingClientRect();
        return +(br.top - ar.bottom).toFixed(2);
      }, [a, b]);
    };

    const near = (g, expected, tol, name) => {
      ok(g != null && Math.abs(g - expected) <= tol, `${tag} ${name}`, JSON.stringify({ gap: g, expected, tol }));
    };

    // Within-group pill rows: 4px
    near(await gapOf("[data-testid=switch-flip-x]", "[data-testid=switch-flip-y]"), 4, 1.5, "Flip X / Flip Y gap is ~4px");
    near(await gapOf("[data-testid=switch-flip-y]", "[data-testid=switch-invert]"), 4, 1.5, "Flip Y / Invert gap is ~4px");
    near(await gapOf("[data-testid=slider-columns] [role=slider]", "[data-testid=slider-rows] [role=slider]"), 4, 1.5, "Columns / Rows gap is ~4px");
    near(await gapOf("[data-testid=slider-dot-size] [role=slider]", "[data-testid=slider-gap] [role=slider]"), 4, 1.5, "Dot size / Gap gap is ~4px");
    near(await gapOf("[data-testid=switch-show-off-dots]", "[data-testid=switch-glow]"), 4, 1.5, "Show off dots / Glow gap is ~4px");
    near(await gapOf("[data-testid=slider-off-opacity] [role=slider]", "[data-testid=slider-glow-intensity] [role=slider]"), 4, 1.5, "Off opacity / Glow intensity gap is ~4px");
    near(await gapOf("[data-testid=slider-glow-intensity] [role=slider]", "[data-testid=slider-padding] [role=slider]"), 4, 1.5, "Glow intensity / Padding gap is ~4px");
    near(await gapOf("[data-testid=slider-loop-duration] [role=slider]", "[data-testid=slider-stagger] [role=slider]"), 4, 1.5, "Loop duration / Stagger gap is ~4px");
    near(await gapOf("[data-testid=slider-stagger] [role=slider]", "[data-testid=slider-dim-level] [role=slider]"), 4, 1.5, "Stagger / Dim level gap is ~4px");
    near(await gapOf("[data-testid=slider-dim-level] [role=slider]", "[data-testid=slider-seed] [role=slider]"), 4, 1.5, "Dim level / Seed gap is ~4px");
    near(await gapOf("[data-testid=pick-rhythm]", "[data-testid=pick-easing]"), 4, 1.5, "Rhythm / Easing field gap is ~4px");
    near(await gapOf("[data-testid=pick-easing]", "[data-testid=pick-direction]"), 4, 1.5, "Easing / Direction field gap is ~4px");

    // Between different groups: ~16px
    near(await gapOf("[data-testid=switch-invert]", "[data-testid=slider-columns] [role=slider]"), 16, 2, "Shape switches / sliders gap is ~16px");
    near(await gapOf("[data-testid=pick-dot-shape]", "[data-testid=slider-dot-size] [role=slider]"), 16, 2.5, "Dot shape / Dot size sliders gap is ~16px");
    near(await gapOf("[data-testid=pick-direction]", "[data-testid=slider-loop-duration] [role=slider]"), 16, 2.5, "Motion dropdowns / sliders gap is ~16px");
    near(await gapOf("[data-testid=switch-glow]", "[data-testid=slider-off-opacity] [role=slider]"), 16, 2, "Color switches / sliders gap is ~16px");

    // Section spacing unchanged: heading to first child ~16px
    const sectionGap = await pg.evaluate(() => {
      const section = document.querySelector("[data-section=Shape]");
      if (!section) return null;
      const h = section.querySelector("h3");
      const first = section.querySelector("[data-field-group], [data-testid]");
      if (!h || !first) return null;
      const cs = getComputedStyle(section);
      return {
        headingToFirst: +(first.getBoundingClientRect().top - h.getBoundingClientRect().bottom).toFixed(2),
        padY: cs.paddingTop,
        gap: cs.rowGap || cs.gap,
      };
    });
    near(sectionGap && sectionGap.headingToFirst, 16, 2, "Shape heading to first group stays ~16px");
    ok(sectionGap && (sectionGap.padY === "20px" || sectionGap.gap === "16px"), `${tag} Shape section padding/gap unchanged`, JSON.stringify(sectionGap));

    // No ticks at rest
    const restTicks = await pg.locator("[data-slider-ticks], [data-slider-tick]").count();
    ok(restTicks === 0, `${tag} no slider ticks at rest`, String(restTicks));

    // Drag a slider: still no ticks, handle stays, value still snaps
    const bar = pg.locator("[data-testid=slider-loop-duration] [role=slider]");
    await bar.scrollIntoViewIfNeeded();
    const box = await bar.boundingBox();
    const before = await bar.getAttribute("aria-valuenow");
    await bar.hover({ force: true, position: { x: 24, y: 20 } });
    await pg.mouse.down();
    await pg.mouse.move(box.x + box.width * 0.7, box.y + 20, { steps: 6 });
    await pg.waitForTimeout(80);
    const dragTicks = await pg.locator("[data-slider-ticks], [data-slider-tick]").count();
    const dragging = await bar.getAttribute("data-dragging");
    const handle = await pg.locator("[data-testid=slider-loop-duration] [data-slider-handle]").count();
    const mid = await bar.getAttribute("aria-valuenow");
    await pg.mouse.up();
    await pg.waitForTimeout(40);
    const after = await bar.getAttribute("aria-valuenow");
    ok(dragTicks === 0, `${tag} no slider ticks while dragging`, String(dragTicks));
    ok(dragging, `${tag} slider is marked dragging`);
    ok(handle === 1, `${tag} handle still present while dragging`);
    ok(before != null && mid != null && Number(mid) !== Number(before), `${tag} drag changes value`, JSON.stringify({ before, mid, after }));
    // Loop duration step is 0.1; snapped value should land on a tenth
    const snapped = mid != null && Math.abs(Number(mid) * 10 - Math.round(Number(mid) * 10)) < 1e-6;
    ok(snapped, `${tag} drag still snaps to step`, mid);

    // Typable value still works
    await pg.locator("[data-testid=slider-loop-duration-input] button").click();
    const input = pg.locator("[data-testid=slider-loop-duration-input] input");
    await input.waitFor({ state: "visible" });
    await input.fill("2.4");
    await input.press("Enter");
    const typed = await bar.getAttribute("aria-valuenow");
    ok(typed === "2.4", `${tag} typable value still works`, typed);

    await pg.close();
    await b.close();
  }
  if (fails) { console.log(`\n${fails} failed`); process.exit(1); }
  console.log("\nall v28 UI tests passed");
})().catch((e) => { console.error(e); process.exit(1); });

// v2.4: pill sliders (label + value in the row, fill + handle, notches only while dragging), typable value.
const pw = require("playwright-core");
const url = process.argv[2];
if (!url) { console.error("usage: node ui-test-v24.cjs <url>"); process.exit(2); }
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
    await pg.waitForTimeout(600);
    const tag = `[chromium/${profile}]`;

    const bar = pg.locator("[data-testid=slider-loop-duration] [role=slider]");
    await bar.scrollIntoViewIfNeeded();
    await bar.waitFor({ state: "visible" });

    const metrics = await bar.evaluate((el) => {
      const cs = getComputedStyle(el);
      const fill = el.querySelector(":scope > span");
      const label = [...el.querySelectorAll("span")].find((s) => s.textContent && /loop duration/i.test(s.textContent || ""));
      const valueBtn = el.querySelector("[data-slider-value] button, [data-slider-value] input");
      const r = el.getBoundingClientRect();
      return {
        height: r.height,
        width: r.width,
        radius: cs.borderRadius,
        overflow: cs.overflow,
        bg: cs.backgroundColor,
        bgImage: cs.backgroundImage,
        fillWidth: fill && getComputedStyle(fill).width,
        fillBg: fill && getComputedStyle(fill).backgroundColor,
        labelColor: label && getComputedStyle(label).color,
        valueText: valueBtn && (valueBtn.value || valueBtn.textContent || "").trim(),
        role: el.getAttribute("role"),
      };
    });
    ok(metrics.height >= 36 && metrics.height <= 44, `${tag} slider row height matches a compact control row`, String(metrics.height));
    ok(parseFloat(metrics.radius) >= 6, `${tag} slider row is rounded like the dropdowns`, metrics.radius);
    ok(metrics.role === "slider", `${tag} whole row is the slider`);
    ok(/s$/.test(metrics.valueText || ""), `${tag} resting value shows units`, metrics.valueText);
    const restTicks = await bar.locator("[data-slider-ticks]").count();
    ok(restTicks === 0, `${tag} no notch ticks at rest`, String(restTicks));

    // Drag and confirm notches become visible and value changes.
    const before = metrics.valueText;
    const box = await bar.boundingBox();
    const y = box.y + box.height / 2;
    await pg.mouse.move(box.x + box.width * 0.2, y);
    await pg.mouse.down();
    await pg.mouse.move(box.x + box.width * 0.75, y, { steps: 6 });
    await pg.waitForTimeout(50);
    const mid = await bar.evaluate((el) => {
      const ticks = el.querySelector("[data-slider-ticks]");
      const handle = el.querySelector("[data-slider-handle]");
      const hs = handle && getComputedStyle(handle);
      const val = el.querySelector("[data-slider-value] button, [data-slider-value] input");
      return {
        hasTicks: !!ticks,
        tickImage: ticks && getComputedStyle(ticks).backgroundImage,
        handleH: hs && parseFloat(hs.height),
        value: (val && (val.value || val.textContent) || "").trim(),
        dragging: el.getAttribute("data-dragging"),
      };
    });
    ok(mid.dragging, `${tag} data-dragging is set while the pointer is down`, mid.dragging);
    ok(mid.hasTicks && /repeating-linear-gradient/i.test(mid.tickImage || ""), `${tag} notches appear while dragging`);
    ok(mid.handleH >= 16, `${tag} handle is taller while dragging`, String(mid.handleH));
    ok(mid.value !== before, `${tag} value changes while dragging`, `${before} -> ${mid.value}`);
    await pg.mouse.up();
    await pg.waitForTimeout(50);

    // Typable value: click the number, type, commit.
    const wrap = pg.locator("[data-testid=slider-loop-duration-input]");
    await wrap.click();
    const input = wrap.locator("input");
    await input.waitFor({ state: "visible" });
    await input.fill("3.2");
    await input.press("Enter");
    await pg.waitForTimeout(150);
    const afterType = await bar.evaluate((el) => {
      const val = el.querySelector("[data-slider-value] button, [data-slider-value] input");
      return (val && (val.value || val.textContent) || "").trim();
    });
    ok(afterType === "3.2s", `${tag} typing 3.2 commits to 3.2s`, afterType);

    // Keyboard arrows on the row.
    await bar.focus();
    await pg.keyboard.press("ArrowRight");
    await pg.waitForTimeout(80);
    const afterArrow = await bar.getAttribute("aria-valuenow");
    ok(Number(afterArrow) > 3.2, `${tag} arrow keys nudge the value`, afterArrow);

    await pg.close();
    await b.close();
  }

  if (fails) { console.log(`\n${fails} failed`); process.exit(1); }
  console.log("\nall v24 UI tests passed");
})().catch((e) => { console.error(e); process.exit(1); });

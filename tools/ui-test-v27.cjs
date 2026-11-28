// v2.7: switch rows, typable field bg, mobile slider drag, snap-point notches,
// glow on by default, new gradient presets, no iOS input zoom.
const pw = require("playwright-core");
const url = process.argv[2];
if (!url) { console.error("usage: node ui-test-v27.cjs <url>"); process.exit(2); }
let fails = 0;
const ok = (c, m, x = "") => { console.log((c ? "PASS " : "FAIL ") + m, x); if (!c) fails++; };

const noStroke = (st) => {
  const shadow = String(st.boxShadow || "").replace(/\s+/g, " ").toLowerCase();
  const noShadow = !shadow || shadow === "none";
  const bw = String(st.borderWidth || "0");
  const noBorder = !bw || bw === "0px" || bw.split(" ").every((p) => p === "0px");
  const os = String(st.outlineStyle || "none").toLowerCase();
  const noOutline = os === "none" || String(st.outlineWidth || "0") === "0px";
  return noShadow && noBorder && noOutline;
};

const NEW_PRESETS = [
  ["dawn", "Dawn"],
  ["prism", "Prism"],
  ["pulse", "Pulse"],
  ["reef", "Reef"],
  ["citrus", "Citrus"],
  ["hotline", "Hotline"],
  ["ion", "Ion"],
  ["candy", "Candy"],
  ["attitude", "Attitude"],
  ["black-pearl", "Black Pearl"],
  ["peach", "Peach"],
  ["electric", "Electric"],
];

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

    // --- switches are full-width 40px rows, label left, control right ---
    const sliderLabel = pg.locator("[data-testid=slider-loop-duration] [data-slider-label]");
    await sliderLabel.scrollIntoViewIfNeeded();
    const sliderLabelBox = await sliderLabel.boundingBox();
    const sliderBar = pg.locator("[data-testid=slider-loop-duration] [role=slider]");
    const sliderM = await sliderBar.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return { h: r.height, radius: cs.borderRadius, x: r.x, w: r.width, bg: cs.backgroundColor };
    });

    const switchIds = ["switch-show-off-dots", "switch-glow", "switch-flip-x", "switch-flip-y", "switch-invert"];
    for (const id of switchIds) {
      const row = pg.locator(`[data-testid=${id}]`).first();
      ok(await row.count(), `${tag} ${id} exists`);
      if (!(await row.count())) continue;
      await row.scrollIntoViewIfNeeded();
      const m = await row.evaluate((wrap) => {
        const el = wrap.querySelector("[data-switch-label]")?.closest("label") || wrap.firstElementChild || wrap;
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        const label = el.querySelector("[data-switch-label]");
        const lr = label && label.getBoundingClientRect();
        const control = el.querySelector("div.rounded-full") || el.lastElementChild;
        const cr = control && control.getBoundingClientRect();
        return {
          h: r.height, w: r.width, x: r.x, radius: cs.borderRadius,
          boxShadow: cs.boxShadow, borderWidth: cs.borderWidth, outlineStyle: cs.outlineStyle, outlineWidth: cs.outlineWidth,
          labelX: lr && lr.x, controlR: cr && cr.right, rowR: r.right,
        };
      });
      ok(Math.abs(m.h - 40) <= 1, `${tag} ${id} is 40px tall`, JSON.stringify(m.h));
      ok(parseFloat(m.radius) === parseFloat(sliderM.radius), `${tag} ${id} uses the same radius as sliders`, JSON.stringify({ switch: m.radius, slider: sliderM.radius }));
      ok(noStroke(m), `${tag} ${id} has no outer stroke at rest`, JSON.stringify(m));
      ok(m.w > (mobile ? 280 : 250), `${tag} ${id} is full width`, String(m.w));
      if (sliderLabelBox && m.labelX != null) {
        ok(Math.abs(m.labelX - sliderLabelBox.x) <= 2, `${tag} ${id} label lines up with slider labels`, JSON.stringify({ switch: m.labelX, slider: sliderLabelBox.x }));
      }
      if (m.controlR != null) {
        ok(m.controlR > m.x + m.w * 0.6 && Math.abs((m.rowR - 12) - m.controlR) <= 10, `${tag} ${id} switch sits on the right`, JSON.stringify({ controlR: m.controlR, rowR: m.rowR }));
      }
    }

    const flipX = await pg.locator("[data-testid=switch-flip-x]").boundingBox();
    const flipY = await pg.locator("[data-testid=switch-flip-y]").boundingBox();
    if (flipX && flipY) ok(flipY.y >= flipX.y + flipX.height - 1, `${tag} Flip switches stack vertically`, JSON.stringify({ flipX, flipY }));

    // --- typable field background matches the unfilled track ---
    const valueBtn = pg.locator("[data-testid=slider-loop-duration-input] button");
    await valueBtn.scrollIntoViewIfNeeded();
    await valueBtn.click();
    await pg.waitForTimeout(80);
    const fieldBg = await pg.evaluate(() => {
      const input = document.querySelector("[data-testid=slider-loop-duration-input] input");
      const bar = document.querySelector("[data-testid=slider-loop-duration] [role=slider]");
      if (!input || !bar) return null;
      return { input: getComputedStyle(input).backgroundColor, bar: getComputedStyle(bar).backgroundColor };
    });
    ok(!!fieldBg && fieldBg.input === fieldBg.bar && fieldBg.input !== "rgba(0, 0, 0, 0)" && fieldBg.input !== "transparent", `${tag} typable field bg matches the slider track`, JSON.stringify(fieldBg));
    await pg.keyboard.press("Escape");

    // --- notches at snap points while dragging ---
    await sliderBar.scrollIntoViewIfNeeded();
    const restTicks = await sliderBar.locator("[data-slider-ticks]").count();
    ok(restTicks === 0, `${tag} no notch ticks at rest`, String(restTicks));
    const box = await sliderBar.boundingBox();
    const beforeVal = await sliderBar.getAttribute("aria-valuenow");
    if (box) {
      await pg.mouse.move(box.x + box.width * 0.35, box.y + box.height / 2);
      await pg.mouse.down();
      await pg.mouse.move(box.x + box.width * 0.7, box.y + box.height / 2, { steps: 6 });
      await pg.waitForTimeout(80);
      const tickInfo = await sliderBar.evaluate((el) => {
        const ticks = [...el.querySelectorAll("[data-slider-tick]")];
        const min = Number(el.getAttribute("aria-valuemin"));
        const max = Number(el.getAttribute("aria-valuemax"));
        const now = Number(el.getAttribute("aria-valuenow"));
        const values = ticks.map((t) => Number(t.getAttribute("data-tick-value")));
        return { n: ticks.length, values, min, max, now, dragging: el.getAttribute("data-dragging") };
      });
      ok(tickInfo.dragging, `${tag} data-dragging is set while the pointer is down`);
      ok(tickInfo.n >= 2 && tickInfo.n <= 21, `${tag} notches are a sensible subset of snap points (<=20 intervals)`, String(tickInfo.n));
      ok(tickInfo.values[0] === tickInfo.min && tickInfo.values[tickInfo.values.length - 1] === tickInfo.max, `${tag} notches include min and max`, JSON.stringify(tickInfo.values));
      // Loop duration step is 0.1; every notch should land on a 0.1 increment from min.
      const onStep = tickInfo.values.every((v) => Math.abs(Math.round((v - tickInfo.min) / 0.1) * 0.1 + tickInfo.min - v) < 1e-6);
      ok(onStep, `${tag} every notch is a real snap point`, JSON.stringify(tickInfo.values));
      ok(String(tickInfo.now) !== String(beforeVal), `${tag} value changes while dragging`, `${beforeVal} -> ${tickInfo.now}`);
      await pg.mouse.up();
    }

    // --- glow on by default ---
    const glowState = await pg.evaluate(() => {
      const main = document.querySelector("[data-testid=main-preview]");
      let cfg = null;
      try { cfg = JSON.parse(main && main.dataset.config || "null"); } catch { /* ignore */ }
      const sw = document.querySelector("[data-testid=switch-glow] [data-switch-label]")?.closest("label")
        || document.querySelector("[data-testid=switch-glow] [aria-checked]");
      return { glowOn: cfg && cfg.glowOn, glow: cfg && cfg.glow, pressed: sw && (sw.getAttribute("aria-checked") || sw.getAttribute("data-selected")) };
    });
    ok(glowState.glowOn === true && glowState.pressed === "true", `${tag} Glow is on at first load`, JSON.stringify(glowState));
    ok(glowState.glow > 0, `${tag} default glow intensity is sensible`, String(glowState.glow));
    ok(await pg.locator("[data-testid=slider-glow-intensity]").count(), `${tag} Glow intensity slider is visible`);

    await pg.locator("[data-testid=reset-button]").click();
    await pg.waitForTimeout(300);
    const afterReset = await pg.evaluate(() => {
      const main = document.querySelector("[data-testid=main-preview]");
      try { return JSON.parse(main.dataset.config).glowOn; } catch { return null; }
    });
    ok(afterReset === true, `${tag} Reset to defaults leaves Glow on`, String(afterReset));

    // --- new gradient presets ---
    const presets = await pg.evaluate(() => [...document.querySelectorAll("[data-testid=gradient-preset]")].map((el) => ({
      id: el.getAttribute("data-gradient"),
      name: el.getAttribute("aria-label"),
      off: el.getAttribute("data-off"),
    })));
    ok(presets.length === 21, `${tag} 21 color presets (9 existing + 12 new)`, String(presets.length));
    for (const [id, name] of NEW_PRESETS) {
      const p = presets.find((x) => x.id === id);
      ok(!!p && p.name === name && /^#([0-9a-f]{6})$/i.test(p.off || ""), `${tag} preset ${name} is present with a matched off color`, JSON.stringify(p));
    }
    ok(presets[0] && presets[0].id === "neutral", `${tag} Neutral is still first`);

    if (profile === "mobile") {
      // --- relative touch drag does not jump to the pointer ---
      await sliderBar.scrollIntoViewIfNeeded();
      const startNow = Number(await sliderBar.getAttribute("aria-valuenow"));
      const min = Number(await sliderBar.getAttribute("aria-valuemin"));
      const max = Number(await sliderBar.getAttribute("aria-valuemax"));
      const range = max - min;
      const b = await sliderBar.boundingBox();
      const midY = b.y + b.height / 2;
      const downX = b.x + b.width * 0.8;
      const upX = b.x + b.width * 0.9;
      await pg.evaluate(async ({ sx, sy, ex, ey }) => {
        const el = document.elementFromPoint(sx, sy);
        const fire = (type, x, y) => el.dispatchEvent(new PointerEvent(type, {
          bubbles: true, cancelable: true, composed: true,
          pointerId: 1, pointerType: "touch", isPrimary: true,
          clientX: x, clientY: y, buttons: type === "pointerup" || type === "pointercancel" ? 0 : 1,
        }));
        fire("pointerdown", sx, sy);
        const steps = 8;
        for (let i = 1; i <= steps; i++) {
          fire("pointermove", sx + (ex - sx) * i / steps, sy + (ey - sy) * i / steps);
          await new Promise((r) => requestAnimationFrame(r));
        }
        fire("pointerup", ex, ey);
        await new Promise((r) => requestAnimationFrame(r));
      }, { sx: downX, sy: midY, ex: upX, ey: midY });
      await pg.waitForTimeout(80);
      const afterDrag = Number(await sliderBar.getAttribute("aria-valuenow"));
      const relative = startNow + 0.1 * range;
      const jumped = min + 0.9 * range;
      ok(Math.abs(afterDrag - relative) < Math.abs(afterDrag - jumped) && Math.abs(afterDrag - startNow) > 0.05, `${tag} touch drag is relative (no jump on touch-down)`, JSON.stringify({ startNow, afterDrag, relative, jumped }));

      // Vertical swipe should not change the value (scroll intent).
      const vStart = Number(await sliderBar.getAttribute("aria-valuenow"));
      const b2 = await sliderBar.boundingBox();
      await pg.evaluate(async ({ sx, sy }) => {
        const el = document.elementFromPoint(sx, sy);
        const fire = (type, x, y) => el.dispatchEvent(new PointerEvent(type, {
          bubbles: true, cancelable: true, composed: true,
          pointerId: 2, pointerType: "touch", isPrimary: true,
          clientX: x, clientY: y, buttons: type === "pointerup" || type === "pointercancel" ? 0 : 1,
        }));
        fire("pointerdown", sx, sy);
        for (let i = 1; i <= 8; i++) {
          fire("pointermove", sx + 2, sy + i * 8);
          await new Promise((r) => requestAnimationFrame(r));
        }
        fire("pointerup", sx + 2, sy + 64);
      }, { sx: b2.x + b2.width * 0.4, sy: b2.y + b2.height / 2 });
      await pg.waitForTimeout(80);
      const vAfter = Number(await sliderBar.getAttribute("aria-valuenow"));
      ok(vAfter === vStart, `${tag} vertical swipe does not drag the slider`, `${vStart} -> ${vAfter}`);

      // Values snap to the step (0.1 for loop duration).
      const snapped = Number(await sliderBar.getAttribute("aria-valuenow"));
      ok(Math.abs(Math.round((snapped - min) / 0.1) * 0.1 + min - snapped) < 1e-6, `${tag} dragged value snaps to the step`, String(snapped));

      // --- no iOS zoom: every typable field is at least 16px ---
      await valueBtn.click();
      await pg.waitForTimeout(50);
      const fonts = await pg.evaluate(() => {
        const els = [...document.querySelectorAll("input, textarea, select")].filter((el) => {
          const t = (el.getAttribute("type") || "text").toLowerCase();
          if (t === "hidden" || t === "range" || t === "color" || t === "checkbox" || t === "radio") return false;
          return true;
        });
        return els.map((el) => {
          const cs = getComputedStyle(el);
          return { type: el.getAttribute("type") || el.tagName, font: parseFloat(cs.fontSize), testid: el.closest("[data-testid]")?.getAttribute("data-testid") };
        });
      });
      ok(fonts.length >= 1, `${tag} found typable fields to measure`, String(fonts.length));
      const tooSmall = fonts.filter((f) => !(f.font >= 16 - 0.05));
      ok(tooSmall.length === 0, `${tag} every typable input/textarea/select is at least 16px`, JSON.stringify(tooSmall.length ? tooSmall : fonts.slice(0, 6)));
      await pg.keyboard.press("Escape");

      const meta = await pg.evaluate(() => document.querySelector('meta[name="viewport"]')?.getAttribute("content") || "");
      ok(/width=device-width/.test(meta) && /initial-scale=1/.test(meta) && /maximum-scale=1/.test(meta) && /viewport-fit=cover/.test(meta) && /interactive-widget=resizes-content/.test(meta), `${tag} viewport meta prevents zoom and resizes with the keyboard`, meta);

      const overflow = await pg.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, body: document.body.scrollWidth }));
      ok(overflow.sw <= overflow.cw + 1 && overflow.body <= overflow.cw + 1, `${tag} no horizontal overflow`, JSON.stringify(overflow));
    }

    await pg.close();
    await b.close();
  }
  if (fails) { console.log(`\n${fails} failed`); process.exit(1); }
  console.log("\nall v27 UI tests passed");
})().catch((e) => { console.error(e); process.exit(1); });

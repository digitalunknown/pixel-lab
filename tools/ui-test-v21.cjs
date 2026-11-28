// v2.1: default preview well has no fill and no stroke (sits on the app bg); Light/Dark/Checker can still paint a fill. Surface default is App.
const pw = require("playwright-core");
const url = process.argv[2];
let fails = 0;
const ok = (c, m, x = "") => { console.log((c ? "PASS " : "FAIL ") + m, x); if (!c) fails++; };

const parseRgb = (css) => {
  const str = String(css).trim();
  const m = str.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/);
  if (m) return [+m[1], +m[2], +m[3]];
  const h = /^#([0-9a-f]{6})$/i.exec(str);
  if (h) return [parseInt(h[1].slice(0, 2), 16), parseInt(h[1].slice(2, 4), 16), parseInt(h[1].slice(4, 6), 16)];
  const o = str.match(/oklch\(\s*([\d.]+)/i);
  if (o) {
    const g = Math.round((+o[1] > 1 ? +o[1] / 100 : +o[1]) * 255);
    return [g, g, g];
  };
  return null;
};
const closeRgb = (a, b, eps = 1) => a && b && a.every((v, i) => Math.abs(v - b[i]) <= eps);
const isTransparent = (css) => {
  const str = String(css || "").trim().toLowerCase().replace(/\s+/g, " ");
  if (!str || str === "transparent" || str === "#0000" || str === "#00000000") return true;
  const slash = str.match(/\/\s*([\d.]+%?)\s*\)\s*$/);
  if (slash) {
    const a = slash[1].endsWith("%") ? parseFloat(slash[1]) / 100 : +slash[1];
    if (a === 0) return true;
  }
  const m = str.match(/rgba?\((?:\s*[\d.]+\s*[,/]\s*){3}([\d.]+%?)\s*\)/);
  if (m) {
    const a = m[1].endsWith("%") ? parseFloat(m[1]) / 100 : +m[1];
    return a === 0;
  }
  return false;
};
const noStroke = (st) => {
  const shadow = String(st.boxShadow || "").replace(/\s+/g, " ").toLowerCase();
  const noShadow = !shadow || shadow === "none";
  const bw = String(st.borderWidth || "0");
  const noBorder = !bw || bw === "0px" || bw.split(" ").every((p) => p === "0px");
  const ow = String(st.outlineWidth || "0");
  const os = String(st.outlineStyle || "none").toLowerCase();
  const oc = st.outlineColor;
  const noOutline = !ow || ow === "0px" || ow === "none" || os === "none" || isTransparent(oc);
  return noShadow && noBorder && noOutline;
};

(async () => {
  for (const engine of ["chromium", "webkit"]) {
    for (const [profile, viewport, dpr, mobile] of [
      ["desktop", { width: 1400, height: 1000 }, 2, false],
      ["mobile", { width: 390, height: 844 }, 3, true],
    ]) {
      const b = await pw[engine].launch();
      const pg = await (await b.newContext({ viewport, deviceScaleFactor: dpr, isMobile: mobile, hasTouch: mobile })).newPage();
      const errs = [];
      pg.on("pageerror", (e) => errs.push(String(e)));
      await pg.addInitScript(() => localStorage.clear());
      await pg.goto(url);
      await pg.waitForTimeout(700);
      const tag = `[${engine}/${profile}]`;

      const read = async () => pg.evaluate(() => {
        const page = document.querySelector(".bg-primary") || document.body;
        const canvas = document.querySelector("[data-testid=canvas]");
        const well = document.querySelector("[data-testid=preview-well]");
        const surface = document.querySelector("[data-testid=surface-control]");
        const thumbs = [...document.querySelectorAll("[data-testid^=thumb-], [data-testid=gradient-preset]")].slice(0, 8).map((el) => {
          const box = el.querySelector("span.flex, span.bg-primary, span.bg-secondary");
          return box ? getComputedStyle(box).backgroundColor : null;
        });
        const cs = canvas ? getComputedStyle(canvas) : null;
        const wellCs = well ? getComputedStyle(well) : null;
        return {
          pageBg: getComputedStyle(page).backgroundColor,
          bodyBg: getComputedStyle(document.body).backgroundColor,
          canvasBg: cs && cs.backgroundColor,
          canvasBgImage: cs && cs.backgroundImage,
          wellBg: wellCs && wellCs.backgroundColor,
          boxShadow: cs && cs.boxShadow,
          borderWidth: cs && cs.borderWidth,
          borderColor: cs && cs.borderColor,
          outlineWidth: cs && cs.outlineWidth,
          outlineStyle: cs && cs.outlineStyle,
          outlineColor: cs && cs.outlineColor,
          surface: surface && surface.getAttribute("data-value"),
          dataSurface: canvas && canvas.getAttribute("data-surface"),
          theme: document.documentElement.classList.contains("dark-mode") ? "dark" : "light",
          thumbs,
        };
      });

      // Default (system/unset after clear) — compare whatever theme landed, then force both.
      const first = await read();
      ok(first.surface === "app" && first.dataSurface === "app", `${tag} surface default is App`, JSON.stringify({ surface: first.surface, dataSurface: first.dataSurface }));

      const checkMatch = (st, mode) => {
        const page = parseRgb(st.pageBg) || parseRgb(st.bodyBg);
        const img = String(st.canvasBgImage || "none");
        ok(isTransparent(st.canvasBg) && (img === "none" || img === ""), `${tag} ${mode} default preview well has no fill`, JSON.stringify({ canvas: st.canvasBg, image: st.canvasBgImage, theme: st.theme }));
        ok(noStroke(st), `${tag} ${mode} default preview well has no stroke`, JSON.stringify({ boxShadow: st.boxShadow, borderWidth: st.borderWidth, outlineWidth: st.outlineWidth }));
        const thumbMismatches = st.thumbs.filter((t) => t && t !== st.pageBg && t !== st.bodyBg && !closeRgb(parseRgb(t), page) && !isTransparent(t));
        ok(st.thumbs.length > 0 && thumbMismatches.length === 0, `${tag} ${mode} preset tiles use the app background`, JSON.stringify({ page: st.pageBg, thumbs: st.thumbs.slice(0, 3), mismatches: thumbMismatches.slice(0, 2) }));
      };

      for (const mode of ["dark", "light"]) {
        const current = await read();
        if (current.theme !== mode) {
          await pg.locator("[data-testid=theme-toggle]").click();
          await pg.waitForTimeout(400);
        }
        const st = await read();
        ok(st.theme === mode, `${tag} theme is ${mode}`, st.theme);
        checkMatch(st, mode);
      }

      await pg.click("[data-testid=surface-control]");
      await pg.waitForTimeout(250);
      const menu = await pg.evaluate(() => [...document.querySelectorAll("[role=menuitemradio]")].map((e) => ({ id: e.id || e.getAttribute("data-key") || (e.textContent || "").trim(), label: (e.textContent || "").trim() })));
      await pg.keyboard.press("Escape");
      const labels = menu.map((m) => m.label);
      ok(["App", "Dark", "Light", "Checker"].every((l) => labels.includes(l)), `${tag} surface menu has App, Dark, Light, Checker`, labels.join(", "));

      // Dark stays a fixed dark, even in light theme
      await pg.click("[data-testid=surface-control]");
      await pg.waitForTimeout(200);
      await pg.getByRole("menuitemradio").filter({ hasText: "Dark" }).first().click();
      await pg.waitForTimeout(250);
      const asDark = await read();
      const darkRgb = parseRgb(asDark.canvasBg);
      ok(asDark.dataSurface === "dark" && darkRgb && darkRgb[0] < 40 && darkRgb[1] < 40 && darkRgb[2] < 40, `${tag} Dark option is a fixed dark fill`, JSON.stringify({ surface: asDark.dataSurface, canvas: asDark.canvasBg, theme: asDark.theme }));

      await pg.click("[data-testid=surface-control]");
      await pg.waitForTimeout(200);
      await pg.getByRole("menuitemradio").filter({ hasText: "Light" }).first().click();
      await pg.waitForTimeout(250);
      const asLight = await read();
      const lightRgb = parseRgb(asLight.canvasBg);
      ok(asLight.dataSurface === "light" && lightRgb && lightRgb[0] > 240 && lightRgb[1] > 240 && lightRgb[2] > 240 && !isTransparent(asLight.canvasBg), `${tag} Light option paints a light fill`, JSON.stringify({ surface: asLight.dataSurface, canvas: asLight.canvasBg }));

      await pg.click("[data-testid=surface-control]");
      await pg.waitForTimeout(200);
      await pg.getByRole("menuitemradio").filter({ hasText: "Checker" }).first().click();
      await pg.waitForTimeout(250);
      const asChecker = await read();
      const checkerImg = String(asChecker.canvasBgImage || "none");
      ok(asChecker.dataSurface === "checker" && checkerImg !== "none" && checkerImg !== "", `${tag} Checker option paints a fill`, JSON.stringify({ surface: asChecker.dataSurface, image: asChecker.canvasBgImage && asChecker.canvasBgImage.slice(0, 80) }));

      await pg.click("[data-testid=surface-control]");
      await pg.waitForTimeout(200);
      await pg.getByRole("menuitemradio").filter({ hasText: "App" }).first().click();
      await pg.waitForTimeout(250);
      const back = await read();
      ok(back.dataSurface === "app" && isTransparent(back.canvasBg) && noStroke(back), `${tag} App option is transparent with no stroke again`, JSON.stringify({ canvas: back.canvasBg, boxShadow: back.boxShadow, borderWidth: back.borderWidth, theme: back.theme }));

      // Off-dot default is 25%, typable slider fields, color-preset + reset behavior.
      const openValue = async (sel) => {
        const wrap = pg.locator(sel);
        await wrap.scrollIntoViewIfNeeded();
        const input = wrap.locator("input");
        if (!(await input.count()) || !(await input.isVisible().catch(() => false))) {
          await wrap.click();
        }
        await input.waitFor({ state: "visible", timeout: 8000 });
        return input;
      };
      const offInput = await openValue("[data-testid=slider-off-opacity-input]");
      const offStart = await offInput.inputValue();
      ok(offStart === "0.25" || offStart === "0.250" || offStart === ".25", `${tag} off opacity defaults to 0.25`, offStart);

      await offInput.click({ clickCount: 3 });
      await offInput.fill("80");
      await offInput.press("Enter");
      await pg.waitForTimeout(200);
      const offTyped = await offInput.inputValue();
      ok(offTyped === "0.8" || offTyped === "0.80", `${tag} off-opacity field accepts 80 as 80%`, offTyped);

      const colorTiles = pg.locator("[data-testid=gradient-presets] [data-testid^=thumb-], [data-testid=gradient-presets] button, [data-testid=gradient-preset]");
      const colorCount = await colorTiles.count();
      if (colorCount > 1) await colorTiles.nth(1).click();
      else await pg.locator("[data-testid=gradient-presets] button, [data-testid=gradient-presets] [role=button]").nth(1).click();
      await pg.waitForTimeout(250);
      const offAfterColor = await offInput.inputValue();
      ok(offAfterColor === "0.8" || offAfterColor === "0.80", `${tag} dirty off opacity is kept when picking a color preset`, offAfterColor);

      await pg.locator("[data-testid=reset-button]").click();
      await pg.waitForTimeout(400);
      const offReset = await offInput.inputValue();
      ok(offReset === "0.25" || offReset === "0.250" || offReset === ".25", `${tag} reset restores 25% off opacity`, offReset);

      const durInput = await openValue("[data-testid=slider-loop-duration-input]");
      await durInput.click({ clickCount: 3 });
      await durInput.fill("2.5");
      await durInput.blur();
      await pg.waitForTimeout(200);
      const durVal = await durInput.inputValue();
      ok(durVal === "2.5" || durVal === "2.50", `${tag} loop duration can be typed`, durVal);
      const over = await openValue("[data-testid=slider-padding-input]");
      await over.click({ clickCount: 3 });
      await over.fill("99");
      await over.press("Enter");
      await pg.waitForTimeout(200);
      const padVal = await over.inputValue();
      ok(padVal === "4" || padVal === "4.0", `${tag} typed slider values clamp to max`, padVal);

      const layout = await pg.evaluate(() => {
        const box = (sel) => {
          const el = document.querySelector(sel);
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return { x: r.x, y: r.y, w: r.width, h: r.height, r: r.right, b: r.bottom };
        };
        const thumbs = [...document.querySelectorAll("[data-testid=controls] [data-testid^=thumb-]")].slice(0, 6).map((el) => {
          const r = el.getBoundingClientRect();
          return { x: Math.round(r.x), y: Math.round(r.y) };
        });
        const pane = document.querySelector("[data-testid=controls-pane]");
        return {
          stage: box("[data-testid=stage]"),
          canvas: box("[data-testid=canvas]"),
          pane: box("[data-testid=controls-pane]"),
          controls: box("[data-testid=controls]"),
          export: box("[data-testid=export]"),
          library: box("[data-testid=library]"),
          tabs: !!document.querySelector("[data-testid=controls] [role=tablist], [data-testid=controls] [data-testid=kind-tabs]"),
          thumbs,
          paneContainsControls: !!(pane && pane.querySelector("[data-testid=controls]") && pane.querySelector("[data-testid=export]")),
          vw: window.innerWidth,
        };
      });

      if (profile === "desktop") {
        ok(layout.pane && Math.abs(layout.pane.w - 350) <= 2, `${tag} parameters pane is 350px wide`, JSON.stringify(layout.pane));
        ok(layout.stage && layout.pane && layout.stage.r <= layout.pane.x + 2 && layout.stage.x < layout.pane.x, `${tag} preview sits beside the parameters pane`, JSON.stringify({ stage: layout.stage, pane: layout.pane }));
        ok(layout.library && layout.canvas && layout.library.y + 1 >= layout.canvas.b - 4 && layout.library.x < layout.pane.x && layout.library.r <= layout.pane.x + 2, `${tag} library sits below the preview, not in the side pane`, JSON.stringify({ library: layout.library, canvas: layout.canvas, stage: layout.stage, pane: layout.pane }));
        ok(layout.paneContainsControls, `${tag} Color/Shape/Dots/Motion and Export live in the side pane`);
        const cols = layout.thumbs.length >= 4 && Math.abs(layout.thumbs[0].x - layout.thumbs[3].x) <= 2;
        ok(cols, `${tag} preset tiles are 3 columns in the 350px pane`, JSON.stringify(layout.thumbs));
      } else {
        ok(layout.stage && layout.controls && layout.export && layout.library, `${tag} stage, controls, export and library are present`);
        const order = layout.stage.y < layout.controls.y && layout.controls.y < layout.export.y && layout.export.y < layout.library.y;
        ok(order, `${tag} mobile stacks Stage, Controls, Export, then Library`, JSON.stringify({ stage: layout.stage && layout.stage.y, controls: layout.controls && layout.controls.y, export: layout.export && layout.export.y, library: layout.library && layout.library.y }));
        ok(layout.pane && layout.pane.w > 300 && Math.abs(layout.pane.w - 350) > 10, `${tag} mobile parameters are full width, not a 350px rail`, JSON.stringify(layout.pane));
      }

      ok(errs.length === 0, `${tag} no page errors`, errs.join("|"));
      await b.close();
    }
  }
  process.exit(fails ? 1 : 0);
})();

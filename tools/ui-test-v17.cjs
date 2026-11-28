// v1.7: lab chrome is monochrome (black/white/gray). Content palettes (Violet, Rain, etc.) stay colorful.
const pw = require("playwright-core");
const url = process.argv[2];
let fails = 0;
const ok = (c, m, x = "") => { console.log((c ? "PASS " : "FAIL ") + m, x); if (!c) fails++; };

const isGray = (c, tol = 18) => {
  const m = String(c).match(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i);
  if (!m) return false;
  const r = +m[1], g = +m[2], b = +m[3];
  return Math.max(r, g, b) - Math.min(r, g, b) <= tol;
};
const isPurpleHue = (c) => {
  const m = String(c).match(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i);
  if (!m) return false;
  const r = +m[1], g = +m[2], b = +m[3];
  // classic Untitled brand: blue+red dominate green (e.g. 127,86,217)
  return b > g + 30 && r > g + 10 && b > 80;
};

(async () => {
  for (const engine of ["chromium", "webkit"]) {
    for (const [profile, viewport] of [["desktop", { width: 1400, height: 1000 }], ["mobile", { width: 390, height: 844 }]]) {
      for (const mode of ["light", "dark"]) {
        const b = await pw[engine].launch();
        const ctxOpts = profile === "mobile"
          ? { viewport, deviceScaleFactor: 3, isMobile: true, hasTouch: true }
          : { viewport, deviceScaleFactor: 2 };
        const pg = await (await b.newContext(ctxOpts)).newPage();
        const errs = [];
        pg.on("pageerror", (e) => errs.push(String(e)));
        await pg.addInitScript((m) => {
          localStorage.setItem("ui-theme", m);
        }, mode);
        await pg.goto(url);
        await pg.waitForTimeout(700);
        const tag = `[${engine}/${profile}/${mode}]`;

        const colors = await pg.evaluate(() => {
          const styles = [];
          const take = (el, prop, label) => {
            if (!el) return;
            const cs = getComputedStyle(el);
            styles.push({ label, prop, value: cs[prop] || cs.getPropertyValue(prop) });
          };
          document.querySelectorAll(".bg-brand-solid").forEach((el, i) => take(el, "backgroundColor", `bg-brand-solid-${i}`));
          const tab = document.querySelector("[data-testid=controls] [role=tab][aria-selected=true]");
          take(tab, "backgroundColor", "selected-tab-bg");
          take(tab, "color", "selected-tab-fg");
          const preset = document.querySelector("[data-testid^=thumb-][aria-pressed=true]");
          take(preset, "backgroundColor", "selected-preset-bg");
          take(preset, "boxShadow", "selected-preset-shadow");
          take(preset, "outlineColor", "selected-preset-outline");
          const ring = preset && getComputedStyle(preset);
          if (ring) styles.push({ label: "selected-preset-ring", prop: "boxShadow+outline", value: `${ring.boxShadow} | ${ring.outlineColor} | ${ring.borderColor}` });
          const toggle = document.querySelector("[role=switch][aria-checked=true]");
          take(toggle, "backgroundColor", "toggle-on-bg");
          const sliderFill = document.querySelector("[role=slider]") && document.querySelector(".bg-brand-solid");
          // already captured brand-solid
          const header = document.querySelector("header");
          take(header, "backgroundColor", "header-bg");
          take(header, "color", "header-fg");
          // CSS variables actually used for brand solid / focus
          const root = getComputedStyle(document.documentElement);
          styles.push({ label: "var-bg-brand-solid", prop: "var", value: root.getPropertyValue("--color-bg-brand-solid") });
          styles.push({ label: "var-focus-ring", prop: "var", value: root.getPropertyValue("--color-focus-ring") });
          styles.push({ label: "var-border-brand", prop: "var", value: root.getPropertyValue("--color-border-brand") });
          styles.push({ label: "var-brand-600", prop: "var", value: root.getPropertyValue("--color-brand-600") });
          const violet = document.querySelector("[data-testid=gradient-preset][data-gradient=violet]");
          return { styles, hasViolet: !!violet, dark: document.documentElement.classList.contains("dark-mode") };
        });

        ok(colors.dark === (mode === "dark"), `${tag} theme class matches ${mode}`, `dark=${colors.dark}`);
        ok(colors.hasViolet, `${tag} Violet content palette is still in the picker`);

        const sectionOrder = await pg.evaluate(() => [...document.querySelectorAll("[data-testid=controls] h3")].map((e) => e.textContent.trim()));
        const presetIdx = sectionOrder.indexOf("Preset");
        const colorIdx = sectionOrder.indexOf("Color");
        ok(presetIdx === 0 && colorIdx === 1 && colorIdx < sectionOrder.indexOf("Shape"), `${tag} order is presets, then color, then other parameters`, JSON.stringify(sectionOrder));

        // Motion presets must not overwrite the colour picker
        await pg.locator("[data-testid=gradient-preset][data-gradient=sunset]").click();
        await pg.waitForTimeout(250);
        const readColors = () => pg.evaluate(() => {
          const canvas = document.querySelector("[data-testid=main-preview]");
          const cfg = canvas && JSON.parse(canvas.getAttribute("data-config") || "null");
          return { colors: cfg && cfg.colors, colorOff: cfg && cfg.colorOff, colorBg: cfg && cfg.colorBg, colorMap: cfg && cfg.colorMap, art: cfg && cfg.art, rhythm: cfg && cfg.rhythm };
        });
        const afterSunset = await readColors();
        ok(JSON.stringify(afterSunset.colors) === JSON.stringify(["#ff5a1f", "#ff9d3d", "#ffe3b3"]) && afterSunset.colorOff === "#553426", `${tag} Sunset applied colours and matched off`, JSON.stringify(afterSunset));
        await pg.locator("[data-testid=thumb-Equalizer]").click();
        await pg.waitForTimeout(350);
        const afterEq = await readColors();
        ok(afterEq.art === "bars" && afterEq.rhythm === "meter", `${tag} Equalizer applied motion only`, JSON.stringify(afterEq));
        ok(JSON.stringify(afterEq.colors) === JSON.stringify(afterSunset.colors) && afterEq.colorOff === afterSunset.colorOff && afterEq.colorBg === afterSunset.colorBg, `${tag} Equalizer kept the Sunset palette`, JSON.stringify(afterEq));
        await pg.locator("[data-testid=thumb-Orbit]").click();
        await pg.waitForTimeout(350);
        const afterOrbit = await readColors();
        ok(afterOrbit.art === "ring" && afterOrbit.rhythm === "orbit", `${tag} Orbit applied motion only`, JSON.stringify(afterOrbit));
        ok(JSON.stringify(afterOrbit.colors) === JSON.stringify(afterSunset.colors) && afterOrbit.colorOff === afterSunset.colorOff && afterOrbit.colorBg === afterSunset.colorBg, `${tag} Orbit kept the Sunset palette`, JSON.stringify(afterOrbit));
        await pg.locator("[data-testid=gradient-preset][data-gradient=voltage]").click();
        await pg.waitForTimeout(250);
        await pg.locator("[data-testid=thumb-Rain]").click();
        await pg.waitForTimeout(350);
        const afterRain = await readColors();
        ok(afterRain.art === "grid" && JSON.stringify(afterRain.colors) === JSON.stringify(["#3b82f6", "#c8ff00"]) && afterRain.colorOff === "#3d4e63", `${tag} Rain kept the Voltage palette and off colour`, JSON.stringify(afterRain));

        const interesting = colors.styles.filter((s) => /bg-brand-solid|toggle-on|selected-tab-bg|var-/.test(s.label));
        for (const s of interesting) {
          const val = (s.value || "").trim();
          if (!val) continue;
          const purple = isPurpleHue(val);
          ok(!purple, `${tag} ${s.label} is not purple`, val);
          if (/rgb/.test(val)) ok(isGray(val), `${tag} ${s.label} is monochrome`, val);
        }

        // contrast: solid fill vs on-brand text should be dark-vs-light
        const solid = colors.styles.find((s) => s.label === "bg-brand-solid-0" || s.label === "toggle-on-bg");
        if (solid && /rgb/.test(solid.value)) {
          const m = solid.value.match(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i);
          const lum = (c) => { const x = c / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
          const L = 0.2126 * lum(+m[1]) + 0.7152 * lum(+m[2]) + 0.0722 * lum(+m[3]);
          if (mode === "light") ok(L < 0.2, `${tag} light-mode solid control is dark (black)`, solid.value + " L=" + L.toFixed(3));
          else ok(L > 0.7, `${tag} dark-mode solid control is light (white)`, solid.value + " L=" + L.toFixed(3));
        }

        ok(errs.length === 0, `${tag} no page errors`, errs.join("|"));
        await b.close();
      }
    }
  }
  process.exit(fails ? 1 : 0);
})();

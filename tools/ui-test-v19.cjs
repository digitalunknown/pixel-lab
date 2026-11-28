// v1.9: square preview, size button shows value, color presets as named tiles,
// off + glow in Color, theme toggle cycles and persists.
const pw = require("playwright-core");
const url = process.argv[2];
let fails = 0;
const ok = (c, m, x = "") => { console.log((c ? "PASS " : "FAIL ") + m, x); if (!c) fails++; };
const NAMES = ["Neutral", "Voltage", "Safety", "Violet", "Sunset", "Ocean", "Mint", "Magma", "Aurora"];

const themeState = async (pg) => pg.evaluate(() => ({
  dark: document.documentElement.classList.contains("dark-mode"),
  stored: localStorage.getItem("ui-theme"),
  current: document.querySelector("[data-testid=theme-toggle]")?.getAttribute("data-theme-current"),
}));

(async () => {
  for (const engine of ["chromium", "webkit"]) {
    for (const [profile, viewport] of [["desktop", { width: 1400, height: 1000 }], ["mobile", { width: 390, height: 844 }]]) {
      const b = await pw[engine].launch();
      const ctxOpts = profile === "mobile"
        ? { viewport, deviceScaleFactor: 3, isMobile: true, hasTouch: true }
        : { viewport, deviceScaleFactor: 2 };
      const pg = await (await b.newContext(ctxOpts)).newPage();
      const errs = [];
      pg.on("pageerror", (e) => errs.push(String(e)));
      await pg.addInitScript(() => { localStorage.clear(); localStorage.setItem("ui-theme", "dark"); });
      await pg.goto(url);
      await pg.waitForTimeout(700);
      const tag = `[${engine}/${profile}]`;

      const layout = await pg.evaluate(() => {
        const canvas = document.querySelector("[data-testid=canvas]");
        const r = canvas.getBoundingClientRect();
        const sizeBtn = document.querySelector("[data-testid=size-control]");
        const colorSection = document.querySelector("[data-section=Color]");
        const off = document.querySelector("[data-testid=color-off]");
        const glow = document.querySelector("[data-testid=color-glow]");
        const inColor = (el) => !!(colorSection && el && colorSection.contains(el));
        const colorPresets = [...document.querySelectorAll("[data-testid=gradient-preset]")].map((el) => ({
          id: el.getAttribute("data-gradient"),
          name: el.getAttribute("aria-label"),
          text: (el.innerText || "").trim(),
          hasThumb: !!el.querySelector("img, canvas, svg"),
        }));
        const motion = document.querySelector("[data-testid=thumb-Orbit], [data-testid=thumb-Equalizer]");
        return {
          w: r.width, h: r.height, ratio: r.width / (r.height || 1),
          sizeText: (sizeBtn && (sizeBtn.innerText || sizeBtn.textContent) || "").trim(),
          sizeValue: sizeBtn && sizeBtn.getAttribute("data-value"),
          offInColor: inColor(off),
          glowInColor: inColor(glow),
          offInShape: !!document.querySelector("[data-section=Shape]")?.contains(off),
          glowInShape: !!document.querySelector("[data-section=Shape]")?.contains(glow),
          glowInDots: !!document.querySelector("[data-section=Dots]")?.contains(glow),
          colorPresets,
          motionHasLabel: !!(motion && /Orbit|Equalizer/.test(motion.innerText || "")),
        };
      });
      ok(Math.abs(layout.w - layout.h) <= 2 && layout.ratio > 0.97 && layout.ratio < 1.03, `${tag} preview window is a perfect square`, JSON.stringify({ w: +layout.w.toFixed(2), h: +layout.h.toFixed(2), ratio: +layout.ratio.toFixed(4) }));
      ok(layout.sizeText.includes("24px") && layout.sizeValue === "24", `${tag} size button shows the selected value`, JSON.stringify({ text: layout.sizeText, value: layout.sizeValue }));
      ok(layout.offInColor && layout.glowInColor && !layout.offInShape && !layout.glowInShape && !layout.glowInDots, `${tag} off color and glow are in the Color section`);
      ok(layout.colorPresets.length === NAMES.length && NAMES.every((n) => layout.colorPresets.some((p) => p.name === n && p.text.includes(n) && p.hasThumb)), `${tag} color presets are named tiles with a preview`, JSON.stringify(layout.colorPresets));
      ok(layout.motionHasLabel, `${tag} motion presets still show a name under the preview`);

      await pg.click("[data-testid=size-control]");
      await pg.waitForTimeout(200);
      await pg.getByRole("menuitemradio").filter({ hasText: "48px" }).first().click();
      await pg.waitForTimeout(300);
      const afterSize = await pg.evaluate(() => {
        const btn = document.querySelector("[data-testid=size-control]");
        const canvas = document.querySelector("[data-testid=canvas]");
        const r = canvas.getBoundingClientRect();
        return { text: (btn.innerText || "").trim(), value: btn.getAttribute("data-value"), size: canvas.getAttribute("data-size"), w: r.width, h: r.height };
      });
      ok(afterSize.text.includes("48px") && afterSize.value === "48" && afterSize.size === "48", `${tag} size button updates to 48px`, JSON.stringify(afterSize));
      ok(Math.abs(afterSize.w - afterSize.h) <= 2, `${tag} preview stays square after resizing`, JSON.stringify({ w: afterSize.w, h: afterSize.h }));

      // Theme cycle: dark -> light -> dark -> light -> dark, then persist across reload
      const start = await themeState(pg);
      ok(start.dark && start.stored === "dark" && start.current === "dark", `${tag} starts in dark`, JSON.stringify(start));

      const cycle = [];
      for (const expect of ["light", "dark", "light", "dark"]) {
        await pg.click("[data-testid=theme-toggle]");
        await pg.waitForTimeout(250);
        const st = await themeState(pg);
        cycle.push(st);
        ok(st.current === expect && st.stored === expect && st.dark === (expect === "dark"), `${tag} toggled to ${expect}`, JSON.stringify(st));
      }

      await pg.reload({ waitUntil: "networkidle" });
      await pg.waitForTimeout(500);
      const afterReload = await themeState(pg);
      ok(afterReload.dark && afterReload.stored === "dark" && afterReload.current === "dark", `${tag} dark persists after reload`, JSON.stringify(afterReload));

      ok(errs.length === 0, `${tag} no page errors`, errs.join("|"));
      await b.close();
    }
  }
  process.exit(fails ? 1 : 0);
})();

// v1.6: Equalizer uses meter rhythm; color presets apply to the picker. (v1.9: presets are named tiles, not circles.)
const pw = require("playwright-core");
const url = process.argv[2];
let fails = 0;
const ok = (c, m, x = "") => { console.log((c ? "PASS " : "FAIL ") + m, x); if (!c) fails++; };
const NAMES = ["Neutral", "Voltage", "Safety", "Violet", "Sunset", "Ocean", "Mint", "Magma", "Aurora"];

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
      await pg.goto(url);
      await pg.waitForTimeout(600);
      const tag = `[${engine}/${profile}]`;

      await pg.locator("[data-testid=thumb-Equalizer]").click();
      await pg.waitForTimeout(400);
      const afterEq = await pg.evaluate(() => {
        const canvas = document.querySelector("[data-testid=main-preview]");
        const cfg = canvas && canvas.getAttribute("data-config");
        let parsed = null;
        try { parsed = cfg ? JSON.parse(cfg) : null; } catch {}
        return { rhythm: parsed && parsed.rhythm, art: parsed && parsed.art, colors: parsed && parsed.colors };
      });
      ok(afterEq.rhythm === "meter" && afterEq.art === "bars", `${tag} Equalizer is bars+meter`, JSON.stringify(afterEq));

      const presets = await pg.evaluate(() => {
        const btns = [...document.querySelectorAll("[data-testid=gradient-preset]")];
        return btns.map((el) => {
          const r = el.getBoundingClientRect();
          return {
            id: el.getAttribute("data-gradient"),
            name: el.getAttribute("aria-label"),
            text: (el.innerText || "").trim(),
            hasThumb: !!el.querySelector("img, canvas, svg"),
            w: r.width,
            h: r.height,
          };
        });
      });
      ok(presets.length === NAMES.length, `${tag} ${NAMES.length} gradient presets`, String(presets.length));
      ok(NAMES.every((n) => presets.some((p) => p.name === n)), `${tag} preset names`, presets.map((p) => p.name).join(","));
      ok(presets.every((s) => s.text.includes(s.name) && s.hasThumb), `${tag} color presets are named tiles with a preview`, JSON.stringify(presets));

      await pg.locator("[data-testid=gradient-preset][data-gradient=sunset]").click();
      await pg.waitForTimeout(300);
      const afterGrad = await pg.evaluate(() => {
        const canvas = document.querySelector("[data-testid=main-preview]");
        const cfg = canvas && JSON.parse(canvas.getAttribute("data-config") || "null");
        const pressed = [...document.querySelectorAll("[data-testid=gradient-preset]")].filter((e) => e.getAttribute("aria-pressed") === "true").map((e) => e.getAttribute("data-gradient"));
        const rows = document.querySelectorAll("[data-testid=palette-row]").length;
        return { colors: cfg && cfg.colors, pressed, rows, colorMap: cfg && cfg.colorMap };
      });
      ok(JSON.stringify(afterGrad.colors) === JSON.stringify(["#ff5a1f", "#ff9d3d", "#ffe3b3"]), `${tag} Sunset applies 3 colors`, JSON.stringify(afterGrad));
      ok(afterGrad.pressed[0] === "sunset" && afterGrad.rows === 3, `${tag} Sunset is selected and the picker shows 3 swatches`);

      ok(errs.length === 0, `${tag} no page errors`, errs.join("|"));
      await b.close();
    }
  }
  process.exit(fails ? 1 : 0);
})();

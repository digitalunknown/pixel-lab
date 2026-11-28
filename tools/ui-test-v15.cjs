// v1.5 layout: toolbar icon menus, true-size preview, no inset/context, circular swatches, section order.
const pw = require("playwright-core");
const url = process.argv[2];
let fails = 0;
const ok = (c, m, x = "") => { console.log((c ? "PASS " : "FAIL ") + m, x); if (!c) fails++; };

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
      await pg.waitForTimeout(800);
      const tag = `[${engine}/${profile}]`;

      const info = await pg.evaluate(() => {
        const order = [...document.querySelectorAll("[data-testid=stage], [data-testid=controls], [data-testid=export], [data-testid=library]")].map((e) => e.getAttribute("data-testid"));
        const swatches = [...document.querySelectorAll("[data-testid=swatch]")].map((el) => {
          const r = el.getBoundingClientRect();
          const cs = getComputedStyle(el);
          return { w: r.width, h: r.height, br: cs.borderRadius, ratio: r.width / (r.height || 1) };
        });
        const canvas = document.querySelector("[data-testid=canvas]");
        const main = document.querySelector("[data-testid=main-preview]");
        const toolbar = document.querySelector("[data-testid=toolbar]");
        return {
          order,
          swatches,
          size: canvas && canvas.getAttribute("data-size"),
          mainW: main && main.getBoundingClientRect().width,
          hasActual: !!document.querySelector("[data-testid=actual-size]"),
          hasContext: !!document.querySelector("[data-testid=context]"),
          hasLabel: !!document.querySelector("[data-testid=canvas-label]"),
          hasZoom: !![...document.querySelectorAll("button,[role=radio]")].find((e) => /^(1×|2×|4×|8×|Fit)$/.test(e.textContent.trim())),
          hasSizeSlider: !!document.querySelector("[data-testid=size-control] [role=slider]"),
          saveInToolbar: !!(toolbar && toolbar.querySelector("[data-testid=save-button]")),
          sizeInToolbar: !!(toolbar && toolbar.querySelector("[data-testid=size-control]")),
          surfaceInToolbar: !!(toolbar && toolbar.querySelector("[data-testid=surface-control]")),
        };
      });

      ok(info.order[0] === "stage" && info.order[1] === "controls" && info.order[2] === "export", `${tag} order is preview, then controls (presets+params), then export`, JSON.stringify(info.order));
      ok(!info.hasActual && !info.hasContext && !info.hasLabel && !info.hasZoom && !info.hasSizeSlider, `${tag} removed canvas-size chrome, actual-size inset, in-context, zoom`);
      ok(info.saveInToolbar && info.sizeInToolbar && info.surfaceInToolbar, `${tag} size, background and save are icon buttons in the toolbar`);
      ok(info.size === "24" && Math.abs(info.mainW - 24) / 24 <= 0.08, `${tag} default preview is the selected 24px size`, JSON.stringify({ size: info.size, w: info.mainW }));
      ok(info.swatches.length >= 1 && info.swatches.every((s) => Math.abs(s.w - s.h) <= 1 && s.ratio > 0.95 && s.ratio < 1.05 && (parseFloat(s.br) >= s.w / 2 - 1 || s.br.includes("%") || s.br === "9999px")), `${tag} color swatches are perfect circles`, JSON.stringify(info.swatches));

      // size dropdown changes the preview
      await pg.click("[data-testid=size-control]");
      await pg.waitForTimeout(200);
      await pg.getByRole("menuitemradio").filter({ hasText: "48px" }).first().click();
      await pg.waitForTimeout(350);
      const after = await pg.evaluate(() => {
        const main = document.querySelector("[data-testid=main-preview]");
        const exp = [...document.querySelectorAll("[data-testid=export] input[type=number]")][0];
        return { w: main.getBoundingClientRect().width, size: document.querySelector("[data-testid=canvas]").getAttribute("data-size"), exp: exp && exp.value };
      });
      ok(after.size === "48" && after.exp === "48" && Math.abs(after.w - 48) / 48 <= 0.08, `${tag} picking 48px resizes the preview and export`, JSON.stringify(after));

      // background dropdown still works (class changes)
      const beforeBg = await pg.locator("[data-testid=canvas]").getAttribute("class");
      await pg.click("[data-testid=surface-control]");
      await pg.waitForTimeout(200);
      await pg.getByRole("menuitemradio").filter({ hasText: "Light" }).first().click();
      await pg.waitForTimeout(200);
      const afterBg = await pg.locator("[data-testid=canvas]").getAttribute("class");
      ok(beforeBg !== afterBg && /bg-white|bg-\[#fff/.test(afterBg), `${tag} background dropdown switches the canvas surface`);

      ok(errs.length === 0, `${tag} no page errors`, errs.join("|"));
      await b.close();
    }
  }
  process.exit(fails ? 1 : 0);
})();

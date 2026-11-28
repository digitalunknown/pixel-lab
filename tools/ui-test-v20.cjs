// v2.0: shared grid density, background off by default, Size menu includes 96/128/256.
const pw = require("playwright-core");
const url = process.argv[2];
let fails = 0;
const ok = (c, m, x = "") => { console.log((c ? "PASS " : "FAIL ") + m, x); if (!c) fails++; };
const close = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;
const SIZES = [16, 24, 32, 48, 64, 96, 128, 256];

const pitchOf = (cfg, size = cfg.size) => {
  const cell = cfg.dotSize + cfg.gap;
  const reach = cfg.glow * cfg.dotSize * 1.15;
  const padCells = Math.max(cfg.padding, Math.ceil((reach / cell) * 2) / 2);
  const cellsX = cfg.cols + padCells * 2;
  return { pitch: size / cellsX, fill: cfg.dotSize / cell, cellsX, cell, cols: cfg.cols, rows: cfg.rows, dotSize: cfg.dotSize, gap: cfg.gap, padding: cfg.padding, size, bg: cfg.bg };
};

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
      await pg.addInitScript(() => localStorage.clear());
      await pg.goto(url);
      await pg.waitForTimeout(700);
      const tag = `[${engine}/${profile}]`;

      const title = await pg.title();
      ok(/^Pixel Lab\b/.test(title), `${tag} document title is Pixel Lab`, title);
      const h1 = ((await pg.locator("[data-testid=app-title]").textContent()) || "").trim();
      ok(h1 === "Pixel Lab", `${tag} header title is Pixel Lab`, h1);
      const logo = await pg.evaluate(() => {
        const el = document.querySelector("[data-testid=app-logo]");
        const img = el && el.querySelector("img");
        const src = (img && img.getAttribute("src")) || "";
        let svg = "";
        const m = src.match(/^data:image\/svg\+xml(?:;charset=[^,]+)?;base64,(.+)$/) || src.match(/^data:image\/svg\+xml,(.+)$/);
        if (m) {
          try { svg = src.includes(";base64,") ? atob(m[1]) : decodeURIComponent(m[1]); } catch { svg = ""; }
        }
        const body = (svg.split("</style>")[1] || svg);
        return { bg: el && el.getAttribute("data-bg"), off: el && el.getAttribute("data-off"), hasBgRect: /<rect[^>]*fill="#0b0b10"/.test(body) };
      });
      ok(logo.bg === "off" && logo.off === "hidden" && !logo.hasBgRect, `${tag} logo has no background and no off pixels`, JSON.stringify(logo));
      const fav = await pg.evaluate(async () => {
        const href = document.querySelector("link[rel~=icon]") && document.querySelector("link[rel~=icon]").getAttribute("href");
        if (!href) return "";
        const res = await fetch(href);
        return await res.text();
      });
      ok(!/#0b0b10/.test(fav) && /prefers-color-scheme/.test(fav) && /<circle/.test(fav), `${tag} favicon is transparent dots that follow color scheme`);

      const read = async () => pg.evaluate(() => {
        const canvas = document.querySelector("[data-testid=main-preview]");
        const host = document.querySelector("[data-testid=main-preview-host]");
        const well = document.querySelector("[data-testid=preview-well]");
        const stage = document.querySelector("[data-testid=canvas]");
        const cfg = canvas && JSON.parse(canvas.getAttribute("data-config") || "null");
        const tab = document.querySelector("[role=tab][aria-selected=true], [role=tab][data-selected=true]");
        const exp = [...document.querySelectorAll("[data-testid=export] input[type=number]")][0];
        const r = host && host.getBoundingClientRect();
        const w = well && well.getBoundingClientRect();
        return {
          cfg,
          tab: (tab && tab.textContent || "").trim(),
          exp: exp && exp.value,
          hostW: r && r.width,
          hostH: r && r.height,
          wellW: w && w.width,
          wellH: w && w.height,
          dataSize: stage && stage.getAttribute("data-size"),
          dataPx: canvas && canvas.getAttribute("data-px"),
        };
      });

      const byTab = {};
      for (const name of ["Loaders", "Icons", "Patterns"]) {
        await pg.getByRole("tab", { name }).click();
        await pg.waitForTimeout(400);
        const st = await read();
        ok(!!st.cfg, `${tag} ${name} has a preview config`);
        const d = pitchOf(st.cfg);
        byTab[name] = { tab: st.tab, kind: st.cfg.kind, ...d };
        ok(st.cfg.cols === 9 && st.cfg.dotSize === 6 && st.cfg.gap === 2 && st.cfg.padding === 1, `${tag} ${name} default uses the shared 9×9 density`, JSON.stringify(d));
        ok(st.cfg.bg === false, `${tag} ${name} background is off by default`);
      }

      const p0 = byTab.Loaders.pitch;
      ok(close(byTab.Icons.pitch, p0) && close(byTab.Patterns.pitch, p0), `${tag} screen pitch matches across the three tabs at 24px`, JSON.stringify(byTab));
      ok(close(byTab.Icons.fill, byTab.Loaders.fill) && close(byTab.Patterns.fill, byTab.Loaders.fill), `${tag} dot-to-gap fill matches across tabs`, JSON.stringify({ l: byTab.Loaders.fill, i: byTab.Icons.fill, p: byTab.Patterns.fill }));

      // Preset tiles (motion + color) are transparent when content bg is off
      const thumbs = await pg.evaluate(() => {
        const decode = (img) => {
          const src = img && img.getAttribute("src") || "";
          const m = src.match(/^data:image\/svg\+xml(?:;charset=[^,]+)?;base64,(.+)$/) || src.match(/^data:image\/svg\+xml,(.+)$/);
          if (!m) return src.startsWith("data:image/svg") ? decodeURIComponent(src.slice(src.indexOf(",") + 1)) : "";
          if (src.includes(";base64,")) {
            try { return atob(m[1]); } catch { return ""; }
          }
          return decodeURIComponent(m[1]);
        };
        const items = [...document.querySelectorAll("[data-testid^=thumb-], [data-testid=gradient-preset]")].map((el) => {
          const img = el.querySelector("img");
          const svg = decode(img);
          const body = (svg.split("</style>")[1] || svg);
          return {
            id: el.getAttribute("data-testid"),
            bg: el.getAttribute("data-bg"),
            hasColorBg: body.includes('fill="#0b0b10"') || body.includes("fill=\"#0b0b10\""),
            hasBgRect: /<rect[^>]*(?:width|height)[^>]*fill="#0b0b10"/.test(body) || body.includes('fill="#0b0b10"'),
          };
        });
        return items;
      });
      ok(thumbs.length > 0 && thumbs.every((t) => t.bg === "off"), `${tag} preset tiles are marked bg off`, JSON.stringify(thumbs.slice(0, 3).concat({ n: thumbs.length })));
      ok(thumbs.every((t) => !t.hasColorBg && !t.hasBgRect), `${tag} preset tiles have no baked background when bg is off`, JSON.stringify(thumbs.filter((t) => t.hasColorBg || t.hasBgRect).slice(0, 5)));

      // Neutral color preset must not turn the background on
      await pg.getByRole("tab", { name: "Loaders" }).click();
      await pg.waitForTimeout(200);
      await pg.locator("[data-testid=gradient-preset][data-gradient=sunset]").click();
      await pg.waitForTimeout(250);
      const afterSunset = await read();
      ok(afterSunset.cfg.bg === false && JSON.stringify(afterSunset.cfg.colors) === JSON.stringify(["#ff5a1f", "#ff9d3d", "#ffe3b3"]), `${tag} Sunset does not turn the background on`, JSON.stringify({ bg: afterSunset.cfg.bg, colors: afterSunset.cfg.colors }));
      await pg.locator("[data-testid=gradient-preset][data-gradient=neutral]").click();
      await pg.waitForTimeout(250);
      const afterNeutral = await read();
      ok(afterNeutral.cfg.bg === false && afterNeutral.cfg.colors[0] === "#ffffff" && afterNeutral.cfg.colorOff === "#4a4a4a", `${tag} Neutral reset leaves background off`, JSON.stringify({ bg: afterNeutral.cfg.bg, colors: afterNeutral.cfg.colors, off: afterNeutral.cfg.colorOff }));

      // Background is a swatch row with None selected by default (no on/off toggle).
      const bgUi = await pg.evaluate(() => {
        const color = document.querySelector("[data-section=Color]");
        const swatches = [...document.querySelectorAll("[data-testid=bg-swatch]")].map((el) => ({
          id: el.getAttribute("data-bg"),
          pressed: el.getAttribute("aria-pressed") === "true",
          label: el.getAttribute("aria-label"),
        }));
        const toggle = [...(color ? color.querySelectorAll("input[role=switch]") : [])].some((el) => /background/i.test((el.closest("label") || {}).innerText || ""));
        return { swatches, toggle };
      });
      ok(bgUi.swatches.some((s) => s.id === "none") && bgUi.swatches.some((s) => s.id === "black") && bgUi.swatches.some((s) => s.id === "white"), `${tag} background swatches include None, Black and White`, JSON.stringify(bgUi.swatches));
      ok(bgUi.swatches.find((s) => s.id === "none")?.pressed && !bgUi.toggle, `${tag} None is selected by default and the bg toggle is gone`, JSON.stringify(bgUi));

      await pg.locator("[data-testid=bg-swatch][data-bg=black]").click();
      await pg.waitForTimeout(250);
      await pg.locator("[data-testid=gradient-preset][data-gradient=voltage]").click();
      await pg.waitForTimeout(250);
      const afterOn = await read();
      ok(afterOn.cfg.bg === true && afterOn.cfg.colorBg === "#000000" && JSON.stringify(afterOn.cfg.colors) === JSON.stringify(["#3b82f6", "#c8ff00"]), `${tag} Black swatch turns bg on and color presets keep it`, JSON.stringify({ bg: afterOn.cfg.bg, colorBg: afterOn.cfg.colorBg, colors: afterOn.cfg.colors }));
      const thumbsOn = await pg.evaluate(() => [...document.querySelectorAll("[data-testid^=thumb-], [data-testid=gradient-preset]")].map((el) => el.getAttribute("data-bg")));
      ok(thumbsOn.length > 0 && thumbsOn.every((b) => b === "on"), `${tag} preset tiles pick up the on background`, JSON.stringify({ n: thumbsOn.length, sample: thumbsOn.slice(0, 3) }));

      await pg.locator("[data-testid=bg-swatch][data-bg=none]").click();
      await pg.waitForTimeout(250);
      const afterNone = await read();
      ok(afterNone.cfg.bg === false, `${tag} None turns the background off again`);
      const thumbsOffAgain = await pg.evaluate(() => [...document.querySelectorAll("[data-testid^=thumb-], [data-testid=gradient-preset]")].every((el) => el.getAttribute("data-bg") === "off"));
      ok(thumbsOffAgain, `${tag} preset tiles go back to no baked background when None is selected`);

      // Size menu lists the new levels
      await pg.click("[data-testid=size-control]");
      await pg.waitForTimeout(250);
      const menuSizes = await pg.evaluate(() => [...document.querySelectorAll("[role=menuitemradio]")].map((e) => (e.textContent || "").trim()));
      await pg.keyboard.press("Escape");
      await pg.waitForTimeout(150);
      ok(SIZES.every((s) => menuSizes.includes(`${s}px`)), `${tag} Size menu includes 16–256px`, menuSizes.join(","));

      await pg.click("[data-testid=size-control]");
      await pg.waitForTimeout(200);
      await pg.getByRole("menuitemradio").filter({ hasText: "256px" }).first().click();
      await pg.waitForTimeout(400);
      const at256 = {};
      for (const name of ["Loaders", "Icons", "Patterns"]) {
        await pg.getByRole("tab", { name }).click();
        await pg.waitForTimeout(350);
        const st = await read();
        const d = pitchOf(st.cfg);
        at256[name] = { ...d, hostW: st.hostW, hostH: st.hostH, wellW: st.wellW, wellH: st.wellH, dataSize: st.dataSize, exp: st.exp, dataPx: st.dataPx };
        ok(st.cfg.size === 256 && st.dataSize === "256" && st.exp === "256", `${tag} ${name} size is 256px in preview and export`, JSON.stringify({ size: st.cfg.size, dataSize: st.dataSize, exp: st.exp }));
        ok(st.hostW <= st.wellW + 1 && st.hostH <= st.wellH + 1, `${tag} ${name} 256px preview is capped to the square well`, JSON.stringify({ hostW: st.hostW, hostH: st.hostH, wellW: st.wellW, wellH: st.wellH }));
        // On a well large enough, show at (or within 8% of) 256; otherwise scale down proportionally and stay square-ish.
        const room = Math.min(st.wellW, st.wellH);
        if (room >= 256 * 0.92) {
          ok(Math.abs(st.hostW - 256) / 256 <= 0.08, `${tag} ${name} 256px preview is true-size in a large well`, JSON.stringify({ hostW: st.hostW, room }));
        } else {
          ok(st.hostW <= room + 1 && st.hostW >= room * 0.85, `${tag} ${name} 256px preview fills the well when capped`, JSON.stringify({ hostW: st.hostW, room }));
        }
      }
      ok(close(at256.Loaders.pitch, at256.Icons.pitch) && close(at256.Loaders.pitch, at256.Patterns.pitch) && close(at256.Loaders.pitch, 256 / 11), `${tag} pitch still matches at 256px (256/11)`, JSON.stringify(at256));

      // Export tabs span the full width; Copy is pinned on the code block (no second header copy).
      await pg.locator("[data-testid=export]").scrollIntoViewIfNeeded();
      await pg.waitForTimeout(200);
      const expUi = await pg.evaluate(() => {
        const section = document.querySelector("[data-testid=export]");
        const tabs = [...section.querySelectorAll("[role=tab]")];
        const list = tabs[0] && (tabs[0].closest("[role=tablist]") || tabs[0].parentElement);
        const lr = list.getBoundingClientRect();
        const first = tabs[0].getBoundingClientRect();
        const last = tabs[tabs.length - 1].getBoundingClientRect();
        const widths = tabs.map((t) => Math.round(t.getBoundingClientRect().width));
        const copy = document.querySelector("[data-testid=copy-button]");
        const wrap = document.querySelector("[data-testid=code-wrap]");
        const code = document.querySelector("[data-testid=code]");
        const cr = copy && (copy.closest("div") || copy).getBoundingClientRect();
        const wr = wrap && wrap.getBoundingClientRect();
        const headerCopies = [...section.querySelectorAll("button")].filter((b) => /copy code/i.test(b.textContent || "") && !wrap.contains(b));
        const contrastOf = (el) => {
          if (!el) return null;
          const cs = getComputedStyle(el);
          const toRgb = (css) => {
            const ctx = document.createElement("canvas").getContext("2d");
            ctx.fillStyle = "#000";
            ctx.fillRect(0, 0, 1, 1);
            ctx.fillStyle = css;
            ctx.fillRect(0, 0, 1, 1);
            return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3);
          };
          const lin = (x) => { const t = x / 255; return t <= 0.04045 ? t / 12.92 : ((t + 0.055) / 1.055) ** 2.4; };
          const lum = (rgb) => 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);
          const bg = toRgb(cs.backgroundColor);
          const fg = toRgb(cs.color);
          const L1 = lum(bg), L2 = lum(fg);
          return { bg: cs.backgroundColor, fg: cs.color, ratio: +((Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)).toFixed(2) };
        };
        return {
          labels: tabs.map((t) => (t.textContent || "").trim()),
          gapRight: lr.right - last.right,
          gapLeft: first.left - lr.left,
          widths,
          copyInWrap: !!(wrap && copy && wrap.contains(copy)),
          copyPinned: !!(cr && wr && cr.top - wr.top <= 24 && wr.right - cr.right <= 24),
          headerCopies: headerCopies.length,
          download: contrastOf(document.querySelector("[data-testid=download-button]")),
          copy: contrastOf(copy),
        };
      });
      ok(expUi.labels.length >= 4 && expUi.labels.some((l) => /react/i.test(l)), `${tag} export format tabs are present`, JSON.stringify(expUi.labels));
      ok(expUi.gapRight <= 8 && expUi.gapLeft <= 8, `${tag} export tabs are distributed across the full width`, JSON.stringify({ gapRight: expUi.gapRight, gapLeft: expUi.gapLeft, widths: expUi.widths }));
      ok(expUi.copyInWrap && expUi.copyPinned && expUi.headerCopies === 0, `${tag} Copy sits on the code block, not as a second header button`, JSON.stringify(expUi));
      ok(expUi.download && expUi.download.ratio >= 3, `${tag} Download button has readable contrast`, JSON.stringify(expUi.download));
      ok(expUi.copy && expUi.copy.ratio >= 3, `${tag} Copy button has readable contrast`, JSON.stringify(expUi.copy));

      await pg.locator("[data-testid=copy-button]").click();
      await pg.waitForTimeout(300);
      const copied = await pg.locator("[data-testid=copy-button]").getAttribute("aria-label");
      ok(/copied/i.test(copied || ""), `${tag} Copy button confirms with Copied`, copied);

      // Typing and Corner scan on a square grid
      await pg.getByRole("tab", { name: "Loaders" }).click();
      await pg.waitForTimeout(250);
      await pg.getByRole("button", { name: "Typing" }).click();
      await pg.waitForTimeout(250);
      const typ = await read();
      ok(typ.cfg && typ.cfg.cols === typ.cfg.rows && typ.cfg.cols === 9 && typ.cfg.art === "row", `${tag} Typing sits on a square 9×9 grid`, typ.cfg && JSON.stringify({ cols: typ.cfg.cols, rows: typ.cfg.rows, art: typ.cfg.art }));
      await pg.getByRole("button", { name: "Corner scan" }).click();
      await pg.waitForTimeout(250);
      const cs = await read();
      ok(cs.cfg && cs.cfg.art === "frame" && cs.cfg.rhythm === "scan" && cs.cfg.direction === "cw" && cs.cfg.cols === cs.cfg.rows, `${tag} Corner scan is a clockwise square loop`, cs.cfg && JSON.stringify({ art: cs.cfg.art, rhythm: cs.cfg.rhythm, direction: cs.cfg.direction, cols: cs.cfg.cols, rows: cs.cfg.rows }));

      // Dirty params persist across preset clicks; Reset to defaults restores the current preset.
      await pg.getByRole("button", { name: "Orbit" }).click();
      await pg.waitForTimeout(250);
      const dur = pg.locator("[data-testid=slider-loop-duration] input[type=range]");
      await dur.scrollIntoViewIfNeeded({ timeout: 8000 });
      await dur.focus();
      await pg.keyboard.press("End");
      await pg.waitForTimeout(200);
      await pg.locator("[data-testid=pick-dot-shape] button").scrollIntoViewIfNeeded();
      await pg.locator("[data-testid=pick-dot-shape] button").click();
      await pg.getByRole("option", { name: "Square" }).click();
      await pg.waitForTimeout(250);
      const before = await read();
      ok(before.cfg && before.cfg.duration >= 5.5 && before.cfg.dotShape === "square", `${tag} duration and square shape were set`, before.cfg && JSON.stringify({ duration: before.cfg.duration, shape: before.cfg.dotShape }));
      await pg.getByRole("button", { name: "Equalizer" }).click();
      await pg.waitForTimeout(300);
      const kept = await read();
      ok(kept.cfg && kept.cfg.art === "bars" && kept.cfg.rhythm === "meter" && kept.cfg.duration === before.cfg.duration && kept.cfg.dotShape === "square", `${tag} Equalizer keeps dirty duration and shape`, kept.cfg && JSON.stringify({ art: kept.cfg.art, duration: kept.cfg.duration, shape: kept.cfg.dotShape, rhythm: kept.cfg.rhythm }));
      const resetBtn = pg.locator("[data-testid=reset-button]");
      const resetLabel = (await resetBtn.getAttribute("aria-label")) || "";
      ok(/reset to defaults/i.test(resetLabel), `${tag} reset button is labelled Reset to defaults`, resetLabel);
      await resetBtn.click();
      await pg.waitForTimeout(300);
      const after = await read();
      ok(after.cfg && after.cfg.art === "bars" && after.cfg.duration === 1.6 && after.cfg.dotShape === "rounded" && after.cfg.colors[0] === "#ffffff" && after.cfg.colorOff === "#4a4a4a" && after.cfg.bg === false && after.cfg.size === 24, `${tag} Reset to defaults restores Equalizer + Neutral + bg none`, after.cfg && JSON.stringify({ duration: after.cfg.duration, shape: after.cfg.dotShape, colors: after.cfg.colors, off: after.cfg.colorOff, bg: after.cfg.bg, size: after.cfg.size }));

      // Fly out is Icons-only and shows Up/Down/Left/Right
      await pg.locator("[data-testid=pick-rhythm] button").click();
      await pg.waitForTimeout(200);
      const loaderRhythms = await pg.evaluate(() => [...document.querySelectorAll("[role=option]")].map((e) => (e.textContent || "").trim()));
      await pg.keyboard.press("Escape");
      await pg.waitForTimeout(150);
      ok(!loaderRhythms.some((l) => /fly out/i.test(l)), `${tag} Fly out is not in the Loaders rhythm list`, loaderRhythms.join(", "));
      await pg.getByRole("tab", { name: "Icons" }).click();
      await pg.waitForTimeout(300);
      await pg.locator("[data-testid=pick-rhythm] button").scrollIntoViewIfNeeded();
      await pg.locator("[data-testid=pick-rhythm] button").click();
      await pg.waitForTimeout(200);
      const iconRhythms = await pg.evaluate(() => [...document.querySelectorAll("[role=option]")].map((e) => (e.textContent || "").trim()));
      ok(iconRhythms.some((l) => /fly out/i.test(l)), `${tag} Fly out is in the Icons rhythm list`, iconRhythms.join(", "));
      await pg.getByRole("option", { name: "Fly out" }).click();
      await pg.waitForTimeout(300);
      const fly = await read();
      ok(fly.cfg && fly.cfg.rhythm === "flyout" && fly.cfg.kind === "icon", `${tag} Fly out applies on Icons`, fly.cfg && JSON.stringify({ rhythm: fly.cfg.rhythm, kind: fly.cfg.kind, direction: fly.cfg.direction }));
      await pg.locator("[data-testid=pick-direction] button").click();
      await pg.waitForTimeout(200);
      const flyDirs = await pg.evaluate(() => [...document.querySelectorAll("[role=option]")].map((e) => (e.textContent || "").trim()));
      await pg.getByRole("option", { name: "Up" }).click();
      await pg.waitForTimeout(200);
      const flyUp = await read();
      ok(flyDirs.length === 4 && ["Right", "Left", "Down", "Up"].every((d) => flyDirs.includes(d)), `${tag} Fly out direction is Up/Down/Left/Right`, flyDirs.join(", "));
      ok(flyUp.cfg && flyUp.cfg.direction === "up", `${tag} Fly out direction can be set to Up`, flyUp.cfg && flyUp.cfg.direction);

      ok(errs.length === 0, `${tag} no page errors`, errs.join("|"));

      await b.close();
    }
  }
  process.exit(fails ? 1 : 0);
})();

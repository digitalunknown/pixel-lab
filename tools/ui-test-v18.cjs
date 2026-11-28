// v1.8: gradient presets set a matched off colour; Neutral is the default; toggle on-track != knob.
const pw = require("playwright-core");
const url = process.argv[2];
let fails = 0;
const ok = (c, m, x = "") => { console.log((c ? "PASS " : "FAIL ") + m, x); if (!c) fails++; };

const parseRgb = (c) => {
  const m = String(c).match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
  if (m) return [+m[1], +m[2], +m[3]];
  const o = String(c).match(/oklch\(\s*([\d.]+)%?/i);
  if (o) {
    const L = +o[1] > 1 ? +o[1] / 100 : +o[1];
    const v = Math.round(L * 255);
    return [v, v, v];
  }
  if (/^#([0-9a-f]{6})$/i.test(c.trim())) {
    const h = c.trim().slice(1);
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  return null;
};
const lum = (rgb) => {
  const lin = (x) => {
    const t = x / 255;
    return t <= 0.04045 ? t / 12.92 : ((t + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);
};
const contrast = (a, b) => {
  const L1 = lum(a), L2 = lum(b);
  const hi = Math.max(L1, L2), lo = Math.min(L1, L2);
  return (hi + 0.05) / (lo + 0.05);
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
        await pg.addInitScript((m) => { localStorage.clear(); localStorage.setItem("ui-theme", m); }, mode);
        await pg.goto(url);
        await pg.waitForTimeout(700);
        const tag = `[${engine}/${profile}/${mode}]`;

        const start = await pg.evaluate(() => {
          const canvas = document.querySelector("[data-testid=main-preview]");
          const cfg = canvas && JSON.parse(canvas.getAttribute("data-config") || "null");
          const pressed = [...document.querySelectorAll("[data-testid=gradient-preset]")].filter((e) => e.getAttribute("aria-pressed") === "true").map((e) => e.getAttribute("data-gradient"));
          const offs = [...document.querySelectorAll("[data-testid=gradient-preset]")].map((e) => ({ id: e.getAttribute("data-gradient"), off: e.getAttribute("data-off") }));
          return { colors: cfg && cfg.colors, colorOff: cfg && cfg.colorOff, pressed, offs };
        });
        ok(JSON.stringify(start.colors) === JSON.stringify(["#ffffff"]) && start.colorOff === "#4a4a4a", `${tag} default is Neutral white / gray`, JSON.stringify(start));
        ok(start.pressed[0] === "neutral", `${tag} Neutral swatch is selected on load`, JSON.stringify(start.pressed));
        ok(start.offs[0] && start.offs[0].id === "neutral" && start.offs[0].off === "#4a4a4a", `${tag} Neutral is the first swatch`);
        ok(start.offs.every((o) => /^#[0-9a-f]{6}$/i.test(o.off)), `${tag} every colour preset has an off colour`);

        await pg.locator("[data-testid=gradient-preset][data-gradient=sunset]").click();
        await pg.waitForTimeout(300);
        const after = await pg.evaluate(() => {
          const cfg = JSON.parse(document.querySelector("[data-testid=main-preview]").getAttribute("data-config") || "null");
          const rows = document.querySelectorAll("[data-testid=palette-row]").length;
          const offHex = [...document.querySelectorAll("[data-testid=palette] input")].map((i) => i.value);
          return { colors: cfg.colors, colorOff: cfg.colorOff, rows, offHex };
        });
        ok(JSON.stringify(after.colors) === JSON.stringify(["#ff5a1f", "#ff9d3d", "#ffe3b3"]) && after.colorOff === "#553426", `${tag} Sunset sets on colours and a matched off`, JSON.stringify(after));

        // Toggle: React Aria puts role=switch on a hidden checkbox; the track is the first div in the label.
        const tog = await pg.evaluate(() => {
          const toRgb = (css) => {
            const ctx = document.createElement("canvas").getContext("2d");
            ctx.fillStyle = "#000";
            ctx.fillRect(0, 0, 1, 1);
            ctx.fillStyle = css;
            ctx.fillRect(0, 0, 1, 1);
            const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
            return [r, g, b];
          };
          const lin = (x) => { const t = x / 255; return t <= 0.04045 ? t / 12.92 : ((t + 0.055) / 1.055) ** 2.4; };
          const lum = (rgb) => 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);
          const contrast = (a, b) => {
            const L1 = lum(a), L2 = lum(b);
            return (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
          };
          // OKLCH L is roughly Y^(1/3); use it when canvas can't convert the colour.
          const fromOklch = (css) => {
            const m = String(css).match(/oklch\(\s*([\d.]+)%?/i);
            if (!m) return null;
            const L = +m[1] > 1 ? +m[1] / 100 : +m[1];
            const Y = L ** 3;
            return { rgb: null, lum: Y, css };
          };
          const read = (input) => {
            const label = input.closest("label");
            const track = label && label.querySelector(":scope > div");
            const knob = track && track.querySelector("div");
            if (!track || !knob) return null;
            const trackCss = getComputedStyle(track).backgroundColor;
            const knobCss = getComputedStyle(knob).backgroundColor;
            const tr = toRgb(trackCss);
            const kn = toRgb(knobCss);
            const okl = fromOklch(trackCss);
            const ratio = (okl && tr.every((v) => v === 0) && !trackCss.includes("0 0 0"))
              ? (Math.max(okl.lum, lum(kn)) + 0.05) / (Math.min(okl.lum, lum(kn)) + 0.05)
              : contrast(tr, kn);
            return {
              label: (label.innerText || "").trim().split("\n")[0],
              trackClass: track.className.toString(),
              track: trackCss,
              knob: knobCss,
              trackRgb: tr,
              knobRgb: kn,
              ratio: +ratio.toFixed(2),
            };
          };
          const inputs = [...document.querySelectorAll("input[role=switch]")];
          return {
            on: inputs.filter((i) => i.checked).map(read).filter(Boolean),
            off: inputs.filter((i) => !i.checked).map(read).filter(Boolean),
          };
        });
        ok(tog.on.length > 0, `${tag} found an on switch`, JSON.stringify(tog));
        for (const t of tog.on) {
          ok(t.trackClass.includes("bg-toggle-on"), `${tag} ${t.label} on-track uses bg-toggle-on`, t.trackClass);
          const d = Math.max(...[0, 1, 2].map((i) => Math.abs((t.trackRgb[i] || 0) - (t.knobRgb[i] || 0))));
          const different = d >= 40 || (t.ratio >= 2.5);
          ok(different, `${tag} ${t.label} on-track and knob are visually different`, JSON.stringify(t));
          ok(t.ratio >= 2.5, `${tag} ${t.label} on-track/knob contrast is at least 2.5:1`, JSON.stringify(t));
        }
        ok(errs.length === 0, `${tag} no page errors`, errs.join("|"));
        await b.close();
      }
    }
  }
  process.exit(fails ? 1 : 0);
})();

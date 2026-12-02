// v2.37: Chrome lag — no live SVG color-mix/drop-shadow thumbs; retina Preview tile paints.
const pw = require("playwright-core");
const L = require("./lib.cjs");
const url = process.argv[2] || "http://127.0.0.1:4180/";
let failed = 0;
function ok(cond, msg, extra) {
  if (cond) console.log("ok  " + msg);
  else {
    failed++;
    console.log("FAIL " + msg + (extra !== undefined ? "  " + extra : ""));
  }
}

// Exports still use color-mix (unchanged) — only the in-app thumbs dropped live SVG filters.
{
  const cfg = L.applyLoaderPreset(L.LOADER_PRESETS[0]);
  const { svg } = L.renderSvg(cfg, { xmlns: true, size: 96 });
  ok(/color-mix/.test(svg), "SVG export still uses color-mix (visual contract unchanged)");
  ok(/@keyframes/.test(svg), "SVG export still has CSS keyframes");
}

const IPHONE = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
  userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
};

async function inspectThumbs(pg) {
  return pg.evaluate(() => {
    const imgs = [...document.querySelectorAll("img")];
    let svg = 0, png = 0, colorMix = 0, keyframes = 0, dropShadow = 0;
    for (const img of imgs) {
      const s = img.src || "";
      if (s.startsWith("data:image/svg")) {
        svg++;
        let body = "";
        try { body = decodeURIComponent(s.slice(s.indexOf(",") + 1)); } catch {}
        if (/color-mix/.test(body)) colorMix++;
        if (/@keyframes/.test(body)) keyframes++;
        if (/drop-shadow/.test(body)) dropShadow++;
      } else if (s.startsWith("data:image/png") || s.startsWith("blob:")) png++;
    }
    return {
      svg, png, colorMix, keyframes, dropShadow,
      imgs: imgs.length,
      live: document.querySelectorAll("[data-testid=pixel-live], canvas[data-live='1']").length,
      thumbs: document.querySelectorAll("[data-testid^=thumb-], [data-testid^=motion-thumb], [data-testid=gradient-preset]").length,
      main: !!document.querySelector("[data-testid=main-preview]"),
    };
  });
}

(async () => {
  const b = await pw.chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });

  {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: "dark" });
    const pg = await ctx.newPage();
    const errors = [];
    pg.on("pageerror", (e) => errors.push(String(e)));
    await pg.addInitScript(() => { try { localStorage.clear(); } catch {} });
    await pg.goto(url, { waitUntil: "networkidle" });
    await pg.waitForTimeout(800);
    const t = await inspectThumbs(pg);
    ok(t.main, "desktop main preview is present");
    ok(t.thumbs >= 20, "desktop preset / motion / color thumbs render", String(t.thumbs));
    ok(t.svg === 0 && t.colorMix === 0 && t.keyframes === 0 && t.dropShadow === 0, "desktop has no live SVG color-mix / drop-shadow thumbs", JSON.stringify(t));
    ok(t.png >= 20, "still thumbs are raster PNGs", String(t.png));
    ok(t.live >= 1 && t.live <= 3, "only a couple of live thumb canvases (logo + selected motion)", String(t.live));
    ok(await pg.locator("[data-testid=main-preview]").isVisible(), "desktop preview canvas is visible");
    ok(errors.length === 0, "desktop has no page errors", errors.join(" | "));

    await pg.getByRole("tab", { name: "Patterns" }).click();
    await pg.waitForTimeout(400);
    await pg.locator("[data-testid=switch-preview-tile]").click();
    await pg.waitForTimeout(800);
    const tiled = await pg.evaluate(() => {
      const c = document.querySelector("[data-testid=main-preview]");
      const host = document.querySelector("[data-testid=main-preview-host]");
      const r = host.getBoundingClientRect();
      const [pw, ph] = (c.getAttribute("data-px") || "0x0").split("x").map(Number);
      return {
        engine: c.getAttribute("data-engine"),
        tiled: host.getAttribute("data-tiled"),
        capped: c.getAttribute("data-capped"),
        pw, ph,
        w: r.width, h: r.height,
      };
    });
    ok(tiled.tiled === "on", "Preview tile is on", JSON.stringify(tiled));
    ok(tiled.engine === "worker", "retina tiled preview stays on the worker (not a main-thread 2k canvas)", tiled.engine);
    ok(tiled.pw <= 2047 && tiled.ph <= 2047, "OffscreenCanvas sides stay under Chrome's 2048 blank-composite limit", `${tiled.pw}x${tiled.ph}`);
    ok(tiled.w > 800 && tiled.h > 400, "tiled well is a large desktop field", `${tiled.w}x${tiled.h}`);
    const crop = await pg.locator("[data-testid=preview-frame]").screenshot();
    // PNG max channel via a tiny parse: look at uncompressed-ish by decoding in the page
    const bright = await pg.evaluate(async (b64) => {
      const img = new Image();
      img.src = "data:image/png;base64," + b64;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = img.width; c.height = img.height;
      const ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, c.width, c.height).data;
      let max = 0, sum = 0;
      for (let i = 0; i < data.length; i += 4) {
        const v = Math.max(data[i], data[i+1], data[i+2]);
        if (v > max) max = v;
        sum += data[i] + data[i+1] + data[i+2];
      }
      return { max, mean: sum / (data.length / 4 * 3), w: img.width, h: img.height };
    }, crop.toString("base64"));
    ok(bright.max > 80, "retina tiled preview actually paints (not a blank field)", JSON.stringify(bright));
    await ctx.close();
  }

  {
    const ctx = await b.newContext({ ...IPHONE, colorScheme: "dark" });
    const pg = await ctx.newPage();
    const errors = [];
    pg.on("pageerror", (e) => errors.push(String(e)));
    await pg.addInitScript(() => { try { localStorage.clear(); } catch {} });
    await pg.goto(url, { waitUntil: "networkidle" });
    await pg.waitForTimeout(800);
    const t = await inspectThumbs(pg);
    ok(t.svg === 0 && t.colorMix === 0, "mobile has no live SVG color-mix thumbs", JSON.stringify(t));
    ok(t.png >= 4 && t.thumbs >= 4, "mobile thumbs render as rasters", JSON.stringify(t));
    ok(await pg.locator("[data-testid=main-preview]").isVisible(), "mobile preview canvas is visible");
    await pg.getByRole("tab", { name: "Patterns" }).click();
    await pg.waitForTimeout(400);
    const sw = pg.locator("[data-testid=switch-preview-tile]");
    await sw.scrollIntoViewIfNeeded();
    await sw.click();
    await pg.waitForTimeout(700);
    const preview = pg.locator("[data-testid=main-preview]");
    await preview.scrollIntoViewIfNeeded();
    const box = await preview.boundingBox();
    ok(!!box && box.height > 200 && box.width > 200, "mobile tiled preview still has a usable size", box && `${box.width}x${box.height}`);
    ok(errors.length === 0, "mobile has no page errors", errors.join(" | "));
    await ctx.close();
  }

  await b.close();
  if (failed) {
    console.log("\n" + failed + " failed");
    process.exit(1);
  }
  console.log("\nall passed");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

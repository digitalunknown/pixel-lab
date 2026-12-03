// Every on-screen gallery card should animate: sample each visible card's preview pixels 4x over ~1.6s.
// Uses page screenshots (clip per card) so it works for worker/OffscreenCanvas canvases in any engine.
const pw = require("playwright-core");
const crypto = require("crypto");
const url = process.argv[2] || "http://127.0.0.1:4198/";
const engines = (process.argv[3] || "chromium,webkit").split(",");
const VPS = [
  { name: "iphone", w: 390, h: 844, dpr: 3, mobile: true },
  { name: "iphone-reduced", w: 390, h: 844, dpr: 3, mobile: true, reduced: true },
  { name: "ipad", w: 820, h: 1180, dpr: 2, mobile: true },
  { name: "desktop", w: 1440, h: 900, dpr: 2 },
  { name: "desktop-xl", w: 2560, h: 1440, dpr: 1 },
];
const only = process.env.VPS ? process.env.VPS.split(",") : null;
(async () => {
  let bad = 0;
  for (const eng of engines) {
    const b = eng === "webkit" ? await pw.webkit.launch() : await pw.chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
    for (const vp of VPS.filter((v) => !only || only.includes(v.name))) {
      const ctx = await b.newContext({ viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: vp.dpr, isMobile: eng === "chromium" ? !!vp.mobile : undefined, hasTouch: !!vp.mobile, reducedMotion: vp.reduced ? "reduce" : "no-preference" });
      const pg = await ctx.newPage();
      const errs = [];
      pg.on("pageerror", (e) => errs.push(e.message));
      await pg.goto(url);
      await pg.waitForSelector("[data-testid=gallery-card]");
      await pg.waitForTimeout(Number(process.env.WAIT || 2500));
      const scrollTo = Number(process.env.SCROLL || 0);
      if (scrollTo) {
        await pg.evaluate((y) => { const g = document.querySelector("[data-testid=gallery]"); if (g && g.scrollHeight > g.clientHeight + 1) g.scrollTop = y; else document.scrollingElement.scrollTop = y; }, scrollTo);
        await pg.waitForTimeout(1500);
      }
      const cards = await pg.evaluate(() => {
        const vh = innerHeight, vw = innerWidth;
        return [...document.querySelectorAll("[data-testid=gallery-card]")].map((c) => {
          const w = c.querySelector("[data-testid=gallery-preview]");
          const r = w.getBoundingClientRect();
          const visH = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
          return { id: c.dataset.example, x: r.left, y: r.top, w: r.width, h: r.height, frac: visH / r.height, live: !!c.querySelector("canvas[data-live='1']"), eng: c.querySelector("canvas[data-live='1']")?.dataset.engine || "" , inX: r.right > 0 && r.left < vw };
        }).filter((c) => c.frac >= 0.6 && c.inX);
      });
      const hashes = cards.map(() => new Set());
      for (let k = 0; k < 4; k++) {
        const shot = await pg.screenshot({ type: "png" });
        // crop per card by re-screenshotting clips is slow; use clip screenshots instead
        for (let i = 0; i < cards.length; i++) {
          const c = cards[i];
          const buf = await pg.screenshot({ type: "png", clip: { x: Math.max(0, c.x), y: Math.max(0, c.y), width: Math.min(c.w, vp.w - Math.max(0, c.x)), height: Math.min(c.h, vp.h - Math.max(0, c.y)) } });
          hashes[i].add(crypto.createHash("md5").update(buf).digest("hex"));
        }
        await pg.waitForTimeout(350);
      }
      const still = cards.filter((c, i) => hashes[i].size < 2);
      const live = cards.filter((c) => c.live).length;
      if (still.length) bad += still.length;
      console.log(`${eng} ${vp.name} ${vp.w}x${vp.h}: on-screen ${cards.length}, live canvases ${live}, NOT animating ${still.length}${still.length ? ": " + still.map((c) => c.id + (c.live ? "(live/" + c.eng + ")" : "(still)")).join(", ") : ""}${errs.length ? " ERR " + errs.join("|") : ""}`);
      await ctx.close();
    }
    await b.close();
  }
  console.log(bad ? `FAIL ${bad} non-animating on-screen cards` : "ALL ON-SCREEN CARDS ANIMATE");
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });

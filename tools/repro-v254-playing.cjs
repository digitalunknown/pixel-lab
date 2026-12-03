// Reproduce "some items aren't playing": iPhone viewport, Chromium + WebKit.
// After load and after several scroll patterns, every on-screen card (within cap) should be a live canvas
// whose pixels change over time (or a still-underlay must not sit on a live canvas forever).
const pw = require("playwright-core");
const url = process.argv[2] || "http://127.0.0.1:4196/";
const engine = process.argv[3] || "chromium"; // chromium | webkit

function launch() {
  if (engine === "webkit") return pw.webkit.launch({ headless: true });
  return pw.chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
}

const snapshot = () => {
  const vh = innerHeight, vw = innerWidth;
  const vis = (el, pad = 0) => {
    const r = el.getBoundingClientRect();
    return r.bottom > -pad && r.top < vh + pad && r.right > 0 && r.left < vw;
  };
  const mostly = (el) => {
    const r = el.getBoundingClientRect();
    const inter = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
    return inter / Math.max(1, r.height) >= 0.2 && r.top < vh - 8;
  };
  const cards = [...document.querySelectorAll("[data-testid=gallery-card]")].map((c, i) => {
    const r = c.getBoundingClientRect();
    const live = c.querySelector("canvas[data-live='1'], [data-testid=pixel-live]");
    const still = c.querySelector("img[data-thumb=still]");
    const under = c.querySelector("img[data-thumb=still-underlay]");
    const pending = c.querySelector("[data-thumb=pending]");
    return {
      i, id: c.dataset.example,
      top: Math.round(r.top), h: Math.round(r.height),
      inView: vis(c, 0), mostly: mostly(c), inView64: vis(c, 64),
      live: !!live, engine: live?.getAttribute("data-engine") || null,
      still: !!still, under: !!under, pending: !!pending,
      well: Math.round((c.querySelector("[data-testid=gallery-preview]")?.clientWidth || 0)),
    };
  });
  return {
    scroll: Math.round(document.scrollingElement.scrollTop),
    vh, cards: cards.length,
    live: cards.filter((c) => c.live).length,
    under: cards.filter((c) => c.under).length,
    still: cards.filter((c) => c.still).length,
    pending: cards.filter((c) => c.pending).length,
    visible: cards.filter((c) => c.inView),
    mostly: cards.filter((c) => c.mostly),
    inView64: cards.filter((c) => c.inView64),
  };
};

async function pixelChange(pg, selector, ms = 400) {
  return pg.evaluate(async ({ selector, ms }) => {
    const el = document.querySelector(selector);
    if (!el) return { ok: false, reason: "missing" };
    const canvas = el.querySelector("canvas");
    const img = el.querySelector("img");
    const grab = async (node) => {
      if (node.tagName === "CANVAS") {
        try { return node.toDataURL(); } catch (e) { return "blocked:" + e.message; }
      }
      // draw the element
      const r = node.getBoundingClientRect();
      // can't read img if it's just a still - use toDataURL of a temp canvas
      try {
        const c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(r.width));
        c.height = Math.max(1, Math.round(r.height));
        const ctx = c.getContext("2d");
        ctx.drawImage(node, 0, 0, c.width, c.height);
        return c.toDataURL();
      } catch (e) { return "blocked:" + e.message; }
    };
    const target = canvas || img;
    if (!target) return { ok: false, reason: "no visual" };
    const a = await grab(target);
    await new Promise((r) => setTimeout(r, ms));
    const b = await grab(target);
    return { ok: a !== b, aLen: (a||"").length, same: a === b, blocked: String(a).startsWith("blocked") || String(b).startsWith("blocked"), hasCanvas: !!canvas, hasImg: !!img, under: !!el.querySelector("[data-thumb=still-underlay]") };
  }, { selector, ms });
}

async function snap(pg, label) {
  const s = await pg.evaluate(snapshot);
  const vis = s.visible;
  const mostly = s.mostly;
  const stuckUnder = vis.filter((c) => c.under);
  const visibleStill = vis.filter((c) => c.still && !c.live);
  const mostlyStill = mostly.filter((c) => c.still && !c.live);
  const mostlyLive = mostly.filter((c) => c.live);
  console.log(`\n[${label}] scroll=${s.scroll} live=${s.live} still=${s.still} under=${s.under} pending=${s.pending}`);
  console.log(`  visible ${vis.length}:`, vis.map((c) => `${c.id}${c.live?" LIVE":" STILL"}${c.under?" UNDER":""}${c.engine?"/"+c.engine:""} y=${c.top}`).join(" | "));
  console.log(`  mostly-on-screen ${mostly.length} live=${mostlyLive.length} still=${mostlyStill.length}`, mostlyStill.map((c) => c.id));
  if (stuckUnder.length) console.log("  STUCK UNDERLAY", stuckUnder.map((c) => c.id));
  return { s, vis, mostly, stuckUnder, visibleStill, mostlyStill, mostlyLive };
}

(async () => {
  const b = await launch();
  const ctx = await b.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  });
  const pg = await ctx.newPage();
  pg.on("pageerror", (e) => console.log("PAGEERROR", e.message));
  pg.on("console", (m) => { if (m.type() === "error" || /worker|offscreen|transfer/i.test(m.text())) console.log("CONS", m.type(), m.text()); });
  await pg.goto(url, { waitUntil: "domcontentloaded" });
  await pg.waitForSelector("[data-testid=gallery-card]");
  await pg.waitForTimeout(2500); // stills + IO + live boot

  const load = await snap(pg, "after load, rest 2.5s");
  // pixel-diff each mostly-visible card
  for (const c of load.mostly) {
    const r = await pixelChange(pg, `[data-example="${c.id}"] [data-testid=gallery-preview]`, 500);
    console.log("  anim", c.id, r);
  }

  // --- scroll patterns ---
  const max = await pg.evaluate(() => document.scrollingElement.scrollHeight - innerHeight);

  // 1. short nudge and stop
  await pg.evaluate((y) => document.scrollingElement.scrollTop = y, 400);
  await pg.waitForTimeout(800);
  await snap(pg, "after 400px jump + 800ms");

  // 2. fling-like: many rAF frames then stop
  await pg.evaluate(async () => {
    const el = document.scrollingElement;
    const t0 = performance.now();
    await new Promise((res) => {
      const f = (t) => {
        el.scrollTop = 400 + Math.min(1800, (t - t0) * 1.2);
        if (t - t0 < 1500) requestAnimationFrame(f); else res();
      };
      requestAnimationFrame(f);
    });
  });
  await pg.waitForTimeout(1000);
  const mid = await snap(pg, "after 1.5s animated scroll + 1s rest");
  for (const c of mid.mostly) {
    const r = await pixelChange(pg, `[data-example="${c.id}"] [data-testid=gallery-preview]`, 500);
    console.log("  anim", c.id, r);
  }

  // 3. jump to a later section and rest
  await pg.evaluate((y) => { document.scrollingElement.scrollTop = y; }, Math.round(max * 0.45));
  await pg.waitForTimeout(1200);
  const late = await snap(pg, "after jump to 45% + 1.2s rest");
  for (const c of late.mostly) {
    const r = await pixelChange(pg, `[data-example="${c.id}"] [data-testid=gallery-preview]`, 500);
    console.log("  anim", c.id, r);
  }

  // 4. end of feed
  await pg.evaluate(() => { document.scrollingElement.scrollTop = 1e7; });
  await pg.waitForTimeout(1200);
  await snap(pg, "after jump to end + 1.2s rest");

  // 5. back to top
  await pg.evaluate(() => { document.scrollingElement.scrollTop = 0; });
  await pg.waitForTimeout(1200);
  await snap(pg, "back to top + 1.2s rest");

  // 6. wheel/mouse fling via CDP if chromium
  if (engine === "chromium") {
    const cdp = await ctx.newCDPSession(pg);
    await pg.evaluate(() => { document.scrollingElement.scrollTop = 0; });
    await pg.waitForTimeout(400);
    for (let i = 0; i < 3; i++) {
      await cdp.send("Input.synthesizeScrollGesture", { x: 200, y: 700, yDistance: -1800, speed: 2200, gestureSourceType: "mouse" });
    }
    await pg.waitForTimeout(1500);
    const fling = await snap(pg, "after 3 mouse flings + 1.5s rest");
    for (const c of fling.mostly) {
      const r = await pixelChange(pg, `[data-example="${c.id}"] [data-testid=gallery-preview]`, 500);
      console.log("  anim", c.id, r);
    }
  }

  // diagnostics: is scrollingNow stuck? expose if possible
  const diag = await pg.evaluate(() => {
    const ios = {
      scrollTop: document.scrollingElement.scrollTop,
      gallery: (() => { const g = document.querySelector("[data-testid=gallery]"); const cs = getComputedStyle(g); return { sh: g.scrollHeight, ch: g.clientHeight, overflow: cs.overflowY }; })(),
    };
    return ios;
  });
  console.log("diag", JSON.stringify(diag));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });

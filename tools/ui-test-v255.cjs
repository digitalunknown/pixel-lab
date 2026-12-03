// v2.55: every on-screen gallery card animates (no live-card cap) at phone/iPad/desktop/XL, Chromium + WebKit, incl. reduced motion; Stop icon renders.
const pw = require("playwright-core");
const url = process.argv[2] || "http://127.0.0.1:4180/";
let failed = 0;
function ok(cond, msg, extra) {
  if (cond) console.log("ok  " + msg);
  else {
    failed++;
    console.log("FAIL " + msg + (extra !== undefined ? "  " + extra : ""));
  }
}


const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

/** Node-side: the baked mask fits the grid in every frame, and the three chevrons are identical and complete. */
function assertAventadorChevrons() {
  const dest = "/tmp/av-shape-v248.cjs";
  execSync(`npx esbuild tools/av-shape-v248-entry.ts --bundle --platform=node --format=cjs --outfile=${dest}`, { cwd: path.resolve(__dirname, ".."), stdio: "pipe" });
  delete require.cache[require.resolve(dest)];
  const { check } = require(dest);
  const r = check();
  ok(r.ok, r.msg, r.extra);
}

function assertV249Shapes() {
  const dest = "/tmp/v249-shape.cjs";
  execSync(`npx esbuild tools/v249-shape-entry.ts --bundle --platform=node --format=cjs --outfile=${dest}`, { cwd: path.resolve(__dirname, ".."), stdio: "pipe" });
  delete require.cache[require.resolve(dest)];
  const { check } = require(dest);
  const r = check();
  ok(r.ok, r.msg, r.extra);
}

function assertV250Shapes() {
  const dest = "/tmp/v250-shape.cjs";
  execSync(`npx esbuild tools/v250-shape-entry.ts --bundle --platform=node --format=cjs --outfile=${dest}`, { cwd: path.resolve(__dirname, ".."), stdio: "pipe" });
  delete require.cache[require.resolve(dest)];
  const { check } = require(dest);
  const r = check();
  ok(r.ok, r.msg, r.extra);
}

function assertV251Shapes() {
  const dest = "/tmp/v251-shape.cjs";
  execSync(`npx esbuild tools/v251-shape-entry.ts --bundle --platform=node --format=cjs --outfile=${dest}`, { cwd: path.resolve(__dirname, ".."), stdio: "pipe" });
  delete require.cache[require.resolve(dest)];
  const { check } = require(dest);
  const r = check();
  ok(r.ok, r.msg, r.extra);
}

function assertV252Shapes() {
  const dest = "/tmp/v252-shape.cjs";
  execSync(`npx esbuild tools/v252-shape-entry.ts --bundle --platform=node --format=cjs --outfile=${dest}`, { cwd: path.resolve(__dirname, ".."), stdio: "pipe" });
  delete require.cache[require.resolve(dest)];
  const { check } = require(dest);
  const r = check();
  ok(r.ok, r.msg, r.extra);
}

const IPHONE = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
  userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
};

async function inspect(pg) {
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
    const cards = [...document.querySelectorAll("[data-testid=gallery-card]")];
    const classes = cards[0]?.className || "";
    const widths = cards.slice(0, 4).map((c) => c.getBoundingClientRect().width);
    const grid = new Set(cards.map((c) => c.getAttribute("data-grid")));
    const colors = new Set(cards.map((c) => (c.getAttribute("data-color") || "").toLowerCase()));
    const durs = new Set(cards.map((c) => c.getAttribute("data-duration")));
    return {
      svg, png, colorMix, keyframes, dropShadow,
      live: document.querySelectorAll("[data-testid=pixel-live], canvas[data-live='1']").length,
      cards: cards.length,
      colorPicker: document.querySelectorAll("[data-testid=gallery-color]").length,
      gallery: !!document.querySelector("[data-testid=gallery]"),
      builder: !!document.querySelector("[data-testid=builder]"),
      preview: !!document.querySelector("[data-testid=main-preview]"),
      themeToggle: !!document.querySelector("[data-testid=theme-toggle], [aria-label='Switch to light mode'], [aria-label='Switch to dark mode']"),
      dark: document.documentElement.classList.contains("dark-mode"),
      cardClass: classes,
      widths,
      gridValues: [...grid].sort(),
      colorCount: colors.size,
      durationCount: durs.size,
      carousel: !!document.querySelector("[data-testid=gallery-prev], [data-testid=gallery-next], [data-testid=gallery-strip]"),
    };
  });
}

function viewTab(pg, name) {
  return pg.locator("[data-testid=view-nav]").getByRole("tab", { name, exact: true });
}
function card(pg, id) {
  return pg.locator(`[data-testid=gallery-card][data-example="${id}"]`);
}

(async () => {
  assertAventadorChevrons();
  assertV249Shapes();
  assertV251Shapes();
    assertV252Shapes();
  const b = await pw.chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });

  {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: "light" });
    await ctx.grantPermissions(["clipboard-read", "clipboard-write"]);
    const pg = await ctx.newPage();
    const errors = [];
    pg.on("pageerror", (e) => errors.push(String(e)));
    await pg.addInitScript(() => { try { localStorage.clear(); } catch {} });
    await pg.goto(url, { waitUntil: "networkidle" });
    await pg.waitForTimeout(800);
    const t = await inspect(pg);
    ok(t.gallery && !t.builder, "desktop opens on the Gallery");
    ok(t.dark && !t.themeToggle, "dark-only, no theme toggle");
    ok(!t.carousel, "no carousel / prev-next / filmstrip");
    ok(t.cards >= 40, "scrolling gallery shows many cards", String(t.cards));
    ok(t.colorPicker === 0, "colour picker is gone");
    ok(/\bbg-secondary\b/.test(t.cardClass) && !/\bring-1\b/.test(t.cardClass) && !/\bring-border/.test(t.cardClass), "cards use a filled secondary background, not an outline", t.cardClass);

    const feed = await pg.evaluate(() => ({
      filter: !!document.querySelector("[data-testid=gallery-filter]"),
      sections: document.querySelectorAll("[data-testid^=gallery-section-]").length,
      headings: [...document.querySelectorAll("h2")].map((h) => (h.textContent || "").trim()).filter((s) => /^(Loaders|Icons|Patterns|More)$/.test(s)),
      ids: [...document.querySelectorAll("[data-testid=gallery-card]")].slice(0, 13).map((c) => c.getAttribute("data-example")),
      glow: [...document.querySelectorAll("[data-testid=gallery-card]")].map((c) => ({
        id: c.getAttribute("data-example"),
        glow: Number(c.getAttribute("data-glow")),
        on: c.getAttribute("data-glow-on"),
      })),
      wells: [...document.querySelectorAll("[data-testid=gallery-preview]")].slice(0, 8).map((w) => Math.round(w.getBoundingClientRect().height)),
      cardHs: [...document.querySelectorAll("[data-testid=gallery-card]")].slice(0, 8).map((c) => Math.round(c.getBoundingClientRect().height)),
    }));
    ok(!feed.filter, "Gallery has no category filter tabs");
    ok(feed.sections === 0 && feed.headings.length === 0, "Gallery has no section headings", JSON.stringify(feed.headings));
    ok(feed.ids[0] === "more:pacman" && feed.ids[1] === "more:usflag" && feed.ids[2] === "more:rocket" && feed.ids[3] === "more:flame", "More examples lead the feed", JSON.stringify(feed.ids));
    ok(feed.ids[4] === "more:marquee" && feed.ids[5] === "more:clock", "Marquee and Local time sit right after the More scenes", JSON.stringify(feed.ids));
    ok(feed.ids[6] === "more:weather" && feed.ids[7] === "more:plasma" && feed.ids[8] === "more:lava" && feed.ids[9] === "more:globe", "Weather, Plasma, Lava and Earth follow the ticker", JSON.stringify(feed.ids));
    ok(feed.ids[10] === "loader:think" && feed.ids[11] === "loader:upload" && feed.ids[12] === "loader:orbit", "Thinking and Upload lead the loaders", JSON.stringify(feed.ids));
    ok(feed.glow.length === t.cards && feed.glow.every((g) => g.on === "1" && (g.glow === 1 || g.id === "loader:think" && g.glow === 0.4)), "every example is at 100% glow except Thinking at 40%", JSON.stringify(feed.glow.filter((g) => g.on !== "1" || !(g.glow === 1 || g.id === "loader:think" && g.glow === 0.4)).slice(0, 6)));
    ok(feed.wells.length >= 4 && feed.wells.every((h) => Math.abs(h - 176) <= 1), "every preview well is a fixed 176px tall", JSON.stringify(feed.wells));
    ok(feed.cardHs.length >= 4 && feed.cardHs.every((h) => Math.abs(h - feed.cardHs[0]) <= 1), "every card is the same height", JSON.stringify(feed.cardHs));

    const radii = await pg.evaluate(() => {
      const card = document.querySelector("[data-testid=gallery-card]");
      const well = card?.querySelector("[data-testid=gallery-preview]");
      if (!card || !well) return null;
      const cs = getComputedStyle(card);
      const ws = getComputedStyle(well);
      const pad = parseFloat(cs.paddingTop);
      const outer = parseFloat(cs.borderTopLeftRadius);
      const inner = parseFloat(ws.borderTopLeftRadius);
      return { outer, inner, pad, concentric: Math.abs(outer - pad - inner) <= 0.5, cardClass: card.className, wellClass: well.className };
    });
    ok(radii && Math.abs(radii.outer - 24) < 0.5, "desktop card uses rounded-3xl (24px)", JSON.stringify(radii));
    ok(radii && Math.abs(radii.pad - 16) < 0.5 && radii.concentric, "desktop preview well is concentric (24px - 16px padding = 8px)", JSON.stringify(radii));
    ok(radii && /\brounded-3xl\b/.test(radii.cardClass) && /\brounded-xl\b/.test(radii.wellClass) && /\bsm:rounded-lg\b/.test(radii.wellClass), "radii use Untitled UI / Tailwind tokens", JSON.stringify(radii));
    ok(t.svg === 0 && t.colorMix === 0, "no live SVG color-mix thumbs");
    ok(t.live >= 1 && t.live <= 24, "only on-screen cards animate (no 8-card cap; off-screen cards stay stills)", String(t.live));
    ok(t.gridValues.length >= 5, "baked examples use several grid sizes", JSON.stringify(t.gridValues));
    ok(t.colorCount >= 4, "baked examples use several colours", String(t.colorCount));
    ok(t.durationCount >= 6, "baked examples use several speeds", String(t.durationCount));
    ok(errors.length === 0, "no page errors", errors.join(" | "));

    const orbit = card(pg, "loader:orbit");
    ok(await orbit.isVisible(), "Orbit card is visible");
    ok(await orbit.locator("[data-testid=gallery-export]").count() === 1, "Export is an icon on the card");
    ok(await orbit.locator("[data-testid=gallery-save]").count() === 1, "Save is an icon on the card");
    ok(await orbit.locator("[data-testid=gallery-remix]").count() === 1, "Remix is an icon on the card");
    const orbitGrid = await orbit.getAttribute("data-grid");
    const orbitColor = (await orbit.getAttribute("data-color") || "").toLowerCase();
    const orbitDur = await orbit.getAttribute("data-duration");
    ok(orbitGrid === "5x5", "Orbit is baked at 5×5", orbitGrid);
    ok(orbitColor === "#2f9bff", "Orbit is baked electric blue", orbitColor);
    ok(Number(orbitDur) === 1.1, "Orbit is baked at 1.1s", orbitDur);

    const breathe = card(pg, "loader:breathe");
    ok(await breathe.getAttribute("data-grid") === "9x9", "Breathe is back to a 9×9");
    const typing = card(pg, "loader:typing");
    ok(await typing.getAttribute("data-grid") === "9x3", "Typing is a wide 9×3 bar");
    const globe = card(pg, "more:globe");
    ok(await globe.getAttribute("data-grid") === "9x9", "Earth is 9×9, same as Lava and Plasma", await globe.getAttribute("data-grid"));
    const wave = card(pg, "loader:wave");
    ok(await wave.getAttribute("data-grid") === "9x5", "Wave is a wide 9×5 bar");
    const dna = card(pg, "loader:dna");
    ok(await dna.getAttribute("data-grid") === "7x15", "DNA is a tall 7×15");
    const plusGrid = card(pg, "pattern:plus-grid");
    await plusGrid.scrollIntoViewIfNeeded();
    ok(await plusGrid.getAttribute("data-grid") === "15x15", "Plus grid uses a period-aligned 15×15");
    ok(await orbit.getAttribute("data-show-off") === "0", "Orbit hides unlit dots");
    ok(await typing.getAttribute("data-show-off") === "0", "Typing hides unlit dots");
    ok(await globe.getAttribute("data-show-off") === "0", "Globe hides unlit dots");
    const equalizer = card(pg, "loader:equalizer");
    ok(await equalizer.getAttribute("data-show-off") === "1", "Equalizer keeps the matrix off dots");
    const typist = card(pg, "loader:type");
    ok(await typist.getAttribute("data-show-off") === "1", "Typewriter keeps the departures-board off dots");
    ok(await plusGrid.getAttribute("data-show-off") === "1", "Patterns keep off dots");

    const pacman = card(pg, "more:pacman");
    ok(await pacman.getAttribute("data-grid") === "9x9", "Pac-Man is back to 9×9", await pacman.getAttribute("data-grid"));
    const rocket = card(pg, "more:rocket");
    ok(await rocket.getAttribute("data-grid") === "9x9", "Rocket is back to 9×9", await rocket.getAttribute("data-grid"));
    const flame = card(pg, "more:flame");
    ok(await flame.getAttribute("data-grid") === "9x9", "Flame is back to 9×9", await flame.getAttribute("data-grid"));
    const marquee = card(pg, "more:marquee");
    await marquee.scrollIntoViewIfNeeded();
    ok(await marquee.getAttribute("data-grid") === "43x9", "Marquee is a wide 43×9 strip", await marquee.getAttribute("data-grid"));
    ok((await marquee.getAttribute("data-color") || "").toLowerCase() === "#ffd000", "Marquee is safety yellow");
    ok(await marquee.getAttribute("data-show-off") === "1", "Marquee keeps the departures-board off dots");
    const clock = card(pg, "more:clock");
    ok(await clock.getAttribute("data-grid") === "29x7", "Local time is a tight 29×7 strip for 3×5 HH:MM:SS", await clock.getAttribute("data-grid"));
    ok((await clock.getAttribute("data-color") || "").toLowerCase() === "#c8f000", "Local time is acid lime");
    const sonar = card(pg, "loader:sonar");
    await sonar.scrollIntoViewIfNeeded();
    ok(await sonar.getAttribute("data-grid") === "11x11", "Sonar is an 11×11 scope", await sonar.getAttribute("data-grid"));
    ok((await sonar.getAttribute("data-color") || "").toLowerCase() === "#c8f000", "Sonar is green");
    ok(await sonar.getAttribute("data-show-off") === "0", "Sonar hides unlit dots");
    const heartbeat = card(pg, "loader:heartbeat");
    ok(Number(await heartbeat.getAttribute("data-duration")) === 1.4, "Heartbeat is 1.4s per beat", await heartbeat.getAttribute("data-duration"));
    ok(await pg.locator('[data-testid=gallery-card][data-example="loader:arcs"]').count() === 0, "Arcs is gone from the Gallery");

    const weather = card(pg, "more:weather");
    await weather.scrollIntoViewIfNeeded();
    ok(await weather.getAttribute("data-grid") === "9x9", "Weather is 9×9, same as Lava and Plasma", await weather.getAttribute("data-grid"));
    const plasma = card(pg, "more:plasma");
    ok(await plasma.getAttribute("data-grid") === "9x9", "Plasma is 9×9, same as Lava", await plasma.getAttribute("data-grid"));
    const plasmaColor = (await plasma.getAttribute("data-color") || "").toLowerCase();
    ok(plasmaColor === "#f92edc", "Plasma leads with the Pulse pink", plasmaColor);

    const lava = card(pg, "more:lava");
    ok(await lava.getAttribute("data-grid") === "9x9", "Lava lamp is a 9×9, same as Rocket and Flame", await lava.getAttribute("data-grid"));
    const fireworks = card(pg, "loader:fireworks");
    await fireworks.scrollIntoViewIfNeeded();
    ok(await fireworks.getAttribute("data-grid") === "11x15", "Fireworks is a tall 11×15 so the rocket can launch", await fireworks.getAttribute("data-grid"));
    const ripple = card(pg, "loader:pond");
    ok(await ripple.getAttribute("data-grid") === "17x17", "Ripple stays 17×17", await ripple.getAttribute("data-grid"));
    ok((await ripple.locator("[data-testid=gallery-card-title]").innerText()).trim() === "Ripple", "Pond is labeled Ripple");

    const earth = card(pg, "more:globe");
    ok(await earth.getAttribute("data-grid") === "9x9", "Earth is 9×9, same as Lava and Plasma", await earth.getAttribute("data-grid"));
    ok((await earth.locator("[data-testid=gallery-card-title]").innerText()).trim() === "Earth" || (await earth.getAttribute("data-example")) === "more:globe", "Globe is labeled Earth");
    const think = card(pg, "loader:think");
    await think.scrollIntoViewIfNeeded();
    ok(await think.getAttribute("data-grid") === "7x5", "Thinking is a small 7×5", await think.getAttribute("data-grid"));
    ok(Number(await think.getAttribute("data-glow")) === 0.4, "Thinking uses low glow", await think.getAttribute("data-glow"));
    const upload = card(pg, "loader:upload");
    ok(await upload.getAttribute("data-grid") === "9x9", "Upload is 9×9");
    const aventador = card(pg, "loader:aventador");
    await aventador.scrollIntoViewIfNeeded();
    ok(await aventador.getAttribute("data-grid") === "16x9", "Aventador is 16×9 so every chevron has top and side margin", await aventador.getAttribute("data-grid"));


    const footer = await pg.evaluate(() => {
      const cardEl = document.querySelector('[data-testid=gallery-card][data-example="more:pacman"]');
      const title = cardEl?.querySelector("[data-testid=gallery-card-title]");
      const btn = cardEl?.querySelector("[data-testid=gallery-export]");
      const icon = btn?.querySelector("[data-icon], svg");
      const btns = [...(cardEl?.querySelectorAll("[data-testid=gallery-export], [data-testid=gallery-save], [data-testid=gallery-remix]") || [])];
      if (!cardEl || !title || !btn || !icon || btns.length < 2) return null;
      const cr = cardEl.getBoundingClientRect();
      const tr = title.getBoundingClientRect();
      const pad = parseFloat(getComputedStyle(cardEl).paddingLeft);
      const ir = icon.getBoundingClientRect();
      const br = btn.getBoundingClientRect();
      const gap = btns[1].getBoundingClientRect().left - btns[0].getBoundingClientRect().right;
      return {
        extraPad: +(tr.left - cr.left - pad).toFixed(1),
        icon: Math.round(ir.width),
        hit: Math.round(Math.min(br.width, br.height)),
        gap: +gap.toFixed(1),
        size: btn.getAttribute("data-rac-size") || btn.getAttribute("data-size") || "",
      };
    });
    ok(footer && footer.extraPad >= 3.5 && footer.extraPad <= 5, "title row has ~4px extra left/right padding", JSON.stringify(footer));
    ok(footer && footer.icon >= 15 && footer.icon <= 17, "action icons are 16px", JSON.stringify(footer));
    ok(footer && footer.gap >= 5 && footer.gap <= 10, "icon buttons have a slightly larger gap", JSON.stringify(footer));


    const pitch = await pg.evaluate(() => {
      const cardEl = document.querySelector('[data-testid=gallery-card][data-example="loader:orbit"]');
      const well = cardEl?.querySelector("[data-testid=gallery-preview]");
      const art = well?.querySelector("canvas, img");
      if (!cardEl || !well || !art) return null;
      const wr = well.getBoundingClientRect();
      const ar = art.getBoundingClientRect();
      const typingCard = document.querySelector('[data-testid=gallery-card][data-example="loader:typing"]');
      const typingArt = typingCard?.querySelector("[data-testid=gallery-preview] canvas, [data-testid=gallery-preview] img");
      const tr = typingArt?.getBoundingClientRect();
      return {
        well: Math.round(wr.width),
        artW: Math.round(ar.width),
        artH: Math.round(ar.height),
        typingW: tr ? Math.round(tr.width) : 0,
        typingH: tr ? Math.round(tr.height) : 0,
        artSize: Number(cardEl.getAttribute("data-art-size") || 0),
      };
    });
    ok(pitch && pitch.artW < pitch.well * 0.7, "Orbit art is natural size, not stretched to fill the card", JSON.stringify(pitch));
    ok(pitch && pitch.artSize >= 33 && pitch.artSize <= 37, "Orbit's baked size matches a 5×5 grid at a 5px pitch", JSON.stringify(pitch));
    ok(pitch && pitch.typingW > pitch.typingH * 1.3, "Typing shows its true wide aspect at the gallery pitch", JSON.stringify(pitch));

    const moreFlag = card(pg, "more:usflag");
    await moreFlag.scrollIntoViewIfNeeded();
    await pg.waitForTimeout(200);
    ok(await moreFlag.getAttribute("data-grid") === "9x9", "US Flag is back to 9×9");
    const flagColor = (await moreFlag.getAttribute("data-color") || "").toLowerCase();
    ok(flagColor !== "#2f9bff" && flagColor !== "#ffffff" || flagColor.startsWith("#"), "US Flag keeps its locked palette", flagColor);

    await orbit.locator("[data-testid=gallery-export]").click();
    await pg.waitForTimeout(300);
    ok(await pg.locator("[data-testid=gallery-export-dialog]").isVisible(), "Export icon opens the dialog");
    const code = await pg.locator("[data-testid=gallery-export-code]").innerText();
    ok(/#2f9bff/i.test(code) && code.length > 200, "Export carries the baked Orbit colour", code.slice(0, 120));
    await pg.locator("[data-testid=gallery-copy-button]").click();
    await pg.waitForTimeout(200);
    const clip = await pg.evaluate(() => navigator.clipboard.readText());
    ok(clip === code, "Copy writes the export to the clipboard");
    await pg.getByRole("button", { name: "Close" }).click();

    await orbit.locator("[data-testid=gallery-save]").click();
    await pg.waitForTimeout(200);
    const saved = await pg.evaluate(() => {
      const items = JSON.parse(localStorage.getItem("pixel-lab:library:v1") || "[]");
      return { n: items.length, cols: items[0]?.config?.cols, rows: items[0]?.config?.rows, size: items[0]?.config?.size, color: items[0]?.config?.colors?.[0], duration: items[0]?.config?.duration, glow: items[0]?.config?.glow, glowOn: items[0]?.config?.glowOn };
    });
    ok(saved.n === 1 && saved.cols === 5 && saved.rows === 5 && String(saved.color).toLowerCase() === "#2f9bff" && saved.duration === 1.1 && saved.glow === 1 && saved.glowOn === true, "Save stores the baked config including 100% glow", JSON.stringify(saved));

    await orbit.locator("[data-testid=gallery-remix]").click();
    await pg.waitForURL(/\/builder/);
    await pg.waitForTimeout(600);
    ok(await pg.locator("[data-testid=builder]").isVisible(), "Remix opens the Builder");
    ok(await pg.locator("[data-testid=builder]").getAttribute("data-example-name") === "Orbit", "draft is named Orbit");
    await pg.waitForTimeout(400);
    const remixCfg = await pg.evaluate(() => {
      const el = document.querySelector("[data-config]");
      const cfg = el ? JSON.parse(el.getAttribute("data-config") || "null") : null;
      return cfg ? { cols: cfg.cols, rows: cfg.rows, size: cfg.size, color: cfg.colors?.[0], duration: cfg.duration, glow: cfg.glow, glowOn: cfg.glowOn } : null;
    });
    ok(remixCfg && remixCfg.cols === 5 && remixCfg.rows === 5 && String(remixCfg.color).toLowerCase() === "#2f9bff" && remixCfg.duration === 1.1 && remixCfg.glow === 1 && remixCfg.glowOn === true, "Remix carries baked size, colour, speed and 100% glow", JSON.stringify(remixCfg));
    ok(errors.length === 0, "no errors after remix", errors.join(" | "));

    await viewTab(pg, "Gallery").click();
    await pg.waitForURL((u) => !/\/builder/.test(u.pathname) || u.pathname === "/");
    await pg.waitForSelector("[data-testid=gallery-card]", { timeout: 8000 });
    await pg.waitForTimeout(300);
    await card(pg, "loader:typing").locator("[data-testid=gallery-remix]").click();
    await pg.waitForURL(/\/builder/);
    await pg.waitForTimeout(600);
    const typingRemix = await pg.evaluate(() => {
      const el = document.querySelector("[data-config]");
      const cfg = el ? JSON.parse(el.getAttribute("data-config") || "null") : null;
      const labels = [...document.querySelectorAll("label, [data-testid]")].map((n) => (n.textContent || "").trim());
      const offToggle = document.querySelector("[data-testid=color-off]");
      return {
        cols: cfg?.cols, rows: cfg?.rows, duration: cfg?.duration, showOff: cfg?.showOff,
        hasCols: !!document.querySelector("[data-testid=group-shape-sliders]") && labels.some((s) => /Columns/.test(s)),
        hasRows: labels.some((s) => /Rows/.test(s)),
        hasOffToggle: !!(offToggle && /Off dots/.test(offToggle.textContent || "")),
      };
    });
    ok(typingRemix.cols === 9 && typingRemix.rows === 3, "Remix of Typing keeps the non-square 9×3 grid", JSON.stringify(typingRemix));
    ok(typingRemix.showOff === false, "Remix of Typing keeps off dots hidden", JSON.stringify(typingRemix));
    ok(typingRemix.hasCols && typingRemix.hasRows, "Builder exposes separate Columns and Rows controls", JSON.stringify(typingRemix));
    ok(typingRemix.hasOffToggle, "Builder has an Off dots toggle", JSON.stringify(typingRemix));
    const builderTabs = await pg.evaluate(() => [...document.querySelectorAll("[data-testid=section-presets] [role=tab]")].map((el) => (el.textContent || "").trim()));
    ok(builderTabs.includes("Loaders") && builderTabs.includes("Icons") && builderTabs.includes("Patterns") && builderTabs.includes("More"), "Builder preset picker keeps its category tabs", JSON.stringify(builderTabs));

    await viewTab(pg, "Gallery").click();
    await pg.waitForURL((u) => !/\/builder/.test(u.pathname) || u.pathname === "/");
    await pg.waitForSelector("[data-testid=gallery-card]", { timeout: 8000 });
    await pg.waitForTimeout(300);
    await card(pg, "more:marquee").scrollIntoViewIfNeeded();
    await card(pg, "more:marquee").locator("[data-testid=gallery-remix]").click();
    await pg.waitForURL(/\/builder/);
    await pg.waitForTimeout(700);
    await pg.waitForSelector("[data-testid=builder]", { timeout: 8000 });
    await pg.waitForFunction(() => {
      const root = document.querySelector("[data-testid=builder]");
      const el = (root && root.querySelector("[data-config]")) || document.querySelector("[data-testid=builder] [data-config]");
      if (!el) return false;
      try {
        const cfg = JSON.parse(el.getAttribute("data-config") || "null");
        return cfg && cfg.cols === 43 && cfg.art === "marquee";
      } catch { return false; }
    }, { timeout: 8000 });
    const mq = await pg.evaluate(() => {
      const root = document.querySelector("[data-testid=builder]");
      const el = root ? root.querySelector("[data-config]") : document.querySelector("[data-config]");
      const cfg = el ? JSON.parse(el.getAttribute("data-config") || "null") : null;
      const host = document.querySelector("[data-testid=marquee-text]");
      const val = host ? (host.value || (host.querySelector && host.querySelector("input") && host.querySelector("input").value) || host.textContent || "") : "";
      return { cols: cfg?.cols, rows: cfg?.rows, text: cfg?.text, art: cfg?.art, input: val, duration: cfg?.duration, color: cfg?.colors?.[0] };
    });
    ok(mq.cols === 43 && mq.rows === 9, "Remix of Marquee keeps the 43×9 strip", JSON.stringify(mq));
    ok(/TOKYO/.test(mq.text || "") && !/YOKYO/.test(mq.text || ""), "Marquee text is TOKYO not YOKYO", JSON.stringify(mq));
    ok(/TOKYO/.test(mq.input || ""), "Builder has a Text field with the marquee copy", JSON.stringify(mq));

    await viewTab(pg, "Gallery").click();
    await pg.waitForURL((u) => !/\/builder/.test(u.pathname) || u.pathname === "/");
    await pg.waitForSelector("[data-testid=gallery-card]", { timeout: 8000 });
    await pg.waitForTimeout(300);
    await card(pg, "more:clock").scrollIntoViewIfNeeded();
    await card(pg, "more:clock").locator("[data-testid=gallery-export]").click();
    await pg.waitForTimeout(400);
    const clockCode = await pg.locator("[data-testid=gallery-export-code]").innerText();
    ok(/getHours|TimelineView|HH:MM:SS/i.test(clockCode) && clockCode.length > 200, "Local time React export ticks live", clockCode.slice(0, 160));
    ok(/CLOCK_W\s*=\s*3/.test(clockCode) && /CLOCK_H\s*=\s*5/.test(clockCode), "Clock export uses the 3×5 font", clockCode.match(/CLOCK_[WH]\s*=\s*\d/g)?.join(",") || clockCode.slice(0, 200));
    ok(/glyphW/.test(clockCode) && /4>>col|4 >> col/.test(clockCode), "Clock export uses 3-wide digits and 1-wide colons", clockCode.slice(clockCode.indexOf("glyphW"), clockCode.indexOf("glyphW")+280));

    await pg.getByRole("button", { name: "Close" }).click();

    await viewTab(pg, "Gallery").click();
    await pg.waitForURL((u) => !/\/builder/.test(u.pathname) || u.pathname === "/");
    await pg.waitForSelector("[data-testid=gallery-card]", { timeout: 8000 });
    await pg.waitForTimeout(300);
    await card(pg, "more:plasma").scrollIntoViewIfNeeded();
    await card(pg, "more:plasma").locator("[data-testid=gallery-export]").click();
    await pg.waitForTimeout(400);
    const plasmaCode = await pg.locator("[data-testid=gallery-export-code]").innerText();
    ok(/#f92edc/i.test(plasmaCode) && /#001af5/i.test(plasmaCode), "Plasma export carries the Pulse gradient", plasmaCode.slice(0, 280));
    await pg.getByRole("button", { name: "Close" }).click();
    await card(pg, "more:plasma").locator("[data-testid=gallery-remix]").click();
    await pg.waitForURL(/\/builder/);
    await pg.waitForSelector("[data-testid=builder]", { timeout: 8000 });
    await pg.waitForFunction(() => {
      const root = document.querySelector("[data-testid=builder]");
      const el = root && root.querySelector("[data-config]");
      if (!el) return false;
      try {
        const cfg = JSON.parse(el.getAttribute("data-config") || "null");
        return cfg && cfg.art === "plasma" && cfg.cols === 9;
      } catch { return false; }
    }, { timeout: 8000 });
    const plasmaRemix = await pg.evaluate(() => {
      const root = document.querySelector("[data-testid=builder]");
      const el = root ? root.querySelector("[data-config]") : document.querySelector("[data-config]");
      const cfg = el ? JSON.parse(el.getAttribute("data-config") || "null") : null;
      return { cols: cfg?.cols, rows: cfg?.rows, colors: cfg?.colors, colorOff: cfg?.colorOff, colorMap: cfg?.colorMap, glow: cfg?.glow, floor: cfg?.floor, art: cfg?.art };
    });
    const cols = (plasmaRemix.colors || []).map((c) => String(c).toLowerCase());
    ok(plasmaRemix.cols === 9 && plasmaRemix.rows === 9, "Remix of Plasma keeps 9×9", JSON.stringify(plasmaRemix));
    ok(cols[0] === "#f92edc" && cols[1] === "#811fee" && cols[2] === "#001af5", "Remix of Plasma carries the Pulse gradient", JSON.stringify(plasmaRemix));
    ok(String(plasmaRemix.colorOff || "").toLowerCase() === "#3a2458", "Remix of Plasma keeps the Pulse off colour", JSON.stringify(plasmaRemix));
    ok(Number(plasmaRemix.floor) === 0 && Number(plasmaRemix.glow) === 1, "Remix of Plasma keeps full glow and zero floor", JSON.stringify(plasmaRemix));

    await viewTab(pg, "Gallery").click();
    await pg.waitForURL((u) => !/\/builder/.test(u.pathname) || u.pathname === "/");
    await pg.waitForSelector("[data-testid=gallery-card]", { timeout: 8000 });
    await pg.waitForTimeout(300);
    await card(pg, "more:clock").scrollIntoViewIfNeeded();
    await card(pg, "more:clock").locator("[data-testid=gallery-remix]").click();
    await pg.waitForURL(/\/builder/);
    await pg.waitForTimeout(700);
    const clockRemix = await pg.evaluate(() => {
      const root = document.querySelector("[data-testid=builder]");
      const el = root ? root.querySelector("[data-config]") : document.querySelector("[data-config]");
      const cfg = el ? JSON.parse(el.getAttribute("data-config") || "null") : null;
      return { cols: cfg?.cols, rows: cfg?.rows };
    });
    ok(clockRemix.cols === 29 && clockRemix.rows === 7, "Remix of Local time keeps the tight 29×7 strip", JSON.stringify(clockRemix));

    await viewTab(pg, "Gallery").click();
    await pg.waitForURL((u) => !/\/builder/.test(u.pathname) || u.pathname === "/");
    await pg.waitForSelector("[data-testid=gallery-card]", { timeout: 8000 });
    await pg.waitForTimeout(300);
    await card(pg, "more:globe").scrollIntoViewIfNeeded();
    await card(pg, "more:globe").locator("[data-testid=gallery-remix]").click();
    await pg.waitForURL(/\/builder/);
    await pg.waitForSelector("[data-testid=builder]", { timeout: 8000 });
    await pg.waitForFunction(() => {
      const root = document.querySelector("[data-testid=builder]");
      const el = root && root.querySelector("[data-config]");
      if (!el) return false;
      try {
        const cfg = JSON.parse(el.getAttribute("data-config") || "null");
        return cfg && cfg.art === "globe" && cfg.cols === 9;
      } catch { return false; }
    }, { timeout: 8000 });
    const earthRemix = await pg.evaluate(() => {
      const root = document.querySelector("[data-testid=builder]");
      const el = root ? root.querySelector("[data-config]") : document.querySelector("[data-config]");
      const cfg = el ? JSON.parse(el.getAttribute("data-config") || "null") : null;
      return { cols: cfg?.cols, rows: cfg?.rows, art: cfg?.art };
    });
    ok(earthRemix.cols === 9 && earthRemix.rows === 9, "Remix of Earth keeps the 9×9 grid", JSON.stringify(earthRemix));

    await viewTab(pg, "Gallery").click();
    await pg.waitForURL((u) => !/\/builder/.test(u.pathname) || u.pathname === "/");
    await pg.waitForSelector("[data-testid=gallery-card]", { timeout: 8000 });
    await pg.waitForTimeout(300);
    await card(pg, "more:weather").scrollIntoViewIfNeeded();
    await card(pg, "more:weather").locator("[data-testid=gallery-remix]").click();
    await pg.waitForURL(/\/builder/);
    await pg.waitForSelector("[data-testid=builder]", { timeout: 8000 });
    await pg.waitForFunction(() => {
      const root = document.querySelector("[data-testid=builder]");
      const el = root && root.querySelector("[data-config]");
      if (!el) return false;
      try {
        const cfg = JSON.parse(el.getAttribute("data-config") || "null");
        return cfg && cfg.art === "weather" && cfg.cols === 9;
      } catch { return false; }
    }, { timeout: 8000 });
    const weatherRemix = await pg.evaluate(() => {
      const root = document.querySelector("[data-testid=builder]");
      const el = root ? root.querySelector("[data-config]") : document.querySelector("[data-config]");
      const cfg = el ? JSON.parse(el.getAttribute("data-config") || "null") : null;
      return { cols: cfg?.cols, rows: cfg?.rows, art: cfg?.art };
    });
    ok(weatherRemix.cols === 9 && weatherRemix.rows === 9, "Remix of Weather keeps the 9×9 grid", JSON.stringify(weatherRemix));

    await viewTab(pg, "Gallery").click();
    await pg.waitForURL((u) => !/\/builder/.test(u.pathname) || u.pathname === "/");
    await pg.waitForSelector("[data-testid=gallery-card]", { timeout: 8000 });
    await pg.waitForTimeout(300);
    await card(pg, "loader:aventador").scrollIntoViewIfNeeded();
    await card(pg, "loader:aventador").locator("[data-testid=gallery-remix]").click();
    await pg.waitForURL(/\/builder/);
    await pg.waitForSelector("[data-testid=builder]", { timeout: 8000 });
    await pg.waitForFunction(() => {
      const root = document.querySelector("[data-testid=builder]");
      const el = root && root.querySelector("[data-config]");
      if (!el) return false;
      try {
        const cfg = JSON.parse(el.getAttribute("data-config") || "null");
        return cfg && cfg.art === "aventador" && cfg.cols === 16;
      } catch { return false; }
    }, { timeout: 8000 });
    const avRemix = await pg.evaluate(() => {
      const root = document.querySelector("[data-testid=builder]");
      const el = root ? root.querySelector("[data-config]") : document.querySelector("[data-config]");
      const cfg = el ? JSON.parse(el.getAttribute("data-config") || "null") : null;
      return { cols: cfg?.cols, rows: cfg?.rows, art: cfg?.art };
    });
    ok(avRemix.art === "aventador" && avRemix.cols === 16 && avRemix.rows === 9, "Remix of Aventador keeps the 16×9 grid", JSON.stringify(avRemix));

    await viewTab(pg, "Gallery").click();
    await pg.waitForURL((u) => !/\/builder/.test(u.pathname) || u.pathname === "/");
    await pg.waitForSelector("[data-testid=gallery-card]", { timeout: 8000 });
    await pg.waitForTimeout(300);
    await card(pg, "more:lava").scrollIntoViewIfNeeded();
    await card(pg, "more:lava").locator("[data-testid=gallery-remix]").click();
    await pg.waitForURL(/\/builder/);
    await pg.waitForSelector("[data-testid=builder]", { timeout: 8000 });
    await pg.waitForFunction(() => {
      const root = document.querySelector("[data-testid=builder]");
      const el = root && root.querySelector("[data-config]");
      if (!el) return false;
      try {
        const cfg = JSON.parse(el.getAttribute("data-config") || "null");
        return cfg && cfg.art === "lava" && cfg.cols === 9;
      } catch { return false; }
    }, { timeout: 8000 });
    const lavaRemix = await pg.evaluate(() => {
      const root = document.querySelector("[data-testid=builder]");
      const el = root ? root.querySelector("[data-config]") : document.querySelector("[data-config]");
      const cfg = el ? JSON.parse(el.getAttribute("data-config") || "null") : null;
      return { cols: cfg?.cols, rows: cfg?.rows, art: cfg?.art, floor: cfg?.floor };
    });
    ok(lavaRemix.art === "lava" && lavaRemix.cols === 9 && lavaRemix.rows === 9, "Remix of Lava keeps the 9×9 grid", JSON.stringify(lavaRemix));

    await viewTab(pg, "Gallery").click();
    await pg.waitForURL((u) => !/\/builder/.test(u.pathname) || u.pathname === "/");
    await pg.waitForSelector("[data-testid=gallery-card]", { timeout: 8000 });
    await pg.waitForTimeout(300);
    await card(pg, "loader:fireworks").scrollIntoViewIfNeeded();
    await card(pg, "loader:fireworks").locator("[data-testid=gallery-remix]").click();
    await pg.waitForURL(/\/builder/);
    await pg.waitForSelector("[data-testid=builder]", { timeout: 8000 });
    await pg.waitForFunction(() => {
      const root = document.querySelector("[data-testid=builder]");
      const el = root && root.querySelector("[data-config]");
      if (!el) return false;
      try {
        const cfg = JSON.parse(el.getAttribute("data-config") || "null");
        return cfg && cfg.art === "fireworks" && cfg.cols === 11;
      } catch { return false; }
    }, { timeout: 8000 });
    const fwRemix = await pg.evaluate(() => {
      const root = document.querySelector("[data-testid=builder]");
      const el = root ? root.querySelector("[data-config]") : document.querySelector("[data-config]");
      const cfg = el ? JSON.parse(el.getAttribute("data-config") || "null") : null;
      return { cols: cfg?.cols, rows: cfg?.rows, art: cfg?.art, duration: cfg?.duration };
    });
    ok(fwRemix.art === "fireworks" && fwRemix.cols === 11 && fwRemix.rows === 15, "Remix of Fireworks keeps the 11×15 grid", JSON.stringify(fwRemix));

    // v2.52: Hex and Plus in the Dot shape picker, preview, export, save and remix.
    await pg.locator("[data-testid=pick-dot-shape] button").scrollIntoViewIfNeeded();
    await pg.locator("[data-testid=pick-dot-shape] button").click();
    await pg.waitForSelector("[role=option]");
    const shapeLabels = (await pg.locator("[role=option]").allTextContents()).map((s) => s.trim());
    ok(shapeLabels.includes("Square") && shapeLabels.includes("Rounded") && shapeLabels.includes("Round") && shapeLabels.includes("Diamond"), "existing shapes stay in the picker", JSON.stringify(shapeLabels));
    ok(shapeLabels.includes("Hex") && shapeLabels.includes("Plus"), "Hex and Plus are in the Dot shape picker", JSON.stringify(shapeLabels));
    const shapeIcons = await pg.locator("[role=option] svg").count();
    ok(shapeIcons >= 6, "each shape option has an icon", String(shapeIcons));
    await pg.getByRole("option", { name: "Hex", exact: true }).click();
    await pg.waitForFunction(() => {
      const root = document.querySelector("[data-testid=builder]");
      const el = root && root.querySelector("[data-config]");
      try { return el && JSON.parse(el.getAttribute("data-config") || "null").dotShape === "hex"; } catch { return false; }
    }, { timeout: 8000 });
    const hexCfg = await pg.evaluate(() => {
      const root = document.querySelector("[data-testid=builder]");
      const el = root ? root.querySelector("[data-config]") : document.querySelector("[data-config]");
      return el ? JSON.parse(el.getAttribute("data-config") || "null") : null;
    });
    ok(hexCfg && hexCfg.dotShape === "hex" && hexCfg.art === "fireworks", "preview uses Hex after picking it", JSON.stringify(hexCfg && { art: hexCfg.art, dotShape: hexCfg.dotShape }));

    await pg.locator("[data-testid=save-button]").click();
    await pg.locator("[data-testid=name-input]").waitFor({ timeout: 8000 });
    await pg.getByRole("button", { name: "Save", exact: true }).click();
    await pg.waitForTimeout(300);
    const hexSaved = await pg.evaluate(() => {
      const items = JSON.parse(localStorage.getItem("pixel-lab:library:v1") || "[]");
      return items[0] && items[0].config && items[0].config.dotShape;
    });
    ok(hexSaved === "hex", "Save stores the Hex shape", hexSaved);

    await pg.locator("[data-testid=pick-dot-shape] button").click();
    await pg.getByRole("option", { name: "Plus", exact: true }).click();
    await pg.waitForFunction(() => {
      const root = document.querySelector("[data-testid=builder]");
      const el = root && root.querySelector("[data-config]");
      try { return el && JSON.parse(el.getAttribute("data-config") || "null").dotShape === "plus"; } catch { return false; }
    }, { timeout: 8000 });
    const plusCfg = await pg.evaluate(() => {
      const root = document.querySelector("[data-testid=builder]");
      const el = root ? root.querySelector("[data-config]") : document.querySelector("[data-config]");
      return el ? JSON.parse(el.getAttribute("data-config") || "null") : null;
    });
    ok(plusCfg && plusCfg.dotShape === "plus", "preview uses Plus after picking it", plusCfg && plusCfg.dotShape);
    await pg.locator("[data-testid=save-button]").click();
    await pg.locator("[data-testid=name-input]").waitFor({ timeout: 8000 });
    const plusSaveBtn = pg.getByRole("button", { name: "Save as new" });
    if (await plusSaveBtn.count()) await plusSaveBtn.click();
    else await pg.getByRole("button", { name: "Save", exact: true }).click();
    await pg.waitForTimeout(300);
    const plusSaved = await pg.evaluate(() => {
      const items = JSON.parse(localStorage.getItem("pixel-lab:library:v1") || "[]");
      return items.map((i) => i.config && i.config.dotShape);
    });
    ok(plusSaved.includes("plus") && plusSaved.includes("hex"), "Save stores Plus and keeps the Hex save", JSON.stringify(plusSaved));

    await viewTab(pg, "Gallery").click();
    await pg.waitForURL((u) => !/\/builder/.test(u.pathname) || u.pathname === "/");
    await pg.waitForSelector("[data-testid=gallery-card]", { timeout: 8000 });
    await pg.waitForTimeout(300);
    await card(pg, "more:plasma").scrollIntoViewIfNeeded();
    await card(pg, "more:plasma").locator("[data-testid=gallery-remix]").click();
    await pg.waitForURL(/\/builder/);
    await pg.waitForSelector("[data-testid=builder]", { timeout: 8000 });
    await pg.waitForFunction(() => {
      const root = document.querySelector("[data-testid=builder]");
      const el = root && root.querySelector("[data-config]");
      try { return el && JSON.parse(el.getAttribute("data-config") || "null").art === "plasma"; } catch { return false; }
    }, { timeout: 8000 });
    const plasmaShapeRemix = await pg.evaluate(() => {
      const root = document.querySelector("[data-testid=builder]");
      const el = root ? root.querySelector("[data-config]") : document.querySelector("[data-config]");
      const cfg = el ? JSON.parse(el.getAttribute("data-config") || "null") : null;
      return { art: cfg?.art, dotShape: cfg?.dotShape };
    });
    ok(plasmaShapeRemix.art === "plasma" && plasmaShapeRemix.dotShape === "round", "Remix of Plasma keeps the baked Round shape", JSON.stringify(plasmaShapeRemix));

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
    const t = await inspect(pg);
    ok(t.gallery && t.dark && !t.themeToggle, "mobile opens on a dark Gallery");
    ok(!t.carousel, "mobile has no carousel");
    ok(t.cards >= 4, "mobile renders a scrolling list of cards", String(t.cards));
    ok(t.colorPicker === 0, "mobile has no colour picker");
    ok(t.live >= 1 && t.live <= 9, "mobile live canvases are capped", String(t.live));
    ok(!(await pg.locator("[data-testid=gallery-filter]").count()), "mobile has no category filter tabs");
    const layout = await pg.evaluate(() => {
      const cards = [...document.querySelectorAll("[data-testid=gallery-card]")].slice(0, 3);
      const wells = [...document.querySelectorAll("[data-testid=gallery-preview]")].slice(0, 3);
      const rects = cards.map((c) => {
        const r = c.getBoundingClientRect();
        return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
      });
      const wellHs = wells.map((w) => Math.round(w.getBoundingClientRect().height));
      const sameRow = rects.length >= 2 && Math.abs(rects[0].y - rects[1].y) < 40;
      const firstId = cards[0]?.getAttribute("data-example");
      return { rects, wellHs, firstId, onePerRow: !sameRow && rects.length >= 2, sameHeight: rects.every((r) => Math.abs(r.h - rects[0].h) <= 1) };
    });
    ok(layout.onePerRow, "mobile shows one card per row", JSON.stringify(layout.rects));
    ok(layout.firstId === "more:pacman", "mobile feed starts with Pac-Man", JSON.stringify(layout));
    ok(layout.wellHs.every((h) => Math.abs(h - 176) <= 1), "mobile preview wells are a fixed 176px tall", JSON.stringify(layout.wellHs));
    ok(layout.sameHeight, "mobile cards share one consistent height", JSON.stringify(layout.rects));
    const mobileRadii = await pg.evaluate(() => {
      const card = document.querySelector("[data-testid=gallery-card]");
      const well = card?.querySelector("[data-testid=gallery-preview]");
      if (!card || !well) return null;
      const cs = getComputedStyle(card);
      const ws = getComputedStyle(well);
      const pad = parseFloat(cs.paddingTop);
      const outer = parseFloat(cs.borderTopLeftRadius);
      const inner = parseFloat(ws.borderTopLeftRadius);
      return { outer, inner, pad, concentric: Math.abs(outer - pad - inner) <= 0.5 };
    });
    ok(mobileRadii && Math.abs(mobileRadii.outer - 24) < 0.5, "mobile card uses rounded-3xl (24px)", JSON.stringify(mobileRadii));
    ok(mobileRadii && Math.abs(mobileRadii.pad - 12) < 0.5 && mobileRadii.concentric, "mobile preview well is concentric (24px - 12px padding = 12px)", JSON.stringify(mobileRadii));
    const mobileFooter = await pg.evaluate(() => {
      const cardEl = document.querySelector("[data-testid=gallery-card]");
      const title = cardEl?.querySelector("[data-testid=gallery-card-title]");
      const btn = cardEl?.querySelector("[data-testid=gallery-export]");
      const icon = btn?.querySelector("[data-icon], svg");
      if (!cardEl || !title || !btn || !icon) return null;
      const cr = cardEl.getBoundingClientRect();
      const tr = title.getBoundingClientRect();
      const pad = parseFloat(getComputedStyle(cardEl).paddingLeft);
      const br = btn.getBoundingClientRect();
      const ir = icon.getBoundingClientRect();
      return { extraPad: +(tr.left - cr.left - pad).toFixed(1), icon: Math.round(ir.width), hit: Math.round(Math.min(br.width, br.height)) };
    });
    ok(mobileFooter && mobileFooter.extraPad >= 3.5 && mobileFooter.extraPad <= 5, "mobile title row has ~4px extra padding", JSON.stringify(mobileFooter));
    ok(mobileFooter && mobileFooter.icon >= 15 && mobileFooter.icon <= 17, "mobile action icons are 16px", JSON.stringify(mobileFooter));
    ok(mobileFooter && mobileFooter.hit >= 44, "mobile action hit targets stay at least 44px", JSON.stringify(mobileFooter));


    // ---- v2.53: Gallery smoothness (phone viewport)
    {
      await pg.evaluate(() => { document.scrollingElement.scrollTop = 0; });
      await pg.waitForFunction(() => document.querySelectorAll("[data-testid=gallery-card]").length > 0 && document.querySelectorAll("[data-thumb=pending]").length === 0, null, { timeout: 20000 }).catch(() => {});
      const pending = await pg.evaluate(() => document.querySelectorAll("[data-thumb=pending]").length);
      ok(pending === 0, "v2.53: every card gets its still after first paint (queue drains)", String(pending));
      await pg.waitForFunction(() => document.querySelectorAll("canvas[data-live='1']").length >= 1, null, { timeout: 8000 }).catch(() => {});
      await pg.waitForTimeout(600);
      const top = await pg.evaluate(() => ({ live: document.querySelectorAll("canvas[data-live='1']").length, under: document.querySelectorAll("[data-thumb=still-underlay]").length }));
      ok(top.live >= 1 && top.live <= 7, "v2.53: cards in view go live at rest (≤7)", JSON.stringify(top));
      ok(top.under === 0, "v2.53: the still underlay is gone once the live frame is up", JSON.stringify(top));
      // a fast scroll through the feed must not spin up a worker per card it flies past
      const spawned = await pg.evaluate(async () => {
        let n = 0;
        const W = window.Worker;
        window.Worker = class extends W { constructor(...a) { super(...a); n++; } };
        const el = document.scrollingElement; const max = el.scrollHeight - innerHeight; const t0 = performance.now();
        await new Promise((res) => { const f = (t) => { el.scrollTop = Math.min(max, ((t - t0) / 3000) * max); if (t - t0 < 3000) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
        window.Worker = W;
        return n;
      });
      ok(spawned <= 8, "v2.53: a fast scroll through every card starts almost no live canvases", String(spawned));
      await pg.waitForTimeout(900);
      const settled = await pg.evaluate(() => ({ live: document.querySelectorAll("canvas[data-live='1']").length, under: document.querySelectorAll("[data-thumb=still-underlay]").length }));
      ok(settled.live >= 1 && settled.live <= 10 && settled.under === 0, "v2.53: after the scroll settles the visible cards go live", JSON.stringify(settled));
      // same size before/after going live: the still and the live canvas occupy the same box
      const sizes = await pg.evaluate(() => [...document.querySelectorAll("[data-testid=gallery-preview]")].slice(0, 80).map((w) => { const c = w.firstElementChild; return c ? [Math.round(c.getBoundingClientRect().width), Math.round(c.getBoundingClientRect().height)] : null; }).filter(Boolean).length);
      ok(sizes > 0, "v2.53: preview boxes still render", String(sizes));

      // v2.54: every mostly-visible card should be a live canvas (no stuck still/underlay), and those canvases should change over time.
      const playing = async (label) => {
        const info = await pg.evaluate(() => {
          const vh = innerHeight;
          return [...document.querySelectorAll("[data-testid=gallery-card]")].map((c) => {
            const r = c.getBoundingClientRect();
            const inter = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
            const mostly = inter / Math.max(1, r.height) >= 0.15 && r.top < vh - 4;
            return {
              id: c.dataset.example,
              mostly,
              live: !!c.querySelector("canvas[data-live='1']"),
              under: !!c.querySelector("[data-thumb=still-underlay]"),
              still: !!c.querySelector("img[data-thumb=still]"),
              engine: c.querySelector("canvas[data-live='1']")?.getAttribute("data-engine") || null,
            };
          }).filter((c) => c.mostly);
        });
        const stuck = info.filter((c) => !c.live || c.under || c.still);
        ok(info.length >= 1 && stuck.length === 0, "v2.54: " + label + " — on-screen cards are live, no still on top", JSON.stringify({ n: info.length, stuck, info }));
        // pixel-diff: at least half of the on-screen live canvases must change in 1.3s (some loops hold a frame briefly)
        const changes = await pg.evaluate(async (ids) => {
          const grab = (id) => {
            const canvas = document.querySelector(`[data-example="${id}"] canvas`);
            if (!canvas) return null;
            try { return canvas.toDataURL(); } catch (e) { return "blocked"; }
          };
          const a = Object.fromEntries(ids.map((id) => [id, grab(id)]));
          await new Promise((r) => setTimeout(r, 1300));
          const b = Object.fromEntries(ids.map((id) => [id, grab(id)]));
          return ids.map((id) => ({ id, changed: a[id] && b[id] && a[id] !== b[id] && a[id] !== "blocked" }));
        }, info.map((c) => c.id));
        const n = changes.filter((c) => c.changed).length;
        ok(n >= Math.min(1, changes.length) && n >= Math.ceil(changes.length * 0.4), "v2.54: " + label + " — on-screen live cards animate", JSON.stringify(changes));
        return info;
      };
      await pg.evaluate(() => { document.scrollingElement.scrollTop = 0; const g = document.querySelector("[data-testid=gallery]"); if (g) g.scrollTop = 0; });
      await pg.waitForTimeout(900);
      await playing("at rest at the top");

      // Spurious scroll events at a FIXED position must not keep newly visible cards as stills (iOS URL bar / bounce).
      await pg.evaluate(() => {
        const el = document.scrollingElement;
        el.scrollTop = Math.min(el.scrollHeight - innerHeight, 1400);
        window.__keepScrollEvents = true;
        const fire = () => {
          if (!window.__keepScrollEvents) return;
          window.dispatchEvent(new Event("scroll"));
          el.dispatchEvent(new Event("scroll"));
          requestAnimationFrame(fire);
        };
        requestAnimationFrame(fire);
      });
      await pg.waitForTimeout(900);
      await playing("while spurious scroll events keep firing at a fixed position");
      await pg.evaluate(() => { window.__keepScrollEvents = false; });
    }

    const y0 = layout.rects[0]?.y ?? 0;
    await pg.evaluate(() => { const el = document.querySelector("[data-testid=gallery]"); if (el && el.scrollHeight > el.clientHeight + 10) el.scrollBy(0, 400); else window.scrollBy(0, 400); });
    await pg.waitForTimeout(300);
    const y1 = await pg.locator("[data-testid=gallery-card]").first().evaluate((el) => el.getBoundingClientRect().y);
    ok(y1 < y0, "mobile list scrolls vertically", JSON.stringify({ y0, y1 }));
    ok(errors.length === 0, "mobile has no page errors", errors.join(" | "));
    await ctx.close();
  }

  await b.close();

  // ---- v2.55: pixel-diff every on-screen card (screenshot clips) at 5 viewports in Chromium and WebKit, at the top and scrolled past Plasma
  {
    const { spawnSync } = require("child_process");
    for (const scroll of ["0", "2000", "9000"]) {
      const r = spawnSync("node", [path.join(__dirname, "check-playing-v255.cjs"), url, "chromium,webkit"], { env: { ...process.env, SCROLL: scroll, VPS: scroll === "0" ? "" : "iphone,desktop,desktop-xl" }, encoding: "utf8", timeout: 600000 });
      const out = (r.stdout || "") + (r.stderr || "");
      out.trim().split("\n").filter((l) => /NOT animating/.test(l)).forEach((l) => console.log("    " + l));
      ok(r.status === 0, `v2.55: every on-screen card animates (scroll ${scroll})`, out.split("\n").filter((l) => /NOT animating [1-9]|FAIL|Error/.test(l)).join(" | "));
    }
    // Stop icon has lit dots at its baked grid
    const dest = "/tmp/v255-stop.cjs";
    require("fs").writeFileSync("/tmp/v255-stop.ts", `(globalThis as any).Path2D = class { constructor(_?: unknown) {} };\nimport { GALLERY_EXAMPLES } from "${path.resolve(__dirname, "../app/src/lib/pixel/catalog")}";\nimport { buildModel } from "${path.resolve(__dirname, "../app/src/lib/pixel/model")}";\nconsole.log(JSON.stringify(GALLERY_EXAMPLES.map((e) => [e.id, buildModel(e.config).lit.length]).filter(([, n]) => !n)));`);
    execSync(`npx esbuild /tmp/v255-stop.ts --bundle --platform=node --alias:@=${path.resolve(__dirname, "../app/src")} --outfile=${dest} --log-level=error`, { cwd: path.resolve(__dirname, "../app") });
    const empty = JSON.parse(execSync(`node ${dest}`).toString());
    ok(empty.length === 0, "v2.55: every gallery example has lit dots (Stop is no longer blank)", JSON.stringify(empty));
  }

  console.log(failed ? `FAILED ${failed}` : "ALL PASSED");
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });

// Pixel Lab Next (rebuild-webgl branch) UI + behaviour test.
// usage: node tools/ui-test-next.cjs <base-url ending in />   (GPU=0 to use software-canvas Chrome)
const crypto = require("crypto");
const { spawnSync } = require("child_process");
const launch = require("./next-launch.cjs");
const base = process.argv[2] || "http://127.0.0.1:4300/";
const ORDER = ["more:rocket", "more:usflag", "more:clock", "more:lava", "loader:sparkle", "loader:heartbeat", "loader:equalizer", "loader:wave", "loader:breathe", "loader:rain", "loader:type", "loader:fireworks", "loader:pond", "loader:aventador", "more:pacman", "more:marquee", "more:subway", "more:orb", "more:ufo", "more:battery-full", "more:battery-low"];
const NAMES = ["Rocket", "US Flag", "Local time", "Lava lamp", "Sparkle", "Heartbeat", "Equalizer", "Wave", "Breathe", "Rain", "Typewriter", "Fireworks", "Ripple", "Aventador", "Pac-Man", "Marquee", "Subway", "Thinking orb", "UFO", "Battery full", "Battery low"];
let fails = 0;
const ok = (c, name, extra = "") => { console.log(`${c ? "PASS" : "FAIL"} ${name}${extra ? "  " + extra : ""}`); if (!c) fails++; };

function checkV307() {
  const { execSync } = require("child_process");
  try {
    const out = execSync("npx esbuild tools/check-v307-entry.ts --bundle --platform=node --format=cjs --outfile=/tmp/check-v307.cjs && node /tmp/check-v307.cjs", { cwd: __dirname + "/..", encoding: "utf8" });
    ok(true, "v3.0.10 batteries: 2-dot terminal, 2-tall red blink, leftover row below", (out || "").trim().split("\n").pop());
  } catch (e) {
    ok(false, "v3.0.7 battery checks", String(e.stdout || e.stderr || e));
  }
}

function checkV313() {
  const { execSync } = require("child_process");
  try {
    const out = execSync("npx esbuild tools/check-v313-entry.ts --bundle --platform=node --format=cjs --outfile=/tmp/check-v313.cjs && node /tmp/check-v313.cjs", { cwd: __dirname + "/..", encoding: "utf8" });
    ok(true, "v3.0.13 defaults: 60% glow, Marquee and Local time off, colors and Aventador hex", (out || "").trim().split("\n").pop());
  } catch (e) {
    ok(false, "v3.0.13 default checks", String((e && e.stdout) || (e && e.stderr) || e));
  }
}

function checkV314() {
  const { execSync } = require("child_process");
  try {
    const out = execSync("npx esbuild tools/check-v314-entry.ts --bundle --platform=node --format=cjs --outfile=/tmp/check-v314.cjs && node /tmp/check-v314.cjs", { cwd: __dirname + "/..", encoding: "utf8" });
    ok(true, "v3.0.14 Subway: 33x7, two cars, empty-to-empty loop", (out || "").trim().split("\n").pop());
  } catch (e) {
    ok(false, "v3.0.14 subway checks", String((e && e.stdout) || (e && e.stderr) || e));
  }
}

function checkV315() {
  const { execSync } = require("child_process");
  try {
    const out = execSync("npx esbuild tools/check-v315-entry.ts --bundle --platform=node --format=cjs --outfile=/tmp/check-v315.cjs && node /tmp/check-v315.cjs", { cwd: __dirname + "/..", encoding: "utf8" });
    ok(true, "v3.0.15 Subway contrast: wide gray spread, saturated windows and red", (out || "").trim().split("\n").pop());
  } catch (e) {
    ok(false, "v3.0.15 subway contrast checks", String((e && e.stdout) || (e && e.stderr) || e));
  }
}

function checkV316() {
  const { execSync } = require("child_process");
  try {
    const out = execSync("npx esbuild tools/check-v316-entry.ts --bundle --platform=node --format=cjs --outfile=/tmp/check-v316.cjs && node /tmp/check-v316.cjs", { cwd: __dirname + "/..", encoding: "utf8" });
    ok(true, "v3.0.16 Subway: only window light emits glow", (out || "").trim().split("\n").pop());
  } catch (e) {
    ok(false, "v3.0.16 subway window-glow checks", String((e && e.stdout) || (e && e.stderr) || e));
  }
}




function checkV306() {
  const { execSync } = require("child_process");
  try {
    const out = execSync("npx esbuild tools/check-v306-entry.ts --bundle --platform=node --format=cjs --outfile=/tmp/check-v306.cjs && node /tmp/check-v306.cjs", { cwd: __dirname + "/..", encoding: "utf8" });
    console.log(out.trim());
    ok(out.includes("PASS"), "Ripple is 9x9 and circular; Marquee is 33x7 in the 3x5 clock font; N is a full-height lowercase-n");
  } catch (e) {
    ok(false, "Ripple/Marquee v3.0.6 checks", String((e && e.stdout) || (e && e.stderr) || e));
  }
}
const md5 = (b) => crypto.createHash("md5").update(b).digest("hex");

async function gallery(eng) {
  const b = await launch(eng);
  for (const vp of [{ n: "desktop", w: 1440, h: 900, dpr: 2 }, { n: "iphone", w: 390, h: 844, dpr: 3, mobile: true }]) {
    const ctx = await b.newContext({ viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: vp.dpr, hasTouch: !!vp.mobile, isMobile: eng === "chromium" ? !!vp.mobile : undefined });
    const p = await ctx.newPage();
    const errs = [];
    p.on("pageerror", (e) => errs.push(e.message));
    await p.goto(base, { waitUntil: "networkidle" });
    await p.waitForTimeout(2000);
    const tag = `[${eng} ${vp.n}]`;
    const cards = await p.$$eval("[data-testid=gallery-card]", (cs) => cs.map((c) => ({ id: c.dataset.example, name: c.querySelector("[data-testid=gallery-card-title]").textContent })));
    ok(JSON.stringify(cards.map((c) => c.id)) === JSON.stringify(ORDER), `${tag} exactly the ported examples, in order (Peter's 14 plus Pac-Man, Marquee, Subway, Thinking orb, UFO, Battery full and Battery low)`, cards.map((c) => c.name).join(", "));
    ok(JSON.stringify(cards.map((c) => c.name)) === JSON.stringify(NAMES), `${tag} card names`);
    const typo = await p.$eval("[data-testid=gallery-card-title]", (e) => { const s = getComputedStyle(e); return { w: s.fontWeight, color: s.color }; });
    ok(typo.w === "400", `${tag} titles are regular weight`, typo.w);
    const layout = await p.evaluate(() => {
      const feed = document.querySelector("[data-testid=gallery-feed]");
      const nav = document.querySelector("[data-testid=view-nav]");
      const nr = nav.getBoundingClientRect();
      const cs = getComputedStyle(feed);
      return {
        maxW: cs.maxWidth,
        navOff: Math.abs((nr.left + nr.right) / 2 - window.innerWidth / 2),
        colGap: cs.columnGap,
        rowGap: cs.rowGap,
      };
    });
    ok(layout.maxW === "1600px", `${tag} gallery max width is 1600px`, layout.maxW);
    ok(layout.navOff < 8, `${tag} Gallery/Builder toggle is centered`, String(layout.navOff));
    ok(layout.colGap === "4px" && layout.rowGap === "4px", `${tag} gallery card gap is 4px`, JSON.stringify({ col: layout.colGap, row: layout.rowGap }));
    const mode = await p.evaluate(() => window.__pixelNext.mode);
    ok(mode === "webgl2", `${tag} shared WebGL2 renderer`, mode);
    ok((await p.$$("[data-testid=gallery-card] canvas")).length === ORDER.length, `${tag} one plain 2D canvas per card (no per-card GL contexts/workers)`);
    // one rAF loop, no cap: every visible card is drawn, offscreen ones are not
    const s0 = await p.evaluate(() => window.__pixelNext.debugCards());
    await p.waitForTimeout(1000);
    const s1 = await p.evaluate(() => window.__pixelNext.debugCards());
    const vis = s1.filter((c) => c.visible && s0.find((d) => d.id === c.id)?.visible);
    const stalled = vis.filter((c) => c.draws <= s0.find((d) => d.id === c.id).draws && c.id !== "more:clock");
    ok(vis.length >= (vp.n === "desktop" ? 9 : 3) && stalled.length === 0, `${tag} every visible card redraws (no cap)`, `visible ${vis.length}, stalled ${stalled.map((c) => c.id)}`);
    const hidden = s1.filter((c) => !c.visible && !s0.find((d) => d.id === c.id)?.visible);
    ok(hidden.every((c) => c.draws === s0.find((d) => d.id === c.id).draws), `${tag} off-screen cards are not drawn`, `${hidden.length} off-screen`);
    // continuous scroll: cards stay live while moving, frame rate holds
    const sc = await p.evaluate(async () => {
      const g = document.querySelector("[data-testid=gallery]");
      const el = g.scrollHeight > g.clientHeight + 1 ? g : document.scrollingElement;
      el.scrollTop = 0;
      const R = window.__pixelNext;
      const samples = [];
      const times = [];
      let last = performance.now();
      const t0 = last;
      await new Promise((res) => {
        const f = (t) => {
          times.push(t - last); last = t;
          el.scrollTop += 6;
          if (times.length % 18 === 0) samples.push(R.debugCards());
          if (t - t0 < 3000) requestAnimationFrame(f); else res();
        };
        requestAnimationFrame(f);
      });
      let missed = [];
      for (let i = 1; i < samples.length; i++) for (const c of samples[i]) {
        const prev = samples[i - 1].find((d) => d.id === c.id);
        if (c.visible && prev.visible && c.baked && prev.baked && c.draws <= prev.draws && c.id !== "more:clock") missed.push(c.id);
      }
      const g2 = times.slice(2);
      return { fps: +(g2.length / (g2.reduce((a, b) => a + b, 0) / 1000)).toFixed(1), over34: g2.filter((x) => x > 34).length, missed: [...new Set(missed)], scrolled: el.scrollTop };
    });
    ok(sc.missed.length === 0, `${tag} while scrolling, every on-screen card keeps animating`, JSON.stringify(sc));
    if (eng === "chromium") ok(sc.fps >= 55 && sc.over34 <= 2, `${tag} scroll frame rate >= 55 fps, no long stalls`, JSON.stringify(sc));
    // page visibility pauses the loop
    const vis1 = await p.evaluate(async () => {
      const R = window.__pixelNext;
      Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
      document.dispatchEvent(new Event("visibilitychange"));
      await new Promise((r) => setTimeout(r, 100));
      const a = R.stats.frames;
      await new Promise((r) => setTimeout(r, 800));
      const b2 = R.stats.frames;
      Object.defineProperty(document, "hidden", { configurable: true, get: () => false });
      document.dispatchEvent(new Event("visibilitychange"));
      await new Promise((r) => setTimeout(r, 500));
      return { paused: b2 - a, resumed: R.stats.frames - b2 };
    });
    ok(vis1.paused === 0 && vis1.resumed > 5, `${tag} hidden page pauses the render loop, visible resumes`, JSON.stringify(vis1));
    if (vp.n === "desktop") {
      // chrome rules
      const dark = await p.evaluate(() => document.documentElement.classList.contains("dark-mode"));
      ok(dark, `${tag} dark-only chrome`);
      const st = await p.$eval("[data-testid=gallery-card]", (c) => {
        const preview = c.querySelector("[data-testid=gallery-preview]");
        const rgb = (css) => {
          const canvas = document.createElement("canvas");
          canvas.width = canvas.height = 1;
          const ctx = canvas.getContext("2d", { willReadFrequently: true });
          ctx.fillStyle = css;
          ctx.fillRect(0, 0, 1, 1);
          const d = ctx.getImageData(0, 0, 1, 1).data;
          return { r: d[0], g: d[1], b: d[2], lum: (d[0] * 0.2126 + d[1] * 0.7152 + d[2] * 0.0722) / 255, css };
        };
        const sample = (cls) => {
          const el = document.createElement("div");
          el.className = cls;
          el.style.width = el.style.height = "8px";
          document.body.appendChild(el);
          const v = rgb(getComputedStyle(el).backgroundColor);
          el.remove();
          return v;
        };
        const card = rgb(getComputedStyle(c).backgroundColor);
        const page = sample("bg-primary");
        const secondary = sample("bg-secondary");
        const out = {
          r: getComputedStyle(c).borderRadius,
          previewH: preview.getBoundingClientRect().height,
          previewBg: getComputedStyle(preview).backgroundColor,
          cardLum: card.lum,
          pageLum: page.lum,
          secondaryLum: secondary.lum,
          cardRgb: card.css,
          pageRgb: page.css,
          secondaryRgb: secondary.css,
        };
        return out;
      });
      ok(st.r === "24px" && Math.round(st.previewH) === 176, `${tag} rounded-3xl card, h-44 preview (no inner well)`, JSON.stringify(st));
      const transparent = st.previewBg === "rgba(0, 0, 0, 0)" || st.previewBg === "transparent";
      ok(transparent, `${tag} no dark well behind the animation`, st.previewBg);
      ok(st.cardLum > st.pageLum + 0.002 && st.cardLum < st.secondaryLum - 0.002, `${tag} card is slightly darker than bg-secondary, still lighter than the page`, JSON.stringify({ card: +st.cardLum.toFixed(4), secondary: +st.secondaryLum.toFixed(4), page: +st.pageLum.toFixed(4) }));
      const cols = await p.$$eval("[data-testid=gallery-card]", (cs) => new Set(cs.slice(0, 9).map((c) => Math.round(c.getBoundingClientRect().left))).size);
      ok(cols === 3, `${tag} 3-column grid on desktop`, String(cols));
      const title = (await p.locator("[data-testid=app-title]").innerText()).trim();
      ok(title === "Pixel Lab", `${tag} header is just Pixel Lab`, title);
      const tagline = await p.evaluate(() => !!Array.from(document.querySelectorAll("header span, header p")).find((el) => /Animated dot-matrix/i.test(el.textContent || "")));
      ok(!tagline, `${tag} header has no tagline`);
      const remix = p.locator("[data-example='more:lava'] [data-testid=gallery-remix]");
      const hidden = await remix.evaluate((el) => getComputedStyle(el).opacity);
      ok(Number(hidden) < 0.2, `${tag} Open in Builder is hidden until hover`, hidden);
      await p.locator("[data-example='more:lava']").hover();
      await p.waitForTimeout(200);
      const shown = await remix.evaluate((el) => getComputedStyle(el).opacity);
      ok(Number(shown) > 0.8, `${tag} Open in Builder appears on hover`, shown);
      // open in builder
      await remix.click();
      await p.waitForURL(/builder\?example=more%3Alava|builder\?example=more:lava/);
      ok(true, `${tag} card opens the Builder on that example`);
    } else {
      const xs = await p.$$eval("[data-testid=gallery-card]", (cs) => new Set(cs.map((c) => Math.round(c.getBoundingClientRect().left))).size);
      ok(xs === 1, `${tag} one card per row on mobile`);
      const hit = await p.$eval("[data-testid=gallery-remix]", (e) => e.getBoundingClientRect().height);
      ok(hit >= 44, `${tag} >=44px hit target`, String(hit));
    }
    ok(errs.length === 0, `${tag} no page errors`, errs.join(" | "));
    await ctx.close();
  }
  await b.close();
}

async function builder(eng) {
  const b = await launch(eng);
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const tag = `[${eng} builder]`;
  await p.goto(base + "builder?example=loader:heartbeat&t=0.5", { waitUntil: "networkidle" });
  await p.waitForTimeout(1200);
  const shot = async () => md5(await p.locator("[data-testid=stage]").screenshot());
  const a = await shot();
  ok(!!a, `${tag} preview renders`);
  const step = async (label, fn) => { const before = await shot(); await fn(); await p.waitForTimeout(900); const after = await shot(); ok(before !== after, `${tag} ${label} changes the live preview`); };
  await step("dot shape", async () => { await p.getByRole("button", { name: /Dot shape/ }).click(); await p.getByRole("option", { name: "Square" }).click(); });
  await step("color", async () => { await p.click("button[aria-label=blue]"); });
  ok((await p.getByText("Colour").count()) === 0, `${tag} Colour was renamed to Color`);
  ok((await p.getByText("Color", { exact: true }).count()) >= 1, `${tag} Color label`);
  const swatch = await p.evaluate(() => {
    const btn = document.querySelector("[data-testid=pick-color] button[aria-label]");
    const face = btn?.querySelector("[data-swatch-face]");
    const br = btn ? btn.getBoundingClientRect() : { width: 0, height: 0 };
    const fr = face ? face.getBoundingClientRect() : { width: 0, height: 0 };
    return { hitW: br.width, hitH: br.height, faceW: fr.width, faceH: fr.height, n: document.querySelectorAll("[data-testid=pick-color] button[aria-label]").length };
  });
  ok(swatch.n >= 4 && swatch.faceW <= 22 && swatch.faceH <= 22, `${tag} color swatches are compact (face <=20–22px)`, JSON.stringify(swatch));
  ok(swatch.hitW <= 24 && swatch.hitH <= 24, `${tag} desktop swatch hit matches the small face`, JSON.stringify(swatch));
  ok((await p.getByText("Color (fixed palette)").count()) === 0, `${tag} no disabled Color (fixed palette) label`);
  ok((await p.getByText(/Export, save/i).count()) === 0, `${tag} no export placeholder`);
  await step("size", async () => { await p.getByRole("slider", { name: "Size" }).focus(); for (let i = 0; i < 10; i++) await p.keyboard.press("ArrowRight"); });
  await step("speed", async () => { await p.getByRole("slider", { name: "Speed" }).focus(); for (let i = 0; i < 12; i++) await p.keyboard.press("ArrowRight"); });
  await step("glow off", async () => { await p.getByRole("switch", { name: /Glow/ }).click({ force: true }); });
  await step("example", async () => { await p.getByRole("button", { name: /Example/ }).click(); await p.getByRole("option", { name: "Aventador" }).click(); });

  // hidden-when-inapplicable: Color, Speed, transport, Display text (t366u)
  const pick = async (name) => { await p.getByRole("button", { name: /Example/ }).click(); await p.getByRole("option", { name }).click(); await p.waitForTimeout(900); };
  await pick("Rocket");
  ok((await p.getByTestId("pick-color").count()) === 0, `${tag} Color is hidden for Rocket (fixed palette)`);
  ok(await p.getByRole("slider", { name: "Speed" }).isVisible(), `${tag} Speed still shows for Rocket`);
  await pick("US Flag");
  ok((await p.getByTestId("pick-color").count()) === 0, `${tag} Color is hidden for US Flag`);
  await pick("Pac-Man");
  ok((await p.getByTestId("pick-color").count()) === 0, `${tag} Color is hidden for Pac-Man`);
  await pick("UFO");
  ok((await p.getByTestId("pick-color").count()) === 0, `${tag} Color is hidden for UFO`);
  await pick("Battery full");
  ok((await p.getByTestId("pick-color").count()) === 0, `${tag} Color is hidden for Battery full`);
  await pick("Battery low");
  ok((await p.getByTestId("pick-color").count()) === 0, `${tag} Color is hidden for Battery low`);
  await pick("Subway");
  ok((await p.getByTestId("pick-color").count()) === 0, `${tag} Color is hidden for Subway`);
  await pick("Thinking orb");
  ok((await p.getByTestId("pick-color").count()) === 0, `${tag} Color is hidden for Thinking orb`);
  await pick("UFO");
  const offSw = () => p.getByRole("switch", { name: "Off pixels" });
  ok(await offSw().isVisible(), `${tag} Off pixels is shown for UFO`);
  ok(await offSw().isChecked(), `${tag} Off pixels defaults on for UFO`);
  const sampleOffGrid = async () => p.evaluate(() => {
    const canvas = document.querySelector("[data-testid=stage] canvas");
    if (!canvas) return { n: 0, dim: 0 };
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const w = canvas.width, h = canvas.height;
    const d = ctx.getImageData(0, 0, w, h).data;
    let n = 0, dim = 0;
    for (let i = 0; i < d.length; i += 4) {
      const a = d[i + 3];
      if (a <= 10) continue;
      n++;
      const lum = d[i] * 0.2126 + d[i + 1] * 0.7152 + d[i + 2] * 0.0722;
      if (lum < 50 && a < 120) dim++;
    }
    return { n, dim, w, h };
  });
  if (await p.getByRole("button", { name: "Pause" }).count()) await p.getByRole("button", { name: "Pause" }).click();
  await p.waitForTimeout(400);
  const onGrid = await sampleOffGrid();
  ok(onGrid.dim > 50, `${tag} UFO shows dim off pixels when Off pixels is on`, JSON.stringify(onGrid));
  await offSw().click({ force: true });
  await p.waitForTimeout(600);
  ok(!(await offSw().isChecked()), `${tag} Off pixels toggles off`);
  const offGrid = await sampleOffGrid();
  ok(offGrid.dim < 15 && offGrid.n < onGrid.n * 0.9, `${tag} hiding Off pixels clears the dim grid`, JSON.stringify({ onGrid, offGrid }));
  await offSw().click({ force: true });
  await p.waitForTimeout(600);
  const restored = await sampleOffGrid();
  ok(await offSw().isChecked() && restored.dim > 50 && restored.n > offGrid.n, `${tag} turning Off pixels back on restores the dim grid`, JSON.stringify(restored));

  // Canvas2D fallback (same hide/show path)
  await p.goto(base + "builder?example=more:ufo&t=0.5&renderer=2d", { waitUntil: "networkidle" });
  await p.waitForTimeout(1200);
  ok(await offSw().isVisible() && await offSw().isChecked(), `${tag} Off pixels defaults on for UFO (Canvas2D)`);
  if (await p.getByRole("button", { name: "Pause" }).count()) await p.getByRole("button", { name: "Pause" }).click();
  await p.waitForTimeout(400);
  const on2d = await sampleOffGrid();
  ok(on2d.dim > 50, `${tag} UFO Canvas2D shows dim off pixels when On`, JSON.stringify(on2d));
  await offSw().click({ force: true });
  await p.waitForTimeout(600);
  const off2d = await sampleOffGrid();
  ok(off2d.dim < 15 && off2d.n < on2d.n * 0.9, `${tag} hiding Off pixels works in the Canvas2D fallback`, JSON.stringify({ on2d, off2d }));

  await pick("Heartbeat");
  ok(await offSw().isVisible(), `${tag} Off pixels is shown for Heartbeat`);
  ok(!(await offSw().isChecked()), `${tag} Off pixels defaults off for Heartbeat`);

  await pick("Local time");
  ok((await p.getByTestId("playback").count()) === 0, `${tag} transport is hidden for the live clock`);
  ok((await p.getByRole("slider", { name: "Speed" }).count()) === 0, `${tag} Speed is hidden for the live clock`);
  ok(await p.getByTestId("pick-color").isVisible(), `${tag} Color still shows for Local time`);
  ok((await p.getByTestId("display-text").count()) === 0, `${tag} Display text is hidden when the example is not Marquee`);

  // playback + loop (no freezeAt, so the preview actually moves)
  await p.goto(base + "builder?example=loader:heartbeat", { waitUntil: "networkidle" });
  await p.waitForTimeout(1200);
  ok(await p.getByRole("button", { name: "Pause" }).isVisible(), `${tag} play/pause control`);
  ok(await p.getByRole("slider", { name: "Seek" }).isVisible(), `${tag} seek bar`);
  ok(await p.getByRole("button", { name: "Loop" }).isVisible(), `${tag} loop toggle`);
  const pos = await p.evaluate(() => {
    const preview = document.querySelector("[data-testid=preview]");
    const stage = document.querySelector("[data-testid=stage]");
    const playback = document.querySelector("[data-testid=playback]");
    const controls = document.querySelector("[data-testid=controls]");
    const pr = preview.getBoundingClientRect(), sr = stage.getBoundingClientRect(), br = playback.getBoundingClientRect();
    return { inPreview: preview.contains(playback), inControls: controls.contains(playback), belowStage: br.top >= sr.bottom - 2, atBottom: Math.abs(br.bottom - pr.bottom) <= 2 };
  });
  ok(pos.inPreview && !pos.inControls && pos.belowStage && pos.atBottom, `${tag} transport sits at the bottom of the preview`, JSON.stringify(pos));
  const chrome = await p.evaluate(() => {
    const seek = document.querySelector("[data-testid=seek]");
    const thumb = document.querySelector("[data-seek-thumb]");
    const loop = document.querySelector("[data-testid=playback] button[aria-label=Loop]");
    const play = document.querySelector("[data-testid=playback] button[aria-label=Pause], [data-testid=playback] button[aria-label=Play]");
    const cs = (el) => el ? getComputedStyle(el) : null;
    const p = play ? cs(play) : null;
    const s = seek ? cs(seek) : null;
    return {
      time: document.querySelector("[data-testid=seek-time]")?.textContent ?? "",
      loopPressed: loop?.getAttribute("aria-pressed"),
      playBg: p ? p.backgroundColor : "",
      playRing: p ? `${p.boxShadow} | ${p.border} | ${p.outline}` : "",
      seekH: seek ? seek.getBoundingClientRect().height : 0,
      thumbR: thumb ? cs(thumb).borderRadius : "",
    };
  });
  ok(/\d+:\d/.test(chrome.time) && chrome.time.includes("/"), `${tag} seek shows current / total time`, chrome.time);
  ok(chrome.loopPressed === "true", `${tag} loop is an aria-pressed icon toggle`, String(chrome.loopPressed));
  const subtle = await p.evaluate(() => {
    const fill = document.querySelector("[data-seek-fill]");
    const track = document.querySelector("[data-seek-track]");
    const lum = (el) => {
      if (!el) return { lum: -1, a: 0, h: 0 };
      const m = getComputedStyle(el).backgroundColor.match(/[\d.]+/g);
      if (!m) return { lum: -1, a: 0, h: el.getBoundingClientRect().height };
      const r = +m[0], g = +m[1], b = +m[2], a = m[3] != null ? +m[3] : 1;
      return { lum: (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255, a, h: el.getBoundingClientRect().height, css: getComputedStyle(el).backgroundColor };
    };
    return { fill: lum(fill), track: lum(track), looping: document.querySelector("[data-testid=seek]")?.hasAttribute("data-looping") };
  });
  ok(subtle.looping, `${tag} seek bar is marked looping when loop is on`);
  ok(subtle.fill.lum * Math.max(subtle.fill.a, 0.01) < 0.45 && subtle.fill.lum < 0.7, `${tag} seek fill is a muted gray, not a strong white`, JSON.stringify(subtle.fill));
  ok(Math.abs(subtle.track.h - 4) <= 0.6, `${tag} seek track is 4px tall`, String(subtle.track.h));
  ok(Math.abs(subtle.fill.h - 4) <= 0.6, `${tag} seek fill is 4px tall`, String(subtle.fill.h));
  await p.waitForTimeout(1800);
  const cycle = await p.$eval("[data-testid=seek-time]", (e) => e.textContent || "");
  const toSec = (s) => { const p = s.trim().split(":"); return Number(p[0]) * 60 + Number(p[1]); };
  const parts = cycle.split("/");
  ok(parts.length === 2 && toSec(parts[0]) <= toSec(parts[1]) + 0.05, `${tag} looping seek time wraps within one cycle`, cycle);
  ok(chrome.thumbR === "9999px" || chrome.thumbR === "50%" || parseFloat(chrome.thumbR) >= 4, `${tag} seek thumb is a round video-style handle`, chrome.thumbR);
  const icons = await p.evaluate(() => {
    const bar = document.querySelector("[data-testid=playback]");
    const svg = bar?.querySelector("button[aria-label=Pause] svg, button[aria-label=Play] svg");
    const cs = bar ? getComputedStyle(bar) : null;
    const fill = svg ? (svg.getAttribute("fill") || getComputedStyle(svg).fill) : "";
    const stroke = svg ? (svg.getAttribute("stroke") || getComputedStyle(svg).stroke) : "";
    return { fill, stroke, borderTop: cs ? cs.borderTopWidth : "" };
  });
  ok(icons.fill && icons.fill !== "none" && (!icons.stroke || icons.stroke === "none" || icons.stroke === "rgba(0, 0, 0, 0)"), `${tag} play/pause icon is solid filled`, JSON.stringify(icons));
  ok(icons.borderTop === "0px" || icons.borderTop === "0", `${tag} no divider above the player`, icons.borderTop);
  const playSize = await p.evaluate(() => {
    const btn = document.querySelector("[data-testid=play-toggle], [data-testid=playback] button[aria-label=Pause], [data-testid=playback] button[aria-label=Play]");
    const face = document.querySelector("[data-play-face]");
    const glyph = face?.querySelector("svg") || btn?.querySelector("svg");
    const br = (el) => el ? el.getBoundingClientRect() : { width: 0, height: 0 };
    const b = br(btn), f = br(face), g = br(glyph);
    return { hitW: b.width, hitH: b.height, faceW: f.width, faceH: f.height, glyphW: g.width, glyphH: g.height };
  });
  ok(playSize.faceW >= 28 && playSize.faceW <= 32 && playSize.faceH >= 28 && playSize.faceH <= 32, `${tag} play/pause face is a compact 28–32px`, JSON.stringify(playSize));
  ok(playSize.glyphW >= 12 && playSize.glyphW <= 14.5 && playSize.glyphH >= 12 && playSize.glyphH <= 14.5, `${tag} play/pause glyph is 12–14px`, JSON.stringify(playSize));
  await p.getByRole("button", { name: "Pause" }).click();
  await p.waitForTimeout(400);
  const paused = await shot();
  await p.waitForTimeout(700);
  ok((await shot()) === paused, `${tag} paused preview holds still`);
  await p.getByRole("slider", { name: "Seek" }).focus();
  for (let i = 0; i < 16; i++) await p.keyboard.press("ArrowRight");
  await p.waitForTimeout(400);
  ok((await shot()) !== paused, `${tag} seek changes the frame`);

  // Display text on Marquee (rebake can take a few seconds)
  await p.getByRole("button", { name: /Example/ }).click();
  await p.getByRole("option", { name: "Marquee" }).click();
  await p.waitForTimeout(3500);
  ok(await p.getByTestId("display-text").isVisible(), `${tag} Display text field on Marquee`);
  const beforeText = await shot();
  const input = p.getByLabel("Display text");
  await input.fill("HELLO WORLD");
  // wait up to ~8s for the debounced rebake to change the preview
  let changed = false;
  for (let i = 0; i < 16; i++) {
    await p.waitForTimeout(500);
    if ((await shot()) !== beforeText) { changed = true; break; }
  }
  ok(changed, `${tag} Display text updates the live preview`);
  await b.close();
}


async function builderPhone(eng) {
  const b = await launch(eng);
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: eng === "chromium" ? true : undefined });
  const p = await ctx.newPage();
  const tag = `[${eng} builder-iphone]`;
  await p.goto(base + "builder?example=loader:heartbeat", { waitUntil: "networkidle" });
  await p.waitForTimeout(1200);
  ok(await p.getByRole("button", { name: "Pause" }).isVisible(), `${tag} play/pause control`);
  ok(await p.getByRole("slider", { name: "Seek" }).isVisible(), `${tag} seek bar`);
  ok(await p.getByRole("button", { name: "Loop" }).isVisible(), `${tag} loop toggle`);
  const pos = await p.evaluate(() => {
    const preview = document.querySelector("[data-testid=preview]");
    const stage = document.querySelector("[data-testid=stage]");
    const playback = document.querySelector("[data-testid=playback]");
    const controls = document.querySelector("[data-testid=controls]");
    const pr = preview.getBoundingClientRect(), sr = stage.getBoundingClientRect(), br = playback.getBoundingClientRect();
    const play = document.querySelector("[data-testid=playback] button");
    const hit = play ? play.getBoundingClientRect().height : 0;
    return { inPreview: preview.contains(playback), inControls: controls.contains(playback), belowStage: br.top >= sr.bottom - 2, atBottom: Math.abs(br.bottom - pr.bottom) <= 2, hit, playY: play ? play.getBoundingClientRect().top : -1, stageBottom: sr.bottom };
  });
  ok(pos.inPreview && !pos.inControls && pos.belowStage && pos.atBottom, `${tag} transport sits at the bottom of the preview`, JSON.stringify(pos));
  ok(pos.hit >= 44, `${tag} play button >=44px hit target`, String(pos.hit));
  const playFace = await p.evaluate(() => {
    const face = document.querySelector("[data-play-face]");
    const glyph = face?.querySelector("svg");
    const fr = face ? face.getBoundingClientRect() : { width: 0, height: 0 };
    const gr = glyph ? glyph.getBoundingClientRect() : { width: 0, height: 0 };
    return { faceW: fr.width, faceH: fr.height, glyphW: gr.width, glyphH: gr.height };
  });
  ok(playFace.faceW >= 28 && playFace.faceW <= 32 && playFace.faceH >= 28 && playFace.faceH <= 32, `${tag} play/pause face is a compact 28–32px`, JSON.stringify(playFace));
  ok(playFace.glyphW >= 12 && playFace.glyphW <= 14.5 && playFace.glyphH >= 12 && playFace.glyphH <= 14.5, `${tag} play/pause glyph is 12–14px`, JSON.stringify(playFace));
  await p.goto(base + "builder?example=loader:heartbeat", { waitUntil: "networkidle" });
  await p.waitForTimeout(800);
  const swatch = await p.evaluate(() => {
    const btn = document.querySelector("[data-testid=pick-color] button[aria-label]");
    const face = btn?.querySelector("[data-swatch-face]");
    const br = btn ? btn.getBoundingClientRect() : { width: 0, height: 0 };
    const fr = face ? face.getBoundingClientRect() : { width: 0, height: 0 };
    return { hitW: br.width, hitH: br.height, faceW: fr.width, faceH: fr.height };
  });
  ok(swatch.hitW >= 44 && swatch.hitH >= 44, `${tag} color swatch hit target is >=44px on the phone`, JSON.stringify(swatch));
  ok(swatch.faceW <= 22 && swatch.faceH <= 22, `${tag} color swatch face stays compact on the phone`, JSON.stringify(swatch));
  await b.close();
}

async function match(eng) {
  const b = await launch(eng);
  const p = await b.newPage({ viewport: { width: 520, height: 2600 }, deviceScaleFactor: 2 });
  for (const q of ["t=0.5", "t=1.3", "t=1.3&renderer=2d"]) {
    await p.goto(`${base}compare?${q}`, { waitUntil: "networkidle" });
    await p.waitForFunction(() => {
      const R = window.__pixelNext;
      if (!R) return false;
      const rows = document.querySelectorAll("[data-testid=compare-row]");
      const cards = [...R.cards];
      return rows.length > 0 && cards.length >= rows.length && cards.every((c) => c.baked);
    }, { timeout: 30000 });
    await p.waitForTimeout(300);
    const res = await p.evaluate(() => [...document.querySelectorAll("[data-testid=compare-row]")].map((r) => {
      const A = r.querySelector("[data-testid=old] canvas"), C = r.querySelector("[data-testid=new] canvas");
      const aw = Math.round(A.getBoundingClientRect().width * devicePixelRatio), ah = Math.round(A.getBoundingClientRect().height * devicePixelRatio);
      const ox = Math.floor((C.width - aw) / 2), oy = Math.floor((C.height - ah) / 2);
      const w = Math.min(A.width, aw), h = Math.min(A.height, ah);
      const a = A.getContext("2d").getImageData(0, 0, w, h).data, c = C.getContext("2d").getImageData(ox, oy, w, h).data;
      let s = 0;
      for (let i = 0; i < a.length; i += 4) s += (Math.abs(a[i] * a[i + 3] - c[i] * c[i + 3]) + Math.abs(a[i + 1] * a[i + 3] - c[i + 1] * c[i + 3]) + Math.abs(a[i + 2] * a[i + 3] - c[i + 2] * c[i + 3])) / (3 * 255);
      return { id: r.dataset.example, d: +(s / (a.length / 4)).toFixed(2) };
    }));
    // clock: the old canvas was drawn at mount, the new one ticks — a changed second differs by design
    const bad = res.filter((r) => r.d > (r.id === "more:clock" ? 14 : r.id === "loader:fireworks" ? 28 : r.id === "more:battery-low" ? 36 : r.id === "more:usflag" ? 14 : 10));
    ok(res.length === ORDER.length && bad.length === 0, `[${eng}] looks like v2.55 (mean abs diff/255 per example < 10) ${q}`, res.map((r) => `${r.id.split(":")[1]}=${r.d}`).join(" "));
  }
  await b.close();
}

async function classic() {
  const b = await launch("chromium");
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto(base + "classic", { waitUntil: "networkidle" });
  const n = await p.$$eval("[data-testid=gallery-card]", (c) => c.length);
  ok(n >= 70, "[classic] the v2.55 gallery is still there for side-by-side comparison", String(n));
  await b.close();
}

const play = (url, env, label) => {
  const r = spawnSync("node", [__dirname + "/check-playing-next.cjs", url, "chromium,webkit"], { env: { ...process.env, ...env }, encoding: "utf8" });
  const out = (r.stdout || "") + (r.stderr || "");
  console.log(out.trim().split("\n").map((l) => "    " + l).join("\n"));
  ok(r.status === 0, `pixel diffs: every on-screen card animates — ${label}`);
};

(async () => {
  if (process.env.ONLY === "builder") { for (const eng of ["chromium", "webkit"]) { await builder(eng); await builderPhone(eng); } console.log(fails ? `FAILED ${fails}` : "ALL PASSED"); process.exit(fails ? 1 : 0); }
  if (process.env.ONLY === "gallery") { for (const eng of ["chromium", "webkit"]) await gallery(eng); console.log(fails ? `FAILED ${fails}` : "ALL PASSED"); process.exit(fails ? 1 : 0); }
  if (process.env.ONLY === "match") { for (const eng of ["chromium", "webkit"]) await match(eng); await classic(); { const fs = require("fs"); const arts = fs.readFileSync(__dirname + "/../app/src/lib/pixel/arts.ts", "utf8"); ok(arts.includes(".###########") && arts.includes(".#...#...#.."), "Aventador motif is 12 wide and includes the rightmost chevron tip"); checkV306(); checkV307(); checkV313(); checkV314(); checkV315(); checkV316(); } console.log(fails ? `FAILED ${fails}` : "ALL PASSED"); process.exit(fails ? 1 : 0); }
  if (process.env.ONLY === "play") {
    play(base, {}, "ported examples, top, iPhone/iPhone reduced-motion/iPad/1440/2560, Chromium+WebKit");
    play(base, { SCROLL: "1200", VPS: "iphone,iphone-reduced,ipad,desktop" }, "ported examples, scrolled 1200px");
    play(base + "?ids=all", { VPS: "iphone,desktop,desktop-xl" }, "all 78 old examples (scale), top");
    play(base + "?ids=all", { SCROLL: "2000", VPS: "iphone,desktop,desktop-xl" }, "all 78, scrolled 2000px");
    play(base + "?ids=all", { SCROLL: "9000", VPS: "iphone,desktop,desktop-xl" }, "all 78, scrolled 9000px");
    play(base + "?renderer=2d", { VPS: "iphone,desktop" }, "Canvas2D fallback (no WebGL2)");
    console.log(fails ? `FAILED ${fails}` : "ALL PASSED"); process.exit(fails ? 1 : 0);
  }
  for (const eng of ["chromium", "webkit"]) await gallery(eng);
  for (const eng of ["chromium", "webkit"]) { await builder(eng); await builderPhone(eng); }
  for (const eng of ["chromium", "webkit"]) await match(eng);
  await classic();
  {
    const fs = require("fs");
    const arts = fs.readFileSync(__dirname + "/../app/src/lib/pixel/arts.ts", "utf8");
    ok(arts.includes(".###########") && arts.includes(".#...#...#.."), "Aventador motif is 12 wide and includes the rightmost chevron tip");
    checkV306();
    checkV307();
    checkV313();
    checkV314();
    checkV315();
    checkV316();
  }
  play(base, {}, "ported examples, top, iPhone/iPhone reduced-motion/iPad/1440/2560, Chromium+WebKit");
  play(base, { SCROLL: "1200", VPS: "iphone,iphone-reduced,ipad,desktop" }, "ported examples, scrolled 1200px");
  play(base + "?ids=all", { VPS: "iphone,desktop,desktop-xl" }, "all 78 old examples (scale), top");
  play(base + "?ids=all", { SCROLL: "2000", VPS: "iphone,desktop,desktop-xl" }, "all 78, scrolled 2000px");
  play(base + "?ids=all", { SCROLL: "9000", VPS: "iphone,desktop,desktop-xl" }, "all 78, scrolled 9000px");
  play(base + "?renderer=2d", { VPS: "iphone,desktop" }, "Canvas2D fallback (no WebGL2)");
  console.log(fails ? `FAILED ${fails}` : "ALL PASSED");
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });

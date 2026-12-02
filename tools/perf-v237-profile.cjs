// Isolate Chrome jank on Pixel Lab at 1440x900 DPR 2.
const pw = require("playwright-core");
const fs = require("fs");
const outDir = process.argv[3] || "/workspace/pixel-lab/review/v237";
const url = process.argv[2] || "http://127.0.0.1:4180/";
fs.mkdirSync(outDir, { recursive: true });

function stats(gaps) {
  if (!gaps.length) return null;
  const g = [...gaps].sort((a, b) => a - b);
  const q = (p) => g[Math.min(g.length - 1, Math.floor(p * (g.length - 1)))];
  const total = gaps.reduce((s, a) => s + a, 0);
  return {
    frames: gaps.length,
    fps: +((gaps.length / total) * 1000).toFixed(1),
    p50: +q(0.5).toFixed(2),
    p95: +q(0.95).toFixed(2),
    p99: +q(0.99).toFixed(2),
    max: +g[g.length - 1].toFixed(2),
    over16: gaps.filter((a) => a > 16.7).length,
    over33: gaps.filter((a) => a > 33.5).length,
    over50: gaps.filter((a) => a > 50).length,
  };
}

async function measure(pg, ms, label) {
  const raw = await pg.evaluate(async (ms) => {
    const gaps = [];
    const longtasks = [];
    let last = performance.now();
    let obs;
    try {
      obs = new PerformanceObserver((l) => l.getEntries().forEach((e) => longtasks.push({ d: e.duration, n: e.name })));
      obs.observe({ entryTypes: ["longtask"] });
    } catch {}
    await new Promise((resolve) => {
      const t0 = performance.now();
      const loop = (t) => {
        gaps.push(t - last);
        last = t;
        if (t - t0 < ms) requestAnimationFrame(loop);
        else resolve();
      };
      requestAnimationFrame(loop);
    });
    obs && obs.disconnect();
    const info = {
      animations: document.getAnimations().length,
      imgs: document.querySelectorAll("img").length,
      svgImgs: [...document.querySelectorAll("img")].filter((i) => (i.src || "").startsWith("data:image/svg")).length,
      filters: 0,
      colorMix: 0,
      keyframes: 0,
      dropShadow: 0,
    };
    for (const img of document.querySelectorAll("img")) {
      const s = img.src || "";
      if (!s.startsWith("data:image/svg")) continue;
      let svg = "";
      try { svg = decodeURIComponent(s.slice(s.indexOf(",") + 1)); } catch { continue; }
      if (/color-mix/.test(svg)) info.colorMix++;
      if (/@keyframes/.test(svg)) info.keyframes++;
      if (/drop-shadow/.test(svg)) info.dropShadow++;
      if (/filter:/.test(svg)) info.filters++;
    }
    const canvas = document.querySelector("[data-testid=main-preview]");
    info.canvas = canvas && {
      engine: canvas.getAttribute("data-engine"),
      px: canvas.getAttribute("data-px"),
      tiled: canvas.getAttribute("data-tiled"),
    };
    const ps = window.__previewStats || [];
    return { gaps, longtasks, info, previewStats: ps.slice(-5) };
  }, ms);
  const longTotal = raw.longtasks.reduce((s, t) => s + t.d, 0);
  return {
    label,
    rAF: stats(raw.gaps),
    longTasks: { n: raw.longtasks.length, totalMs: +longTotal.toFixed(1), max: raw.longtasks.length ? +Math.max(...raw.longtasks.map((t) => t.d)).toFixed(1) : 0 },
    info: raw.info,
  };
}

async function apply(pg, mode) {
  await pg.evaluate((mode) => {
    const hide = (sel, on) => document.querySelectorAll(sel).forEach((el) => { el.style.visibility = on ? "hidden" : ""; el.style.pointerEvents = on ? "none" : ""; });
    hide("[data-testid=app-logo] img, [data-testid=app-logo]", false);
    hide("[data-testid^=thumb-], [data-testid^=motion-thumb], [data-testid=gradient-preset], [data-testid=library-item]", false);
    hide("[data-testid=main-preview], [data-testid=main-preview-host], [data-testid=canvas]", false);
    if (mode === "hide-svg") {
      hide("img", true);
    } else if (mode === "hide-canvas") {
      hide("[data-testid=main-preview], [data-testid=main-preview-host], [data-testid=canvas]", true);
    } else if (mode === "hide-thumbs") {
      hide("[data-testid^=thumb-], [data-testid^=motion-thumb], [data-testid=gradient-preset], [data-testid=library-item], [data-testid=app-logo]", true);
    }
  }, mode);
}

(async () => {
  const b = await pw.chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox", "--disable-gpu-vsync"] });
  const results = {};
  async function run(name, cpu, setup) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: "dark" });
    const pg = await ctx.newPage();
    const cdp = await ctx.newCDPSession(pg);
    if (cpu > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
    await cdp.send("Performance.enable");
    await pg.addInitScript(() => { try { localStorage.clear(); } catch {} });
    await pg.goto(url, { waitUntil: "networkidle" });
    await pg.waitForTimeout(800);
    if (setup) await setup(pg);
    await pg.waitForTimeout(300);
    const m0 = (await cdp.send("Performance.getMetrics")).metrics;
    const t0 = Date.now();
    const row = await measure(pg, 3000, name);
    const m1 = (await cdp.send("Performance.getMetrics")).metrics;
    const metric = (m, n) => (m.find((x) => x.name === n) || {}).value || 0;
    const wall = Date.now() - t0;
    row.cpu = cpu;
    row.cdp = {
      taskMs: +((metric(m1, "TaskDuration") - metric(m0, "TaskDuration")) * 1000).toFixed(0),
      scriptMs: +((metric(m1, "ScriptDuration") - metric(m0, "ScriptDuration")) * 1000).toFixed(0),
      layoutMs: +((metric(m1, "LayoutDuration") - metric(m0, "LayoutDuration")) * 1000).toFixed(0),
      styleMs: +((metric(m1, "RecalcStyleDuration") - metric(m0, "RecalcStyleDuration")) * 1000).toFixed(0),
      wallMs: wall,
    };
    results[name] = row;
    console.log(JSON.stringify({ name, cpu, rAF: row.rAF, longTasks: row.longTasks, cdp: row.cdp, info: row.info }));
    await ctx.close();
  }

  await run("idle-cpu1", 1);
  await run("idle-cpu4", 4);
  await run("idle-hide-svg-cpu4", 4, async (pg) => apply(pg, "hide-svg"));
  await run("idle-hide-canvas-cpu4", 4, async (pg) => apply(pg, "hide-canvas"));
  await run("idle-hide-thumbs-cpu4", 4, async (pg) => apply(pg, "hide-thumbs"));
  await run("idle-glow-off-cpu4", 4, async (pg) => {
    const sw = pg.locator("[data-testid=switch-glow], [data-testid=color-glow] [role=switch], [data-testid=color-glow] button, [data-testid=color-glow] label");
    // click the Glow switch if it's on
    const glow = pg.locator("[data-testid=color-glow]");
    await glow.scrollIntoViewIfNeeded();
    const on = await glow.locator("[role=switch]").getAttribute("aria-checked");
    if (on === "true") await glow.locator("[role=switch]").click();
  });
  await run("idle-motion-closed-cpu4", 4, async (pg) => {
    const section = pg.locator("[data-section-id=motion]").first();
    if (await section.count()) {
      const expanded = await section.getAttribute("data-expanded");
      if (expanded === "true") {
        const btn = pg.locator("[data-testid=section-toggle-motion]").first();
        await btn.click();
      }
    }
  });
  await run("tiled-cpu4", 4, async (pg) => {
    await pg.getByRole("tab", { name: "Patterns" }).click();
    await pg.waitForTimeout(400);
    await pg.locator("[data-testid=switch-preview-tile]").click();
    await pg.waitForTimeout(800);
  });
  await run("tiled-cpu1", 1, async (pg) => {
    await pg.getByRole("tab", { name: "Patterns" }).click();
    await pg.waitForTimeout(400);
    await pg.locator("[data-testid=switch-preview-tile]").click();
    await pg.waitForTimeout(800);
  });

  fs.writeFileSync(outDir + "/profile-before.json", JSON.stringify(results, null, 2));
  console.log("wrote", outDir + "/profile-before.json");
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });

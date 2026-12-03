// v2.38 Chromium TaskDuration vs v2.37 (67ms / 189ms at 4x over 3s, 1440x900 DPR 2).
const pw = require("playwright-core");
const fs = require("fs");
const outDir = process.argv[3] || "/workspace/pixel-lab/review/v238";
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
  };
}

async function measure(pg, ms) {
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
    return {
      gaps,
      longtasks,
      info: {
        live: document.querySelectorAll("[data-testid=pixel-live], canvas[data-live='1']").length,
        cards: document.querySelectorAll("[data-testid=gallery-card]").length,
        still: document.querySelectorAll("img[data-thumb=still]").length,
        svgImgs: [...document.querySelectorAll("img")].filter((i) => (i.src || "").startsWith("data:image/svg")).length,
        gallery: !!document.querySelector("[data-testid=gallery]"),
        builder: !!document.querySelector("[data-testid=builder]"),
      },
    };
  }, ms);
  const longTotal = raw.longtasks.reduce((s, t) => s + t.d, 0);
  return {
    rAF: stats(raw.gaps),
    longTasks: { n: raw.longtasks.length, totalMs: +longTotal.toFixed(1), max: raw.longtasks.length ? +Math.max(...raw.longtasks.map((t) => t.d)).toFixed(1) : 0 },
    info: raw.info,
  };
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
    await pg.waitForTimeout(400);
    const m0 = (await cdp.send("Performance.getMetrics")).metrics;
    const t0 = Date.now();
    const row = await measure(pg, 3000);
    const m1 = (await cdp.send("Performance.getMetrics")).metrics;
    const metric = (m, n) => (m.find((x) => x.name === n) || {}).value || 0;
    row.cpu = cpu;
    row.cdp = {
      taskMs: +((metric(m1, "TaskDuration") - metric(m0, "TaskDuration")) * 1000).toFixed(0),
      scriptMs: +((metric(m1, "ScriptDuration") - metric(m0, "ScriptDuration")) * 1000).toFixed(0),
      layoutMs: +((metric(m1, "LayoutDuration") - metric(m0, "LayoutDuration")) * 1000).toFixed(0),
      styleMs: +((metric(m1, "RecalcStyleDuration") - metric(m0, "RecalcStyleDuration")) * 1000).toFixed(0),
      wallMs: Date.now() - t0,
    };
    results[name] = row;
    console.log(JSON.stringify({ name, cpu, rAF: row.rAF, longTasks: row.longTasks, cdp: row.cdp, info: row.info }));
    await ctx.close();
  }

  await run("gallery-cpu1", 1);
  await run("gallery-cpu4", 4);
  await run("builder-cpu1", 1, async (pg) => {
    await pg.locator("[data-testid=view-nav]").getByRole("tab", { name: "Builder", exact: true }).click();
    await pg.waitForTimeout(600);
  });
  await run("builder-cpu4", 4, async (pg) => {
    await pg.locator("[data-testid=view-nav]").getByRole("tab", { name: "Builder", exact: true }).click();
    await pg.waitForTimeout(600);
  });

  fs.writeFileSync(outDir + "/profile-v238-local.json", JSON.stringify(results, null, 2));
  console.log("wrote", outDir + "/profile-v238-local.json");
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });

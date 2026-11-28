// Frame-timing harness. usage: node perf.cjs <url> <engine=webkit|chromium> <profile=mobile|desktop> <cpuSlowdown=1> <out.json> [loaderPreset=Orbit]
// Scenario (~20s): 0-4s idle | 4-10s drag size slider + dot-size slider back and forth | 10-14s type in export Name (autosave each key) |
// 14-17s switch presets | 17-20s idle. Records rAF frame gaps, long tasks, CDP main-thread busy time (chromium).
const pw = require("playwright-core"); const fs = require("fs");
const [url, engine = "webkit", profile = "mobile", slowS = "1", outFile, preset = "Orbit"] = process.argv.slice(2); const slow = +slowS;
(async () => {
  const b = await pw[engine].launch();
  const ctxOpts = profile === "mobile" ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } : { viewport: { width: 1500, height: 1000 }, deviceScaleFactor: 2 };
  const ctx = await b.newContext(ctxOpts); const pg = await ctx.newPage();
  await pg.addInitScript(() => { try { localStorage.clear(); } catch {} localStorage.setItem("ui-theme", "dark"); localStorage.setItem("theme", "dark"); });
  const errs = []; pg.on("pageerror", (e) => errs.push(e.message));
  let cdp = null; if (engine === "chromium") { cdp = await ctx.newCDPSession(pg); await cdp.send("Emulation.setCPUThrottlingRate", { rate: slow }); await cdp.send("Performance.enable"); }
  await pg.goto(url, { waitUntil: "networkidle" });
  await pg.evaluate(() => { [...document.querySelectorAll("[role=tab]")].find((e) => e.textContent.trim() === "Loaders").click(); });
  await pg.waitForTimeout(300);
  await pg.getByTitle(preset).first().click(); await pg.waitForTimeout(500);
  const info = await pg.evaluate(() => ({ animations: document.getAnimations().length, imgs: document.querySelectorAll("img").length, svgImgs: [...document.querySelectorAll("img")].filter((i) => i.src.startsWith("data:image/svg")).length }));
  await pg.evaluate(() => { window.__f = []; window.__lt = []; window.__ph = "idle0"; window.__mark = []; let last = performance.now(); const loop = (t) => { window.__f.push([t, t - last, window.__ph]); last = t; requestAnimationFrame(loop); }; requestAnimationFrame(loop);
    try { new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__lt.push([e.startTime, e.duration, window.__ph]))).observe({ entryTypes: ["longtask"] }); } catch {} });
  const phase = (n) => pg.evaluate((n) => (window.__ph = n), n);
  const m0 = cdp ? (await cdp.send("Performance.getMetrics")).metrics : null;
  const slider = async (label, fromFrac, toFrac, secs) => { const t = pg.locator(`[aria-label="${label}"]`).first(); const box = await t.boundingBox(); if (!box) return; const y = box.y + box.height / 2; const end = Date.now() + secs * 1000; let dir = 1, f = fromFrac;
    await pg.mouse.move(box.x + box.width * f, y); await pg.mouse.down(); while (Date.now() < end) { f += dir * 0.02; if (f > toFrac) dir = -1; if (f < fromFrac) dir = 1; await pg.mouse.move(box.x + box.width * f, y); await pg.waitForTimeout(16); } await pg.mouse.up(); };
  await pg.evaluate(() => (document.querySelector("[data-testid=main-preview]") || document.querySelector("[data-testid=canvas] img"))?.scrollIntoView({ block: "center" })); await phase("idle"); await pg.waitForTimeout(4000);
  await phase("slider");
  // drag a parameter slider (Dot size) — the canvas size control is now a dropdown, not a slider
  { const t = pg.locator('[aria-label="Dot size"]').first(); const box = await t.boundingBox(); if (box) { const y = box.y + box.height / 2; let x = box.x + box.width / 2; const end = Date.now() + 3000; await pg.mouse.move(x, y); await pg.mouse.down(); let d = 1; while (Date.now() < end) { x += d * 4; if (x > box.x + box.width - 4) d = -1; if (x < box.x) d = 1; await pg.mouse.move(x, y); await pg.waitForTimeout(16); } await pg.mouse.up(); } }
  { const end = Date.now() + 3000; const t = pg.locator('[aria-label="Dot size"], [role=slider]').nth(4); await t.focus().catch(() => {}); let k = 0; while (Date.now() < end) { await pg.keyboard.press(k++ % 24 < 12 ? "ArrowRight" : "ArrowLeft"); await pg.waitForTimeout(16); } }
  await phase("typing"); { const inp = pg.locator('[data-testid=export-name] input, input[data-testid=export-name]').first(); await inp.click(); const end = Date.now() + 4000; let i = 0; while (Date.now() < end) { await pg.keyboard.type("abcdefghij"[i++ % 10]); await pg.waitForTimeout(70); } }
  await phase("presets"); { const names = ["Halo", "Sparkle", "Heartbeat", "Equalizer", "Spokes", "Rain", "Orbit"]; const end = Date.now() + 3000; let i = 0; while (Date.now() < end) { await pg.getByTitle(names[i++ % names.length]).first().click().catch(() => {}); await pg.waitForTimeout(400); } }
  await phase("idle2"); await pg.waitForTimeout(3500);
  const m1 = cdp ? (await cdp.send("Performance.getMetrics")).metrics : null;
  const raw = await pg.evaluate(() => ({ f: window.__f, lt: window.__lt, ps: window.__previewStats || [] }));
  const stats = (arr) => { if (!arr.length) return null; const g = arr.map((a) => a[1]).sort((a, b) => a - b); const q = (p) => g[Math.min(g.length - 1, Math.floor(p * g.length))]; const total = arr.reduce((s, a) => s + a[1], 0); return { frames: arr.length, fps: +((arr.length / total) * 1000).toFixed(1), p50: +q(0.5).toFixed(1), p95: +q(0.95).toFixed(1), p99: +q(0.99).toFixed(1), max: +g[g.length - 1].toFixed(1), over33: arr.filter((a) => a[1] > 33.5).length, over50: arr.filter((a) => a[1] > 50).length, over100: arr.filter((a) => a[1] > 100).length, droppedVs60: Math.round(total / 16.667 - arr.length) }; };
  const phases = {}; for (const p of ["idle", "slider", "typing", "presets", "idle2"]) phases[p] = stats(raw.f.filter((a) => a[2] === p));
  // frame gaps of the main preview's own render loop (worker / canvas engine); only present from v1.4 on
  const pq = (arr) => { if (!arr.length) return null; const g = [...arr].sort((a, b) => a - b); const q = (p) => g[Math.min(g.length - 1, Math.floor(p * g.length))]; const tot = arr.reduce((s, a) => s + a, 0); return { frames: arr.length, fps: +((arr.length / tot) * 1000).toFixed(1), p50: q(0.5), p95: q(0.95), max: g[g.length - 1], over33: arr.filter((a) => a > 33.5).length, over50: arr.filter((a) => a > 50).length, over100: arr.filter((a) => a > 100).length }; };
  const preview = raw.ps.length ? Object.fromEntries(["idle", "slider", "typing", "presets", "idle2"].map((p) => [p, pq(raw.ps.filter((s) => s.ph === p).flatMap((s) => s.gaps))])) : null;
  if (preview) preview.all = pq(raw.ps.flatMap((s) => s.gaps));
  const metric = (m, n) => (m ? m.find((x) => x.name === n).value : 0);
  const res = { url, engine, profile, cpuSlowdown: slow, ...info, all: stats(raw.f), phases, preview, longTasks: { n: raw.lt.length, over100: raw.lt.filter((l) => l[1] > 100).length, max: raw.lt.length ? +Math.max(...raw.lt.map((l) => l[1])).toFixed(0) : 0, totalMs: +raw.lt.reduce((s, l) => s + l[1], 0).toFixed(0) },
    cdp: cdp ? { taskMs: +((metric(m1, "TaskDuration") - metric(m0, "TaskDuration")) * 1000).toFixed(0), scriptMs: +((metric(m1, "ScriptDuration") - metric(m0, "ScriptDuration")) * 1000).toFixed(0), layoutMs: +((metric(m1, "LayoutDuration") - metric(m0, "LayoutDuration")) * 1000).toFixed(0), styleMs: +((metric(m1, "RecalcStyleDuration") - metric(m0, "RecalcStyleDuration")) * 1000).toFixed(0), wallMs: 20000 } : null, errors: errs };
  fs.writeFileSync(outFile, JSON.stringify(res, null, 2)); console.log(JSON.stringify({ engine, profile, slow, preview: preview && Object.fromEntries(Object.entries(preview).map(([k, v]) => [k, v && { fps: v.fps, p95: v.p95, max: v.max, over50: v.over50 }])), imgs: info.imgs, svgImgs: info.svgImgs, all: res.all, phases: Object.fromEntries(Object.entries(phases).map(([k, v]) => [k, v && { fps: v.fps, p95: v.p95, max: v.max, over50: v.over50 }])), longTasks: res.longTasks, cdp: res.cdp, errors: errs }));
  await b.close();
})();

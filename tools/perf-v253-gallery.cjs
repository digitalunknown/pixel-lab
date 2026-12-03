// v2.53 gallery profile: cold load, idle, and scroll on a phone-sized viewport with CPU throttling.
// Main thread: rAF gaps, long tasks, TaskDuration, sampling profile (self-time by function). Workers: CDP TaskDuration per worker + their own frame gaps.
const pw = require("playwright-core");
const fs = require("fs");
const url = process.argv[2] || "http://127.0.0.1:4192/";
const out = process.argv[3] || "/workspace/pixel-lab/review/v253/gallery-profile.json";
const cpuList = (process.argv[4] || "1,4").split(",").map(Number);

const q = (arr, p) => { const g = [...arr].sort((a, b) => a - b); return g.length ? g[Math.min(g.length - 1, Math.floor(p * (g.length - 1)))] : 0; };
const fpsStats = (gaps) => {
  if (!gaps.length) return null;
  const total = gaps.reduce((s, a) => s + a, 0);
  return { frames: gaps.length, fps: +((gaps.length / total) * 1000).toFixed(1), p50: +q(gaps, 0.5).toFixed(1), p95: +q(gaps, 0.95).toFixed(1), max: +Math.max(...gaps).toFixed(1), over20: gaps.filter((a) => a > 20).length, over34: gaps.filter((a) => a > 34).length, over50: gaps.filter((a) => a > 50).length };
};

const INIT = () => {
  window.__lt = [];
  window.__gaps = [];
  window.__wstats = new Map();
  window.__wnew = [];
  try { new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__lt.push({ s: e.startTime, d: e.duration }))).observe({ entryTypes: ["longtask"] }); } catch {}
  const W = window.Worker;
  let wid = 0;
  window.Worker = class extends W {
    constructor(...a) {
      const t = performance.now();
      super(...a);
      const id = ++wid;
      const rec = { id, at: t, ctor: performance.now() - t }; window.__wnew.push(rec);
      this.addEventListener("message", (e) => {
        const d = e.data;
        if (d && d.type === "ready" && rec.ready == null) rec.ready = performance.now() - t;
        if (d && d.type === "stats") { const arr = window.__wstats.get(id) || []; arr.push(...d.stats.gaps); window.__wstats.set(id, arr); }
      });
    }
  };
};

async function metrics(cdp) { return Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((m) => [m.name, m.value])); }

async function topFns(cdp, label, fn) {
  await cdp.send("Profiler.enable");
  await cdp.send("Profiler.setSamplingInterval", { interval: 250 });
  await cdp.send("Profiler.start");
  const r = await fn();
  const { profile } = await cdp.send("Profiler.stop");
  const self = new Map();
  const nodes = new Map(profile.nodes.map((n) => [n.id, n]));
  const dt = profile.timeDeltas;
  for (let i = 0; i < profile.samples.length; i++) {
    const n = nodes.get(profile.samples[i]);
    const f = n.callFrame;
    const key = `${f.functionName || "(anon)"} ${f.url.split("/").pop()}:${f.lineNumber}`;
    self.set(key, (self.get(key) || 0) + (dt[i] || 0) / 1000);
  }
  const rows = [...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => ({ fn: k, ms: +v.toFixed(0) }));
  return { result: r, top: rows };
}

async function rafWindow(pg, ms, scroll) {
  return pg.evaluate(async ({ ms, scroll }) => {
    window.__gaps = [];
    const lt0 = window.__lt.length;
    await new Promise((resolve) => {
      const t0 = performance.now();
      let last = t0, seq = 0;
      const el = document.scrollingElement;
      const loop = (t) => {
        window.__gaps.push(t - last); last = t;
        if (scroll && el) { el.scrollTop = Math.round(((t - t0) / ms) * scroll); }
        if (t - t0 < ms) requestAnimationFrame(loop); else resolve();
      };
      requestAnimationFrame(loop);
    });
    return { gaps: window.__gaps, lt: window.__lt.slice(lt0) };
  }, { ms, scroll });
}

(async () => {
  const b = await pw.chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox", "--disable-gpu-vsync"] });
  const results = {};
  for (const cpu of cpuList) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, colorScheme: "dark" });
    const pg = await ctx.newPage();
    const cdp = await ctx.newCDPSession(pg);
    await pg.addInitScript(INIT);
    if (process.env.INITJS) await pg.addInitScript(process.env.INITJS);
    await pg.addInitScript(() => { try { localStorage.clear(); } catch {} });
    // worker CDP sessions
    const wsess = [];
    cdp.on("Target.attachedToTarget", async ({ sessionId, targetInfo }) => { if (targetInfo.type === "worker") wsess.push(sessionId); });
    await cdp.send("Target.setAutoAttach", { autoAttach: true, waitForDebuggerOnStart: false, flatten: true });
    if (cpu > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
    await cdp.send("Performance.enable");
    const R = { cpu };

    // ---- cold load
    if (process.env.CSS) pg.on("domcontentloaded", () => pg.addStyleTag({ content: process.env.CSS }).catch(() => {}));
    const m0 = await metrics(cdp);
    const loadT0 = Date.now();
    const loadProf = await topFns(cdp, "load", async () => {
      await pg.goto(url, { waitUntil: "load" });
      await pg.waitForSelector("[data-testid=gallery-card]", { timeout: 60000 });
      await pg.waitForFunction(() => document.querySelectorAll("img[data-thumb=still]").length >= 20 || document.querySelectorAll("canvas[data-live='1']").length >= 1, null, { timeout: 90000 });
      await pg.waitForTimeout(1500);
      return Date.now() - loadT0;
    });
    const m1 = await metrics(cdp);
    const ltLoad = await pg.evaluate(() => window.__lt.slice());
    R.load = { wallMs: loadProf.result, mainTaskMs: +((m1.TaskDuration - m0.TaskDuration) * 1000).toFixed(0), mainScriptMs: +((m1.ScriptDuration - m0.ScriptDuration) * 1000).toFixed(0), longTasks: { n: ltLoad.length, totalMs: +ltLoad.reduce((s, t) => s + t.d, 0).toFixed(0), maxMs: +Math.max(0, ...ltLoad.map((t) => t.d)).toFixed(0) }, top: loadProf.top };
    await pg.waitForTimeout(1500);

    // ---- idle (top of page, just animating)
    await pg.evaluate(() => { document.scrollingElement.scrollTop = 0; });
    await pg.waitForTimeout(600);
    const wm0 = []; for (const s of wsess) { try { wm0.push((await cdp.send("Performance.getMetrics", {}, s)).metrics); } catch { wm0.push(null); } }
    const im0 = await metrics(cdp);
    const idle = await rafWindow(pg, 4000, 0);
    const im1 = await metrics(cdp);
    const wm1 = []; for (const s of wsess) { try { wm1.push((await cdp.send("Performance.getMetrics", {}, s)).metrics); } catch { wm1.push(null); } }
    R.idle = { rAF: fpsStats(idle.gaps), longTasks: { n: idle.lt.length, totalMs: +idle.lt.reduce((s, t) => s + t.d, 0).toFixed(0) }, mainTaskMs: +((im1.TaskDuration - im0.TaskDuration) * 1000).toFixed(0) };

    // worker cost
    const val = (arr, n) => (arr ? (arr.find((x) => x.name === n) || {}).value || 0 : 0);
    const wcost = wsess.map((s, i) => wm0[i] && wm1[i] ? { taskMs: +((val(wm1[i], "TaskDuration") - val(wm0[i], "TaskDuration")) * 1000).toFixed(0), scriptMs: +((val(wm1[i], "ScriptDuration") - val(wm0[i], "ScriptDuration")) * 1000).toFixed(0) } : null).filter(Boolean);
    const live = await pg.evaluate(() => ({ live: document.querySelectorAll("canvas[data-live='1']").length, workers: window.__wnew.length }));
    const wfps = await pg.evaluate(() => [...window.__wstats.entries()].map(([id, g]) => ({ id, n: g.length })).slice(-12));
    R.idle.workers = { attached: wsess.length, withMetrics: wcost.length, totalTaskMs: wcost.reduce((s, w) => s + w.taskMs, 0), maxTaskMs: Math.max(0, ...wcost.map((w) => w.taskMs)), perWorker: wcost, liveCanvases: live.live };

    // frame gaps inside the live workers, last ~4s (recent window of each live worker)
    const wgaps = await pg.evaluate(() => { const o = []; for (const [id, g] of window.__wstats) o.push({ id, gaps: g.slice(-200) }); return o; });
    const allG = wgaps.flatMap((w) => w.gaps).filter((g) => g > 0 && g < 2000);
    R.idle.workerFrames = allG.length ? { n: allG.length, mean: +(allG.reduce((s, a) => s + a, 0) / allG.length).toFixed(1), p50: +q(allG, 0.5).toFixed(1), p95: +q(allG, 0.95).toFixed(1), max: +Math.max(...allG).toFixed(1), over20: allG.filter((a) => a > 20).length, over34: allG.filter((a) => a > 34).length } : null;
    R.idle.perWorkerFps = wgaps.map((w) => { const g = w.gaps.filter((x) => x > 0 && x < 2000); return g.length ? +(1000 / (g.reduce((s, a) => s + a, 0) / g.length)).toFixed(0) : null; }).filter((x) => x != null);

    // ---- scroll: programmatic scroll through the whole feed in 6s (compositor + main thread work from live/still swaps)
    await pg.evaluate(() => { window.__wnew.length = 0; });  // note: ids index into __wnew, so keep ids stable by only reading after
    const sh = await pg.evaluate(() => document.scrollingElement.scrollHeight - innerHeight);
    const sm0 = await metrics(cdp);
    const scrollProf = await topFns(cdp, "scroll", async () => rafWindow(pg, 8000, sh));
    const sm1 = await metrics(cdp);
    const sc = scrollProf.result;
    const swaps = await pg.evaluate(() => ({ readyMs: (() => { const r = window.__wnew.map((w) => w.ready).filter((x) => x != null).sort((a, b) => a - b); return { n: r.length, p50: +(r[Math.floor(r.length / 2)] || 0).toFixed(0), p95: +(r[Math.floor(r.length * 0.95)] || 0).toFixed(0), max: +(r[r.length - 1] || 0).toFixed(0) }; })(), newWorkers: window.__wnew.length, ctorMs: +window.__wnew.reduce((s, w) => s + w.ctor, 0).toFixed(1), ctorMax: +Math.max(0, ...window.__wnew.map((w) => w.ctor)).toFixed(1) }));
    R.scroll = { px: sh, rAF: fpsStats(sc.gaps), longTasks: { n: sc.lt.length, totalMs: +sc.lt.reduce((s, t) => s + t.d, 0).toFixed(0), maxMs: +Math.max(0, ...sc.lt.map((t) => t.d)).toFixed(0) }, mainTaskMs: +((sm1.TaskDuration - sm0.TaskDuration) * 1000).toFixed(0), mainScriptMs: +((sm1.ScriptDuration - sm0.ScriptDuration) * 1000).toFixed(0), workersCreated: swaps, top: scrollProf.top };
    // ---- touch fling scroll (compositor-driven like a real finger): 6 flicks of 2500px at 2500px/s, rAF gaps measured on the main thread
    await pg.evaluate(() => { document.scrollingElement.scrollTop = 0; });
    await pg.waitForTimeout(800);
    await pg.evaluate(() => { window.__gaps = []; window.__lt0 = window.__lt.length; window.__wnew.length = 0; window.__rec = true; const t0 = performance.now(); let last = t0; const f = (t) => { if (!window.__rec) return; window.__gaps.push(t - last); last = t; requestAnimationFrame(f); }; requestAnimationFrame(f); });
    const fm0 = await metrics(cdp);
    const fw0 = []; for (const s of wsess) { try { fw0.push((await cdp.send("Performance.getMetrics", {}, s)).metrics); } catch { fw0.push(null); } }
    const fT0 = Date.now();
    for (let i = 0; i < 6; i++) await cdp.send("Input.synthesizeScrollGesture", { x: 200, y: 700, yDistance: -2500, speed: 2500, gestureSourceType: "mouse" });
    const fMs = Date.now() - fT0;
    const fm1 = await metrics(cdp);
    const fr = await pg.evaluate(() => { window.__rec = false; return { gaps: window.__gaps, lt: window.__lt.slice(window.__lt0), pos: document.scrollingElement.scrollTop, nw: window.__wnew.length }; });
    R.fling = { wallMs: fMs, scrolledPx: fr.pos, rAF: fpsStats(fr.gaps), longTasks: { n: fr.lt.length, totalMs: +fr.lt.reduce((s, t) => s + t.d, 0).toFixed(0), maxMs: +Math.max(0, ...fr.lt.map((t) => t.d)).toFixed(0) }, mainTaskMs: +((fm1.TaskDuration - fm0.TaskDuration) * 1000).toFixed(0), mainScriptMs: +((fm1.ScriptDuration - fm0.ScriptDuration) * 1000).toFixed(0), workersCreated: fr.nw };
    results["cpu" + cpu] = R;
    console.log(JSON.stringify({ cpu, load: { ...R.load, top: undefined }, idle: R.idle, scroll: { ...R.scroll, top: undefined }, fling: R.fling }));
    console.log("load top:", JSON.stringify(R.load.top.slice(0, 8)));
    console.log("scroll top:", JSON.stringify(R.scroll.top.slice(0, 8)));
    await ctx.close();
  }
  fs.writeFileSync(out, JSON.stringify(results, null, 1));
  console.log("wrote", out);
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });

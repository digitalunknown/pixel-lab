// Desktop gallery (inner scroller): idle 4s + 6 wheel flings, CPU throttle; then check cards on screen are live after rest.
const pw = require("playwright-core");
const url = process.argv[2]; const cpu = +(process.argv[3] || 4); const W = +(process.argv[4] || 1440), H = +(process.argv[5] || 900);
(async () => {
  const b = await pw.chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  const pg = await ctx.newPage(); const cdp = await ctx.newCDPSession(pg);
  await pg.goto(url); await pg.waitForSelector("[data-testid=gallery-card]"); await pg.waitForTimeout(3000);
  if (cpu > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
  await cdp.send("Performance.enable");
  const m = async () => Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((x) => [x.name, x.value]));
  const rec = () => pg.evaluate(() => { window.__g = []; window.__on = true; let l = performance.now(); const f = (t) => { if (!window.__on) return; window.__g.push(t - l); l = t; requestAnimationFrame(f); }; requestAnimationFrame(f); });
  const stop = () => pg.evaluate(() => { window.__on = false; const g = window.__g.slice(1); const tot = g.reduce((a, b) => a + b, 0); return { fps: +(g.length / tot * 1000).toFixed(1), over20: g.filter((x) => x > 20).length, max: +Math.max(...g).toFixed(0) }; });
  let a = await m(); await rec(); await pg.waitForTimeout(4000); let r = await stop(); let z = await m();
  const live = await pg.evaluate(() => document.querySelectorAll("canvas[data-live='1']").length);
  console.log(`idle   live=${live} main=${((z.TaskDuration - a.TaskDuration) * 1000).toFixed(0)}ms/4s`, JSON.stringify(r));
  a = await m(); await rec();
  for (let i = 0; i < 6; i++) await cdp.send("Input.synthesizeScrollGesture", { x: W / 2, y: H / 2, yDistance: -1500, speed: 2500, gestureSourceType: "mouse" });
  r = await stop(); z = await m();
  console.log(`fling  main=${((z.TaskDuration - a.TaskDuration) * 1000).toFixed(0)}ms`, JSON.stringify(r));
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 }); await pg.waitForTimeout(1500);
  const s = await pg.evaluate(() => { const vh = innerHeight; const cs = [...document.querySelectorAll("[data-testid=gallery-card]")].filter((c) => { const r = c.querySelector("[data-testid=gallery-preview]").getBoundingClientRect(); return Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0)) / r.height >= 0.6; }); return { scrolled: document.querySelector("[data-testid=gallery]").scrollTop, onScreen: cs.length, live: cs.filter((c) => c.querySelector("canvas[data-live='1']")).length, stills: cs.filter((c) => !c.querySelector("canvas[data-live='1']")).map((c) => c.dataset.example) }; });
  console.log("after wheel scroll + rest", JSON.stringify(s));
  await b.close();
})();

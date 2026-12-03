// Scroll smoothness, old (v2.55) vs new. Same metric for both apps: rAF frame times + main-thread task time
// over 4s idle and over 6 flings (wheel on desktop, touch on phone). GPU=1 (default) = accelerated-canvas Chrome.
// usage: node tools/perf-next.cjs <url> <cpu> <vp: desktop|desktop-xl|iphone>
const url = process.argv[2]; const cpu = +(process.argv[3] || 1); const vpName = process.argv[4] || "desktop";
const VP = { desktop: { w: 1440, h: 900, dpr: 2 }, "desktop-xl": { w: 2560, h: 1440, dpr: 1 }, iphone: { w: 390, h: 844, dpr: 3, mobile: true } }[vpName];
(async () => {
  const b = await require("./next-launch.cjs")("chromium");
  const ctx = await b.newContext({ viewport: { width: VP.w, height: VP.h }, deviceScaleFactor: VP.dpr, isMobile: !!VP.mobile, hasTouch: !!VP.mobile });
  const pg = await ctx.newPage(); const cdp = await ctx.newCDPSession(pg);
  await pg.goto(url); await pg.waitForSelector("[data-testid=gallery-card]"); await pg.waitForTimeout(3000);
  if (cpu > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
  await cdp.send("Performance.enable");
  const m = async () => Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((x) => [x.name, x.value]));
  const rec = () => pg.evaluate(() => { window.__g = []; window.__on = true; let l = performance.now(); const f = (t) => { if (!window.__on) return; window.__g.push(t - l); l = t; requestAnimationFrame(f); }; requestAnimationFrame(f); });
  const stop = () => pg.evaluate(() => { window.__on = false; const g = window.__g.slice(1); const tot = g.reduce((a, b) => a + b, 0); return { fps: +(g.length / tot * 1000).toFixed(1), over20: g.filter((x) => x > 20).length, over34: g.filter((x) => x > 34).length, max: +Math.max(...g).toFixed(0) }; });
  const onScreen = () => pg.evaluate(() => [...document.querySelectorAll("[data-testid=gallery-preview]")].filter((w) => { const r = w.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }).length);
  let a = await m(); await rec(); await pg.waitForTimeout(4000); let r = await stop(); let z = await m();
  const res = { url, cpu, vp: vpName, onScreen: await onScreen() };
  res.idle = { ...r, mainMs: Math.round((z.TaskDuration - a.TaskDuration) * 1000) };
  a = await m(); await rec(); const t0 = Date.now();
  for (let i = 0; i < 6; i++) await cdp.send("Input.synthesizeScrollGesture", { x: VP.w / 2, y: VP.h * 0.7, yDistance: i % 3 === 2 ? 1500 : -1500, speed: 2500, gestureSourceType: VP.mobile ? "touch" : "mouse" });
  r = await stop(); z = await m();
  res.fling = { ...r, mainMs: Math.round((z.TaskDuration - a.TaskDuration) * 1000), secs: +((Date.now() - t0) / 1000).toFixed(1) };
  console.log(JSON.stringify(res));
  await b.close();
})();

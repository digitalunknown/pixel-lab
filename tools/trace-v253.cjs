// Chrome trace of the Gallery on a phone viewport: where does each thread spend time during idle and scroll?
const pw = require("playwright-core");
const fs = require("fs");
const url = process.argv[2] || "http://127.0.0.1:4192/";
const cpu = +(process.argv[3] || 4);
const phase = process.argv[4] || "scroll"; // idle | scroll
(async () => {
  const b = await pw.chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const pg = await ctx.newPage();
  await pg.goto(url); await pg.waitForSelector("[data-testid=gallery-card]"); await pg.waitForTimeout(3500);
  if (process.env.CSS) await pg.addStyleTag({ content: process.env.CSS });
  if (process.env.JS) await pg.evaluate(process.env.JS);
  await pg.waitForTimeout(800);
  const cdp = await ctx.newCDPSession(pg);
  if (cpu > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
  const events = [];
  cdp.on("Tracing.dataCollected", (d) => events.push(...d.value));
  await cdp.send("Tracing.start", { traceConfig: { includedCategories: ["devtools.timeline", "toplevel", "disabled-by-default-devtools.timeline", "gpu", "cc", "blink", "viz"], recordMode: "recordAsMuchAsPossible" }, transferMode: "ReportEvents" });
  const dur = 6000;
  await pg.evaluate(async ({ dur, phase }) => {
    const el = document.scrollingElement; const max = el.scrollHeight - innerHeight; const t0 = performance.now();
    await new Promise((res) => { const f = (t) => { if (phase === "scroll") el.scrollTop = ((t - t0) / dur) * max; if (t - t0 < dur) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
  }, { dur, phase });
  const done = new Promise((r) => cdp.once("Tracing.tracingComplete", r));
  await cdp.send("Tracing.end"); await done;
  const names = {};
  for (const e of events) if (e.ph === "M" && e.name === "thread_name") names[e.pid + ":" + e.tid] = e.args.name;
  const byThread = {}; const byName = {};
  for (const e of events) {
    if (e.ph !== "X" || !e.dur) continue;
    const th = names[e.pid + ":" + e.tid] || "?" + e.tid;
    if (e.name === "ThreadControllerImpl::RunTask" || e.name === "ThreadControllerImpl::RunTask") { byThread[th] = (byThread[th] || 0) + e.dur / 1000; }
  }
  // main thread breakdown by (leaf-ish) names
  const mainKeys = new Set(["Layout", "UpdateLayoutTree", "PrePaint", "Paint", "Layerize", "Commit", "FunctionCall", "EvaluateScript", "RunTask", "ParseHTML", "ImageDecodeTask", "Decode Image", "Draw LazyPixelRef", "HitTest", "IntersectionObserverController::ComputeIntersections", "ResizeObserver", "FireAnimationFrame", "EventDispatch", "MinorGC", "MajorGC", "V8.GC_MC_BACKGROUND_MARKING", "V8.Compile", "v8.compile", "v8.run", "v8.callFunction", "HTMLImageElement", "ProxyMain::BeginMainFrame", "UpdateLayer", "RasterTask", "ImageUploadTask", "GPUTask", "GpuRasterTask", "DrawFrame", "WorkerThreadStart", "WorkerGlobalScope", "Worker"]);
  for (const e of events) {
    if (e.ph !== "X" || !e.dur) continue;
    const th = names[e.pid + ":" + e.tid] || "?";
    const k = th + " | " + e.name;
    byName[k] = (byName[k] || 0) + e.dur / 1000;
  }
  console.log(`cpu ${cpu} phase ${phase} over ${dur}ms; busy ms per thread (sum of RunTask):`);
  Object.entries(byThread).sort((a, b) => b[1] - a[1]).slice(0, 14).forEach(([k, v]) => console.log(v.toFixed(0).padStart(7), k));
  console.log("top event names (inclusive, overlapping):");
  Object.entries(byName).filter(([k]) => !k.includes("RunTask") && !k.includes("ThreadControllerImpl")).sort((a, b) => b[1] - a[1]).slice(0, 28).forEach(([k, v]) => console.log(v.toFixed(0).padStart(7), k));
  await b.close();
})();

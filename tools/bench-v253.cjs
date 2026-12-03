// Per-example draw cost of the gallery renderer (same drawScene the workers run), at 1x and 4x CPU throttle.
const pw = require("playwright-core");
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");
const out = process.argv[2] || "/workspace/pixel-lab/review/v253/bench-before.json";
const bundle = "/tmp/bench-v253.js";
execSync(`npx esbuild tools/v253-bench-entry.ts --bundle --platform=browser --format=iife --global-name=B --outfile=${bundle}`, { cwd: path.resolve(__dirname, ".."), stdio: "pipe" });
const js = fs.readFileSync(bundle, "utf8");
(async () => {
  const b = await pw.chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
  const res = {};
  for (const cpu of [1, 4]) for (const mode of (process.env.MODES||"B").split(",")) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
    const pg = await ctx.newPage();
    const cdp = await ctx.newCDPSession(pg);
    if (cpu > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
    await pg.setContent("<!doctype html><body></body>");
    if (mode === "A") await pg.addScriptTag({ content: "Object.defineProperty(OffscreenCanvasRenderingContext2D.prototype,'filter',{get(){return undefined},set(){}})" });
    await pg.addScriptTag({ content: js });
    res["cpu" + cpu + (mode === "A" ? "A" : "")] = await pg.evaluate(() => B.ids().map((id) => B.benchExample(id, 40)));
    await ctx.close();
  }
  await b.close();
  fs.writeFileSync(out, JSON.stringify(res, null, 1));
  if (res.cpu1A) { const a = res.cpu1A, bb = res.cpu1; console.log("SAFARI-STYLE path A (shadowBlur) vs B: sum ms/frame over all 76:", a.reduce((s, r) => s + r.meanMs, 0).toFixed(1), "vs", bb.reduce((s, r) => s + r.meanMs, 0).toFixed(1)); [...a].sort((x, y) => y.meanMs - x.meanMs).slice(0, 10).forEach((r) => console.log(" A", String(r.meanMs).padStart(7), r.id, r.groups + "g")); const a4 = res.cpu4A; console.log(" A 4x mean per example:", (a4.reduce((s, r) => s + r.meanMs, 0) / a4.length).toFixed(2)); }
  const rows = res.cpu1.map((r, i) => ({ ...r, ms4x: res.cpu4[i].meanMs }));
  rows.sort((a, b) => b.meanMs - a.meanMs);
  console.log("top 18 by mean ms/frame at 1x (4x in last col):");
  for (const r of rows.slice(0, 18)) console.log(String(r.meanMs).padStart(7), String(r.ms4x).padStart(7), String(r.groups).padStart(4) + "g", r.px.padStart(9), r.glow ? "glow" : "    ", r.id);
  const sum1 = res.cpu1.reduce((s, r) => s + r.meanMs, 0), n = res.cpu1.length;
  console.log("examples:", n, "mean of means 1x:", (sum1 / n).toFixed(3), "median:", rows[Math.floor(n / 2)].meanMs);
  const setup = [...res.cpu1].sort((a, b) => b.modelMs + b.sceneMs - a.modelMs - a.sceneMs).slice(0, 6);
  console.log("slowest scene builds (ms model+scene):", setup.map((r) => `${r.id}:${(r.modelMs + r.sceneMs).toFixed(1)}`).join("  "));
})().catch((e) => { console.error(e); process.exit(1); });

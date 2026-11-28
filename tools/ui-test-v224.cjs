// v2.24: upright Flame — wide rounded base, hot core low-centre, swaying tip.
const pw = require("playwright-core");
const L = require("./lib.cjs");
const url = process.argv[2] || "http://127.0.0.1:4177/";
let failed = 0;
function ok(cond, msg, extra) {
  if (cond) console.log("ok  " + msg);
  else {
    failed++;
    console.log("FAIL " + msg + (extra !== undefined ? "  " + extra : ""));
  }
}
const launch = () => pw.chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });

const opacityAt = (stops, u) => {
  if (!stops?.length) return 0;
  u -= Math.floor(u);
  if (u <= stops[0].t) return stops[0].o;
  let i = 0;
  while (i < stops.length - 2 && u >= stops[i + 1].t) i++;
  const a = stops[i], b = stops[i + 1] ?? a;
  const span = b.t - a.t;
  return span <= 0 ? b.o : a.o + (b.o - a.o) * Math.min(1, Math.max(0, (u - a.t) / span));
};
const opacityAtDot = (m, d, t) => opacityAt(m.curves[d.ci], t - (d.p ?? 0));
const gxOf = (m, d) => Math.round((d.x - m.padPx - m.inset) / m.cell);
const gyOf = (m, d) => Math.round((d.y - m.padPx - m.inset) / m.cell);
const hasHex = (code, hex) => new RegExp(hex.replace("#", "#?"), "i").test(code) || new RegExp("0x" + hex.slice(1), "i").test(code);
const widthAt = (m, gy) => new Set(m.lit.filter((d) => gyOf(m, d) === gy).map((d) => gxOf(m, d))).size;
const sampleRole = (m, role, t) =>
  m.lit.filter((d) => L.flameRole(gxOf(m, d), gyOf(m, d), 9, 9) === role).map((d) => opacityAtDot(m, d, t));

{
  const p = L.LOADER_PRESETS.find((x) => x.id === "flame");
  const cfg = L.clampConfig(L.applyLoaderPreset(p));
  ok(L.MAIN_LOADER_PRESETS.some((x) => x.id === "flame") && !L.MORE_LOADER_IDS.has("flame"), "Flame stays a Loaders-tab preset");
  ok(cfg.colors[0].toLowerCase() === "#ff2a00" && cfg.colors[1].toLowerCase() === "#ff9a00" && cfg.colors[2].toLowerCase() === "#fff1a0", "saturated fire palette", cfg.colors.join(","));
  const m = L.buildModel(cfg);
  ok(widthAt(m, 8) === 5 && widthAt(m, 7) === 7, "base is 5–7 wide with a rounded bottom row", `${widthAt(m, 8)} at y8, ${widthAt(m, 7)} at y7`);
  ok(widthAt(m, 0) === 1 && widthAt(m, 1) === 3, "tip is pointed (1 cell) with a 3-cell sway row under it", `${widthAt(m, 0)}/${widthAt(m, 1)}`);
  ok(widthAt(m, 8) < widthAt(m, 7) && widthAt(m, 0) < widthAt(m, 7), "silhouette is upright — wide at the bottom, narrow at the top");
  const cores = m.lit.filter((d) => L.flameRole(gxOf(m, d), gyOf(m, d), 9, 9) === "core");
  const coreYs = cores.map((d) => gyOf(m, d));
  ok(cores.length >= 3 && Math.min(...coreYs) >= 5 && Math.max(...coreYs) >= 7, "hot core sits low-centre in the base", `${Math.min(...coreYs)}–${Math.max(...coreYs)} n=${cores.length}`);
  ok(cores.every((d) => (d.fill || "").toLowerCase() === "#fff1a0"), "core is near-white / yellow");
  const tipFills = m.lit.filter((d) => ["tip", "tipL", "tipR"].includes(L.flameRole(gxOf(m, d), gyOf(m, d), 9, 9))).map((d) => (d.fill || "").toLowerCase());
  ok(tipFills.every((f) => f.startsWith("#ff") && f !== "#fff1a0"), "tip and edges use a deep red, not the core colour", tipFills.join(","));
  ok(L.flameRole(3, 1, 9, 9) === "tipL" && L.flameRole(5, 1, 9, 9) === "tipR" && L.flameRole(4, 0, 9, 9) === "tip", "tip has left/right sway cells");
  ok(["tongue", "edge"].includes(L.flameRole(1, 3, 9, 9)) && ["tongue", "edge"].includes(L.flameRole(7, 3, 9, 9)), "side tongues sit on the upper body");

  const ts = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875];
  const coreMin = Math.min(...ts.flatMap((t) => sampleRole(m, "core", t)));
  const midMin = Math.min(...ts.flatMap((t) => sampleRole(m, "mid", t)));
  const edgeMin = Math.min(...ts.flatMap((t) => sampleRole(m, "edge", t)));
  ok(coreMin >= 0.9, "core stays bright", coreMin);
  ok(midMin >= 0.85, "body of the base stays stable", midMin);
  ok(edgeMin >= 0.7, "base edges stay on", edgeMin);
  const tipL = ts.map((t) => Math.max(0, ...sampleRole(m, "tipL", t)));
  const tipR = ts.map((t) => Math.max(0, ...sampleRole(m, "tipR", t)));
  ok(Math.max(...tipL) >= 0.85 && Math.min(...tipL) <= 0.15, "tip sways to the left", `${Math.min(...tipL).toFixed(2)}–${Math.max(...tipL).toFixed(2)}`);
  ok(Math.max(...tipR) >= 0.85 && Math.min(...tipR) <= 0.15, "tip sways to the right", `${Math.min(...tipR).toFixed(2)}–${Math.max(...tipR).toFixed(2)}`);
  const leanL = ts.filter((_, i) => tipL[i] > 0.7 && tipR[i] < 0.3).length;
  const leanR = ts.filter((_, i) => tipR[i] > 0.7 && tipL[i] < 0.3).length;
  ok(leanL >= 1 && leanR >= 1, "left and right leans happen on different frames", `L=${leanL} R=${leanR}`);
  const tong = ts.flatMap((t) => sampleRole(m, "tongue", t));
  ok(Math.min(...tong) <= 0.05 && Math.max(...tong) >= 0.85, "side tongues lick on and off", `${Math.min(...tong).toFixed(2)}–${Math.max(...tong).toFixed(2)}`);
  ok(m.curves.length <= 10 && Math.max(...m.curves.map((c) => c.length)) <= 12, "shared role curves stay compact", `${m.curves.length} curves`);
  const sizes = {};
  for (const fmt of ["react", "svg", "html", "swift"]) {
    const code = L.exportCode(fmt, cfg, { name: "Flame", size: 96, reducedMotion: false });
    sizes[fmt] = code.length;
    ok(code.length > 100 && code.length < 120000, `${fmt} Flame export is compact`, code.length);
    ok(hasHex(code, "#ff2a00") || hasHex(code, "#ff9a00") || hasHex(code, "#fff1a0"), `${fmt} export includes a fire colour`);
  }
  console.log("    flame export sizes", sizes);
}

(async () => {
  const b = await launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on("pageerror", (e) => errors.push(String(e)));
  await pg.addInitScript(() => { localStorage.clear(); localStorage.setItem("ui-theme", "dark"); });
  await pg.goto(url, { waitUntil: "networkidle" });
  await pg.waitForTimeout(400);
  ok((await pg.locator("[data-testid='thumb-Flame']").count()) === 1, "Flame is still on the Loaders tab");
  await pg.locator("[data-testid='thumb-Flame']").scrollIntoViewIfNeeded();
  await pg.locator("[data-testid='thumb-Flame']").click();
  await pg.waitForTimeout(500);
  ok((await pg.locator("[data-testid=app-title]").count()) === 1, "picking Flame does not crash");
  const parsed = JSON.parse((await pg.locator("[data-testid=main-preview]").getAttribute("data-config")) || "{}");
  ok(parsed.art === "flame" && parsed.kind === "loader", "preview is the Flame loader");
  ok((parsed.colors || []).map((c) => c.toLowerCase()).includes("#ff9a00"), "preview uses the bright orange");
  ok(errors.length === 0, "no page errors", errors.join(" | "));
  await ctx.close();
  await b.close();
  if (failed) {
    console.log(`\n${failed} failed`);
    process.exit(1);
  }
  console.log("\nall v224 tests passed");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

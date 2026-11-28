// v2.31: Flame tips rise, fall and sway on an irregular 12-frame loop.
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
const opacityAtDot = (m, d, t) => opacityAt(m.curves[d.ci] ?? m.stops, t - (d.p ?? 0));
const gxOf = (m, d) => Math.round((d.x - m.padPx - m.inset) / m.cell);
const gyOf = (m, d) => Math.round((d.y - m.padPx - m.inset) / m.cell);
const preset = (id) => L.clampConfig(L.applyLoaderPreset(L.LOADER_PRESETS.find((x) => x.id === id)));
const sampleRole = (m, role, t) =>
  m.lit.filter((d) => L.flameRole(gxOf(m, d), gyOf(m, d), 9, 9) === role).map((d) => opacityAtDot(m, d, t));

{
  const cfg = preset("flame");
  ok(L.MORE_LOADER_IDS.has("flame"), "Flame sits on the More tab");
  ok(L.isColorLocked(cfg) && L.isFlame(cfg), "Flame colours and motion stay locked");
  ok(cfg.cols === 9 && cfg.rows === 9, "Flame is on the shared 9×9 grid");
  ok(L.flameRole(3, 1, 9, 9) === "peakL" && L.flameRole(4, 1, 9, 9) === "peakC" && L.flameRole(5, 1, 9, 9) === "peakR", "tip peaks can rise into the row above the old tip");
  ok(L.flameRole(3, 2, 9, 9) === "midL" && L.flameRole(5, 2, 9, 9) === "midR" && L.flameRole(4, 2, 9, 9) === "tip", "the tip row can sway into neighbouring columns");
  ok(L.flameRole(3, 3, 9, 9) === "tipL" && L.flameRole(5, 3, 9, 9) === "tipR", "the forked tips at the shoulder remain");
  const embers = [];
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (L.flameRole(x, y, 9, 9) === "ember") embers.push([x, y]);
  ok(embers.length === 4, "two ember tracks remain (start + end cells)", JSON.stringify(embers));
  ok(embers.every(([, y]) => y <= 1), "embers still rise toward the top of the grid");
  ok(embers.every(([x]) => x === 2 || x === 6), "ember tracks sit on the shoulders, off the swaying tip columns", JSON.stringify(embers));

  const m = L.buildModel(cfg);
  ok(m.off.length === 81, "full 9×9 off-dot grid");
  ok(m.curves.length > 0 && m.curves.length <= 16, "Flame still uses a compact shared-curve set", m.curves.length);

  const ts = Array.from({ length: 12 }, (_, i) => i / 12);
  const silhouettes = ts.map((t) => {
    const cells = [];
    for (let y = 1; y <= 3; y++) {
      for (let x = 3; x <= 5; x++) {
        const d = m.lit.find((dot) => gxOf(m, dot) === x && gyOf(m, dot) === y && L.flameRole(x, y, 9, 9) !== "ember");
        const o = d ? opacityAtDot(m, d, t) : 0;
        cells.push(o >= 0.45 ? 1 : 0);
      }
    }
    return cells.join("");
  });
  const unique = new Set(silhouettes);
  ok(unique.size >= 6, "the top silhouette changes across many frames, not a two-frame blink", unique.size + " unique: " + [...unique].join(" "));

  const peakOn = ts.map((t) =>
    ["peakL", "peakC", "peakR"].some((role) => sampleRole(m, role, t).some((o) => o > 0.5)),
  );
  ok(peakOn.some(Boolean) && peakOn.some((v) => !v), "tips rise a row and fall back", peakOn.map((v) => (v ? "H" : ".")).join(""));

  const leanL = ts.filter((t) => {
    const l = Math.max(0, ...["peakL", "midL"].flatMap((r) => sampleRole(m, r, t)));
    const r = Math.max(0, ...["peakR", "midR"].flatMap((r) => sampleRole(m, r, t)));
    return l > 0.6 && r < 0.35;
  }).length;
  const leanR = ts.filter((t) => {
    const l = Math.max(0, ...["peakL", "midL"].flatMap((r) => sampleRole(m, r, t)));
    const r = Math.max(0, ...["peakR", "midR"].flatMap((r) => sampleRole(m, r, t)));
    return r > 0.6 && l < 0.35;
  }).length;
  ok(leanL >= 1 && leanR >= 1, "the tip sways to both neighbouring columns", `L=${leanL} R=${leanR}`);

  let cmin = 1, cmax = 0;
  for (const t of ts) {
    for (const o of sampleRole(m, "core", t)) {
      cmin = Math.min(cmin, o);
      cmax = Math.max(cmax, o);
    }
  }
  ok(cmin >= 0.85, "the base and core stay fairly steady", `${cmin.toFixed(2)}–${cmax.toFixed(2)}`);

  const emberOn = ts.map((t) => sampleRole(m, "ember", t).filter((o) => o > 0.4).length);
  ok(Math.max(...emberOn) >= 1 && Math.max(...emberOn) <= 3, "1–2 embers are still flying at once", emberOn.join(","));
  const lower = m.lit.find((d) => L.flameRole(gxOf(m, d), gyOf(m, d), 9, 9) === "ember" && gyOf(m, d) === 1 && gxOf(m, d) === 2);
  const upper = m.lit.find((d) => L.flameRole(gxOf(m, d), gyOf(m, d), 9, 9) === "ember" && gyOf(m, d) === 0 && gxOf(m, d) === 2);
  if (lower && upper) {
    const tLow = ts.find((t) => opacityAtDot(m, lower, t) > 0.5);
    const tUp = ts.find((t) => opacityAtDot(m, upper, t) > 0.5);
    ok(tLow != null && tUp != null && tUp !== tLow, "an ember still rises off the shoulder", `low@${tLow} up@${tUp}`);
  } else {
    ok(false, "ember track cells exist in the model");
  }

  for (const fmt of ["react", "svg", "html", "swift"]) {
    const code = L.exportCode(fmt, cfg, { name: "Flame", size: 96, reducedMotion: false });
    ok(code.length > 100 && code.length < 80000, `${fmt} flame export is compact`, code.length);
    ok(!/translate[XY]|transform:/i.test(code), `${fmt} export has no cell transforms`);
  }
}

(async () => {
  const b = await launch();
  const ctx = await b.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
  });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on("pageerror", (e) => errors.push(String(e)));
  await pg.addInitScript(() => { localStorage.clear(); localStorage.setItem("ui-theme", "dark"); });
  await pg.goto(url, { waitUntil: "networkidle" });
  await pg.waitForTimeout(400);
  await pg.getByRole("tab", { name: "More" }).click();
  await pg.waitForTimeout(300);
  ok((await pg.locator("[data-testid=more-presets] [data-testid='thumb-Flame']").count()) === 1, "Flame is on the More tab");
  await pg.locator("[data-testid=more-presets] [data-testid='thumb-Flame']").click();
  await pg.waitForTimeout(500);
  ok((await pg.locator("[data-testid=app-title]").count()) === 1, "picking Flame does not crash");
  const parsed = JSON.parse((await pg.locator("[data-testid=main-preview]").getAttribute("data-config")) || "{}");
  ok(parsed.art === "flame" && parsed.cols === 9 && parsed.rows === 9, "Flame preview is 9×9");
  ok(errors.length === 0, "no page errors", errors.join(" | "));
  await ctx.close();
  await b.close();
  if (failed) {
    console.log(`\n${failed} failed`);
    process.exit(1);
  }
  console.log("\nall v231 tests passed");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

// v2.30: Aventador chevrons joined by a middle spine; colours follow the current palette.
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

{
  const p = L.LOADER_PRESETS.find((x) => x.id === "aventador");
  ok(!!p && p.name === "Aventador", "Aventador is a named loader preset");
  ok(!L.MORE_LOADER_IDS.has("aventador"), "Aventador sits on the Loaders tab, not More");
  ok(L.MAIN_LOADER_PRESETS.some((x) => x.id === "aventador"), "Aventador is in the main loader list");
  const cfg = preset("aventador");
  ok(cfg.art === "aventador" && cfg.rhythm === "taillight", "Aventador uses the taillight rhythm");
  ok(cfg.cols === 9 && cfg.rows === 9 && cfg.dotSize === L.DOT_SIZE && cfg.gap === L.GAP, "Aventador is on the shared 9×9 grid");
  ok(cfg.showOff, "Aventador shows off dots");
  ok(cfg.colors[0].toLowerCase() === L.BASE.colors[0].toLowerCase(), "fresh Aventador uses the default palette, not a forced taillight red", cfg.colors.join(","));
  ok(!L.isColorLocked(cfg) && !L.isChoreographed(cfg), "colour and motion stay customisable");

  const mask = L.buildMask(cfg);
  ok(mask.filter(Boolean).length === 15, "the light is 15 cells (two chevrons plus the middle spine)", mask.filter(Boolean).length);
  const on = (x, y) => mask[y * 9 + x];
  ok(on(3, 4) && on(7, 4), "two chevron tips still point right on the middle row");
  ok([1,2,3,4,5,6,7].every((x) => on(x, 4)), "a horizontal spine on the middle row runs from the left edge through both tips");
  ok(on(1, 2) && on(1, 6) && on(5, 2) && on(5, 6), "each chevron has its back on the top and bottom rows");
  ok(!on(4, 2) && !on(4, 3) && on(4, 4) && !on(4, 5) && !on(4, 6), "between the chevrons, only the middle-row spine is filled");
  ok(!on(0, 4) && !on(8, 0) && !on(4, 0), "the light is centered with a one-cell margin, not a full-rear pair of lamps");

  const m = L.buildModel({ ...cfg, showOff: true, size: 96 });
  ok(m.off.length === 81 - 15 || m.off.length === 66, "off dots fill the unused cells of the 9×9", m.off.length);
  ok(m.curves.length > 0 && m.curves.length <= 8, "taillight uses a compact set of shared curves", m.curves.length);

  const colAvg = (t, x) => {
    const ds = m.lit.filter((d) => gxOf(m, d) === x);
    if (!ds.length) return 0;
    return ds.reduce((s, d) => s + opacityAtDot(m, d, t), 0) / ds.length;
  };
  ok(colAvg(0.08, 1) > colAvg(0.08, 7) + 0.3, "the light sweeps from the left toward the tips", `${colAvg(0.08, 1).toFixed(2)} vs ${colAvg(0.08, 7).toFixed(2)}`);
  const mid = [1, 3, 5, 7].map((x) => colAvg(0.45, x));
  ok(mid.every((o) => o > 0.9), "the whole arrow is fully lit after the sweep", mid.map((o) => o.toFixed(2)).join(","));
  const dip = [1, 3, 5, 7].map((x) => colAvg(0.58, x));
  ok(dip.every((o) => o > 0.3 && o < 0.8) && Math.max(...dip) - Math.min(...dip) < 0.08, "the whole light then breathes together", dip.map((o) => o.toFixed(2)).join(","));
  ok(Math.abs(colAvg(0, 1) - colAvg(1, 1)) < 0.02, "the loop is seamless");

  for (const fmt of ["react", "svg", "html", "swift"]) {
    const code = L.exportCode(fmt, cfg, { name: "Aventador", size: 96, reducedMotion: false });
    ok(code.length > 100 && code.length < 80000, `${fmt} aventador export is compact`, code.length);
    ok(!/buttonChrome|<button\b/i.test(code), `${fmt} export has no button chrome`);
  }

  const custom = L.clampConfig({ ...cfg, colors: ["#4da3ff"] });
  ok(custom.colors[0].toLowerCase() === "#4da3ff" && !L.isColorLocked(custom), "the colour stays user-editable");
  const kept = L.applyLoaderPreset(L.LOADER_PRESETS.find((x) => x.id === "aventador"), { ...cfg, colors: ["#00ff00"] }, new Set(["colors"]));
  ok(L.clampConfig(kept).colors[0].toLowerCase() === "#00ff00", "dirty user colours are kept when picking Aventador");
  const follow = L.applyLoaderPreset(L.LOADER_PRESETS.find((x) => x.id === "aventador"), { ...L.BASE, colors: ["#4da3ff"] });
  ok(L.clampConfig(follow).colors[0].toLowerCase() === "#4da3ff", "Aventador follows the current palette instead of forcing taillight red");
  const fresh = L.clampConfig(L.applyLoaderPreset(L.LOADER_PRESETS.find((x) => x.id === "aventador")));
  ok(fresh.colors[0].toLowerCase() === L.BASE.colors[0].toLowerCase(), "a fresh pick uses the default palette");
  const waved = L.clampConfig({ ...cfg, rhythm: "wave", stagger: 0.7 });
  ok(waved.rhythm === "wave" && !L.isChoreographed(waved), "motion can be switched to another rhythm");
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

  const sectionTitle = async () => pg.locator("[data-testid=section-presets] [data-section], [data-testid=section-presets]").first().getAttribute("data-section");
  ok((await sectionTitle()) === "Presets", "pane label is Presets on Loaders", await sectionTitle());

  ok((await pg.locator("[data-testid='thumb-Aventador']").count()) === 1, "Aventador is listed on the Loaders tab");
  ok((await pg.locator("[data-testid=more-presets] [data-testid='thumb-Aventador']").count()) === 0, "Aventador is not on the More tab before opening it");

  await pg.locator("[data-testid='thumb-Aventador']").scrollIntoViewIfNeeded();
  await pg.locator("[data-testid='thumb-Aventador']").click();
  await pg.waitForTimeout(500);
  ok((await pg.locator("[data-testid=app-title]").count()) === 1, "picking Aventador does not crash");
  const parsed = JSON.parse((await pg.locator("[data-testid=main-preview]").getAttribute("data-config")) || "{}");
  ok(parsed.art === "aventador" && parsed.cols === 9 && parsed.rows === 9, "Aventador preview is 9×9", JSON.stringify({ art: parsed.art, cols: parsed.cols, rows: parsed.rows }));
  ok((parsed.colors && parsed.colors[0] || "").toLowerCase() === L.BASE.colors[0].toLowerCase(), "preview uses the current/default palette, not a forced red", parsed.colors && parsed.colors[0]);
  ok((await pg.locator("[data-testid=color-locked-note]").count()) === 0, "colour is not locked");
  ok((await pg.locator("[data-testid=motion-locked-note]").count()) === 0, "motion is not locked");
  ok((await sectionTitle()) === "Presets", "pane label stays Presets after picking Aventador");

  await pg.getByRole("tab", { name: "Icons" }).click();
  await pg.waitForTimeout(300);
  ok((await sectionTitle()) === "Presets", "pane label stays Presets on the Icons tab", await sectionTitle());

  await pg.getByRole("tab", { name: "Patterns" }).click();
  await pg.waitForTimeout(300);
  ok((await sectionTitle()) === "Presets", "pane label stays Presets on the Patterns tab", await sectionTitle());

  await pg.getByRole("tab", { name: "More" }).click();
  await pg.waitForTimeout(300);
  ok((await sectionTitle()) === "Presets", "pane label stays Presets on the More tab", await sectionTitle());
  ok((await pg.locator("[data-testid=more-presets] [data-testid='thumb-Aventador']").count()) === 0, "Aventador is not on the More tab");
  ok((await pg.locator("[data-testid=more-presets] [data-testid='thumb-Rocket']").count()) === 1, "Rocket is still on the More tab");

  ok(errors.length === 0, "no page errors", errors.join(" | "));

  await ctx.close();
  await b.close();
  if (failed) {
    console.log(`\n${failed} failed`);
    process.exit(1);
  }
  console.log("\nall v230 tests passed");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

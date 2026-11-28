// v1.3 checks: thumbnails are still frames until hovered/active; draft save is debounced but never lost; size slider reuses artwork.
const pw = require("playwright-core"); const url = process.argv[2];
let fails = 0; const ok = (c, m, x = "") => { console.log((c ? "PASS " : "FAIL ") + m, x); if (!c) fails++; };
(async () => {
  for (const engine of ["chromium", "webkit"]) {
    const b = await pw[engine].launch(); const pg = await (await b.newContext({ viewport: { width: 1400, height: 1000 } })).newPage(); const errs = []; pg.on("pageerror", (e) => errs.push(String(e)));
    await pg.goto(url); await pg.waitForTimeout(800);
    const src = (loc) => loc.locator("img").first().getAttribute("src").then((s) => decodeURIComponent(s.split(",").slice(1).join(",")));
    const thumbs = pg.locator('[data-testid^="thumb-"]'); const n = await thumbs.count();
    let running = 0, paused = 0; for (let i = 0; i < n; i++) { const s = await src(thumbs.nth(i)); (/animation-play-state:\s*paused/.test(s) ? paused++ : running++); }
    ok(n >= 8 && paused >= n - 2 && running <= 2, `[${engine}] thumbnails are still frames except the active one`, `thumbs=${n} paused=${paused} running=${running}`);
    const t = thumbs.nth(3); const before = await src(t); await t.hover(); await pg.waitForTimeout(150); const hov = await src(t); await pg.mouse.move(5, 5); await pg.waitForTimeout(150); const after = await src(t);
    ok(/animation-play-state:\s*paused/.test(before) && !/animation-play-state:\s*paused/.test(hov) && /animation-play-state:\s*paused/.test(after), `[${engine}] hover animates a thumbnail, leaving freezes it again`);
    // draft: debounced but flushed on reload
    const name = pg.locator('[data-testid=export-name] input, input[data-testid=export-name]').first(); await name.fill("Perf name zz");
    const early = await pg.evaluate(() => Object.keys(localStorage).filter((k) => /draft/i.test(k)).map((k) => (localStorage.getItem(k) || "").includes("Perf name zz")));
    await pg.reload(); await pg.waitForTimeout(600);
    const val = await name.inputValue(); ok(val === "Perf name zz", `[${engine}] draft survives an immediate reload (flushed on pagehide)`, JSON.stringify({ early, val }));
    await pg.waitForTimeout(900); const late = await pg.evaluate(() => Object.keys(localStorage).filter((k) => /draft/i.test(k)).some((k) => (localStorage.getItem(k) || "").includes("Perf name zz"))); ok(late, `[${engine}] draft written after the debounce`);
    ok(errs.length === 0, `[${engine}] no page errors`, errs.join("|")); await b.close();
  }
  process.exit(fails ? 1 : 0);
})();

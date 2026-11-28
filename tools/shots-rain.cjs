// before/after screenshots of the Rain (scan) preset's main preview: node shots-rain.cjs <beforeUrl> <afterUrl> <outPrefix>
const pw = require("playwright-core"); const [before, after, out] = process.argv.slice(2);
(async () => { for (const [tag, url, q] of [["before", before, ""], ["after", after, "?nocanvasworker"]]) for (const engine of ["webkit", "chromium"]) {
  const b = await pw[engine].launch(); const pg = await (await b.newContext({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 2 })).newPage(); await pg.goto(url + q); await pg.waitForTimeout(800);
  await pg.getByTitle("Rain").first().click(); await pg.waitForTimeout(500);
  const sel = tag === "before" ? "[data-testid=canvas] img >> nth=0" : "[data-testid=main-preview]";
  // main preview element: the first big img in the canvas for "before"
  const el = tag === "before" ? pg.locator("[data-testid=canvas] > img, [data-testid=canvas] img").first() : pg.locator("[data-testid=main-preview]");
  for (let i = 0; i < 3; i++) { await pg.waitForTimeout(260); await el.screenshot({ path: `${out}-${tag}-${engine}-${i}.png` }); }
  await b.close(); } })();

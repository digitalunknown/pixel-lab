// usage: node wk-app.cjs <url> <outPrefix> : opens the real app in WebKit (retina), screenshots it, toggles glow, checks no errors.
const pw = require("playwright-core"); const [url, pre] = process.argv.slice(2);
(async () => {
  const b = await pw.webkit.launch(); const pg = await b.newPage({ viewport: { width: 1500, height: 1000 }, deviceScaleFactor: 2 });
  const errs = []; pg.on("pageerror", (e) => errs.push(e.message)); pg.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  await pg.addInitScript(() => { localStorage.setItem("ui-theme", "dark"); localStorage.setItem("theme", "dark"); });
  await pg.goto(url, { waitUntil: "networkidle" }); await pg.getByRole("tab", { name: "Loaders" }).click(); await pg.getByTitle("Orbit").first().click(); await pg.waitForTimeout(800);
  const canvas = pg.locator("[data-testid=canvas]");
  await canvas.screenshot({ path: `${pre}-glow-on.png` });
  await pg.getByText("Glow", { exact: true }).first().click(); await pg.waitForTimeout(800);
  await canvas.screenshot({ path: `${pre}-glow-off.png` });
  const src = await pg.locator("[data-testid=canvas] img").first().getAttribute("src");
  console.log(JSON.stringify({ engine: "webkit " + b.version(), imgHasFilter: decodeURIComponent(src).includes("<filter"), errors: errs }));
  await b.close();
})();

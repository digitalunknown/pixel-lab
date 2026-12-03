// quick look: gallery screenshot + console errors + renderer mode
const pw = require("playwright-core");
(async () => {
  const [url, eng = "chromium", out = "review/next/shot.png", W = "1440", H = "900"] = process.argv.slice(2);
  const b = await require("./next-launch.cjs")(eng);
  const p = await b.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: 2 });
  const errs = [];
  p.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errs.push(m.text()));
  p.on("pageerror", (e) => errs.push(String(e)));
  await p.goto(url, { waitUntil: "networkidle" });
  await p.waitForTimeout(1500);
  const info = await p.evaluate(() => ({ mode: window.__pixelNext?.mode, stats: window.__pixelNext?.stats, cards: document.querySelectorAll("[data-testid=gallery-card]").length }));
  await p.screenshot({ path: out });
  console.log(JSON.stringify(info), errs.slice(0, 5));
  await b.close();
})();

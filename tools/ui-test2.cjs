const puppeteer = require("puppeteer-core"); const sleep = (ms) => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"], headless: "new" });
  const p = await b.newPage(); await p.setViewport({ width: 1500, height: 1000 });
  await p.goto(process.argv[2], { waitUntil: "networkidle0" });
  const click = async (t, sc = "button,[role=tab],[role=option]") => { const h = await p.evaluateHandle((t, sc) => [...document.querySelectorAll(sc)].find(e => e.textContent.trim() === t && e.offsetParent !== null), t, sc); await h.asElement().click(); await sleep(300); };
  const cfg = () => p.evaluate(() => JSON.parse(localStorage.getItem("pixel-lab:draft:v1")).config);
  await click("Patterns"); await click("Bricks");
  await p.evaluate(() => [...document.querySelectorAll("label")].find(l => l.textContent.includes("Invert")).click()); await sleep(200);
  const a = await cfg();
  await click("Save to library"); await sleep(300); await click("Save"); await sleep(300);
  await click("Loaders"); await click("Heartbeat");
  const mid = await cfg();
  const h = await p.$('[data-testid=library-item] button[aria-label^="Load"]'); await h.click(); await sleep(400);
  const c = await cfg();
  console.log(JSON.stringify({ savedKind: a.kind, savedArt: a.art, invert: a.invert, midArt: mid.art, loadedKind: c.kind, loadedArt: c.art, loadedInvert: c.invert, selectedTab: await p.$eval("[role=tab][aria-selected=true]", e => e.textContent) }));
  // keyboard slider change
  await b.close();
})();

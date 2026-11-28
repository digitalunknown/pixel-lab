const puppeteer = require("puppeteer-core"); const sleep = (ms) => new Promise(r => setTimeout(r, ms));
(async () => {
  const [,, out, theme, site] = process.argv;
  const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"], headless: "new" });
  const p = await b.newPage(); await p.setViewport({ width: 1500, height: 1000 });
  await p.evaluateOnNewDocument((t) => { localStorage.setItem("ui-theme", t); localStorage.setItem("theme", t); }, theme);
  await p.goto(site, { waitUntil: "networkidle0" });
  const click = async (t, sc = "button,[role=tab]") => { const h = await p.evaluateHandle((t, sc) => [...document.querySelectorAll(sc)].find(e => e.textContent.trim() === t && e.offsetParent !== null), t, sc); await h.asElement().click(); await sleep(300); };
  const save = async (name) => { await click("Save to library"); await sleep(200); await p.keyboard.down("Control"); await p.keyboard.press("a"); await p.keyboard.up("Control"); await p.keyboard.type(name); await click("Save", "[role=dialog] button"); await sleep(300); };
  await click("Heartbeat"); await save("Heartbeat red");
  await click("Equalizer"); await save("EQ teal");
  await click("Icons"); await click("Search"); await save("Search icon");
  await click("Patterns"); await click("Dither gradient"); await save("Dither fade");
  await click("Loaders"); await click("Sonar");
  await sleep(500);
  await p.screenshot({ path: out });
  await b.close();
})();

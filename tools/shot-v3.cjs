const puppeteer = require("puppeteer-core");
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const SITE = process.argv[2] || "http://127.0.0.1:5199/";
(async () => {
  const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"], headless: "new" });
  const p = await b.newPage(); await p.setViewport({ width: 1500, height: 1000, deviceScaleFactor: 1 });
  await p.evaluateOnNewDocument(() => { localStorage.setItem("ui-theme", "dark"); localStorage.setItem("theme", "dark"); });
  await p.goto(SITE, { waitUntil: "networkidle0" });
  const click = async (t) => { await p.evaluate((t) => [...document.querySelectorAll("button,[role=tab]")].find(e => e.textContent.trim() === t && e.offsetParent !== null).click(), t); await sleep(300); };
  await click("Loaders"); await click("Orbit");
  const setNum = async (sel, v) => { await p.click(sel); await p.keyboard.down("Control"); await p.keyboard.press("a"); await p.keyboard.up("Control"); await p.keyboard.type(String(v)); await p.keyboard.press("Tab"); await sleep(300); };
  await setNum("[data-testid=size-control] input[type=number]", 24);
  await p.evaluate(() => { const l = [...document.querySelectorAll("label")].find(x => x.textContent.trim() === "Glow"); l.scrollIntoView({ block: "center" }); }); await sleep(300);
  const r = await p.evaluate(() => { const e = document.querySelector("[data-testid=controls]").getBoundingClientRect(); return { x: e.x, y: e.y, width: e.width, height: e.height }; });
  await p.screenshot({ path: "../review/v3-glow-controls-dark.png", clip: r });
  await b.close();
})();

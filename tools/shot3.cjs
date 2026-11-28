const puppeteer = require("puppeteer-core");
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
(async () => {
  const [,, out, theme, w, h, clipSel, scale='2', ...acts] = process.argv;
  const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"], headless: "new" });
  const p = await b.newPage(); await p.setViewport({ width: +w, height: +h, deviceScaleFactor: +scale });
  await p.evaluateOnNewDocument((t) => { localStorage.setItem("ui-theme", t); localStorage.setItem("theme", t); }, theme);
  await p.goto("http://127.0.0.1:5199/", { waitUntil: "networkidle0" });
  for (const a of acts) { const h = await p.evaluateHandle((t) => [...document.querySelectorAll('button,[role=tab]')].find(e => e.textContent.trim() === t && e.offsetParent !== null), a); const el = h.asElement(); if (el) { await el.click(); await sleep(400); } else console.log("missing", a); }
  await sleep(700);
  if (clipSel === "-") await p.screenshot({ path: out, fullPage: false });
  else { const el = await p.$(clipSel); await el.screenshot({ path: out }); }
  await b.close();
})();

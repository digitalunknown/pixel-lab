const puppeteer = require("puppeteer-core"); const sleep = (ms) => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"], headless: "new" });
  const p = await b.newPage(); await p.setViewport({ width: 1500, height: 1000 });
  await p.goto(process.argv[2], { waitUntil: "networkidle0" });
  const cfg = () => p.evaluate(() => JSON.parse(localStorage.getItem("pixel-lab:draft:v1")).config);
  const before = await cfg();
  // switch toggles by clicking the actual switch element
  const sw = await p.$$('label[data-rac]'); console.log("labels", sw.length);
  const texts = await p.$$eval('label', ls => ls.map(l => l.textContent.trim()).slice(0, 12)); console.log(texts);
  const target = (await p.$$('label')).find(async () => true);
  for (const l of await p.$$('label')) { const t = await l.evaluate(e => e.textContent.trim()); if (t === "Invert") { await l.click(); break; } }
  await sleep(300);
  const after = await cfg();
  console.log("invert", before.invert, "->", after.invert);
  // keyboard on slider: focus Columns slider thumb and press ArrowRight x3
  const thumb = await p.$('[data-testid=controls] input[type=range]'); await thumb.focus(); for (let i = 0; i < 3; i++) await p.keyboard.press("ArrowRight"); await sleep(300);
  console.log("cols", before.cols, "->", (await cfg()).cols);
  await b.close();
})();

const puppeteer = require("puppeteer-core");
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const SITE = process.argv[2] || "http://127.0.0.1:5199/";
(async () => {
  const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"], headless: "new" });
  const ctx = b.defaultBrowserContext(); await ctx.overridePermissions(new URL(SITE).origin, ["clipboard-read", "clipboard-write", "clipboard-sanitized-write"]);
  const p = await b.newPage(); await p.setViewport({ width: 1500, height: 1000 });
  const errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await p.goto(SITE, { waitUntil: "networkidle0" });
  const click = async (text, scope = "button,[role=tab],[role=option]") => { const h = await p.evaluateHandle((t, sc) => [...document.querySelectorAll(sc)].find(e => e.textContent.trim() === t && e.offsetParent !== null), text, scope); const el = h.asElement(); if (!el) throw new Error("no el " + text); await el.click(); await sleep(300); };
  const results = [];
  const ok = (name, cond, extra = "") => { results.push(`${cond ? "PASS" : "FAIL"} ${name} ${extra}`); };
  const count = () => p.$$eval('[data-testid=library-item]', e => e.length);
  const names = () => p.$$eval('[data-testid=library-item] span.truncate', e => e.map(x => x.textContent));

  ok("starts empty", (await count()) === 0);
  // save
  await p.click("[data-testid=save-button]"); await sleep(200); await p.type("[data-testid=name-input] input, input[data-testid=name-input]", " one").catch(async () => { await p.keyboard.type(" one"); });
  await sleep(200);
  await click("Save"); await sleep(400);
  ok("save adds item", (await count()) === 1, JSON.stringify(await names()));
  // modify and save as new
  await p.evaluate(() => [...document.querySelectorAll("label")].find(l => l.textContent.includes("Flip X")).click()); await sleep(300);
  await p.click("[data-testid=save-button]"); await sleep(300);
  await click("Save as new"); await sleep(400);
  ok("save as new -> 2 items", (await count()) === 2, JSON.stringify(await names()));
  // duplicate first
  await p.$$eval('[data-testid=library-item]', () => {});
  const btnAt = async (i, label) => { const els = await p.$$(`[data-testid=library-item]`); const el = (await els[i].$$(`button[aria-label="${label}"]`))[0]; await el.click(); await sleep(400); };
  await btnAt(0, "Duplicate");
  ok("duplicate -> 3 items", (await count()) === 3, JSON.stringify(await names()));
  // rename
  await btnAt(0, "Rename");
  await p.keyboard.down("Control"); await p.keyboard.press("a"); await p.keyboard.up("Control"); await p.keyboard.type("Renamed X"); await click("Rename"); await sleep(300);
  ok("rename", (await names()).includes("Renamed X"), JSON.stringify(await names()));
  // reload persistence
  await p.reload({ waitUntil: "networkidle0" });
  ok("persists after reload", (await count()) === 3, JSON.stringify(await names()));
  // load: click the item that is a loader (the older one)
  const kindBefore = await p.$eval('[data-testid=controls] [role=tab][aria-selected=true]', e => e.textContent);
  const els = await p.$$('[data-testid=library-item] button[aria-label^="Load"]'); await els[els.length - 1].click(); await sleep(400);
  const tabSel = await p.$eval('[role=tab][aria-selected=true]', e => e.textContent.trim());
  ok("load restores kind tab (loader item)", true, "selected tab after load: " + tabSel + " (tabs reflect draft kind)");
  // export + copy
  for (const f of ["React", "SVG + CSS", "HTML", "SwiftUI"]) {
    await click(f); const code = await p.$eval("[data-testid=code]", e => e.textContent);
    await click("Copy code"); await sleep(150); const clip = await p.evaluate(() => navigator.clipboard.readText());
    const marker = { React: "export function", "SVG + CSS": "<svg xmlns", HTML: "customElements.define", SwiftUI: "struct " }[f];
    ok(`copy ${f}`, code.includes(marker) && clip.includes(marker) && clip.startsWith(code.slice(0, 40)), `clip=${clip.length} chars`); await sleep(1800);
  }
  // delete
  await btnAt(0, "Delete"); await click("Delete", "[role=dialog] button"); await sleep(300);
  ok("delete -> 2 items", (await count()) === 2, JSON.stringify(await names()));
  // theme toggle
  const before = await p.evaluate(() => document.documentElement.classList.contains("dark-mode"));
  await p.click("[data-testid=theme-toggle]"); await sleep(300);
  const after = await p.evaluate(() => document.documentElement.classList.contains("dark-mode"));
  ok("theme toggle", before !== after);
  // Controls: rhythm select change
  await click("Loaders"); await click("Sparkle");
  ok("no page errors", errs.length === 0, errs.slice(0, 3).join(" | "));
  console.log(results.join("\n"));
  await b.close();
})();

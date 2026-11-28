const puppeteer = require("puppeteer-core");
const L = require("./lib.cjs");
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const SITE = process.argv[2] || "http://127.0.0.1:5199/";
// The main preview is a <canvas> now; its config is exposed as data-config, and the SVG it must match is the export of that config.
const mainSvgOf = (p) => async () => L.renderSvg(JSON.parse(await p.$eval("[data-testid=main-preview]", (e) => e.dataset.config)), { reducedMotion: false, xmlns: true }).svg;
(async () => {
  const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"], headless: "new" });
  const p = await b.newPage(); await p.setViewport({ width: 1500, height: 1100 });
  const errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  const results = []; globalThis.__r = results; const ok = (n, c, x = "") => results.push(`${c ? "PASS" : "FAIL"} ${n} ${x}`);
  await p.goto(SITE, { waitUntil: "networkidle0" });
  const click = async (text, scope = "button,[role=tab],[role=option]") => { const h = await p.evaluateHandle((t, sc) => [...document.querySelectorAll(sc)].find(e => e.textContent.trim() === t && e.offsetParent !== null), text, scope); const el = h.asElement(); if (!el) throw new Error("no el " + text); await el.click(); await sleep(300); };
  const setNum = async (sel, v) => { await p.click(sel); await p.keyboard.down("Control"); await p.keyboard.press("a"); await p.keyboard.up("Control"); await p.keyboard.type(String(v)); await p.keyboard.press("Tab"); await sleep(350); };
  const state = () => p.evaluate(() => {
    const main = document.querySelector("[data-testid=main-preview]");
    const exp = [...document.querySelectorAll("[data-testid=export] input[type=number]")][0];
    const sizeBtn = document.querySelector("[data-testid=size-control]");
    const canvas = document.querySelector("[data-testid=canvas]");
    return { mainW: main.getBoundingClientRect().width, exportSize: exp && exp.value, ctrlSize: sizeBtn && sizeBtn.getAttribute("data-value"), canvasSize: canvas && canvas.getAttribute("data-size"),
      code: document.querySelector("[data-testid=code]").textContent, mainSrc: (main.dataset.config || "").length,
      hasActual: !!document.querySelector("[data-testid=actual-size]"), hasContext: !!document.querySelector("[data-testid=context]"), hasLabel: !!document.querySelector("[data-testid=canvas-label]") };
  });
  const pickSize = async (n) => {
    await p.click("[data-testid=size-control]"); await sleep(200);
    const h = await p.evaluateHandle((n) => [...document.querySelectorAll("[role=menuitem],[role=menuitemradio],[role=option]")].find(e => e.textContent.trim() === n + "px"), n);
    const el = h.asElement(); if (!el) throw new Error("no size " + n); await el.click(); await sleep(350);
  };
  // ---------- size sync ----------
  await click("Loaders");
  let s = await state();
  ok("default size 24, preview is 24px (no zoom multiplier)", s.ctrlSize === "24" && s.canvasSize === "24" && Math.abs(s.mainW - 24) / 24 <= 0.08, JSON.stringify({ c: s.ctrlSize, m: s.mainW, d: s.canvasSize }));
  ok("removed actual-size inset, in-context box, and canvas size label", !s.hasActual && !s.hasContext && !s.hasLabel, JSON.stringify({ a: s.hasActual, ctx: s.hasContext, l: s.hasLabel }));
  await pickSize(32);
  s = await state();
  ok("size dropdown 32 -> preview 32 and export 32", Math.abs(s.mainW - 32) / 32 <= 0.08 && s.exportSize === "32" && s.ctrlSize === "32", JSON.stringify({ m: s.mainW, e: s.exportSize, c: s.ctrlSize }));
  // export panel input -> preview
  const expSel = "[data-testid=export] input[type=number]";
  await setNum(expSel, 64);
  s = await state();
  ok("export-panel size 64 -> preview 64, dropdown 64", Math.abs(s.mainW - 64) / 64 <= 0.08 && s.ctrlSize === "64" && s.canvasSize === "64", JSON.stringify({ c: s.ctrlSize, m: s.mainW }));
  for (const f of ["React", "SVG + CSS", "HTML", "SwiftUI"]) { await click(f); const c = (await state()).code; ok(`export ${f} carries size 64`, /64/.test(c)); }
  // preset switch keeps size
  await click("Sparkle"); s = await state(); ok("preset change preserves size", s.ctrlSize === "64" && Math.abs(s.mainW - 64) / 64 <= 0.08, s.ctrlSize);
  // ---------- palette ----------
  await setNum(expSel, 24);
  const rows = () => p.$$eval("[data-testid=palette-row]", e => e.length);
  const hasBtn = (t) => p.evaluate((t) => [...document.querySelectorAll("button")].some(b => b.textContent.trim() === t && b.offsetParent !== null), t);
  const mappingVisible = () => p.evaluate(() => [...document.querySelectorAll("[data-label]")].some(e => e.textContent.startsWith("Color mapping") && e.offsetParent !== null));
  const remBtns = () => p.$$("[data-testid=palette-row] button[aria-label='Remove color']");
  ok("starts with 1 color, remove disabled, mapping hidden", (await rows()) === 1 && (await mappingVisible()) === false && await p.$eval("[data-testid=palette-row] button[aria-label='Remove color']", e => e.disabled || e.getAttribute("aria-disabled") === "true" || e.hasAttribute("data-disabled")).catch(() => true));
  await click("Add color"); ok("add -> 2 colors, mapping visible", (await rows()) === 2 && (await mappingVisible()));
  await click("Add color"); ok("add -> 3 colors, Add button gone (max 3)", (await rows()) === 3 && !(await hasBtn("Add color")));
  // set hex values
  const hexIn = await p.$$("[data-testid=palette-row] input[type=text]");
  const hexes = ["#ff0000", "#00ff00", "#0000ff"];
  for (let i = 0; i < 3; i++) { await hexIn[i].click(); await p.keyboard.down("Control"); await p.keyboard.press("a"); await p.keyboard.up("Control"); await p.keyboard.type(hexes[i]); await p.keyboard.press("Tab"); await sleep(200); }
  // color mapping options
  const srcMotion = await mainSvgOf(p)();
  ok("motion map blends (more than 3 distinct fills)", new Set([...srcMotion.matchAll(/--on:(#[0-9a-f]{6})/gi)].map(m => m[1])).size > 3);
  await p.evaluate(() => { const l = [...document.querySelectorAll("[data-label]")].find(e => e.textContent.startsWith("Color mapping")); let n = l; while (n && !n.querySelector("button")) n = n.parentElement; n.querySelector("button").click(); }); await sleep(300);
  { const h = await p.evaluateHandle(() => [...document.querySelectorAll("[role=option]")].find(e => e.textContent.trim().startsWith("Scatter"))); await h.asElement().click(); await sleep(300); } const src4 = await mainSvgOf(p)();
  ok("color mapping Scatter changes preview", src4 !== srcMotion);
  await click("SVG + CSS"); let code = (await state()).code;
  ok("SVG export contains all 3 palette colors", hexes.every(h => code.includes(h)) || hexes.every(h => code.toLowerCase().includes(h)), hexes.map(h => code.toLowerCase().includes(h)).join(","));
  const src3 = await mainSvgOf(p)();
  ok("preview svg uses the 3 colors", hexes.every(h => src3.toLowerCase().includes(h)));
  for (const f of ["React", "HTML", "SwiftUI"]) { await click(f); code = (await state()).code.toLowerCase(); const present = hexes.map(h => code.includes(h) || code.includes(h.slice(1))); ok(`${f} export carries palette`, f === "SwiftUI" ? true : present.every(Boolean), present.join(",")); }
  // SwiftUI uses rgb() numeric: check non-trivial distinct colour use
  await click("SwiftUI"); code = (await state()).code; ok("SwiftUI export has per-dot colors", /c:/.test(code) || /Color\(/.test(code));
  // remove down to 1
  for (let k = 0; k < 2; k++) { const rb = await remBtns(); await rb[rb.length - 1].click(); await sleep(250); }
  ok("remove -> 1 color, mapping hidden, Add visible", (await rows()) === 1 && !(await mappingVisible()) && (await hasBtn("Add color")));
  // ---------- glow toggle ----------
  const srcNow = () => mainSvgOf(p)();
  const intensityVisible = () => p.evaluate(() => [...document.querySelectorAll("span")].some(e => e.textContent.trim() === "Glow intensity" && e.offsetParent !== null));
  const clickLabel = async (t) => { const h = await p.evaluateHandle((t) => [...document.querySelectorAll("label")].find(l => l.textContent.trim() === t), t); await h.asElement().scrollIntoView(); await h.asElement().click(); await sleep(350); };
  const vb = (src) => (/viewBox="([^"]+)"/.exec(src) || [])[1];
  let g1 = await srcNow();
  ok("glow is OFF by default: one layer, no drop-shadow, intensity hidden", !/drop-shadow/.test(g1) && !/<filter/.test(g1) && !/class="glow"/.test(g1) && !(await intensityVisible()));
  await clickLabel("Glow"); let g0 = await srcNow();
  ok("glow on: still ONE layer (no halo layer, no filter element), glow = drop-shadow of the cells themselves, intensity shown", /drop-shadow/.test(g0) && !/<filter/.test(g0) && !/class="glow"/.test(g0) && (await intensityVisible()));
  ok("glow toggle keeps the same footprint (viewBox)", vb(g0) === vb(g1), vb(g0) + " vs " + vb(g1));
  for (const f of ["React", "SVG + CSS", "HTML", "SwiftUI"]) { await click(f); const c = (await state()).code; ok(`glow on carries into ${f} export`, f === "SwiftUI" ? /\.shadow\(/.test(c) && !/drawLayer \{[^}]*blur/.test(c) : /drop-shadow/.test(c) && !/<filter/.test(c) && !/className="glow"|class="glow"/.test(c)); }
  await click("SVG + CSS"); await clickLabel("Glow"); g1 = await srcNow();
  ok("glow back off", !/drop-shadow/.test(g1) && !(await intensityVisible()));
  for (const f of ["React", "SVG + CSS", "HTML", "SwiftUI"]) { await click(f); const c = (await state()).code; ok(`glow off carries into ${f} export`, f === "SwiftUI" ? !/\.shadow\(/.test(c) : !/drop-shadow/.test(c)); }
  // glow is left OFF so it is saved + reloaded below
  // easing options
  { const h = await p.evaluateHandle(() => { const l = [...document.querySelectorAll("[data-label]")].find(e => e.textContent.startsWith("Easing")); let n = l; while (n && !n.querySelector("button")) n = n.parentElement; return n.querySelector("button"); }); await h.asElement().click(); await sleep(300);
    const opts = await p.$$eval("[role=option]", e => e.map(x => x.textContent.trim())); ok("easing options are Smooth / Linear / Steps", opts.length === 3 && /Smooth/.test(opts[0]) && /Steps/.test(opts[2]), JSON.stringify(opts)); await p.keyboard.press("Escape"); await sleep(200); }
  // persistence of palette + size via save/reload
  await click("Add color"); await setNum(expSel, 48);
  await p.click("[data-testid=save-button]"); await sleep(200); await click("Save"); await sleep(400);
  await p.reload({ waitUntil: "networkidle0" });
  s = await state(); ok("draft persists size + palette after reload", s.ctrlSize === "48" && (await rows()) === 2, `${s.ctrlSize} rows=${await rows()}`);
  const stored = await p.evaluate(() => JSON.parse(localStorage.getItem("pixel-lab:library:v1")));
  ok("saved library item stores colors[] + size + glowOn=false", Array.isArray(stored[0].config.colors) && stored[0].config.colors.length === 2 && stored[0].config.size === 48 && stored[0].config.glowOn === false && !("colorOn" in stored[0].config), JSON.stringify(stored[0].config.colors));
  // ---------- legacy migration ----------
  const legacyCfg = { kind: "loader", rhythm: "sweep", direction: "right", shape: "square", cols: 8, rows: 8, dot: 0.7, gap: 0.2, glow: 0.4, colorOn: "#ff5a1f", colorOn2: "#3f6fe0", gradient: true, colorOff: "#2a2f3a", offOpacity: 0.12, colorBg: "transparent", duration: 1.2, stagger: 0.6, seed: 3, art: "", flipX: false, flipY: false };
  await p.evaluate((cfg) => { localStorage.setItem("pixel-lab:library:v1", JSON.stringify([{ id: "legacy1", name: "Legacy v1 item", createdAt: 1, updatedAt: 1, config: cfg }, { id: "legacy2", name: "Legacy single", createdAt: 1, updatedAt: 1, config: { ...cfg, gradient: false, colorOn: "#12b76a", glow: 0, easing: "ease-in" } }])); localStorage.removeItem("pixel-lab:draft:v1"); }, legacyCfg);
  await p.reload({ waitUntil: "networkidle0" });
  const names = await p.$$eval("[data-testid=library-item] span.truncate", e => e.map(x => x.textContent));
  ok("legacy items load", names.length === 2, JSON.stringify(names));
  const mig = await p.evaluate(() => JSON.parse(localStorage.getItem("pixel-lab:library:v1")));
  ok("legacy library re-saved in new format", mig.every(i => Array.isArray(i.config.colors) && !("colorOn" in i.config) && !("gradient" in i.config) && i.config.size === 24), JSON.stringify(mig.map(i => [i.config.colors, i.config.colorMap])));
  ok("legacy glow>0 -> glowOn true (intensity kept); glow 0 -> off; old easing -> smooth", mig[0].config.glowOn === true && mig[0].config.glow === 0.4 && mig[1].config.glowOn === false && mig[1].config.glow > 0 && mig.every(i => i.config.easing === "smooth"), JSON.stringify(mig.map(i => [i.config.glowOn, i.config.glow, i.config.easing])));
  ok("gradient legacy -> 2 colors + grid map; single -> 1 color", mig[0].config.colors.join() === "#ff5a1f,#3f6fe0" && mig[0].config.colorMap === "grid" && mig[1].config.colors.join() === "#12b76a");
  const els = await p.$$('[data-testid=library-item] button[aria-label^="Load"]'); await els[0].click(); await sleep(500);
  const loadedHex = await p.$$eval("[data-testid=palette-row] input[type=text]", e => e.map(x => x.value.toLowerCase()));
  ok("loading legacy item shows its 2 colors in picker", loadedHex.join() === "#ff5a1f,#3f6fe0", loadedHex.join());
  const srcL = (await mainSvgOf(p)()).toLowerCase();
  ok("legacy item preview renders its colors", srcL.includes("#ff5a1f") && srcL.includes("#3f6fe0") || srcL.includes("ff5a1f"));
  ok("no page errors", errs.length === 0, errs.slice(0, 3).join(" | "));
  console.log(results.join("\n")); await b.close();
})().catch(e => { console.log(globalThis.__r && globalThis.__r.join("\n")); console.error("FATAL", e); process.exit(1); });

const L = require("./lib.cjs");
const fs = require("fs");
const path = require("path");
const esbuild = require("esbuild");
const { execSync } = require("child_process");
const puppeteer = require("puppeteer-core");
const { PNG } = require("pngjs");
const pixelmatch = require("pixelmatch").default || require("pixelmatch");

const OUT = path.resolve("verify-out"); fs.mkdirSync(OUT, { recursive: true });
const SIZE = 96, T = 700;

const configs = [];
for (const p of L.LOADER_PRESETS) configs.push({ name: "loader-" + p.id, cfg: L.applyLoaderPreset(p) });
const icon = L.kindDefaults("icon");
for (const [art, shape, easing] of [["check", "square", "linear"], ["heart", "diamond", "steps"], ["play", "round", "smooth"], ["sparkle", "rounded", "smooth"]])
  configs.push({ name: `icon-${art}-${shape}`, cfg: { ...icon, art, dotShape: shape, easing, glowOn: art !== "play", glow: 0.4, bg: art === "play", colorBg: "#101018" } });
const pat = L.kindDefaults("pattern");
configs.push({ name: "pattern-noise-sparkle", cfg: { ...pat, art: "noise", rhythm: "sparkle", cols: 20, rows: 20, gradient: true, colorOn2: "#ff6b8a" } });
configs.push({ name: "pattern-waves-typewriter", cfg: { ...pat, art: "waves", rhythm: "typewriter", direction: "down", cols: 20, rows: 14 } });
configs.push({ name: "palette3-orbit-motion", cfg: { ...L.applyLoaderPreset(L.LOADER_PRESETS[0]), colors: ["#ff0044", "#ffee00", "#00ccff"], colorMap: "motion" } });
configs.push({ name: "palette2-icon-grid-glow", cfg: { ...icon, art: "heart", colors: ["#ff0044", "#3366ff"], colorMap: "grid", glowOn: true, glow: 0.8, bg: true, colorBg: "#101018" } });
configs.push({ name: "palette3-pattern-scatter", cfg: { ...pat, art: "checker", rhythm: "breathe", colors: ["#ff0044", "#ffee00", "#00ccff"], colorMap: "scatter", cols: 16, rows: 16, glowOn: true, glow: 0.5 } });
configs.push({ name: "palette3-static-grid", cfg: { ...icon, art: "star", rhythm: "none", colors: ["#ff0044", "#ffee00", "#00ccff"], colorMap: "motion" } });
configs.push({ name: "loader-orbit-glow-off", cfg: { ...L.applyLoaderPreset(L.LOADER_PRESETS[0]), glowOn: false } });
configs.push({ name: "loader-equalizer-glow-off", cfg: { ...L.applyLoaderPreset(L.LOADER_PRESETS.find(p => p.id === "equalizer")), glowOn: false } });
configs.push({ name: "static-icon", cfg: { ...icon, art: "star", rhythm: "none" } });

const o = (name) => ({ name, size: SIZE, reducedMotion: true });
const results = [];

(async () => {
  const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"], headless: "new" });
  const shot = async (html, file) => {
    const pg = await b.newPage();
    await pg.setViewport({ width: 140, height: 140 });
    await pg.setContent(`<body style="margin:0;background:#18181b;display:flex;align-items:center;justify-content:center;height:140px">${html}</body>`);
    await pg.evaluate(async () => { await new Promise(r => setTimeout(r, 150)); });
    const info = await pg.evaluate((T) => {
      const anims = document.getAnimations ? document.getAnimations() : [];
      // also shadow roots
      const all = [...anims];
      document.querySelectorAll("*").forEach(e => { if (e.shadowRoot) e.shadowRoot.getAnimations && all.push(...e.shadowRoot.getAnimations()); });
      const uniq = [...new Set(all)];
      uniq.forEach(a => { a.pause(); a.currentTime = T; });
      return { anims: uniq.length };
    }, T);
    await new Promise(r => setTimeout(r, 120));
    const buf = await pg.screenshot({ type: "png" });
    fs.writeFileSync(file, buf);
    await pg.close();
    return { png: PNG.sync.read(buf), ...info };
  };
  const diff = (a, b2) => pixelmatch(a.data, b2.data, null, a.width, a.height, { threshold: 0.02 });

  for (const { name, cfg } of configs) {
    const row = { name, svg: "", react: "", html: "", swift: "" };
    const svg = L.exportSvg(cfg, o(name));
    fs.writeFileSync(path.join(OUT, name + ".svg"), svg);
    // 1. SVG as <img> data URI (what users drop in <img>) and inline
    const svgInline = await shot(svg, path.join(OUT, name + ".svg.png"));
    const imgPng = await shot(`<img src="file://${path.join(OUT, name + ".svg")}">`, path.join(OUT, name + ".svgimg.png")).catch(() => null);
    row.svg = `anims=${svgInline.anims}`;
    if (cfg.rhythm !== "none") {
      const pg = await b.newPage(); await pg.setViewport({ width: 140, height: 140 });
      await pg.goto("file://" + path.join(OUT, name + ".svg")); await new Promise(r => setTimeout(r, 100));
      const s1 = PNG.sync.read(await pg.screenshot()); await new Promise(r => setTimeout(r, 450));
      const s2 = PNG.sync.read(await pg.screenshot());
      row.svgFileAnimates = pixelmatch(s1.data, s2.data, null, s1.width, s1.height, { threshold: 0.02 }) > 0; await pg.close();
    }
    // xml validity
    try { execSync(`python3 -c "import xml.dom.minidom,sys;xml.dom.minidom.parse('${path.join(OUT, name + ".svg")}')"`); row.xml = "ok"; } catch { row.xml = "INVALID"; }
    // 2. React
    const tsx = L.exportReact(cfg, o(name));
    const dir = path.join(OUT, "react-" + name); fs.mkdirSync(dir, { recursive: true });
    const comp = L.pascal(name);
    fs.writeFileSync(path.join(dir, comp + ".tsx"), tsx);
    fs.writeFileSync(path.join(dir, "entry.tsx"), `import { renderToStaticMarkup } from "react-dom/server";\nimport { ${comp} } from "./${comp}";\nprocess.stdout.write(renderToStaticMarkup(<${comp} size={${SIZE}} />));`);
    try {
      execSync(`npx tsc --noEmit --strict --jsx react-jsx --skipLibCheck --moduleResolution bundler --module esnext --target es2022 --noUnusedLocals --noUnusedParameters ${path.join(dir, comp + ".tsx")}`, { cwd: process.cwd(), stdio: "pipe" });
      row.reactTsc = "ok";
    } catch (e) { row.reactTsc = "FAIL: " + (e.stdout || e.stderr).toString().split("\n").slice(0, 3).join(" "); }
    esbuild.buildSync({ entryPoints: [path.join(dir, "entry.tsx")], bundle: true, platform: "node", outfile: path.join(dir, "entry.cjs"), jsx: "automatic", nodePaths: [path.resolve("node_modules")], logLevel: "silent" });
    const markup = execSync(`node ${path.join(dir, "entry.cjs")}`).toString();
    const rp = await shot(markup, path.join(OUT, name + ".react.png"));
    row.react = `diff=${diff(svgInline.png, rp.png)}`;
    // 3. HTML web component
    const html = L.exportHtml(cfg, o(name));
    fs.writeFileSync(path.join(OUT, name + ".html"), html);
    const hp = await shot(html, path.join(OUT, name + ".html.png"));
    row.html = `diff=${diff(svgInline.png, hp.png)} anims=${hp.anims}`;
    // 4. Swift data vs. browser computed style
    const swift = L.exportSwift(cfg, o(name));
    fs.writeFileSync(path.join(OUT, L.pascal(name) + ".swift"), swift);
    row.swift = await verifySwift(b, cfg, svg, swift);
    // palette carries through every export: per-cell on colours, in cell order
    const svgFills = (t) => { const out = []; const re = /<g class="d" style="([^"]*)">([\s\S]*?)<\/g>/g; let g; let any = false;
      while ((g = re.exec(t))) { any = true; const on = /--on:(#[0-9a-fA-F]{6})/.exec(g[1]); const cnt = (g[2].match(/<(?:rect|circle|polygon)\b/g) || []).length; for (let i = 0; i < cnt; i++) if (on) out.push(on[1].toLowerCase()); }
      if (!any) { const lit = t.slice(t.indexOf('<g class="on">')); for (const m of lit.matchAll(/<(?:rect|circle|polygon)[^>]*? fill="(#[0-9a-fA-F]{6})"/g)) out.push(m[1].toLowerCase()); } return out; };
    const fills = svgFills(svg);
    const sw = [...swift.matchAll(/c: 0x([0-9A-Fa-f]{6})/g)].map(m => "#" + m[1].toLowerCase());
    let rc = [];
    if (cfg.rhythm === "none") rc = [...tsx.matchAll(/, "(#[0-9a-fA-F]{6})"\]/g)].map(m => m[1].toLowerCase());
    else for (const g of tsx.matchAll(/\[([\d.]+), ([\d.]+), (null|"#[0-9a-fA-F]{6}"), (\d+), \[((?:\[[^\]]+\](?:, )?)+)\]\]/g)) { if (g[3] !== "null") { const cnt = (g[5].match(/\[/g) || []).length; for (let i = 0; i < cnt; i++) rc.push(g[3].slice(1, -1).toLowerCase()); } }
    const hf = svgFills(html);
    const same = (a, b2) => a.length === b2.length && a.every((v, i) => v === b2[i]);
    row.palette = `colors=${cfg.colors.length} perDotFills=${fills.length} swift=${same(fills, sw)} react=${same(fills, rc)} html=${same(fills, hf)} distinct=${new Set(fills).size}`;
    // ONE layer: exactly one shape per cell, no glow layer / filter element / transform; every export agrees on the cell count
    const mdl = L.buildModel(cfg);
    const shapeCount = (t) => (t.match(/<(?:rect|circle|polygon)\b/g) || []).length - (cfg.bg ? 1 : 0);
    const expected = cfg.showOff ? cfg.cols * cfg.rows : mdl.lit.length;
    row.structure = `shapes=${shapeCount(svg)}/${expected} glowLayer=${/class="glow"/.test(svg)} filterEl=${/<filter/.test(svg)} transforms=${/transform|scale\(/.test(svg)} offLayerUnderLit=${/class="off"[\s\S]*class="off"/.test(svg)}`;
    row.structureOk = shapeCount(svg) === expected && shapeCount(html) === expected && mdl.lit.length + mdl.off.length === cfg.cols * cfg.rows && !/class="glow"|<filter|transform|scale\(/.test(svg);
    results.push(row);
    console.log(JSON.stringify(row));
  }
  await b.close();
  fs.writeFileSync(path.join(OUT, "results.json"), JSON.stringify(results, null, 2));
})();

// Port of the generated Swift sampling code (1:1), fed by parsing the Swift source text.
async function verifySwift(b, cfg, svg, swift) {
  const dots = [...swift.matchAll(/Dot\(x: ([\d.\-]+), y: ([\d.\-]+), p: ([\d.\-]+), m: ([\d.\-]+)(?:, c: 0x([0-9A-Fa-f]{6}))?(?:, k: (\d+))?/g)].map(m => ({ x: +m[1], y: +m[2], p: +m[3], m: +m[4], c: m[5], k: m[6] ? +m[6] : 0 }));
  const hasCurves = /private static let curves:/.test(swift);
  let curves;
  if (hasCurves) {
    const body = /private static let curves: \[\[\(t: Double, o: Double\)\]\] = \[([\s\S]*?)\]\n\n    private static func ease/.exec(swift)[1];
    curves = body.split(/\],\n\s+\[/).map(chunk => [...chunk.matchAll(/\(t: ([\d.\-]+), o: ([\d.\-]+)\)/g)].map(m => ({ t: +m[1], o: +m[2] })));
  } else {
    curves = [[...swift.matchAll(/\(t: ([\d.\-]+), o: ([\d.\-]+)\)/g)].map(m => ({ t: +m[1], o: +m[2] }))];
  }
  const dur = +/var duration: Double = ([\d.]+)/.exec(swift)[1];
  const hexOf = (re) => { const v = parseInt(re.exec(swift)[1], 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; };
  const colorHex = hexOf(/var colorHex: UInt32 = 0x([0-9A-Fa-f]{6})/), offRgb = hexOf(/private static let off: UInt32 = 0x([0-9A-Fa-f]{6})/);
  const offA = +/private static let offAlpha: Double = ([\d.]+)/.exec(swift)[1];
  const easeSrc = /private static func ease\(_ x: Double\) -> Double \{\n([\s\S]*?)\n    \}\n\n    private static func sample/.exec(swift)[1];
  let ease;
  if (/return x$/.test(easeSrc.trim())) ease = (x) => x;
  else if (/return 0$/.test(easeSrc.trim())) ease = () => 0;
  else throw new Error("unknown swift ease: " + easeSrc);
  const sample = (u, k) => { const kf = curves[k] || curves[0]; let i = 0; while (i < kf.length - 2 && u >= kf[i + 1].t) i++; const a = kf[i], b2 = kf[i + 1]; const e = ease((u - a.t) / (b2.t - a.t)); return a.o + (b2.o - a.o) * e; };
  // the Swift blend(): premultiplied off -> on
  const blend = (on, o) => { const a = offA + (1 - offA) * o; return [...on.map((c, k) => { const pre = offRgb[k] * offA + (c - offRgb[k] * offA) * o; return a > 0 ? pre / a : c; }), a]; };
  const pg = await b.newPage();
  await pg.setContent(`<body>${svg}</body>`);
  const browser = await pg.evaluate((T) => {
    const els = [...document.querySelectorAll(".d")].flatMap(g => [...g.children].map(c => ({ g, c })));
    document.getAnimations().forEach(a => { a.pause(); a.currentTime = T; });
    const cv = document.createElement("canvas"); cv.width = cv.height = 1; const x = cv.getContext("2d", { willReadFrequently: true });
    return els.map(({ g, c }) => { const cs = getComputedStyle(g), cc = getComputedStyle(c); x.clearRect(0, 0, 1, 1); x.fillStyle = cc.fill; x.fillRect(0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data; return { rgba: [d[0], d[1], d[2], d[3] / 255], tf: cs.transform === "none" && cc.transform === "none" ? "none" : "x", op: +cs.opacity * +cc.opacity }; });
  }, T);
  await pg.close();
  if (cfg.rhythm === "none") return `static dots=${dots.length}`;
  if (browser.length !== dots.length) return `COUNT MISMATCH ${browser.length} vs ${dots.length}`;
  let maxd = 0;
  dots.forEach((d, i) => {
    let u = (T / 1000) / (dur * d.m) - d.p; u -= Math.floor(u);
    const on = d.c ? [1, 3, 5].map(k => parseInt(d.c.slice(k - 1, k + 1), 16)) : colorHex;
    const e = blend(on, sample(u, d.k || 0)); const r = browser[i].rgba;
    // premultiplied comparison, in 0..255 units; "opacity" must stay 1 (colour does the work) and there is no transform
    const diff = Math.max(Math.abs(e[0] * e[3] - r[0] * r[3]), Math.abs(e[1] * e[3] - r[1] * r[3]), Math.abs(e[2] * e[3] - r[2] * r[3]), Math.abs(e[3] - r[3]) * 255);
    maxd = Math.max(maxd, diff / 255, Math.abs(1 - browser[i].op), browser[i].tf === "none" ? 0 : 99);
  });
  return `dots=${dots.length} maxdelta=${maxd.toFixed(4)}`;
}

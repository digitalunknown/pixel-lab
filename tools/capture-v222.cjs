const pw = require("playwright-core");
const L = require("./lib.cjs");
const fs = require("fs");
const path = require("path");

const IDS = ["arrow-right","arrow-down","arrow-left","arrow-up","chevron-right","chevron-down","chevron-left","chevron-up","check","close","plus","minus","play","pause","stop","heart","star","bolt","sparkle","search","menu","ellipsis","sun","download","circle","dot"];
const OUT = "/workspace/pixel-lab/review/v222";

function gridOverlay(cfg) {
  const m = L.buildModel(cfg);
  const x0 = m.padPx, y0 = m.padPx, n = 9, s = m.cell;
  const lines = [];
  for (let i = 0; i <= n; i++) {
    const x = x0 + i * s, y = y0 + i * s;
    lines.push(`<line x1="${x0}" y1="${y}" x2="${x0 + n * s}" y2="${y}"/>`);
    lines.push(`<line x1="${x}" y1="${y0}" x2="${x}" y2="${y0 + n * s}"/>`);
  }
  return `<svg class="grid" viewBox="0 0 ${m.viewW} ${m.viewH}" width="96" height="96" aria-hidden="true"><g stroke="rgba(255,255,255,0.22)" stroke-width="0.5" fill="none">${lines.join("")}</g></svg>`;
}

function stillSvg(cfg, t) {
  const { svg } = L.renderSvg(cfg, { size: 96, xmlns: true, freeze: t, reducedMotion: true });
  return svg;
}

function iconSheet(title, filled) {
  const base = L.clampConfig({ ...L.BASE, ...L.ICON_DEFAULTS, kind: "icon", cols: 9, rows: 9, rhythm: "none", glowOn: false, showOff: false, bg: false, size: 96, iconFilled: filled });
  const cells = IDS.map((id) => {
    const cfg = L.clampConfig({ ...base, art: id, iconFilled: filled });
    const label = (L.ART_BY_ID[id] && L.ART_BY_ID[id].label) || id;
    return `<figure><div class="icon">${stillSvg(cfg, 0.35)}${gridOverlay(cfg)}</div><figcaption>${label}</figcaption></figure>`;
  }).join("");
  return `<!doctype html><html><head><style>
    html,body{margin:0;background:#111;color:#ddd;font:12px/1.3 Inter,system-ui,sans-serif}
    h1{font-size:14px;font-weight:600;margin:0 0 16px;color:#fff}
    main{padding:24px;width:920px;box-sizing:border-box}
    .grid-icons{display:grid;grid-template-columns:repeat(7,1fr);gap:16px 12px}
    figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:8px}
    .icon{width:96px;height:96px;display:grid;place-items:center;background:#000;border-radius:8px;position:relative}
    .icon svg{display:block;grid-area:1/1}
    .icon svg.grid{pointer-events:none}
    figcaption{font-size:11px;color:#aaa;text-align:center}
  </style></head><body><main><h1>${title}</h1><div class="grid-icons">${cells}</div></main></body></html>`;
}

function waveSheet() {
  const p = L.LOADER_PRESETS.find((x) => x.id === "wave");
  const cfg = L.clampConfig({ ...L.applyLoaderPreset(p), glowOn: false, showOff: true, size: 96 });
  const frames = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];
  const cells = frames.map((t) => `<figure><div class="icon">${stillSvg(cfg, t)}</div><figcaption>t=${t.toFixed(1)}</figcaption></figure>`).join("");
  return `<!doctype html><html><head><style>
    html,body{margin:0;background:#111;color:#ddd;font:12px/1.3 Inter,system-ui,sans-serif}
    h1{font-size:14px;font-weight:600;margin:0 0 8px;color:#fff}
    p{margin:0 0 16px;color:#aaa;font-size:12px}
    main{padding:24px;width:720px;box-sizing:border-box}
    .grid-icons{display:grid;grid-template-columns:repeat(5,1fr);gap:16px 12px}
    figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:8px}
    .icon{width:96px;height:96px;display:grid;place-items:center;background:#000;border-radius:8px}
    .icon svg{display:block}
    figcaption{font-size:11px;color:#aaa;text-align:center}
  </style></head><body><main>
    <h1>Wave — loading.dev motion on a 9×9 grid</h1>
    <p>Five bars, 900ms, CSS ease-in-out, height 30%→100%→30%, stagger 0.2, origin center.</p>
    <div class="grid-icons">${cells}</div>
  </main></body></html>`;
}

async function shot(pg, html, out, width, height) {
  const tmp = "/tmp/" + path.basename(out, ".png") + ".html";
  fs.writeFileSync(tmp, html);
  await pg.setViewportSize({ width, height });
  await pg.goto("file://" + tmp, { waitUntil: "load" });
  const main = await pg.$("main");
  await main.screenshot({ path: out });
  console.log("wrote", out);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await pw.chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
  const pg = await b.newPage({ deviceScaleFactor: 2 });
  await shot(pg, iconSheet("Icons — outline, centered on a 9×9 grid", false), path.join(OUT, "icons-centered-96.png"), 968, 800);
  await shot(pg, iconSheet("Icons — filled, centered on a 9×9 grid", true), path.join(OUT, "icons-filled-96.png"), 968, 800);
  await shot(pg, waveSheet(), path.join(OUT, "wave-frames-96.png"), 768, 500);
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });

const pw = require("playwright-core");
const L = require("./lib.cjs");
const fs = require("fs");
const path = require("path");

const OUT = "/workspace/pixel-lab/review/v225";
const url = process.argv[2] || "http://127.0.0.1:4177/";

const ICON_IDS = L.ARTS.filter((a) => a.kind === "icon").map((a) => a.id);

function gridOverlay(cfg) {
  const m = L.buildModel(cfg);
  const x0 = m.padPx, y0 = m.padPx, n = cfg.cols, s = m.cell;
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

function iconSheet() {
  const base = L.clampConfig({ ...L.BASE, ...L.ICON_DEFAULTS, kind: "icon", cols: 9, rows: 9, rhythm: "none", glowOn: false, showOff: true, bg: false, size: 96 });
  const cells = ICON_IDS.map((id) => {
    const cfg = L.clampConfig({ ...base, art: id });
    const label = (L.ART_BY_ID[id] && L.ART_BY_ID[id].label) || id;
    return `<figure><div class="icon">${stillSvg(cfg, 0.35)}${gridOverlay(cfg)}</div><figcaption>${label}</figcaption></figure>`;
  }).join("");
  const cols = 7;
  const rows = Math.ceil(ICON_IDS.length / cols);
  const height = 80 + rows * 140;
  return { html: `<!doctype html><html><head><style>
    html,body{margin:0;background:#111;color:#ddd;font:12px/1.3 Inter,system-ui,sans-serif}
    h1{font-size:14px;font-weight:600;margin:0 0 8px;color:#fff}
    p{margin:0 0 16px;color:#aaa;font-size:12px}
    main{padding:24px;width:920px;box-sizing:border-box}
    .grid-icons{display:grid;grid-template-columns:repeat(7,1fr);gap:16px 12px}
    figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:8px}
    .icon{width:96px;height:96px;display:grid;place-items:center;background:#000;border-radius:8px;position:relative}
    .icon svg{display:block;grid-area:1/1}
    .icon svg.grid{pointer-events:none}
    figcaption{font-size:11px;color:#aaa;text-align:center}
  </style></head><body><main>
    <h1>Icons — outline set on the shared 9×9 grid</h1>
    <p>Star and the Filled switch are gone. Arrows, heart, check and bolt are redrawn. Off dots and a faint grid show the shared pitch.</p>
    <div class="grid-icons">${cells}</div>
  </main></body></html>`, width: 960, height: height + 40 };
}

function frameSheet(id, title, blurb) {
  const p = L.LOADER_PRESETS.find((x) => x.id === id);
  const cfg = L.clampConfig({ ...L.applyLoaderPreset(p), glowOn: true, showOff: true, size: 96 });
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
    <h1>${title}</h1>
    <p>${blurb}</p>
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
  const pg = await b.newPage();
  const icons = iconSheet();
  await shot(pg, icons.html, path.join(OUT, "icons-contact.png"), icons.width, icons.height);
  await shot(pg, frameSheet("flame", "Flame — defined fire with flying embers, 9×9", "Narrow body, forked tips and licking tongues with dark gaps, 1–2 embers rising off the top. Colors locked. More tab."), path.join(OUT, "flame-frames.png"), 760, 520);
  await shot(pg, frameSheet("sunset", "Sunset — still sun, scrolling floor, 9×9", "Sun stays put, including a fixed stripe cut. Only the floor’s horizontal lines scroll toward the viewer. Stars may twinkle."), path.join(OUT, "sunset-frames.png"), 760, 520);
  await shot(pg, frameSheet("usflag", "US Flag — 9×7 flag in the shared 9×9 grid", "4×3 canton, seven stripes, occupancy wave with spare rows, visible off dots at the shared pitch."), path.join(OUT, "flag-frames.png"), 760, 520);
  await pg.close();

  const ctx = await b.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
  });
  const mobile = await ctx.newPage();
  await mobile.addInitScript(() => { localStorage.clear(); localStorage.setItem("ui-theme", "dark"); });
  await mobile.goto(url, { waitUntil: "networkidle" });
  await mobile.waitForTimeout(400);

  const moreTab = mobile.locator("[role=tab]:has-text('More')").first();
  await moreTab.click();
  await mobile.waitForTimeout(300);

  for (const [thumb, file] of [["thumb-Flame", "flame-mobile.png"], ["thumb-Sunset", "sunset-mobile.png"], ["thumb-US Flag", "flag-mobile.png"]]) {
    await mobile.locator(`[data-testid=more-presets] [data-testid='${thumb}']`).scrollIntoViewIfNeeded();
    await mobile.locator(`[data-testid=more-presets] [data-testid='${thumb}']`).click();
    await mobile.waitForTimeout(800);
    await mobile.locator("[data-testid=stage], [data-testid=main-preview-host]").first().screenshot({ path: path.join(OUT, file) });
    console.log("wrote", path.join(OUT, file));
  }

  const iconsTab = mobile.locator("[role=tab]:has-text('Icons')").first();
  await iconsTab.click();
  await mobile.waitForTimeout(500);
  await mobile.locator("[data-testid=presets], [role=group][aria-label=Presets]").first().screenshot({ path: path.join(OUT, "icons-mobile.png") });
  console.log("wrote", path.join(OUT, "icons-mobile.png"));

  await ctx.close();
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

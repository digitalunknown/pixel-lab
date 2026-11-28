// Close-ups and motion strips for the redrawn Star and Bolt icons.
const pw = require("playwright-core");
const fs = require("fs");
const path = require("path");
const L = require("./lib.cjs");
const out = process.argv[2] || "/workspace/pixel-lab/review/v24";
fs.mkdirSync(out, { recursive: true });

const iconCfg = (art, extra = {}) => L.clampConfig({
  ...L.kindDefaults("icon"),
  art,
  size: 96,
  showOff: true,
  bg: false,
  glowOn: false,
  ...extra,
});

const renderLive = (cfg, size) => L.renderSvg(cfg, { size, xmlns: true, reducedMotion: false }).svg;

const pageOf = (cells, px, captionH = 16) => {
  const items = cells.map((c, i) => `<div class="f" id="c${i}"><div class="n">${c.label}</div>${c.svg}</div>`).join("");
  return `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#111;color:#aaa;font:11px sans-serif">
  <style>.row{display:flex;gap:8px;padding:8px;flex-wrap:wrap}.f{width:${px}px}.n{height:${captionH}px;text-align:center}</style>
  <div class="row">${items}</div></body>`;
};

(async () => {
  const b = await pw.chromium.launch();

  const shot = async (name, cells, px, hExtra = 40) => {
    const pg = await b.newPage({ viewport: { width: Math.max(200, cells.length * (px + 8) + 16), height: px + hExtra }, deviceScaleFactor: 2 });
    await pg.setContent(pageOf(cells, px));
    await pg.waitForTimeout(80);
    await pg.screenshot({ path: path.join(out, `${name}.png`) });
    await pg.close();
    console.log("wrote", name);
  };

  const captureStrip = async (name, cfg, n = 12) => {
    const cells = [];
    for (let k = 0; k < n; k++) cells.push({ label: String(k), svg: renderLive(cfg, 96) });
    const pg = await b.newPage({ viewport: { width: n * 104 + 16, height: 136 }, deviceScaleFactor: 2 });
    await pg.setContent(pageOf(cells, 96));
    await pg.waitForTimeout(150);
    await pg.evaluate(({ strip, dur }) => {
      const anims = document.getAnimations();
      const byHost = new Map();
      for (const a of anims) {
        const host = a.effect && a.effect.target && a.effect.target.closest("[id]");
        if (!host) continue;
        const i = +host.id.slice(1);
        if (!byHost.has(i)) byHost.set(i, []);
        byHost.get(i).push(a);
      }
      for (const [i, list] of byHost) {
        const t = (i / strip) * dur * 1000;
        for (const a of list) { a.pause(); a.currentTime = t; }
      }
    }, { strip: n, dur: cfg.duration });
    await pg.waitForTimeout(80);
    await pg.screenshot({ path: path.join(out, `${name}.png`) });
    await pg.close();
    console.log("wrote", name);
  };

  // Close-ups at 9×9 and 16×16, static.
  for (const art of ["star", "bolt"]) {
    const c9 = iconCfg(art, { rhythm: "none", cols: 9, rows: 9 });
    const c16 = iconCfg(art, { rhythm: "none", cols: 16, rows: 16 });
    await shot(`closeup-${art}-9`, [{ label: `${art} 9×9`, svg: renderLive(c9, 160) }], 160, 48);
    await shot(`closeup-${art}-16`, [{ label: `${art} 16×16`, svg: renderLive(c16, 160) }], 160, 48);
  }
  // Side-by-side comparison sheet
  const sheet = [];
  for (const art of ["star", "bolt"]) {
    sheet.push({ label: `${art} 9×9`, svg: renderLive(iconCfg(art, { rhythm: "none", cols: 9, rows: 9 }), 160) });
    sheet.push({ label: `${art} 16×16`, svg: renderLive(iconCfg(art, { rhythm: "none", cols: 16, rows: 16 }), 160) });
  }
  await shot("closeup-star-bolt", sheet, 160, 48);

  const motions = [
    ["breathe", { rhythm: "breathe", duration: 2 }],
    ["pulse", { rhythm: "pulse", duration: 1.3 }],
    ["flyout-right", { rhythm: "flyout", direction: "right", duration: 2.4, easing: "smooth" }],
    ["flyout-down", { rhythm: "flyout", direction: "down", duration: 2.4, easing: "smooth" }],
  ];
  for (const art of ["star", "bolt"]) {
    for (const [name, extra] of motions) {
      await captureStrip(`strip-${art}-${name}`, iconCfg(art, extra));
    }
  }

  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });

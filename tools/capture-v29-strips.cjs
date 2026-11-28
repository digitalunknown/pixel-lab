const pw = require("playwright-core");
const fs = require("fs");
const path = require("path");
const L = require("./lib.cjs");
const out = process.argv[2] || "/workspace/pixel-lab/review/v29";
fs.mkdirSync(out, { recursive: true });
const PX = 96;
const STRIP = 12;
const renderLive = (cfg, size) => L.renderSvg(cfg, { size, xmlns: true, reducedMotion: false }).svg;
const pageOf = (cells) => {
  const items = cells.map((c, i) => `<div class="f" id="c${i}"><div class="n">${c.label}</div>${c.svg}</div>`).join("");
  return `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#111;color:#aaa;font:11px sans-serif">
  <style>.row{display:flex;gap:8px;padding:8px}.f{width:${PX}px}.n{height:16px;text-align:center}</style>
  <div class="row">${items}</div></body>`;
};

(async () => {
  const b = await pw.chromium.launch();
  const captureStrip = async (name, cfg) => {
    const cells = [];
    for (let k = 0; k < STRIP; k++) cells.push({ label: String(k), svg: renderLive(cfg, PX) });
    const pg = await b.newPage({ viewport: { width: STRIP * (PX + 8) + 16, height: PX + 40 }, deviceScaleFactor: 2 });
    await pg.setContent(pageOf(cells));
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
    }, { strip: STRIP, dur: cfg.duration });
    await pg.waitForTimeout(80);
    await pg.screenshot({ path: path.join(out, `strip-${name}.png`) });
    await pg.close();
    console.log("wrote", path.join(out, `strip-${name}.png`));
  };

  const pac = { ...L.applyLoaderPreset(L.LOADER_PRESETS.find((x) => x.id === "pacman")), showOff: true, glowOn: false, bg: false, size: PX };
  await captureStrip("pacman", pac);

  const pond = { ...L.applyLoaderPreset(L.LOADER_PRESETS.find((x) => x.id === "pond")), showOff: true, glowOn: false, bg: false, size: PX };
  await captureStrip("ripple", pond);
  const magma = L.GRADIENT_PRESETS.find((g) => g.id === "magma");
  if (magma) await captureStrip("ripple-magma", { ...pond, colors: magma.colors, colorOff: magma.colorOff, colorMap: "motion" });
  const ocean = L.GRADIENT_PRESETS.find((g) => g.id === "ocean");
  if (ocean) await captureStrip("ripple-ocean", { ...pond, colors: ocean.colors, colorOff: ocean.colorOff, colorMap: "motion" });

  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });

// Frame strips for the five new loaders, Fly out (no off-cell glow), and Sparkle on a large grid.
const pw = require("playwright-core");
const fs = require("fs");
const path = require("path");
const L = require("./lib.cjs");
const out = process.argv[2] || "/workspace/pixel-lab/review/v22";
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
  };

  const NEW = ["bullseye", "monitor", "dna", "arcs", "triangle"];
  for (const id of NEW) {
    const p = L.LOADER_PRESETS.find((x) => x.id === id);
    await captureStrip(id, { ...L.applyLoaderPreset(p), showOff: true, glowOn: false, bg: false });
  }

  await captureStrip("flyout-down", L.clampConfig({
    ...L.kindDefaults("icon"),
    art: "arrow-down",
    rhythm: "flyout",
    direction: "down",
    size: 96,
    showOff: true,
    bg: false,
    glowOn: false,
    floor: 0.35,
    easing: "smooth",
  }));

  const sparkle = L.applyLoaderPreset(L.LOADER_PRESETS.find((p) => p.id === "sparkle"));
  const cfg9 = { ...sparkle, showOff: true, glowOn: false, bg: false };
  const cfg16 = { ...cfg9, cols: 16, rows: 16 };
  await captureStrip("sparkle-16", cfg16);

  const compare = `<!doctype html><body style="margin:0;background:#111;color:#aaa;font:12px sans-serif;display:flex;gap:24px;padding:16px">
    <div id="a"><div>Sparkle 9×9</div>${renderLive(cfg9, 160)}</div>
    <div id="b"><div>Sparkle 16×16</div>${renderLive(cfg16, 160)}</div>
  </body>`;
  const cmp = await b.newPage({ viewport: { width: 400, height: 220 }, deviceScaleFactor: 2 });
  await cmp.setContent(compare);
  await cmp.waitForTimeout(150);
  await cmp.evaluate(() => {
    document.getAnimations().forEach((a) => { a.pause(); a.currentTime = 0.3 * 1000; });
  });
  await cmp.waitForTimeout(80);
  await cmp.screenshot({ path: path.join(out, "sparkle-9-vs-16.png") });
  await cmp.close();

  await b.close();
  console.log("wrote\n" + fs.readdirSync(out).sort().join("\n"));
})();

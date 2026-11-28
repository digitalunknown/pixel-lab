// Motion quality test (model level, no browser): seamless loops, no jumps/jitter, smooth ramps, even trail cadence, no scale/translate.
// usage: node motion-test.cjs ./lib.cjs
const L = require(process.argv[2] || "./lib.cjs");
const fails = []; let checks = 0; const ok = (c, msg) => { checks++; if (!c) fails.push(msg); };
const sampler = (stops) => (u) => { u = ((u % 1) + 1) % 1; let i = 0; while (i < stops.length - 2 && u >= stops[i + 1].t) i++; const a = stops[i], b = stops[i + 1]; return a.o + ((b.o - a.o) * (u - a.t)) / (b.t - a.t); };
const cfgs = [];
for (const p of L.LOADER_PRESETS) cfgs.push([p.id, L.applyLoaderPreset(p)]);
const icon = L.kindDefaults("icon"), pat = L.kindDefaults("pattern");
for (const r of L.RHYTHMS) for (const e of ["smooth", "linear", "steps"]) cfgs.push([`${r.id}/${e}`, { ...icon, art: "heart", rhythm: r.id, direction: r.defaultDirection, stagger: r.defaultStagger, duration: r.defaultDuration, easing: e }]);
let worstStep = 0, worstSecond = 0;
for (const [name, cfg] of cfgs) {
  const m = L.buildModel(cfg); const st = m.stops; const f = sampler(st);
  // 1. seamless loop: value and slope continue across the wrap
  ok(Math.abs(st[0].o - st[st.length - 1].o) < 1e-6, `${name}: loop seam jump ${st[0].o} -> ${st[st.length - 1].o}`);
  ok(st[0].t === 0 && st[st.length - 1].t === 1, `${name}: stops must span 0..1`);
  ok(st.every((s, i) => i === 0 || s.t > st[i - 1].t), `${name}: keyframe times not strictly increasing`);
  // 2. range: never above 1 / below the floor (no overshoot / flashes)
  const lo = cfg.floor - 1e-6; ok(st.every((s) => s.o <= 1 + 1e-6 && s.o >= lo), `${name}: opacity outside [floor,1]`);
  // 3. per-frame (60 fps) change, as a fraction of the full range; smooth/linear only
  const frames = Math.round(cfg.duration * 60); let maxStep = 0, maxAccel = 0, prevD = 0;
  for (let i = 0; i < frames; i++) { const d = f((i + 1) / frames) - f(i / frames); maxStep = Math.max(maxStep, Math.abs(d)); if (i) maxAccel = Math.max(maxAccel, Math.abs(d - prevD)); prevD = d; }
  const range = 1 - cfg.floor; if (cfg.easing !== "steps" && cfg.rhythm !== "meter" && cfg.rhythm !== "flyout") { worstStep = Math.max(worstStep, maxStep / range); ok(maxStep / range <= 0.4, `${name}: jump of ${(maxStep / range).toFixed(2)} of range in one 60fps frame`); }
  if (cfg.easing === "smooth" && cfg.rhythm !== "meter" && cfg.rhythm !== "flyout") { worstSecond = Math.max(worstSecond, maxAccel / range); ok(maxAccel / range <= 0.3, `${name}: jitter (frame-to-frame acceleration ${(maxAccel / range).toFixed(2)})`); }
  // 4. smooth curves must be monotone between key points (no wobble): count direction changes vs key extrema
  if (cfg.easing === "smooth" && cfg.rhythm !== "meter" && cfg.rhythm !== "flyout") { const def = L.RHYTHM_BY_ID[cfg.rhythm]; let turns = 0, dir = 0; for (let i = 1; i <= 400; i++) { const d = f(i / 400) - f((i - 1) / 400); const s = Math.abs(d) < 1e-9 ? 0 : Math.sign(d); if (s && dir && s !== dir) turns++; if (s) dir = s; } let extrema = 0; for (let i = 1; i < def.pts.length - 1; i++) { const a = def.pts[i - 1][1], b = def.pts[i][1], c = def.pts[i + 1][1]; if ((b - a) * (c - b) < 0) extrema++; } ok(turns <= extrema + 1, `${name}: ${turns} direction changes but only ${extrema} peaks/troughs`); }
  // 5. trail cadence: distinct phases must be evenly spaced (constant speed), for ordered rhythms
  if (cfg.rhythm !== "none" && cfg.rhythm !== "sparkle" && cfg.rhythm !== "pulse" && cfg.rhythm !== "breathe" && m.lit.length > 3 && cfg.rhythm !== "typewriter" && cfg.rhythm !== "meter" && cfg.rhythm !== "flyout") {
    const ph = [...new Set(m.lit.map((d) => d.p))].sort((a, b) => a - b); const gaps = ph.slice(1).map((v, i) => v - ph[i]);
    if (gaps.length > 2) { const mean = gaps.reduce((a, b) => a + b, 0) / gaps.length; const dev = Math.max(...gaps.map((g) => Math.abs(g - mean))) / mean; ok(dev < 0.02 + 0.004 / mean, `${name}: uneven trail cadence, max gap deviation ${(dev * 100).toFixed(1)}%`); }
  }
  // 6. exports contain no transform/scale at all
  const svg = L.renderSvg(cfg, { xmlns: true }).svg; ok(!/transform|scale\(|translate/.test(svg), `${name}: svg still has transforms`);
  ok(!/@keyframes[^}]*transform/.test(svg), `${name}: keyframes contain transform`);
}
// 7. spokes/ring: dots on the same spoke or column share a phase
{ const c = L.applyLoaderPreset(L.LOADER_PRESETS.find((p) => p.id === "spokes")); const m = L.buildModel(c); const by = {}; m.lit.forEach((d) => (by[d.p] = (by[d.p] || 0) + 1)); ok(Object.keys(by).length < m.lit.length, "spokes: phases should be shared along a spoke"); }
console.log(JSON.stringify({ configs: cfgs.length, checks, failures: fails.length, worstFrameStepOfRange: +worstStep.toFixed(3), worstAccelOfRange: +worstSecond.toFixed(3) })); fails.slice(0, 20).forEach((f) => console.log("FAIL", f)); process.exit(fails.length ? 1 : 0);

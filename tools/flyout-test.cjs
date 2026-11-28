// Fly out (icons only): whole-cell steps into frame, hold, then out. Single layer, on-grid only.
const L = require(process.argv[2] || "./lib.cjs");
let fails = 0;
const ok = (c, m, x = "") => { console.log((c ? "PASS " : "FAIL ") + m, x); if (!c) fails++; };

const at = (stops, u, hold = false) => {
  if (!stops || !stops.length) return 1;
  let i = 0;
  while (i < stops.length - 2 && u >= stops[i + 1].t) i++;
  const a = stops[i], b = stops[i + 1] ?? a;
  if (hold) return a.o;
  const span = b.t - a.t;
  return span <= 0 ? b.o : a.o + (b.o - a.o) * Math.min(1, Math.max(0, (u - a.t) / span));
};

ok(L.RHYTHM_BY_ID.flyout && L.RHYTHM_BY_ID.flyout.label === "Fly out", "Fly out is a registered rhythm");
ok(L.FLYOUT_DIRECTIONS.map((d) => d.id).join() === "right,left,down,up", "Fly out directions are Right, Left, Down, Up");

const coerced = L.clampConfig({ ...L.kindDefaults("loader"), rhythm: "flyout", direction: "right" });
ok(coerced.rhythm !== "flyout", "Fly out is rejected on loaders", coerced.rhythm);
const coercedP = L.clampConfig({ ...L.kindDefaults("pattern"), rhythm: "flyout", direction: "up" });
ok(coercedP.rhythm !== "flyout", "Fly out is rejected on patterns", coercedP.rhythm);

const holdU = L.FLYOUT_HOLD_U;
const dirs = ["right", "left", "down", "up"];

for (const dir of dirs) {
  const cfg = L.clampConfig({
    ...L.kindDefaults("icon"),
    art: "arrow-right",
    rhythm: "flyout",
    direction: dir,
    floor: 0,
    easing: "linear",
    showOff: true,
    bg: false,
    glowOn: false,
  });
  ok(cfg.kind === "icon" && cfg.rhythm === "flyout" && cfg.direction === dir, `icon + Fly out + ${dir} stays valid`);
  const mask = L.buildMask(cfg);
  const rest = [];
  for (let y = 0; y < cfg.rows; y++) for (let x = 0; x < cfg.cols; x++) if (mask[y * cfg.cols + x]) rest.push({ x, y });
  ok(rest.length > 0, `${dir}: arrow-right has a rest mask`);

  const m = L.buildModel(cfg);
  const inset = cfg.gap / 2;
  const cells = m.lit.map((d) => {
    const gx = Math.round((d.x - m.padPx - inset) / m.cell);
    const gy = Math.round((d.y - m.padPx - inset) / m.cell);
    const ox = m.padPx + gx * m.cell + inset;
    const oy = m.padPx + gy * m.cell + inset;
    return { d, gx, gy, onGrid: Math.abs(d.x - ox) < 1e-6 && Math.abs(d.y - oy) < 1e-6 && gx >= 0 && gy >= 0 && gx < cfg.cols && gy < cfg.rows };
  });
  ok(cells.length > 0 && cells.every((c) => c.onGrid), `${dir}: every animated cell sits on the grid`, JSON.stringify(cells.filter((c) => !c.onGrid).slice(0, 3)));

  const occ = (u) => {
    const on = new Set();
    for (const c of cells) {
      const stops = m.curves[c.d.ci];
      if (at(stops, u) > 0.5) on.add(`${c.gx},${c.gy}`);
    }
    return on;
  };

  const at0 = occ(0), at1 = occ(0.999);
  // t=1 is forced off in the last keyframe; sample just before wrap and at 0.
  const atEnd = occ(1);
  ok(at0.size === 0 && atEnd.size === 0, `${dir}: fully off at loop start and end`, JSON.stringify({ start: at0.size, end: atEnd.size, nearEnd: at1.size }));

  const held = occ(holdU);
  const restSet = new Set(rest.map((p) => `${p.x},${p.y}`));
  const holdOk = held.size === restSet.size && [...restSet].every((k) => held.has(k));
  ok(holdOk, `${dir}: icon is fully visible in its rest position during the hold`, JSON.stringify({ held: [...held].sort(), rest: [...restSet].sort() }));

  // Mid-enter: on-set equals the rest mask shifted by a whole-cell offset, still in-grid.
  const midEnter = L.FLYOUT_ENTER * 0.5;
  const offset = L.flyoutOffset(midEnter, cfg.direction === "up" || cfg.direction === "down" ? cfg.rows : cfg.cols, "linear");
  const { dx, dy } = L.flyoutShift(dir, offset);
  const expected = new Set();
  for (const p of rest) {
    const x = p.x + dx, y = p.y + dy;
    if (x >= 0 && y >= 0 && x < cfg.cols && y < cfg.rows) expected.add(`${x},${y}`);
  }
  const got = occ(midEnter);
  const match = got.size === expected.size && [...expected].every((k) => got.has(k));
  ok(Number.isInteger(offset) && match, `${dir}: mid-enter is a whole-cell shift of the icon (offset ${offset})`, JSON.stringify({ expected: [...expected].sort(), got: [...got].sort(), dx, dy }));
}

// All four export formats bake the same per-cell curves as the preview model.
{
  const cfg = L.clampConfig({ ...L.kindDefaults("icon"), art: "arrow-right", rhythm: "flyout", direction: "right", floor: 0, easing: "linear" });
  const model = L.buildModel(cfg);
  const opt = { name: "Fly Out", size: 24, reducedMotion: false };
  const react = L.exportReact(cfg, opt, model);
  const svg = L.exportSvg(cfg, opt);
  const html = typeof L.exportHtml === "function" ? L.exportHtml(cfg, opt, model) : L.exportSvg(cfg, opt);
  const swift = L.exportSwift(cfg, opt, model);
  ok(model.curves.length > 0 && model.lit.every((d) => d.ci != null), "Fly out model has per-cell curves");
  ok(/-k/.test(react) && /GROUPS/.test(react), "React export references curve keyframes", react.slice(0, 120));
  ok(/@keyframes/.test(svg) && /--k:/.test(svg), "SVG+CSS export includes Fly out keyframes");
  ok(/@keyframes/.test(html) && /--k:/.test(html), "HTML export includes Fly out keyframes");
  ok(/private static let curves/.test(swift) && /k: /.test(swift), "SwiftUI export includes curve tables and per-dot k");
}

// Occupancy is binary: only the shifted bitmap is lit. Floor and smooth easing must not light off cells.
{
  const midGray = [];
  for (const dir of dirs) {
    const cfg = L.clampConfig({
      ...L.kindDefaults("icon"),
      art: "arrow-down",
      rhythm: "flyout",
      direction: dir,
      floor: 0.35,
      easing: "smooth",
      showOff: true,
      bg: false,
      glowOn: false,
    });
    const mask = L.buildMask(cfg);
    const rest = [];
    for (let y = 0; y < cfg.rows; y++) for (let x = 0; x < cfg.cols; x++) if (mask[y * cfg.cols + x]) rest.push({ x, y });
    const m = L.buildModel(cfg);
    const inset = cfg.gap / 2;
    const cells = m.lit.map((d) => {
      const gx = Math.round((d.x - m.padPx - inset) / m.cell);
      const gy = Math.round((d.y - m.padPx - inset) / m.cell);
      return { d, gx, gy };
    });
    let binaryOk = true;
    let matchOk = true;
    let badBinary = null;
    let badMatch = null;
    const isShiftedBitmap = (got) => {
      if (got.size === 0) return true;
      for (let dx = -cfg.cols; dx <= cfg.cols; dx++) {
        for (let dy = -cfg.rows; dy <= cfg.rows; dy++) {
          const expected = new Set();
          for (const p of rest) {
            const x = p.x + dx, y = p.y + dy;
            if (x >= 0 && y >= 0 && x < cfg.cols && y < cfg.rows) expected.add(`${x},${y}`);
          }
          if (expected.size === got.size && [...expected].every((k) => got.has(k))) return true;
        }
      }
      return false;
    };
    for (let i = 0; i <= 80; i++) {
      const u = i / 80;
      const got = new Set();
      for (const c of cells) {
        const o = at(m.curves[c.d.ci], u, true);
        if (o !== 0 && o !== 1) { binaryOk = false; badBinary = { u, gx: c.gx, gy: c.gy, o }; }
        if (o > 0.5) got.add(`${c.gx},${c.gy}`);
      }
      if (!isShiftedBitmap(got) && !badMatch) { matchOk = false; badMatch = { u, got: [...got].sort() }; }
    }
    ok(binaryOk, `${dir}: every sampled flyout cell is exactly on or exactly off (floor 0.35, smooth)`, JSON.stringify(badBinary));
    ok(matchOk, `${dir}: lit cells equal a whole-cell shift of the bitmap at every sampled frame`, JSON.stringify(badMatch));
  }
  const svg = L.exportSvg(L.clampConfig({ ...L.kindDefaults("icon"), art: "arrow-down", rhythm: "flyout", direction: "down" }), { name: "Fly", size: 24, reducedMotion: false });
  ok(/step-end/.test(svg), "Fly out SVG/CSS uses step-end so cells do not crossfade");
}

console.log(JSON.stringify({ checks: "done", holdU, dirs }));
process.exit(fails ? 1 : 0);

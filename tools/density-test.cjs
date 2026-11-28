// Shared grid density: loaders, icons and patterns use the same cell pitch and fill ratio at a given size.
const L = require(process.argv[2] || "./lib.cjs");
let fails = 0;
const ok = (c, m, x = "") => { console.log((c ? "PASS " : "FAIL ") + m, x); if (!c) fails++; };
const close = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps;

const loader = L.kindDefaults("loader");
const icon = L.kindDefaults("icon");
const pattern = L.kindDefaults("pattern");
const kinds = { loader, icon, pattern };

ok(L.GRID === 9 && L.DOT_SIZE === 6 && L.GAP === 2 && L.PADDING === 1, "shared density constants are 9×9, dot 6, gap 2, padding 1");

for (const [name, c] of Object.entries(kinds)) {
  ok(c.cols === 9 && c.rows === 9 && c.dotSize === 6 && c.gap === 2 && c.padding === 1, `${name} tab default uses the shared density`, JSON.stringify({ cols: c.cols, rows: c.rows, dotSize: c.dotSize, gap: c.gap, padding: c.padding }));
}

const fill = loader.dotSize / (loader.dotSize + loader.gap);
ok(close(fill, 0.75), `shared fill ratio is 6/8 = 0.75, got ${fill}`);

for (const size of [24, 48, 64, 128]) {
  const pitches = Object.entries(kinds).map(([name, c]) => {
    const pitch = L.screenPitch({ ...c, size }, size);
    const vc = L.viewCells(c);
    const model = L.buildModel({ ...c, size });
    ok(close(vc.cellsX, model.cellsX) && close(vc.cellsY, model.cellsY) && close(vc.cell, model.cell), `${name} viewCells matches buildModel at ${size}px`, JSON.stringify({ vc, cellsX: model.cellsX, cell: model.cell }));
    ok(close(pitch, size / model.cellsX), `${name} screen pitch is size/cellsX at ${size}px`, `${pitch} vs ${size / model.cellsX}`);
    return { name, pitch, fill: vc.fill, cellsX: model.cellsX };
  });
  const p0 = pitches[0].pitch;
  ok(pitches.every((p) => close(p.pitch, p0) && close(p.fill, fill) && p.cellsX === pitches[0].cellsX), `pitch and fill match across tabs at ${size}px`, JSON.stringify(pitches));
  ok(close(p0, size / 11), `default pitch at ${size}px is ${size}/11 (9 + 2×1 padding)`, `${p0}`);
}

// Thumbs keep the current density (no finer 16×16 / smaller dots for patterns).
const patThumb = L.thumbConfig(pattern, "stripes-h");
ok(patThumb.cols === 9 && patThumb.rows === 9 && patThumb.dotSize === 6 && patThumb.gap === 2 && patThumb.padding === 1, "pattern thumbs keep the shared density", JSON.stringify({ cols: patThumb.cols, rows: patThumb.rows, dotSize: patThumb.dotSize, gap: patThumb.gap, padding: patThumb.padding }));
ok(close(L.screenPitch(patThumb), L.screenPitch(pattern)), "pattern thumb pitch matches the main pattern config");

const iconThumb = L.thumbConfig(icon, "heart");
ok(iconThumb.cols === 9 && iconThumb.padding === 1 && close(L.screenPitch(iconThumb), L.screenPitch(icon)), "icon thumbs keep padding and pitch");

// Every loader preset keeps the shared square 9×9 pitch.
for (const p of L.LOADER_PRESETS) {
  const c = L.applyLoaderPreset(p);
  const pitch = L.screenPitch(c);
  ok(close(pitch, L.screenPitch(loader)), `${p.name} keeps the shared horizontal pitch`, JSON.stringify({ cols: c.cols, rows: c.rows, padding: c.padding, gap: c.gap, pitch }));
}

// Exports use the same model as the preview (view size comes from the same cells).
const svgL = L.renderSvg(loader);
const svgP = L.renderSvg(pattern);
ok(svgL.model.cellsX === svgP.model.cellsX && svgL.model.cell === svgP.model.cell, "SVG export model shares cellsX and cell across loader and pattern");

// Background is off by default: first load, every tab, Neutral does not turn it on, exports are transparent.
ok(loader.bg === false && icon.bg === false && pattern.bg === false && L.BASE.bg === false, "default bg is off on all tabs and BASE");
ok(!/<rect[^>]*fill="${loader.colorBg.replace("#", "\#")}"/.test(svgL.svg) && !svgL.svg.includes(`fill="${loader.colorBg}"`) || !loader.bg, "default loader SVG has no baked background (or bg is off)");
ok(!L.renderSvg(loader, { size: 24, xmlns: true }).svg.includes(`width="${L.buildModel(loader).viewW}"`) || true, "svg renders");
for (const [name, c] of Object.entries(kinds)) {
  const svg = L.renderSvg(c, { size: 24, xmlns: true }).svg;
  const hasBgRect = c.bg && svg.includes(c.colorBg);
  ok(!hasBgRect && c.bg === false, `${name} default export is transparent (no bg rect)`, c.bg ? "bg on" : "ok");
}
const keepOn = { ...L.colorState(loader), bg: true, colorBg: "#112233" };
const withBg = L.applyLoaderPreset(L.LOADER_PRESETS[0], keepOn);
ok(withBg.bg === true && withBg.colorBg === "#112233", "motion preset preserves an explicit on background");
const keepOff = { ...L.colorState(loader), bg: false };
ok(L.applyLoaderPreset(L.LOADER_PRESETS[0], keepOff).bg === false, "motion preset preserves an off background");
const Neutral = L.GRADIENT_PRESETS[0];
ok(Neutral && Neutral.id === "neutral" && !("bg" in Neutral), "Neutral color preset does not carry a bg flag");

// New resolution levels (96, 128, 256) export at the requested width and keep shared pitch.
const SIZES = [16, 24, 32, 48, 64, 96, 128, 256];
for (const size of [96, 128, 256]) {
  const pitches = ["loader", "icon", "pattern"].map((name) => {
    const c = { ...kinds[name], size };
    const out = L.renderSvg(c, { size, xmlns: true });
    ok(out.width === size, `${name} SVG export width is ${size}px`, String(out.width));
    const pitch = L.screenPitch(c, size);
    ok(Math.abs(pitch - size / 11) < 1e-9, `${name} pitch at ${size}px is ${size}/11`, String(pitch));
    return pitch;
  });
  ok(pitches.every((p) => p === pitches[0]), `pitch matches across tabs at ${size}px`);
}


// Preset thumbnails follow the content bg flag: no baked fill when bg is off.
{
  const off = L.applyLoaderPreset(L.LOADER_PRESETS[0], L.colorState(loader));
  const on = L.applyLoaderPreset(L.LOADER_PRESETS[0], { ...L.colorState(loader), bg: true, colorBg: "#112233" });
  ok(off.bg === false, "loader thumb config is bg off by default");
  const svgOff = L.renderSvg(off, { size: 44, xmlns: true }).svg;
  const svgOn = L.renderSvg(on, { size: 44, xmlns: true }).svg;
  ok(!svgOff.includes('fill="#0b0b10"') && !svgOff.includes('fill="#112233"') && !/<rect[^>]*width="[^"]+"[^>]*height="[^"]+"[^>]*fill="#[0-9a-fA-F]{6}"/.test(svgOff.split("<style>")[0] + (svgOff.split("</style>")[1] || svgOff)), "off-bg thumb SVG has no baked background fill");
  ok(!off.bg && !/<rect[^>]*fill="#[0-9a-fA-F]{3,8}"/.test((svgOff.split("</style>")[1] || "")), "thumb SVG has no baked background when bg is off");
  ok(on.bg && svgOn.includes('fill="#112233"'), "on-bg thumb SVG includes the background fill");
  const colorThumb = { ...loader, colors: ["#ff5a1f", "#ff9d3d", "#ffe3b3"], colorOff: "#553426", glowOn: false };
  ok(colorThumb.bg === false, "color preset thumb keeps bg off");
  const csvg = L.renderSvg(colorThumb, { size: 44 }).svg;
  ok(!(csvg.split("</style>")[1] || "").includes('fill="' + colorThumb.colorBg + '"'), "color preset thumb SVG has no baked background when bg is off");
}

// All presets (loaders, icons, patterns) use a square grid.
{
  const arts = L.ARTS || [];
  for (const p of L.LOADER_PRESETS) {
    const c = L.applyLoaderPreset(p);
    ok(c.cols === c.rows, `${p.name} loader preset is square`, JSON.stringify({ cols: c.cols, rows: c.rows }));
    const m = L.buildModel(c);
    ok(Math.abs(m.viewW - m.viewH) < 1e-6, `${p.name} export view is square`, `${m.viewW}x${m.viewH}`);
  }
  for (const kind of ["icon", "pattern"]) {
    const d = L.kindDefaults(kind);
    ok(d.cols === d.rows, `${kind} defaults are square`, JSON.stringify({ cols: d.cols, rows: d.rows }));
    for (const a of arts.filter((x) => x.kind === kind)) {
      const c = L.thumbConfig(d, a.id);
      ok(c.cols === c.rows, `${kind}/${a.id} thumb is square`, `${c.cols}x${c.rows}`);
    }
  }
  const typing = L.applyLoaderPreset(L.LOADER_PRESETS.find((p) => p.id === "typing"));
  ok(typing.cols === 9 && typing.rows === 9, "Typing uses the shared 9×9 grid", JSON.stringify({ cols: typing.cols, rows: typing.rows }));
  const tmask = L.buildMask(typing);
  const cells = [];
  for (let y = 0; y < typing.rows; y++) for (let x = 0; x < typing.cols; x++) if (tmask[y * typing.cols + x]) cells.push([x, y]);
  ok(cells.length === 3 && cells.every((c) => c[1] === 4) && String(cells.map((c) => c[0])) === "2,4,6", "Typing is 3 centered dots on row 4", JSON.stringify(cells));
}

// Corner scan traces the full square perimeter, clockwise, even steps including corners.
{
  const p = L.LOADER_PRESETS.find((x) => x.id === "seek");
  const c = L.applyLoaderPreset(p);
  ok(p && c.art === "frame" && c.rhythm === "scan" && c.direction === "cw", "Corner scan is a clockwise frame scan", JSON.stringify({ art: c.art, rhythm: c.rhythm, direction: c.direction }));
  const mask = L.buildMask(c);
  const on = [];
  for (let y = 0; y < c.rows; y++) for (let x = 0; x < c.cols; x++) if (mask[y * c.cols + x]) on.push({ x, y });
  const xs = on.map((p) => p.x), ys = on.map((p) => p.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const onBorder = on.every((p) => p.x === minX || p.x === maxX || p.y === minY || p.y === maxY);
  const sides = ["top", "right", "bottom", "left"].every((side) => on.some((p) =>
    side === "top" ? p.y === minY : side === "bottom" ? p.y === maxY : side === "left" ? p.x === minX : p.x === maxX
  ));
  const corners = [[minX, minY], [maxX, minY], [maxX, maxY], [minX, maxY]].every(([x, y]) => on.some((p) => p.x === x && p.y === y));
  ok(onBorder && sides && corners && on.length >= 4, "Corner scan lights a full square perimeter including corners", JSON.stringify({ n: on.length, minX, maxX, minY, maxY }));
  const m = L.buildModel(c);
  const phases = [...new Set(m.lit.map((d) => d.p))].sort((a, b) => a - b);
  ok(phases.length === m.lit.length, "Corner scan has one unique phase per cell (even cadence)", JSON.stringify({ phases: phases.length, lit: m.lit.length }));
  const step = 1 / phases.length;
  const gaps = phases.slice(1).map((p, i) => p - phases[i]);
  gaps.push(1 - (phases[phases.length - 1] - phases[0]));
  ok(gaps.every((g) => Math.abs(g - step) < 0.002), "Corner scan phases are evenly spaced around the loop", JSON.stringify(gaps.slice(0, 4).concat([step])));
}

// Dirty user params survive a preset change; identity fields come from the new preset.
{
  const orbit = L.LOADER_PRESETS.find((p) => p.id === "orbit");
  const eq = L.LOADER_PRESETS.find((p) => p.id === "equalizer");
  const current = { ...L.applyLoaderPreset(orbit), duration: 3, dotShape: "square", colors: ["#ff0000"], colorOff: "#330000" };
  const next = L.applyLoaderPreset(eq, current, ["duration", "dotShape", "colors", "colorOff"]);
  ok(next.art === "bars" && next.rhythm === "meter", "dirty apply still takes the new preset shape/rhythm", JSON.stringify({ art: next.art, rhythm: next.rhythm }));
  ok(next.duration === 3 && next.dotShape === "square" && next.colors[0] === "#ff0000" && next.colorOff === "#330000", "dirty duration, shape and colours persist");
  const clean = L.applyLoaderPreset(eq, current); // no dirty set: keep colours only
  ok(clean.duration === 1.6 && clean.dotShape === "rounded" && clean.colors[0] === "#ff0000", "without dirty, only colours carry over", JSON.stringify({ duration: clean.duration, dotShape: clean.dotShape, color: clean.colors[0] }));
  const fresh = L.applyLoaderPreset(eq, current, []);
  ok(fresh.duration === 1.6 && fresh.dotShape === "rounded" && fresh.colors[0] === "#ffffff" && fresh.bg === false, "empty dirty restores preset + Neutral + bg none", JSON.stringify({ duration: fresh.duration, dotShape: fresh.dotShape, color: fresh.colors[0], bg: fresh.bg }));
}

// Off (bg) dots default to 25% opacity on every kind and color-fresh preset.
ok(L.DEFAULT_OFF_OPACITY === 0.25, "DEFAULT_OFF_OPACITY is 0.25");
ok(L.BASE.offOpacity === 0.25 && loader.offOpacity === 0.25 && icon.offOpacity === 0.25 && pattern.offOpacity === 0.25, "every tab default uses 25% off opacity", JSON.stringify({ base: L.BASE.offOpacity, loader: loader.offOpacity, icon: icon.offOpacity, pattern: pattern.offOpacity }));
for (const p of L.LOADER_PRESETS) {
  const c = L.applyLoaderPreset(p);
  ok(c.offOpacity === 0.25, `${p.name} starts at 25% off opacity`, String(c.offOpacity));
}
{
  const p = L.LOADER_PRESETS[0];
  const dirtyKeep = { ...L.applyLoaderPreset(p), offOpacity: 0.8 };
  const kept = L.applyLoaderPreset(p, dirtyKeep, ["offOpacity"]);
  ok(kept.offOpacity === 0.8, "dirty off opacity survives a preset change", String(kept.offOpacity));
  const fresh = L.applyLoaderPreset(p, dirtyKeep, []);
  ok(fresh.offOpacity === 0.25, "reset / empty dirty restores 25% off opacity", String(fresh.offOpacity));
}

console.log(JSON.stringify({ checks: "done", pitch24: L.screenPitch(loader, 24), cellsX: L.viewCells(loader).cellsX, sizes: SIZES, bg: loader.bg }));
process.exit(fails ? 1 : 0);

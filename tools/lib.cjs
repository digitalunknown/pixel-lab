var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod2) => __copyProps(__defProp({}, "__esModule", { value: true }), mod2);

// lib-entry.ts
var lib_entry_exports = {};
__export(lib_entry_exports, {
  ARTS: () => ARTS,
  ART_BY_ID: () => ART_BY_ID,
  BASE: () => BASE,
  CELL: () => CELL,
  COLOR_KEYS: () => COLOR_KEYS,
  DEFAULT_OFF_OPACITY: () => DEFAULT_OFF_OPACITY,
  DEFAULT_PREVIEW_SIZE: () => DEFAULT_PREVIEW_SIZE,
  DENSITY: () => DENSITY,
  DIRECTIONS: () => DIRECTIONS,
  DOT_SIZE: () => DOT_SIZE,
  EASING_CSS: () => EASING_CSS,
  FLAG_BLUE: () => FLAG_BLUE,
  FLAG_COLOR_STATE: () => FLAG_COLOR_STATE,
  FLAG_COLS: () => FLAG_COLS,
  FLAG_CONTENT_ROWS: () => FLAG_CONTENT_ROWS,
  FLAG_GRID: () => FLAG_GRID,
  FLAG_OFF: () => FLAG_OFF,
  FLAG_RED: () => FLAG_RED,
  FLAG_ROWS: () => FLAG_ROWS,
  FLAG_SPARE: () => FLAG_SPARE,
  FLAG_WAVE_CELLS: () => FLAG_WAVE_CELLS,
  FLAG_WAVE_SPAN: () => FLAG_WAVE_SPAN,
  FLAG_WHITE: () => FLAG_WHITE,
  FLAME_COLOR_STATE: () => FLAME_COLOR_STATE,
  FLAME_CORE: () => FLAME_CORE,
  FLAME_OFF: () => FLAME_OFF,
  FLAME_ORANGE: () => FLAME_ORANGE,
  FLAME_RED: () => FLAME_RED,
  FLYOUT_DIRECTIONS: () => FLYOUT_DIRECTIONS,
  FLYOUT_ENTER: () => FLYOUT_ENTER,
  FLYOUT_EXIT: () => FLYOUT_EXIT,
  FLYOUT_HOLD: () => FLYOUT_HOLD,
  FLYOUT_HOLD_U: () => FLYOUT_HOLD_U,
  FONT_GAP: () => FONT_GAP,
  FONT_H: () => FONT_H,
  FONT_W: () => FONT_W,
  FORMAT_META: () => FORMAT_META,
  GAP: () => GAP,
  GLYPHS: () => GLYPHS,
  GRADIENT_PRESETS: () => GRADIENT_PRESETS,
  GRID: () => GRID,
  ICON_DEFAULTS: () => ICON_DEFAULTS,
  LEGACY_PREVIEW_SIZE: () => LEGACY_PREVIEW_SIZE,
  LOADER_PRESETS: () => LOADER_PRESETS,
  MAIN_LOADER_PRESETS: () => MAIN_LOADER_PRESETS,
  MORE_LOADER_IDS: () => MORE_LOADER_IDS,
  MORE_LOADER_PRESETS: () => MORE_LOADER_PRESETS,
  PACK_STEP: () => PACK_STEP,
  PACMAN_COLOR_STATE: () => PACMAN_COLOR_STATE,
  PACMAN_GHOST: () => PACMAN_GHOST,
  PACMAN_OFF: () => PACMAN_OFF,
  PACMAN_PELLET: () => PACMAN_PELLET,
  PACMAN_YELLOW: () => PACMAN_YELLOW,
  PADDING: () => PADDING,
  PATTERN_DEFAULTS: () => PATTERN_DEFAULTS,
  PRESET_IDENTITY_KEYS: () => PRESET_IDENTITY_KEYS,
  RETIRED_BUTTON_KEYS: () => RETIRED_BUTTON_KEYS,
  RHYTHMS: () => RHYTHMS,
  RHYTHM_BY_ID: () => RHYTHM_BY_ID,
  ROCKET_BLUE: () => ROCKET_BLUE,
  ROCKET_BODY: () => ROCKET_BODY,
  ROCKET_COLOR_STATE: () => ROCKET_COLOR_STATE,
  ROCKET_OFF: () => ROCKET_OFF,
  ROCKET_ORANGE: () => ROCKET_ORANGE,
  ROCKET_RED: () => ROCKET_RED,
  ROCKET_STAR: () => ROCKET_STAR,
  ROCKET_STAR_DIM: () => ROCKET_STAR_DIM,
  ROCKET_YELLOW: () => ROCKET_YELLOW,
  SIZE_DEFAULT_KEY: () => SIZE_DEFAULT_KEY,
  USER_PARAM_KEYS: () => USER_PARAM_KEYS,
  addItem: () => addItem,
  applyDefaultSizeMigration: () => applyDefaultSizeMigration,
  applyDirty: () => applyDirty,
  applyLoaderPreset: () => applyLoaderPreset,
  artsOfKind: () => artsOfKind,
  barwaveBrightness: () => barwaveBrightness,
  barwaveLevel: () => barwaveLevel,
  barwaveOrigin: () => barwaveOrigin,
  barwaveStops: () => barwaveStops,
  buildMask: () => buildMask,
  buildModel: () => buildModel,
  clampConfig: () => clampConfig,
  colorState: () => colorState,
  configId: () => configId,
  deleteItem: () => deleteItem,
  dotElement: () => dotElement,
  dotPathD: () => dotPathD,
  duplicateItem: () => duplicateItem,
  easeUnit: () => easeUnit,
  exportCode: () => exportCode,
  exportHtml: () => exportHtml,
  exportReact: () => exportReact,
  exportSvg: () => exportSvg,
  exportSwift: () => exportSwift,
  fireworksStops: () => fireworksStops,
  flagCanton: () => flagCanton,
  flagColumnDelay: () => flagColumnDelay,
  flagFill: () => flagFill,
  flagPhase: () => flagPhase,
  flagRowOffset: () => flagRowOffset,
  flagSample: () => flagSample,
  flagSpare: () => flagSpare,
  flameDots: () => flameDots,
  flameFill: () => flameFill,
  flameRole: () => flameRole,
  floorStops: () => floorStops,
  flushDraft: () => flushDraft,
  flyoutOffset: () => flyoutOffset,
  flyoutShift: () => flyoutShift,
  flyoutStops: () => flyoutStops,
  globeDots: () => globeDots,
  globeHit: () => globeHit,
  globeIsOutline: () => globeIsOutline,
  globeMeridianCells: () => globeMeridianCells,
  globeMeridianLons: () => globeMeridianLons,
  globeOnAtRest: () => globeOnAtRest,
  glowAmount: () => glowAmount,
  glowPeak: () => glowPeak,
  glowRadius: () => glowRadius,
  groupStyle: () => groupStyle,
  inGhost: () => inGhost,
  inPacman: () => inPacman,
  isChoreographed: () => isChoreographed,
  isChoreographedRhythm: () => isChoreographedRhythm,
  isColorLocked: () => isColorLocked,
  isFlame: () => isFlame,
  isFlyoutDir: () => isFlyoutDir,
  isGlobe: () => isGlobe,
  isLegacy: () => isLegacy,
  isLegacySunset: () => isLegacySunset,
  isPacman: () => isPacman,
  isPond: () => isPond,
  isRocket: () => isRocket,
  isUsFlag: () => isUsFlag,
  kebab: () => kebab,
  keyframesCss: () => keyframesCss,
  keyframesCssFromStops: () => keyframesCssFromStops,
  kindDefaults: () => kindDefaults,
  layoutLabel: () => layoutLabel,
  litGroups: () => litGroups,
  loadDraft: () => loadDraft,
  loadLibrary: () => loadLibrary,
  lockedColorState: () => lockedColorState,
  meterBrightness: () => meterBrightness,
  meterLevel: () => meterLevel,
  meterStops: () => meterStops,
  midRow: () => midRow,
  mixHex: () => mixHex,
  motionThumbConfig: () => motionThumbConfig,
  nearestPackT: () => nearestPackT,
  normalize: () => normalize,
  opacityAtTime: () => opacityAtTime,
  packFromT: () => packFromT,
  packLabel: () => packLabel,
  pacmanDots: () => pacmanDots,
  paletteAt: () => paletteAt,
  pascal: () => pascal,
  patternTilePhase: () => patternTilePhase,
  patternWraps: () => patternWraps,
  pondStops: () => pondStops,
  renderSvg: () => renderSvg,
  rocketDots: () => rocketDots,
  rocketFill: () => rocketFill,
  rocketRole: () => rocketRole,
  round: () => round,
  sameGradient: () => sameGradient,
  samePalette: () => samePalette,
  samplePattern: () => samplePattern,
  sampleStops: () => sampleStops,
  saveDraft: () => saveDraft,
  saveLibrary: () => saveLibrary,
  screenPitch: () => screenPitch,
  selectableRhythms: () => selectableRhythms,
  snapPeriod: () => snapPeriod,
  stripRetiredFields: () => stripRetiredFields,
  svgDataUri: () => svgDataUri,
  svgParts: () => svgParts,
  tFromPack: () => tFromPack,
  taillightStops: () => taillightStops,
  thumbConfig: () => thumbConfig,
  tileGridMetrics: () => tileGridMetrics,
  updateItem: () => updateItem,
  usflagDots: () => usflagDots,
  viewCells: () => viewCells,
  withLockedColors: () => withLockedColors,
  withoutColors: () => withoutColors
});
module.exports = __toCommonJS(lib_entry_exports);

// ../app/src/lib/pixel/rand.ts
function hash(seed, a, b = 0) {
  let h = seed * 374761393 + a * 668265263 + b * 2147483647 | 0;
  h = Math.imul(h ^ h >>> 13, 1274126177);
  h = h ^ h >>> 16;
  return (h >>> 0) % 1e5 / 1e5;
}

// ../app/src/lib/pixel/special.ts
var PACMAN_YELLOW = "#ffd800";
var PACMAN_PELLET = "#ffffff";
var PACMAN_GHOST = "#ff0000";
var PACMAN_OFF = "#4a4a4a";
var PACMAN_COLOR_STATE = {
  colors: [PACMAN_YELLOW, PACMAN_PELLET, PACMAN_GHOST],
  colorOff: PACMAN_OFF,
  colorMap: "scatter"
};
var isPacman = (c) => c.art === "pacman" && c.rhythm === "pacman";
var isPond = (c) => c.rhythm === "pond";
var FLAG_RED = "#b22234";
var FLAG_WHITE = "#ffffff";
var FLAG_BLUE = "#3c3b6e";
var FLAG_OFF = "#1c1c32";
var FLAG_COLOR_STATE = {
  colors: [FLAG_RED, FLAG_WHITE, FLAG_BLUE],
  colorOff: FLAG_OFF,
  colorMap: "grid"
};
var isUsFlag = (c) => c.art === "usflag" && c.rhythm === "usflag";
var isFlame = (c) => c.art === "flame" && c.rhythm === "flame";
var isRocket = (c) => c.art === "rocket" && c.rhythm === "rocket";
var isLegacySunset = (c) => c.art === "sunset" || c.rhythm === "sunset";
var isColorLocked = (c) => isPacman(c) || isUsFlag(c) || isRocket(c) || isFlame(c);
var lockedColorState = (c) => isPacman(c) ? PACMAN_COLOR_STATE : isUsFlag(c) ? FLAG_COLOR_STATE : isRocket(c) ? ROCKET_COLOR_STATE : isFlame(c) ? FLAME_COLOR_STATE : null;
var isChoreographed = (c) => c.rhythm === "fireworks" || c.rhythm === "pacman" || c.rhythm === "pond" || c.rhythm === "usflag" || c.rhythm === "flame" || c.rhythm === "rocket";
var r3 = (n4) => Math.round(n4 * 1e3) / 1e3;
var sampleCurve = (oAt, easing, n4 = 72) => {
  const stops = [];
  for (let i = 0; i <= n4; i++) {
    const t = r3(i / n4);
    let o = oAt(t);
    if (easing === "steps") o = Math.round(o * 3) / 3;
    stops.push({ t, o: r3(Math.min(1, Math.max(0, o))) });
  }
  stops[0] = { t: 0, o: r3(oAt(0)) };
  stops[stops.length - 1] = { t: 1, o: r3(oAt(1)) };
  return stops;
};
var bodyRadius = (cols, rows) => Math.max(1, Math.round(Math.min(cols, rows) / 9));
var midRow = (rows) => Math.round((rows - 1) / 2);
var MOVE_END = 0.84;
var pacX = (t, cols, r, flip) => {
  const start = -r - 0.6;
  const end = cols - 1 + r + 0.6;
  const u = t >= MOVE_END ? 1 : Math.max(0, t) / MOVE_END;
  const x = start + (end - start) * u;
  return flip ? cols - 1 - x : x;
};
var mouthHalf = (px, open) => {
  if (!open) return 0;
  const wave = 0.5 + 0.5 * Math.cos(px * Math.PI);
  return 0.18 + 0.72 * wave;
};
var inPacman = (gx, gy, px, py, r, flip, t) => {
  const dx = gx - px;
  const dy = gy - py;
  if (Math.hypot(dx, dy) > r + 0.18) return false;
  const facing = flip ? Math.PI : 0;
  let ang = Math.atan2(dy, dx) - facing;
  while (ang > Math.PI) ang -= Math.PI * 2;
  while (ang < -Math.PI) ang += Math.PI * 2;
  return Math.abs(ang) >= mouthHalf(px, t < MOVE_END);
};
var inGhost = (gx, gy, px, py, r) => {
  const dx = gx - px;
  const dy = gy - py;
  if (Math.abs(dx) > r + 0.01 || Math.abs(dy) > r + 0.01) return false;
  if (dy === -r && Math.abs(dx) === r) return false;
  const eyeY = r === 1 ? 0 : -r + 1;
  if (dy === eyeY) {
    if (r === 1 && dx === 0) return false;
    if (r >= 2 && (dx === -1 || dx === 1)) return false;
  }
  if (dy === r && Math.abs(dx + gy) % 2 === 0 && Math.abs(dx) === r) return false;
  return true;
};
function pacmanDots(cfg, easing) {
  const { cols, rows } = cfg;
  const r = bodyRadius(cols, rows);
  const py = midRow(rows);
  const flip = !!cfg.flipX;
  const follow = 2 * r + 2;
  const out = [];
  const pelletO = (gx) => (t) => {
    if (t >= MOVE_END) return 0;
    const px = pacX(t, cols, r, flip);
    const mouth = flip ? px - r * 0.55 : px + r * 0.55;
    const eaten = flip ? mouth <= gx : mouth >= gx;
    return eaten ? 0 : 1;
  };
  const pacO = (gx, gy) => (t) => {
    if (t >= MOVE_END) return 0;
    return inPacman(gx, gy, pacX(t, cols, r, flip), py, r, flip, t) ? 1 : 0;
  };
  const ghostO = (gx, gy) => (t) => {
    if (t >= MOVE_END) return 0;
    const gxCenter = pacX(t, cols, r, flip) + (flip ? follow : -follow);
    return inGhost(gx, gy, gxCenter, py, r) ? 1 : 0;
  };
  for (let gx = 0; gx < cols; gx++) {
    out.push({ gx, gy: py, fill: PACMAN_PELLET, overlay: false, stops: sampleCurve(pelletO(gx), easing, 64) });
  }
  const y0 = Math.max(0, py - r);
  const y1 = Math.min(rows - 1, py + r);
  for (let gy = y0; gy <= y1; gy++) {
    for (let gx = 0; gx < cols; gx++) {
      out.push({ gx, gy, fill: PACMAN_YELLOW, overlay: true, stops: sampleCurve(pacO(gx, gy), easing, 64) });
      out.push({ gx, gy, fill: PACMAN_GHOST, overlay: true, stops: sampleCurve(ghostO(gx, gy), easing, 64) });
    }
  }
  return out;
}
function pondStops(r, rMax, dropY, cy, easing) {
  const oAt = (t) => {
    let o = 0;
    if (dropY != null && t < 0.18) {
      const y = t / 0.16 * cy;
      o = Math.max(o, Math.max(0, 1 - Math.abs(y - dropY) / 0.9));
    }
    if (r < 0.7) o = Math.max(o, pulse(t, 0.18, 0.035, 0.11));
    const starts = [0.2, 0.38, 0.56];
    const travel = 0.38;
    for (const t0 of starts) {
      const u = (t - t0) / travel;
      if (u <= 0 || u >= 1.2) continue;
      const R = u * (rMax + 0.7);
      const dist = r - R;
      const front = 0.75;
      const tail = 1.45;
      const w = dist >= 0 ? Math.max(0, 1 - dist / front) : Math.max(0, 1 - -dist / tail);
      const fade = 1 - 0.4 * Math.min(1, R / Math.max(1e-6, rMax));
      o = Math.max(o, w * fade);
    }
    if (t >= 0.88) return 0;
    return o;
  };
  return sampleCurve(oAt, easing, 80);
}
var pulse = (t, peak, attack, decay) => {
  if (t < peak - attack || t > peak + decay) return 0;
  if (t < peak) return (t - (peak - attack)) / Math.max(1e-6, attack);
  const u = (t - peak) / Math.max(1e-6, decay);
  return (1 - u) * (1 - u);
};
var FLAG_COLS = 9;
var FLAG_CONTENT_ROWS = 7;
var FLAG_SPARE = 1;
var FLAG_ROWS = 9;
var FLAG_GRID = { cols: FLAG_COLS, rows: FLAG_ROWS };
var FLAG_WAVE_CELLS = 1;
var FLAG_WAVE_SPAN = 0.6;
var flagCanton = (cols, rows) => ({
  w: Math.max(3, Math.round(cols * 4 / 9)),
  h: Math.max(2, Math.round(rows * 3 / 7))
});
function flagFill(gx, gy, cols, rows, flipX = false, flipY = false) {
  const x = flipX ? cols - 1 - gx : gx;
  const y = flipY ? rows - 1 - gy : gy;
  const { w, h } = flagCanton(cols, rows);
  if (x < w && y < h) {
    return (x + y) % 2 === 0 ? FLAG_WHITE : FLAG_BLUE;
  }
  return y % 2 === 0 ? FLAG_RED : FLAG_WHITE;
}
var flagSpare = (rows) => {
  if (rows < FLAG_CONTENT_ROWS) return 0;
  return Math.floor((rows - FLAG_CONTENT_ROWS) / 2);
};
var flagColumnDelay = (gx, cols) => cols <= 1 ? 0 : gx / (cols - 1) * FLAG_WAVE_SPAN;
var flagPhase = (t, gx, cols, delayGx = gx) => {
  return Math.sin((t - flagColumnDelay(delayGx, cols)) * Math.PI * 2);
};
var flagRowOffset = (t, gx, cols) => {
  const s = flagPhase(t, gx, cols);
  if (s >= 0.5) return FLAG_WAVE_CELLS;
  if (s <= -0.5) return -FLAG_WAVE_CELLS;
  return 0;
};
function flagSample(gx, gy, t, cols, rows, flipX = false, flipY = false, delayGx = gx) {
  const spare = flagSpare(rows);
  const contentRows = Math.max(1, rows - spare * 2);
  const s = flagPhase(t, delayGx, cols);
  const contentY = gy - spare - flagRowOffset(t, delayGx, cols);
  if (contentY < 0 || contentY >= contentRows) return { fill: null, shade: 0 };
  return { fill: flagFill(gx, contentY, cols, contentRows, flipX, flipY), shade: 0.8 + 0.2 * s };
}
var FLAG_CURVE_TS = (() => {
  const ts = /* @__PURE__ */ new Set([0, 0.25, 0.5, 0.75, 1]);
  const crossings = [1 / 12, 5 / 12, 7 / 12, 11 / 12];
  const eps = 2e-3;
  for (const t of crossings) {
    ts.add(r3(t));
    ts.add(r3(Math.max(0, t - eps)));
    ts.add(r3(Math.min(1, t + eps)));
  }
  return [...ts].sort((a, b) => a - b);
})();
var compactFlagCurve = (oAt, easing) => {
  const stops = FLAG_CURVE_TS.map((t) => {
    let o = oAt(t);
    if (easing === "steps") o = Math.round(o * 3) / 3;
    return { t, o: r3(Math.min(1, Math.max(0, o))) };
  });
  stops[0] = { t: 0, o: r3(Math.min(1, Math.max(0, oAt(0)))) };
  stops[stops.length - 1] = { t: 1, o: r3(Math.min(1, Math.max(0, oAt(1)))) };
  return stops;
};
function usflagDots(cfg, easing) {
  const { cols, rows } = cfg;
  const flipX = !!cfg.flipX;
  const flipY = !!cfg.flipY;
  const spare = flagSpare(rows);
  const contentRows = Math.max(1, rows - spare * 2);
  const out = [];
  const palette = [FLAG_RED, FLAG_WHITE, FLAG_BLUE];
  const offsets = [];
  for (let k = -FLAG_WAVE_CELLS; k <= FLAG_WAVE_CELLS; k++) offsets.push(k);
  const curves = /* @__PURE__ */ new Map();
  const curveFor = (gx, gy, color) => {
    const key = `${gx}|${gy}|${color}`;
    let stops = curves.get(key);
    if (stops) return stops;
    stops = compactFlagCurve((t) => {
      const { fill, shade } = flagSample(gx, gy, t, cols, rows, flipX, flipY, 0);
      return fill === color ? shade : 0;
    }, easing);
    curves.set(key, stops);
    return stops;
  };
  for (let gy = 0; gy < rows; gy++) {
    for (let gx = 0; gx < cols; gx++) {
      const p = r3(flagColumnDelay(gx, cols));
      for (const color of palette) {
        let used = false;
        for (const off of offsets) {
          const contentY = gy - spare - off;
          if (contentY >= 0 && contentY < contentRows && flagFill(gx, contentY, cols, contentRows, flipX, flipY) === color) {
            used = true;
            break;
          }
        }
        if (!used) continue;
        out.push({
          gx,
          gy,
          fill: color,
          overlay: true,
          p,
          stops: curveFor(gx, gy, color)
        });
      }
    }
  }
  return out;
}
var FLAME_RED = "#ff2a00";
var FLAME_ORANGE = "#ff9a00";
var FLAME_CORE = "#fff1a0";
var FLAME_OFF = "#2a0c08";
var FLAME_COLOR_STATE = {
  colors: [FLAME_RED, FLAME_ORANGE, FLAME_CORE],
  colorOff: FLAME_OFF,
  colorMap: "grid"
};
var FLAME_MAP_9 = [
  [null, null, "ember", null, null, null, "ember", null, null],
  [null, null, "ember", "peakL", "peakC", "peakR", "ember", null, null],
  [null, null, null, "midL", "tip", "midR", null, null, null],
  [null, null, null, "tipL", null, "tipR", null, null, null],
  [null, null, "tongue", null, "mid", null, "tongue", null, null],
  [null, null, null, "mid", "mid", "mid", null, null, null],
  [null, null, null, "core", "core", "core", null, null, null],
  [null, null, "edge", "core", "core", "core", "edge", null, null],
  [null, null, null, "edge", "mid", "edge", null, null, null]
];
var flameMapXY = (gx, gy, cols, rows) => {
  if (cols === 9 && rows === 9) return { mx: gx, my: gy };
  if (cols < 1 || rows < 1) return { mx: -1, my: -1 };
  return {
    mx: Math.round(gx / Math.max(1, cols - 1) * 8),
    my: Math.round(gy / Math.max(1, rows - 1) * 8)
  };
};
function flameRole(gx, gy, cols, rows) {
  const { mx, my } = flameMapXY(gx, gy, cols, rows);
  return FLAME_MAP_9[my]?.[mx] ?? null;
}
var FLAME_FRAMES = {
  // Base stays lit; core and mid only shimmer. 12-frame loop so the tip
  // can run an irregular rhythm without a two-frame blink.
  core: [1, 0.96, 1, 0.94, 1, 0.97, 0.95, 1, 0.96, 1, 0.94, 0.98],
  mid: [0.95, 1, 0.92, 1, 0.94, 1, 0.9, 0.96, 1, 0.93, 0.98, 0.95],
  edge: [0.82, 0.9, 0.78, 0.92, 0.85, 0.88, 0.8, 0.9, 0.84, 0.91, 0.79, 0.87],
  // Top silhouette (peaks at y=1, sway at y=2, fork at y=3). Choreographed
  // together at phase 0: rise, fall, lean left/right, dip, burst.
  peakL: [0, 1, 0.9, 0, 0, 0, 0, 0.95, 0, 0, 0, 0.15],
  peakC: [1, 0.2, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0.9],
  peakR: [0, 0, 0, 0, 1, 0.9, 0, 0, 0, 0, 0.15, 0],
  midL: [0, 1, 1, 0.85, 0, 0, 0.9, 1, 0, 0.8, 0, 0],
  tip: [1, 0.95, 0.15, 0, 0.2, 1, 1, 0.9, 0.1, 1, 0.95, 1],
  midR: [0, 0, 0, 0.9, 1, 1, 0.85, 0, 0, 0.8, 1, 0],
  tipL: [0.9, 1, 1, 0.9, 0.7, 0.15, 0.95, 1, 0.85, 0.9, 0.1, 0.85],
  tipR: [0.9, 0.85, 0.9, 1, 1, 1, 0.9, 0.1, 0.85, 0.9, 1, 0.95],
  // Irregular side licks; neighbouring tongues are desynced by phase.
  tongue: [0, 0.85, 0.4, 0, 0.95, 0.2, 0, 0.7, 0.15, 0, 1, 0.35],
  // Single-cell ember: pops on, then fades. Phase walks it up a track.
  ember: [0, 1, 0.7, 0.35, 0.1, 0, 0, 0, 0, 0, 0, 0]
};
var flameStops = (role, easing) => {
  const frames = FLAME_FRAMES[role];
  const n4 = frames.length;
  const stops = [];
  for (let i = 0; i <= n4; i++) {
    const t = r3(i / n4);
    let o = frames[i % n4];
    if (easing === "steps") o = Math.round(o * 3) / 3;
    stops.push({ t, o: r3(o) });
  }
  stops[stops.length - 1] = { t: 1, o: stops[0].o };
  return stops;
};
var flameMix = (a, b, t) => {
  const hx = (c) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(c.trim());
    if (!m) return [255, 255, 255];
    const v = parseInt(m[1], 16);
    return [v >> 16 & 255, v >> 8 & 255, v & 255];
  };
  const A = hx(a), B = hx(b);
  const M = A.map((v, i) => Math.round(v + (B[i] - v) * t));
  return "#" + M.map((v) => v.toString(16).padStart(2, "0")).join("");
};
var flamePaletteAt = (colors, t) => {
  if (!colors.length) return "#ffffff";
  if (colors.length === 1) return colors[0];
  const x = Math.min(1, Math.max(0, t)) * (colors.length - 1);
  const i = Math.min(colors.length - 2, Math.floor(x));
  return flameMix(colors[i], colors[i + 1], x - i);
};
function flameFill(gx, gy, cols, rows, colors) {
  const pal = colors.length ? colors : FLAME_COLOR_STATE.colors;
  const role = flameRole(gx, gy, cols, rows);
  const heat = role === "core" ? 1 : role === "mid" ? 0.58 : role === "edge" ? 0.12 : role === "ember" ? 0.2 : 0.02;
  return flamePaletteAt(pal, heat);
}
function flameDots(cfg, easing) {
  const { cols, rows } = cfg;
  const colors = cfg.colors?.length ? cfg.colors : FLAME_COLOR_STATE.colors;
  const curves = /* @__PURE__ */ new Map();
  const out = [];
  for (let gy = 0; gy < rows; gy++) {
    for (let gx = 0; gx < cols; gx++) {
      const role = flameRole(gx, gy, cols, rows);
      if (!role) continue;
      let stops = curves.get(role);
      if (!stops) {
        stops = flameStops(role, easing);
        curves.set(role, stops);
      }
      const u = rows <= 1 ? 0 : 1 - gy / (rows - 1);
      const { mx, my } = flameMapXY(gx, gy, cols, rows);
      let p = 0;
      if (role === "tongue") {
        p = r3(Math.floor(hash(cfg.seed, gx, gy) * 4) / 8 + Math.min(0.25, u * 0.2));
      } else if (role === "ember") {
        const track = mx > 4 ? 0.5 : 0;
        p = r3(track + Math.max(0, 1 - my) * (1 / 12));
      }
      out.push({
        gx,
        gy,
        fill: flameFill(gx, gy, cols, rows, colors),
        overlay: true,
        p,
        stops
      });
    }
  }
  return out;
}
var ROCKET_BODY = "#e8e8ee";
var ROCKET_RED = "#ff3b30";
var ROCKET_BLUE = "#4da3ff";
var ROCKET_YELLOW = "#ffe24a";
var ROCKET_ORANGE = "#ff9a00";
var ROCKET_STAR = "#ffffff";
var ROCKET_STAR_DIM = "#7c8498";
var ROCKET_OFF = "#0b1020";
var ROCKET_COLOR_STATE = {
  colors: [ROCKET_BODY, ROCKET_RED, ROCKET_BLUE],
  colorOff: ROCKET_OFF,
  colorMap: "grid"
};
var ROCKET_MAP_9 = [
  [null, null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null, null],
  [null, null, null, null, "fin", null, null, null, null],
  [null, null, "exhaust", "body", "body", "body", "nose", null, null],
  [null, "exhaustTip", "exhaust", "body", "window", "body", "nose", "nose", null],
  [null, null, "exhaust", "body", "body", "body", "nose", null, null],
  [null, null, null, null, "fin", null, null, null, null],
  [null, null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null, null]
];
var rocketAnchor = (cols, rows) => ({
  ox: Math.floor((cols - 9) / 2),
  oy: Math.floor((rows - 9) / 2)
});
function rocketRole(gx, gy, cols, rows) {
  const { ox, oy } = rocketAnchor(cols, rows);
  const mx = gx - ox, my = gy - oy;
  return ROCKET_MAP_9[my]?.[mx] ?? null;
}
var rocketFill = (role) => role === "nose" || role === "fin" ? ROCKET_RED : role === "window" ? ROCKET_BLUE : role === "exhaustTip" ? ROCKET_YELLOW : role === "exhaust" ? ROCKET_ORANGE : ROCKET_BODY;
var evenCurve = (oAt, easing, n4 = 16) => {
  const stops = [];
  for (let i = 0; i <= n4; i++) {
    const t = r3(i / n4);
    let o = oAt(t);
    if (easing === "steps") o = Math.round(o * 3) / 3;
    stops.push({ t, o: r3(Math.min(1, Math.max(0, o))) });
  }
  stops[0] = { t: 0, o: r3(Math.min(1, Math.max(0, oAt(0)))) };
  stops[stops.length - 1] = { t: 1, o: r3(Math.min(1, Math.max(0, oAt(1)))) };
  return stops;
};
var rocketFlicker = (frames, easing) => {
  const n4 = frames.length;
  const stops = [];
  for (let i = 0; i <= n4; i++) {
    const t = r3(i / n4);
    let o = frames[i % n4];
    if (easing === "steps") o = Math.round(o * 3) / 3;
    stops.push({ t, o: r3(o) });
  }
  stops[stops.length - 1] = { t: 1, o: stops[0].o };
  return stops;
};
var starPulse = (speed, easing, peak) => {
  const width = 1 / (9 * speed);
  return evenCurve((t) => {
    let best = 0;
    for (let k = 0; k < speed; k++) {
      const center = k / speed;
      let d = Math.abs(t - center);
      d = Math.min(d, 1 - d);
      const u = d / Math.max(1e-6, width / 2);
      if (u < 1) best = Math.max(best, peak * (1 - u));
    }
    return best;
  }, easing, 18);
};
var STAR_TRACKS_9 = [
  { gy: 0, speed: 1, dim: false, phase: 0 },
  { gy: 1, speed: 2, dim: true, phase: 0.31 },
  { gy: 2, speed: 1, dim: false, phase: 0.58 },
  { gy: 3, speed: 2, dim: true, phase: 0.14 },
  { gy: 5, speed: 1, dim: true, phase: 0.72 },
  { gy: 6, speed: 2, dim: false, phase: 0.41 },
  { gy: 7, speed: 1, dim: true, phase: 0.87 },
  { gy: 8, speed: 2, dim: false, phase: 0.22 }
];
var starTracks = (rows, seed) => {
  if (rows === 9) return STAR_TRACKS_9;
  const out = [];
  for (let gy = 0; gy < rows; gy++) {
    out.push({
      gy,
      speed: hash(seed, gy, 3) < 0.45 ? 2 : 1,
      dim: hash(seed, gy, 5) < 0.5,
      phase: r3(hash(seed, gy, 9))
    });
  }
  return out;
};
function rocketDots(cfg, easing) {
  const { cols, rows } = cfg;
  const flipX = !!cfg.flipX;
  const flipY = !!cfg.flipY;
  const at = (gx, gy) => ({
    x: flipX ? cols - 1 - gx : gx,
    y: flipY ? rows - 1 - gy : gy
  });
  const solid = evenCurve(() => 1, easing, 2);
  const exhaust = rocketFlicker([1, 0.72, 0.95, 0.55, 1, 0.68, 0.9, 0.6], easing);
  const tip = rocketFlicker([0.7, 0.15, 0.95, 0, 0.8, 0.2, 1, 0.25], easing);
  const slow = starPulse(1, easing, 1);
  const fast = starPulse(2, easing, 1);
  const slowDim = starPulse(1, easing, 0.42);
  const fastDim = starPulse(2, easing, 0.42);
  const out = [];
  const push = (gx, gy, fill, stops, p = 0) => {
    const { x, y } = at(gx, gy);
    out.push({ gx: x, gy: y, fill, overlay: true, p, stops });
  };
  for (let gy = 0; gy < rows; gy++) {
    for (let gx = 0; gx < cols; gx++) {
      const role = rocketRole(gx, gy, cols, rows);
      if (!role) continue;
      const stops = role === "exhaustTip" ? tip : role === "exhaust" ? exhaust : solid;
      push(gx, gy, rocketFill(role), stops, 0);
    }
  }
  for (const track of starTracks(rows, cfg.seed)) {
    const curve = track.dim ? track.speed === 2 ? fastDim : slowDim : track.speed === 2 ? fast : slow;
    const fill = track.dim ? ROCKET_STAR_DIM : ROCKET_STAR;
    for (let gx = 0; gx < cols; gx++) {
      if (rocketRole(gx, track.gy, cols, rows)) continue;
      const p = r3(((cols - 1 - gx) / (track.speed * Math.max(1, cols)) + track.phase) % 1);
      push(gx, track.gy, fill, curve, p);
    }
  }
  return out;
}
var isGlobe = (c) => c.art === "globe" && c.rhythm === "globe";
var wrapPi = (a) => {
  let x = ((a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
  return x;
};
var globeR = (cols, rows) => {
  const cx = (cols - 1) / 2;
  const cy = (rows - 1) / 2;
  return { cx, cy, R: Math.min(cx, cy) + 0.05 };
};
var onDisc = (gx, gy, cols, rows) => {
  const { cx, cy, R } = globeR(cols, rows);
  return Math.hypot(gx - cx, cy - gy) <= R;
};
function globeHit(gx, gy, cols, rows) {
  const { cx, cy, R } = globeR(cols, rows);
  const dx = gx - cx;
  const dy = cy - gy;
  const d = Math.hypot(dx, dy);
  if (d > R) return null;
  const z = Math.sqrt(Math.max(0, R * R - dx * dx - dy * dy));
  const lon = Math.atan2(dx, z);
  const lat = Math.asin(Math.max(-1, Math.min(1, dy / R)));
  let role = "interior";
  if (globeIsOutline(gx, gy, cols, rows)) role = "outline";
  else if (Math.abs(lat) < 0.22) role = "equator";
  return { role, lon, lat, d };
}
function globeIsOutline(gx, gy, cols, rows) {
  if (!onDisc(gx, gy, cols, rows)) return false;
  let minX = cols, maxX = -1;
  for (let x = 0; x < cols; x++) if (onDisc(x, gy, cols, rows)) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
  }
  return gx === minX || gx === maxX;
}
function globeMeridianLons(omega) {
  const out = [];
  for (let k = 0; k < 4; k++) {
    const cam = wrapPi(k * Math.PI / 2 - omega);
    if (Math.abs(cam) > Math.PI / 2 + 0.05) continue;
    if (Math.abs(Math.abs(cam) - Math.PI / 2) < 0.25) continue;
    if (!out.some((v) => Math.abs(v - cam) < 0.01)) out.push(cam);
  }
  return out;
}
function globeMeridianCells(omega, cols, rows) {
  const cells = /* @__PURE__ */ new Set();
  const mers = globeMeridianLons(omega);
  for (const mer of mers) {
    for (let y = 0; y < rows; y++) {
      let best = null;
      for (let x = 0; x < cols; x++) {
        const h = globeHit(x, y, cols, rows);
        if (!h || h.role === "outline") continue;
        const d = Math.abs(h.lon - mer);
        if (!best || d < best.d) best = { x, d };
      }
      if (best && best.d < 0.4) cells.add(`${best.x},${y}`);
    }
  }
  return cells;
}
function globeOnAtRest(gx, gy, cols, rows) {
  const h = globeHit(gx, gy, cols, rows);
  if (!h) return false;
  if (h.role === "outline" || h.role === "equator") return true;
  return globeMeridianCells(0, cols, rows).has(`${gx},${gy}`);
}
var ptsToStops = (pts, floor, easing) => {
  const out = pts.map(([t, o]) => {
    let v = Math.max(floor, Math.min(1, o));
    if (easing === "steps") v = Math.round(v * 3) / 3;
    return { t, o: r3(v) };
  });
  return out;
};
function bakeOccupancy(oAt, easing, n4 = 16) {
  const s = [];
  for (let i = 0; i < n4; i++) s.push(oAt(i / n4) >= 0.5 ? 1 : 0);
  if (!s.some((v) => v)) return ptsToStops([[0, 0], [1, 0]], 0, easing);
  const at = (i) => s[(i % n4 + n4) % n4];
  const pts = [[0, at(0)]];
  for (let i = 1; i < n4; i++) {
    if (at(i) !== at(i - 1)) {
      const prev = r3((i - 1) / n4);
      const t0 = r3(i / n4);
      if (pts[pts.length - 1][0] < prev - 1e-6) pts.push([prev, at(i - 1)]);
      pts.push([t0, at(i)]);
    }
  }
  pts.push([1, at(0)]);
  return ptsToStops(pts, 0, easing);
}
function globeDots(cfg, easing) {
  const { cols, rows } = cfg;
  const flip = cfg.direction === "left" || cfg.direction === "ccw" || cfg.direction === "up" || !!cfg.flipX;
  const hold = ptsToStops([[0, 1], [1, 1]], 1, easing);
  const merCache = /* @__PURE__ */ new Map();
  const merAt = (t) => {
    const u = (t % 1 + 1) % 1;
    const key = Math.round(u * 256);
    let set = merCache.get(key);
    if (!set) {
      const omega = u * Math.PI * 2 * (flip ? -1 : 1);
      set = globeMeridianCells(omega, cols, rows);
      merCache.set(key, set);
    }
    return set;
  };
  const palette = cfg.colors?.length ? cfg.colors : ["#ffffff"];
  const fillFor = (h, gx, gy) => {
    if (palette.length <= 1) return void 0;
    if (cfg.colorMap === "scatter") return palette[Math.min(palette.length - 1, Math.floor(hash(cfg.seed + 23, gx, gy) * palette.length))];
    const u = (h.lat + Math.PI / 2) / Math.PI;
    const i = Math.min(palette.length - 1, Math.floor(u * palette.length));
    return palette[i];
  };
  const out = [];
  for (let gy = 0; gy < rows; gy++) {
    for (let gx = 0; gx < cols; gx++) {
      const h = globeHit(gx, gy, cols, rows);
      if (!h) continue;
      if (h.role === "outline" || h.role === "equator") {
        out.push({ gx, gy, fill: fillFor(h, gx, gy), p: 0, stops: hold });
        continue;
      }
      const oAt = (t) => merAt(t).has(`${gx},${gy}`) ? 1 : 0;
      let lit = false;
      for (let i = 0; i < 32 && !lit; i++) if (oAt(i / 32)) lit = true;
      if (!lit) continue;
      out.push({ gx, gy, fill: fillFor(h, gx, gy), p: 0, stops: bakeOccupancy(oAt, easing) });
    }
  }
  return out;
}

// ../app/src/lib/pixel/arts.ts
var geo = (c) => {
  const S = Math.min(c.cols, c.rows);
  const margin = S >= 9 ? 1 : 0.5;
  return { cols: c.cols, rows: c.rows, cx: c.cols / 2, cy: c.rows / 2, half: S / 2 - margin, w: c.weight };
};
var segDist = (px, py, a, b) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l2 = dx * dx + dy * dy;
  let t = l2 === 0 ? 0 : ((px - a[0]) * dx + (py - a[1]) * dy) / l2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (a[0] + t * dx), py - (a[1] + t * dy));
};
var inPoly = (px, py, poly) => {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > py !== yj > py && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
var raster = (c, build) => {
  const g = geo(c);
  const prim = build(g);
  const out = new Array(c.cols * c.rows).fill(false);
  const T = (p) => [g.cx + p[0] * g.half, g.cy + p[1] * g.half];
  const lines = (prim.lines ?? []).map((l) => l.map(T));
  const polys = (prim.polys ?? []).map((l) => l.map(T));
  const rings = (prim.rings ?? []).map((r) => ({ c: T(r.c), r: r.r * g.half }));
  const discs = (prim.discs ?? []).map((r) => ({ c: T(r.c), r: r.r * g.half }));
  const hw = g.w / 2 + 1e-6;
  for (let y = 0; y < c.rows; y++) {
    for (let x = 0; x < c.cols; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      let on = false;
      for (const l of lines) {
        for (let i = 0; i < l.length - 1 && !on; i++) if (segDist(px, py, l[i], l[i + 1]) <= hw) on = true;
        if (on) break;
      }
      if (!on) {
        for (const p of polys) if (inPoly(px, py, p)) {
          on = true;
          break;
        }
      }
      if (!on) {
        for (const r of rings) if (Math.abs(Math.hypot(px - r.c[0], py - r.c[1]) - r.r) <= hw) {
          on = true;
          break;
        }
      }
      if (!on) {
        for (const r of discs) if (Math.hypot(px - r.c[0], py - r.c[1]) <= r.r) {
          on = true;
          break;
        }
      }
      out[y * c.cols + x] = on;
    }
  }
  return out;
};
var ringR = (g) => (g.half - 0.5) / g.half;
var strokeCanon = (c, paths) => {
  const out = new Array(c.cols * c.rows).fill(false);
  const mx = (x) => x * (c.cols - 1) / 8;
  const my = (y) => y * (c.rows - 1) / 8;
  const set = (x, y) => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi >= 0 && xi < c.cols && yi >= 0 && yi < c.rows) out[yi * c.cols + xi] = true;
  };
  for (const path of paths) {
    for (let i = 0; i < path.length - 1; i++) {
      const x0 = mx(path[i][0]), y0 = my(path[i][1]);
      const x1 = mx(path[i + 1][0]), y1 = my(path[i + 1][1]);
      const n4 = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 4));
      for (let k = 0; k <= n4; k++) {
        const t = k / n4;
        set(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t);
      }
    }
  }
  return out;
};
var stampCanon = (c, pts) => {
  const out = new Array(c.cols * c.rows).fill(false);
  const set = (x, y) => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi >= 0 && xi < c.cols && yi >= 0 && yi < c.rows) out[yi * c.cols + xi] = true;
  };
  for (const [x, y] of pts) set(x * (c.cols - 1) / 8, y * (c.rows - 1) / 8);
  return out;
};
var mirrorLR = (c, out) => {
  for (let y = 0; y < c.rows; y++) {
    for (let x = 0; x < c.cols; x++) {
      const a = y * c.cols + x;
      const b = y * c.cols + (c.cols - 1 - x);
      out[a] = out[b] = out[a] || out[b];
    }
  }
  return out;
};
var parseCanonBits = (art) => {
  const rows = art.trim().split("\n").map((r) => r.trim());
  const out = new Array(81).fill(false);
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (rows[y]?.[x] === "#") out[y * 9 + x] = true;
  return out;
};
var rotate9 = (bits) => {
  const o = new Array(81).fill(false);
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (bits[y * 9 + x]) o[x * 9 + (8 - y)] = true;
  return o;
};
var center9 = (bits) => {
  let minX = 9, maxX = -1, minY = 9, maxY = -1;
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (bits[y * 9 + x]) {
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }
  if (maxX < 0) return bits;
  const dx = Math.floor((9 - (maxX - minX + 1)) / 2) - minX;
  const dy = Math.floor((9 - (maxY - minY + 1)) / 2) - minY;
  if (dx === 0 && dy === 0) return bits;
  const o = new Array(81).fill(false);
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (bits[y * 9 + x]) {
    const xx = x + dx, yy = y + dy;
    if (xx >= 0 && xx < 9 && yy >= 0 && yy < 9) o[yy * 9 + xx] = true;
  }
  return o;
};
var dilate4 = (m, cols, rows, times) => {
  let cur = m;
  for (let t = 0; t < times; t++) {
    const n4 = cur.slice();
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (cur[y * cols + x]) continue;
        if (x > 0 && cur[y * cols + x - 1] || x + 1 < cols && cur[y * cols + x + 1] || y > 0 && cur[(y - 1) * cols + x] || y + 1 < rows && cur[(y + 1) * cols + x]) n4[y * cols + x] = true;
      }
    }
    cur = n4;
  }
  return cur;
};
var stamp9 = (c, bits) => {
  let out;
  if (c.cols === 9 && c.rows === 9) out = bits.slice();
  else {
    out = new Array(c.cols * c.rows).fill(false);
    for (let y = 0; y < c.rows; y++) {
      for (let x = 0; x < c.cols; x++) {
        const sx = Math.min(8, Math.max(0, Math.floor((x + 0.5) / c.cols * 9)));
        const sy = Math.min(8, Math.max(0, Math.floor((y + 0.5) / c.rows * 9)));
        out[y * c.cols + x] = bits[sy * 9 + sx];
      }
    }
  }
  const extra = Math.max(0, Math.round(c.weight) - 1);
  return extra ? dilate4(out, c.cols, c.rows, extra) : out;
};
var floodFill9 = (bits) => {
  const out = bits.slice();
  const seen = new Array(81).fill(false);
  const q = [];
  const tryPush = (x, y) => {
    if (x < 0 || x > 8 || y < 0 || y > 8) return;
    const i = y * 9 + x;
    if (seen[i] || bits[i]) return;
    seen[i] = true;
    q.push(i);
  };
  for (let i = 0; i < 9; i++) {
    tryPush(i, 0);
    tryPush(i, 8);
    tryPush(0, i);
    tryPush(8, i);
  }
  while (q.length) {
    const i = q.pop();
    const x = i % 9, y = Math.floor(i / 9);
    tryPush(x + 1, y);
    tryPush(x - 1, y);
    tryPush(x, y + 1);
    tryPush(x, y - 1);
  }
  for (let i = 0; i < 81; i++) if (!bits[i] && !seen[i]) out[i] = true;
  return out;
};
var ARROW_DOWN_9 = parseCanonBits(`
.........
.........
....#....
....#....
..#.#.#..
...###...
....#....
.........
.........
`);
var CHEVRON_RIGHT_9 = parseCanonBits(`
.........
.........
...#.....
....#....
.....#...
....#....
...#.....
.........
.........
`);
var CHECK_9 = parseCanonBits(`
.........
.........
.......#.
......#..
.#...#...
..#.#....
...#.....
.........
.........
`);
var CLOSE_9 = parseCanonBits(`
.........
.#.....#.
..#...#..
...#.#...
....#....
...#.#...
..#...#..
.#.....#.
.........
`);
var PLUS_9 = parseCanonBits(`
.........
....#....
....#....
....#....
.#######.
....#....
....#....
....#....
.........
`);
var MINUS_9 = parseCanonBits(`
.........
.........
.........
.........
.#######.
.........
.........
.........
.........
`);
var PLAY_9 = parseCanonBits(`
.........
.........
...#.....
...##....
...#.#...
...##....
...#.....
.........
.........
`);
var PLAY_FILLED_9 = parseCanonBits(`
.........
.........
...#.....
...##....
...###...
...##....
...#.....
.........
.........
`);
var PAUSE_9 = parseCanonBits(`
.........
.........
.###.###.
.#.#.#.#.
.#.#.#.#.
.#.#.#.#.
.###.###.
.........
.........
`);
var STOP_9 = parseCanonBits(`
.........
.........
..#####..
..#...#..
..#...#..
..#...#..
..#####..
.........
.........
`);
var HEART_9 = parseCanonBits(`
.........
.........
..##.##..
.#..#..#.
..#...#..
...#.#...
....#....
.........
.........
`);
var HEART_FILLED_9 = parseCanonBits(`
.........
.........
..##.##..
.#######.
..#####..
...###...
....#....
.........
.........
`);
var BOLT_9 = parseCanonBits(`
.........
.........
.....###.
.....#...
...###...
...#.....
.###.....
.........
.........
`);
var BOLT_FILLED_9 = parseCanonBits(`
.........
.....##..
....###..
...###...
..#####..
....###..
...###...
..##.....
.........
`);
var SPARKLE_9 = parseCanonBits(`
.........
....#....
....#....
...#.#...
.##...##.
...#.#...
....#....
....#....
.........
`);
var SPARKLE_FILLED_9 = parseCanonBits(`
.........
....#....
....#....
...###...
.#######.
...###...
....#....
....#....
.........
`);
var SEARCH_9 = parseCanonBits(`
.........
..###....
.#...#...
.#...#...
.#...#...
..####...
......#..
.......#.
.........
`);
var MENU_9 = parseCanonBits(`
.........
.........
..#####..
.........
..#####..
.........
..#####..
.........
.........
`);
var ELLIPSIS_9 = parseCanonBits(`
.........
.........
.........
.........
..#.#.#..
.........
.........
.........
.........
`);
var SUN_9 = parseCanonBits(`
.........
....#....
..#.#.#..
...###...
.###.###.
...###...
..#.#.#..
....#....
.........
`);
var DOWNLOAD_9 = parseCanonBits(`
.........
.........
....#....
....#....
..#.#.#..
...#.#...
..#####..
.........
.........
`);
var CIRCLE_9 = parseCanonBits(`
.........
...###...
..#...#..
.#.....#.
.#.....#.
.#.....#.
..#...#..
...###...
.........
`);
var DOT_9 = parseCanonBits(`
.........
.........
.........
....#....
...###...
....#....
.........
.........
.........
`);
var shallowHeartNotch = (mask, cols, rows) => {
  const out = mask.slice();
  let top = -1;
  for (let y2 = 0; y2 < rows; y2++) {
    if (out.slice(y2 * cols, (y2 + 1) * cols).some(Boolean)) {
      top = y2;
      break;
    }
  }
  const y = top + 1;
  if (top < 0 || y >= rows) return out;
  const centers = cols % 2 === 0 ? [Math.floor(cols / 2) - 1, Math.floor(cols / 2)] : [Math.floor(cols / 2)];
  for (const x of centers) {
    if (!out[y * cols + x] && x > 0 && out[y * cols + x - 1] && x < cols - 1 && out[y * cols + x + 1]) {
      out[y * cols + x] = true;
    }
  }
  return out;
};
var iconBits = {
  "arrow-down": ARROW_DOWN_9,
  "arrow-left": center9(rotate9(ARROW_DOWN_9)),
  "arrow-up": center9(rotate9(rotate9(ARROW_DOWN_9))),
  "arrow-right": center9(rotate9(rotate9(rotate9(ARROW_DOWN_9)))),
  "chevron-right": CHEVRON_RIGHT_9,
  "chevron-down": center9(rotate9(CHEVRON_RIGHT_9)),
  "chevron-left": center9(rotate9(rotate9(CHEVRON_RIGHT_9))),
  "chevron-up": center9(rotate9(rotate9(rotate9(CHEVRON_RIGHT_9)))),
  check: CHECK_9,
  close: CLOSE_9,
  plus: PLUS_9,
  minus: MINUS_9,
  play: PLAY_9,
  pause: PAUSE_9,
  stop: STOP_9,
  heart: HEART_9,
  bolt: BOLT_9,
  sparkle: SPARKLE_9,
  search: SEARCH_9,
  menu: MENU_9,
  ellipsis: ELLIPSIS_9,
  sun: SUN_9,
  download: DOWNLOAD_9,
  circle: CIRCLE_9,
  dot: DOT_9
};
var iconFilledBits = {
  play: PLAY_FILLED_9,
  pause: floodFill9(PAUSE_9),
  stop: floodFill9(STOP_9),
  heart: HEART_FILLED_9,
  bolt: BOLT_FILLED_9,
  sparkle: SPARKLE_FILLED_9,
  search: floodFill9(SEARCH_9),
  sun: floodFill9(SUN_9),
  circle: floodFill9(CIRCLE_9)
};
var iconLabels = {
  "arrow-right": "Arrow right",
  "arrow-left": "Arrow left",
  "arrow-up": "Arrow up",
  "arrow-down": "Arrow down",
  "chevron-right": "Chevron right",
  "chevron-left": "Chevron left",
  "chevron-up": "Chevron up",
  "chevron-down": "Chevron down",
  check: "Check",
  close: "Close",
  plus: "Plus",
  minus: "Minus",
  play: "Play",
  pause: "Pause",
  stop: "Stop",
  heart: "Heart",
  bolt: "Bolt",
  sparkle: "Sparkle",
  search: "Search",
  menu: "Menu",
  ellipsis: "More",
  sun: "Sun",
  download: "Download",
  circle: "Circle",
  dot: "Dot"
};
var icons = Object.keys(iconBits).map((id) => ({
  id,
  label: iconLabels[id],
  kind: "icon",
  params: ["weight"],
  mask: (c) => {
    const useFilled = c.kind !== "icon";
    const bits = useFilled ? iconFilledBits[id] ?? iconBits[id] : iconBits[id];
    const m = stamp9(c, bits);
    return id === "heart" && useFilled ? shallowHeartNotch(m, c.cols, c.rows) : m;
  }
}));
var frameLines = (g) => {
  const r = (g.half - 0.5) / g.half;
  return { lines: [[[-r, -r], [r, -r], [r, r], [-r, r], [-r, -r]]] };
};
var loaderPrims = {
  ring: { label: "Ring", prim: (g) => ({ rings: [{ c: [0, 0], r: ringR(g) }] }) },
  frame: { label: "Frame", prim: frameLines },
  corner: {
    label: "Corner",
    prim: (g) => {
      const r = (g.half - 0.5) / g.half;
      return { lines: [[[-r, -r], [-r, r], [r, r]]] };
    }
  },
  target: { label: "Target", prim: (g) => ({ rings: [{ c: [0, 0], r: ringR(g) }], discs: [{ c: [0, 0], r: 0.2 }] }) },
  diamond: {
    label: "Diamond",
    prim: (g) => {
      const r = (g.half - 0.5) / g.half;
      return { lines: [[[0, -r], [r, 0], [0, r], [-r, 0], [0, -r]]] };
    }
  },
  arc: {
    label: "Arc",
    prim: (g) => {
      const r = ringR(g);
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const a = Math.PI * (0.12 + 0.76 * i / 24);
        pts.push([-Math.cos(a) * r, Math.sin(a) * r * 0.85 - 0.1]);
      }
      return { lines: [pts] };
    }
  },
  smile: {
    label: "Smile",
    prim: () => ({}),
    // Canonical 9×9: eyes at (2,2)/(6,2), mouth a U with corners at the same height.
    // Scaled to any grid, then mirrored so the face stays left-right symmetric.
    mask: (c) => {
      const { cols, rows } = c;
      const out = new Array(cols * rows).fill(false);
      const set = (x, y) => {
        const xi = Math.round(x), yi = Math.round(y);
        if (xi >= 0 && xi < cols && yi >= 0 && yi < rows) out[yi * cols + xi] = true;
      };
      const canon = [[2, 2], [6, 2], [1, 5], [2, 6], [3, 7], [4, 7], [5, 7], [6, 6], [7, 5]];
      for (const [cx, cy] of canon) set(cx * (cols - 1) / 8, cy * (rows - 1) / 8);
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const a = y * cols + x, b = y * cols + (cols - 1 - x);
          out[a] = out[b] = out[a] || out[b];
        }
      }
      return out;
    }
  },
  spokes: {
    label: "Spokes",
    prim: (g) => {
      const lines = [];
      const R = ringR(g);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        lines.push([[Math.cos(a) * R * 0.62, Math.sin(a) * R * 0.62], [Math.cos(a) * R, Math.sin(a) * R]]);
      }
      return { lines };
    }
  },
  block: { label: "Block", prim: (g) => {
    const r = (g.half - 0.5) / g.half;
    return { polys: [[[-r - 0.2, -r - 0.2], [r + 0.2, -r - 0.2], [r + 0.2, r + 0.2], [-r - 0.2, r + 0.2]]] };
  } },
  disc: { label: "Disc", prim: (g) => ({ discs: [{ c: [0, 0], r: (g.half + 0.4) / g.half }] }) },
  row: {
    label: "Typing",
    prim: () => ({ discs: [{ c: [-0.62, 0], r: 0.18 }, { c: [0, 0], r: 0.18 }, { c: [0.62, 0], r: 0.18 }] }),
    // Three dots centered on a square grid (9×9 → row 4, columns 2/4/6), so Typing is no longer a wide 9×5 strip.
    mask: (c) => {
      const { cols, rows } = c;
      const out = new Array(cols * rows).fill(false);
      const y = Math.floor(rows / 2);
      const mid = Math.floor(cols / 2);
      const span = Math.max(1, Math.round((cols - 1) / 4));
      for (const x of [mid - span, mid, mid + span]) {
        if (x >= 0 && x < cols) out[y * cols + x] = true;
      }
      return out;
    }
  },
  bars: {
    label: "Bars",
    prim: () => ({}),
    mask: (c) => {
      const out = new Array(c.cols * c.rows).fill(false);
      for (let x = 0; x < c.cols; x += 2)
        for (let y = 0; y < c.rows; y++) out[y * c.cols + x] = true;
      return out;
    }
  },
  grid: { label: "Grid", prim: () => ({}), mask: (c) => new Array(c.cols * c.rows).fill(true) },
  bullseye: {
    label: "Bullseye",
    prim: () => ({}),
    mask: (c) => mirrorLR(c, stampCanon(c, [
      [4, 4],
      [4, 2],
      [2, 4],
      [6, 4],
      [4, 6],
      [3, 3],
      [5, 3],
      [3, 5],
      [5, 5],
      [4, 0],
      [0, 4],
      [8, 4],
      [4, 8],
      [1, 1],
      [7, 1],
      [1, 7],
      [7, 7],
      [0, 2],
      [0, 6],
      [8, 2],
      [8, 6],
      [2, 0],
      [6, 0],
      [2, 8],
      [6, 8]
    ]))
  },
  ecg: {
    label: "Monitor",
    prim: () => ({}),
    mask: (c) => strokeCanon(c, [[[0, 4], [2, 4], [3, 1], [4, 7], [5, 3], [6, 4], [8, 4]]])
  },
  helix: {
    label: "DNA",
    prim: () => ({}),
    mask: (c) => {
      const left = [];
      const right = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const y = t * 8;
        const a = Math.sin(t * Math.PI * 2) * 3.5;
        left.push([4 + a, y]);
        right.push([4 - a, y]);
      }
      return mirrorLR(c, strokeCanon(c, [left, right]));
    }
  },
  arcs: {
    label: "Arcs",
    prim: () => ({}),
    mask: (c) => {
      const left = [];
      const right = [];
      const span = Math.PI * 0.42;
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const aL = Math.PI - span + 2 * span * t;
        const aR = -span + 2 * span * t;
        left.push([4 + Math.cos(aL) * 3.5, 4 + Math.sin(aL) * 3.5]);
        right.push([4 + Math.cos(aR) * 3.5, 4 + Math.sin(aR) * 3.5]);
      }
      return mirrorLR(c, strokeCanon(c, [left, right])).map((on, i) => {
        const x = i % c.cols, y = Math.floor(i / c.cols);
        const cx = Math.round(4 * (c.cols - 1) / 8);
        const cy = Math.round(4 * (c.rows - 1) / 8);
        return on || x === cx && y === cy;
      });
    }
  },
  triangle: {
    label: "Triangle",
    prim: () => ({}),
    mask: (c) => mirrorLR(c, strokeCanon(c, [[[4, 0], [8, 8], [0, 8], [4, 0]]]))
  },
  pacman: {
    label: "Pac-Man",
    prim: () => ({}),
    params: [],
    mask: (c) => new Array(c.cols * c.rows).fill(true)
  },
  pond: {
    label: "Ripple",
    prim: () => ({}),
    params: [],
    mask: (c) => new Array(c.cols * c.rows).fill(true)
  },
  usflag: {
    label: "US Flag",
    prim: () => ({}),
    params: [],
    mask: (c) => new Array(c.cols * c.rows).fill(true)
  },
  rocket: {
    label: "Rocket",
    prim: () => ({}),
    params: [],
    mask: (c) => {
      const out = new Array(c.cols * c.rows).fill(false);
      for (let y = 0; y < c.rows; y++)
        for (let x = 0; x < c.cols; x++)
          if (rocketRole(x, y, c.cols, c.rows)) out[y * c.cols + x] = true;
      return out;
    }
  },
  flame: {
    label: "Flame",
    prim: () => ({}),
    params: [],
    mask: (c) => {
      const out = new Array(c.cols * c.rows).fill(false);
      for (let y = 0; y < c.rows; y++)
        for (let x = 0; x < c.cols; x++)
          if (flameRole(x, y, c.cols, c.rows)) out[y * c.cols + x] = true;
      return out;
    }
  },
  fireworks: {
    label: "Fireworks",
    prim: () => ({}),
    mask: (c) => {
      const { cols, rows } = c;
      const cx = (cols - 1) / 2;
      const cy = (rows - 1) / 2;
      const half = 0.51;
      const out = new Array(cols * rows).fill(false);
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const ax = Math.abs(x - cx);
          const ay = Math.abs(y - cy);
          if (Math.min(ax, ay) <= half || Math.abs(ax - ay) <= half) out[y * cols + x] = true;
        }
      }
      return out;
    }
  },
  aventador: {
    label: "Aventador",
    prim: () => ({}),
    params: [],
    // One Aventador taillight: two 5-tall chevrons pointing right, joined by a
    // horizontal spine on the middle row from the left edge through both tips
    // (the Y-light bar). 7 wide, centered on 9×9 (and on larger grids).
    mask: (c) => {
      const canon = [
        ".........",
        ".........",
        ".#...#...",
        "..#...#..",
        ".#######.",
        "..#...#..",
        ".#...#...",
        ".........",
        "........."
      ];
      const { cols, rows } = c;
      const out = new Array(cols * rows).fill(false);
      const ox = Math.floor((cols - 9) / 2);
      const oy = Math.floor((rows - 9) / 2);
      for (let y = 0; y < 9; y++) {
        for (let x = 0; x < 9; x++) {
          if (canon[y][x] !== "#") continue;
          const gx = ox + x, gy = oy + y;
          if (gx >= 0 && gx < cols && gy >= 0 && gy < rows) out[gy * cols + x] = true;
        }
      }
      return out;
    }
  },
  globe: {
    label: "Globe",
    prim: () => ({}),
    params: [],
    // Thin circular outline, equator and a central meridian at rest (ω = 0).
    // Rotation is occupancy on the Globe rhythm (see globeDots).
    mask: (c) => {
      const { cols, rows } = c;
      const out = new Array(cols * rows).fill(false);
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++)
          if (globeOnAtRest(x, y, cols, rows)) out[y * cols + x] = true;
      return out;
    }
  }
};
var loaders = Object.entries(loaderPrims).map(([id, v]) => ({
  id,
  label: v.label,
  kind: "loader",
  params: v.params ?? ["weight"],
  mask: v.mask ?? ((c) => raster(c, v.prim))
}));
var bayer4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5]
];
var bayer3 = [
  [0, 7, 3],
  [6, 5, 1],
  [4, 2, 8]
];
var bayer2 = [
  [0, 2],
  [3, 1]
];
var mod = (a, n4) => (a % n4 + n4) % n4;
var gcd = (a, b) => {
  let x = Math.abs(a), y = Math.abs(b);
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
};
function snapPeriod(desired, n4) {
  const want = Math.max(1, Math.round(desired));
  if (n4 <= 1) return 1;
  if (want <= 1) return 1;
  if (n4 % want === 0) return want;
  let best = n4;
  let bestDist = Math.abs(n4 - want);
  for (let p = 2; p < n4; p++) {
    if (n4 % p !== 0) continue;
    const dist = Math.abs(p - want);
    if (dist < bestDist || dist === bestDist && p > best) {
      bestDist = dist;
      best = p;
    }
  }
  return best;
}
var wrapAbs = (i, n4) => {
  const d = mod(i, n4);
  return Math.min(d, n4 - d);
};
var ditherSize = (n4) => {
  if (n4 % 4 === 0) return 4;
  if (n4 % 3 === 0) return 3;
  if (n4 % 2 === 0) return 2;
  return 1;
};
var ditherThresh = (x, y, c) => {
  const px = ditherSize(c.cols);
  const py = ditherSize(c.rows);
  if (px === 4 && py === 4) return bayer4[mod(y, 4)][mod(x, 4)] / 16;
  if (px === 3 && py === 3) return bayer3[mod(y, 3)][mod(x, 3)] / 9;
  if (px === 2 && py === 2) return bayer2[mod(y, 2)][mod(x, 2)] / 4;
  return hash(c.seed, mod(x, c.cols), mod(y, c.rows));
};
var hexLattice = (c) => {
  const want = c.scale + 1;
  const px = snapPeriod(want, c.cols);
  const wantShift = Math.max(1, Math.ceil(px / 3));
  let best = null;
  for (let py = 1; py <= c.rows; py++) {
    if (c.rows % py !== 0) continue;
    const courses = c.rows / py;
    for (let shift = 0; shift < px; shift++) {
      if (courses * shift % px !== 0) continue;
      const dist = Math.abs(py - want) + 0.25 * Math.abs(shift - wantShift) + (shift === 0 ? 2.2 : 0);
      if (!best || dist < best.dist || dist === best.dist && py > best.py) best = { py, shift, dist };
    }
  }
  return best ?? { py: snapPeriod(want, c.rows), shift: 0 };
};
var patterns = {
  // Classic block checker when 2×scale divides both axes; otherwise a period-3
  // 2-on 1-off diagonal checker (a 2-colour block checker cannot wrap on an odd grid).
  checker: { label: "Checker", params: ["scale"], fn: (x, y, c) => {
    const b = Math.max(1, c.scale);
    if (c.cols % (2 * b) === 0 && c.rows % (2 * b) === 0) {
      return (Math.floor(x / b) + Math.floor(y / b)) % 2 === 0;
    }
    const p = snapPeriod(3, gcd(c.cols, c.rows));
    if (p <= 2) return mod(x + y, 2) === 0;
    return mod(x + y, p) !== 1;
  } },
  "stripes-h": { label: "Stripes H", params: ["scale", "density"], fn: (_x, y, c) => {
    const p = snapPeriod(c.scale * 2, c.rows);
    return mod(y, p) < Math.max(1, Math.round(p * c.density));
  } },
  "stripes-v": { label: "Stripes V", params: ["scale", "density"], fn: (x, _y, c) => {
    const p = snapPeriod(c.scale * 2, c.cols);
    return mod(x, p) < Math.max(1, Math.round(p * c.density));
  } },
  "stripes-d": { label: "Stripes diagonal", params: ["scale", "density"], fn: (x, y, c) => {
    const p = snapPeriod(c.scale * 2, gcd(c.cols, c.rows));
    return mod(x + y, p) < Math.max(1, Math.round(p * c.density));
  } },
  // Unchanged: period scale+1 already divides the default 9×9.
  dots: { label: "Dot lattice", params: ["scale"], fn: (x, y, c) => {
    const p = c.scale + 1;
    return mod(x, p) === 0 && mod(y, p) === 0;
  } },
  // Period-3 stagger (shifts 0,1,2) so the row offset wraps on a 9-row grid; was an even period-6 offset.
  "dots-hex": { label: "Hex dots", params: ["scale"], fn: (x, y, c) => {
    const px = snapPeriod(c.scale + 1, c.cols);
    const { py, shift: step } = hexLattice(c);
    const r = Math.floor(y / py);
    return mod(y, py) === 0 && mod(x + r * step, px) === 0;
  } },
  bayer: { label: "Dither", params: ["density"], fn: (x, y, c) => ditherThresh(x, y, c) < c.density },
  // Unchanged: hash is already periodic in the current grid (v2.33).
  noise: { label: "Noise", params: ["density"], fn: (x, y, c) => hash(c.seed, mod(x, c.cols), mod(y, c.rows)) < c.density },
  // Periodic cosine (dark at the wrap, bright in the middle) plus a wrapping dither, so edges match.
  gradient: { label: "Dither gradient", params: [], fn: (x, y, c) => {
    const wave = 0.5 - 0.5 * Math.cos(Math.PI * 2 * (x + 0.5) / Math.max(1, c.cols));
    return ditherThresh(x, y, c) + 0.03 < wave;
  } },
  // Separable cosine window, dark at every edge, so a tiled copy is a repeating vignette unit with matching edges.
  vignette: { label: "Vignette", params: [], fn: (x, y, c) => {
    const vx = 0.5 - 0.5 * Math.cos(Math.PI * 2 * (x + 0.5) / Math.max(1, c.cols));
    const vy = 0.5 - 0.5 * Math.cos(Math.PI * 2 * (y + 0.5) / Math.max(1, c.rows));
    return ditherThresh(x, y, c) + 0.03 < vx * vy;
  } },
  "plus-grid": { label: "Plus grid", params: ["scale"], fn: (x, y, c) => {
    const p = snapPeriod(c.scale + 3, gcd(c.cols, c.rows));
    const a = mod(x, p);
    const b = mod(y, p);
    const mid = Math.floor(p / 2);
    return a === mid || b === mid;
  } },
  zigzag: { label: "Zigzag", params: ["scale", "weight"], fn: (x, y, c) => {
    const Px = snapPeriod((c.scale + 1) * 2, c.cols);
    const Py = snapPeriod((c.scale + 1) * 2 + 2, c.rows);
    const t = mod(x, Px);
    const tw = t <= Px / 2 ? t : Px - t;
    const mid = Math.floor(Py / 2);
    return mod(y - mid + tw, Py) < Math.max(1, c.weight);
  } },
  waves: { label: "Waves", params: ["scale", "weight"], fn: (x, y, c) => {
    const Px = snapPeriod(4 * c.scale + 4, c.cols);
    const Py = snapPeriod(2 * c.scale + 4, c.rows);
    const A = Math.min(c.scale, Math.max(1, Math.floor((Py - 2) / 2)));
    const mid = Math.floor(Py / 2);
    return mod(Math.round(y - mid - A * Math.sin(x * Math.PI * 2 / Px)), Py) < Math.max(1, c.weight);
  } },
  bricks: { label: "Bricks", params: ["scale"], fn: (x, y, c) => {
    const h = snapPeriod(c.scale + 1, c.rows);
    const w = snapPeriod((c.scale + 1) * 2 + 1, c.cols);
    const r = Math.floor(y / h);
    const courses = Math.max(1, Math.floor(c.rows / h));
    const shift = courses % 2 === 0 ? Math.ceil(w / 2) * (r % 2) : Math.round(w / courses) * (r % courses);
    return mod(y, h) === 0 || mod(x + shift, w) === 0;
  } },
  // Toroidal Chebyshev / Manhattan / hypot distance so the motif continues across the wrap.
  squares: { label: "Squares", params: ["scale"], fn: (x, y, c) => {
    const d = Math.max(wrapAbs(x - Math.floor(c.cols / 2), c.cols), wrapAbs(y - Math.floor(c.rows / 2), c.rows));
    const p = snapPeriod(c.scale * 2, gcd(c.cols, c.rows));
    return mod(d, p) < Math.min(c.scale, Math.max(1, Math.floor(p / 2)));
  } },
  diamonds: { label: "Diamonds", params: ["scale", "weight"], fn: (x, y, c) => {
    const d = wrapAbs(x - Math.floor(c.cols / 2), c.cols) + wrapAbs(y - Math.floor(c.rows / 2), c.rows);
    const p = snapPeriod(c.scale + 2, gcd(c.cols, c.rows));
    return mod(d, p) < Math.max(1, Math.min(c.weight, Math.max(1, Math.floor(p / 2))));
  } },
  rings: { label: "Rings", params: ["scale"], fn: (x, y, c) => {
    const dx = wrapAbs(x - Math.floor(c.cols / 2), c.cols);
    const dy = wrapAbs(y - Math.floor(c.rows / 2), c.rows);
    const d = Math.round(Math.hypot(dx, dy));
    const p = snapPeriod(c.scale * 2, gcd(c.cols, c.rows));
    return mod(d, p) < Math.min(c.scale, Math.max(1, Math.floor(p / 2)));
  } },
  crosshatch: { label: "Crosshatch", params: ["scale"], fn: (x, y, c) => {
    const p = snapPeriod(c.scale + 2, gcd(c.cols, c.rows));
    return mod(x + y, p) === 0 || mod(x - y, p) === 0;
  } }
};
var patternArts = Object.entries(patterns).map(([id, v]) => ({
  id,
  label: v.label,
  kind: "pattern",
  params: v.params,
  mask: (c) => {
    const out = new Array(c.cols * c.rows);
    for (let y = 0; y < c.rows; y++) for (let x = 0; x < c.cols; x++) out[y * c.cols + x] = v.fn(x, y, c);
    return out;
  }
}));
function samplePattern(c, x, y) {
  const rec = patterns[c.art];
  if (!rec) return null;
  return rec.fn(x, y, c);
}
function patternWraps(c) {
  const rec = patterns[c.art];
  if (!rec) return { x: true, y: true };
  let xOk = true, yOk = true;
  for (let y = 0; y < c.rows; y++) {
    for (let x = 0; x < c.cols; x++) {
      if (rec.fn(x, y, c) !== rec.fn(x + c.cols, y, c)) xOk = false;
      if (rec.fn(x, y, c) !== rec.fn(x, y + c.rows, c)) yOk = false;
    }
  }
  return { x: xOk, y: yOk };
}
var ARTS = [...loaders, ...icons, ...patternArts];
var ART_BY_ID = Object.fromEntries(ARTS.map((a) => [a.id, a]));
var artsOfKind = (k) => ARTS.filter((a) => a.kind === k);
function buildMask(c) {
  const art = ART_BY_ID[c.art] ?? ARTS[0];
  let m = art.mask(c);
  if (c.flipX || c.flipY) {
    const o = new Array(m.length);
    for (let y = 0; y < c.rows; y++)
      for (let x = 0; x < c.cols; x++) o[y * c.cols + x] = m[(c.flipY ? c.rows - 1 - y : y) * c.cols + (c.flipX ? c.cols - 1 - x : x)];
    m = o;
  }
  if (c.invert) m = m.map((v) => !v);
  return m;
}

// ../app/src/lib/pixel/rhythms.ts
var RHYTHMS = [
  // Smooth sine-like breathing.
  { id: "breathe", label: "Breathe", defaultDirection: "outward", defaultStagger: 0.25, defaultDuration: 2.8, pts: [[0, 0], [0.5, 1], [1, 0]] },
  // "lub-dub" heartbeat: two soft beats, then rest.
  { id: "pulse", label: "Pulse", defaultDirection: "outward", defaultStagger: 0, defaultDuration: 1.4, pts: [[0, 0.1], [0.1, 1], [0.24, 0.3], [0.36, 0.8], [0.6, 0.08], [1, 0.1]] },
  // One soft bump travelling through the grid.
  { id: "wave", label: "Wave", defaultDirection: "right", defaultStagger: 0.7, defaultDuration: 1.4, pts: [[0, 0.05], [0.3, 1], [0.75, 0.05], [1, 0.05]] },
  // Bright head, fading tail.
  { id: "scan", label: "Scan", defaultDirection: "right", defaultStagger: 1, defaultDuration: 1.6, pts: [[0, 0], [0.05, 1], [0.16, 0.6], [0.32, 0.26], [0.52, 0.07], [0.75, 0.01], [1, 0]] },
  // Same head/tail idea with a longer tail (rings, spokes).
  { id: "orbit", label: "Orbit", defaultDirection: "cw", defaultStagger: 1, defaultDuration: 1.5, pts: [[0, 0], [0.04, 1], [0.12, 0.78], [0.3, 0.38], [0.5, 0.13], [0.75, 0.02], [1, 0]] },
  // Expanding ring that rings out.
  { id: "ripple", label: "Ripple", defaultDirection: "outward", defaultStagger: 1, defaultDuration: 1.8, pts: [[0, 0], [0.1, 1], [0.28, 0.42], [0.55, 0.06], [1, 0]] },
  // Short glints at random times.
  { id: "sparkle", label: "Sparkle", defaultDirection: "right", defaultStagger: 1, defaultDuration: 2.2, pts: [[0, 0], [0.07, 1], [0.2, 0.3], [0.4, 0.03], [1, 0]] },
  // Appear in order, hold, then fade out in order.
  { id: "typewriter", label: "Typewriter", defaultDirection: "right", defaultStagger: 1, defaultDuration: 3, pts: [[0, 0], [0.04, 1], [0.6, 1], [0.76, 0], [1, 0]] },
  // Each column is a vertical bar: height rises and falls (see meterLevel / meterStops). pts unused for baking.
  { id: "meter", label: "Meter", defaultDirection: "up", defaultStagger: 1, defaultDuration: 1.6, pts: [[0, 0.08], [0.18, 1], [0.4, 0.15], [0.55, 0.55], [0.75, 0.1], [0.82, 0.8], [1, 0.08]] },
  // loading.dev Wave: five bars, height 30%→100%→30%, CSS ease-in-out, 900ms, stagger 1/n. pts unused for baking.
  { id: "barwave", label: "Bar wave", defaultDirection: "outward", defaultStagger: 1, defaultDuration: 0.9, pts: [[0, 0.3], [0.5, 1], [1, 0.3]] },
  // Sweep on along the direction, hold, breathe/glow, then fade — a taillight cycle.
  { id: "taillight", label: "Taillight", defaultDirection: "right", defaultStagger: 0.28, defaultDuration: 2, pts: [[0, 0.12], [0.1, 1], [0.5, 1], [0.62, 0.45], [0.74, 1], [0.86, 1], [1, 0.12]] },
  // Icons only: the bitmap steps into frame, holds, then steps out the far side. pts unused; see flyoutStops.
  { id: "flyout", label: "Fly out", defaultDirection: "right", defaultStagger: 0, defaultDuration: 2.4, pts: [[0, 0], [0.35, 1], [0.65, 1], [1, 0]] },
  // Centre spark → plus → hollow 8-star → 8-ray burst that fades outward.
  { id: "fireworks", label: "Fireworks", defaultDirection: "outward", defaultStagger: 0, defaultDuration: 2.2, pts: [[0, 0], [0.08, 1], [0.2, 0.2], [0.45, 1], [0.8, 0], [1, 0]] },
  { id: "pacman", label: "Pac-Man", defaultDirection: "right", defaultStagger: 0, defaultDuration: 2.8, pts: [[0, 0], [1, 0]] },
  { id: "pond", label: "Pond", defaultDirection: "outward", defaultStagger: 0, defaultDuration: 2.4, pts: [[0, 0], [1, 0]] },
  { id: "usflag", label: "US Flag", defaultDirection: "right", defaultStagger: 0, defaultDuration: 2.8, pts: [[0, 0], [1, 0]] },
  { id: "flame", label: "Flame", defaultDirection: "up", defaultStagger: 0, defaultDuration: 1.1, pts: [[0, 0], [1, 0]] },
  { id: "rocket", label: "Rocket", defaultDirection: "right", defaultStagger: 0, defaultDuration: 2.8, pts: [[0, 0], [1, 0]] },
  { id: "globe", label: "Globe", defaultDirection: "right", defaultStagger: 0, defaultDuration: 2.8, pts: [[0, 0], [0.07, 0.7], [0.18, 0.7], [0.25, 0.1], [0.333, 1], [0.666, 1], [0.79, 0.7], [1, 0]] }
];
var FLYOUT_ENTER = 0.35;
var FLYOUT_HOLD = 0.3;
var FLYOUT_EXIT = 0.35;
var FLYOUT_DIRECTIONS = [
  { id: "right", label: "Right" },
  { id: "left", label: "Left" },
  { id: "down", label: "Down" },
  { id: "up", label: "Up" }
];
var isFlyoutDir = (d) => FLYOUT_DIRECTIONS.some((x) => x.id === d);
var RHYTHM_BY_ID = Object.fromEntries(RHYTHMS.map((r) => [r.id, r]));
var isChoreographedRhythm = (r) => r === "fireworks" || r === "pacman" || r === "pond" || r === "usflag" || r === "flame" || r === "rocket";
function selectableRhythms(kind) {
  const none = { id: "none", label: "None" };
  return [
    none,
    ...RHYTHMS.filter((r) => !isChoreographedRhythm(r.id) && (r.id !== "flyout" || kind === "icon")).map((r) => ({ id: r.id, label: r.label }))
  ];
}
var SAMPLES = 32;
function pchip(pts) {
  const n4 = pts.length;
  const h = [];
  const d = [];
  for (let i = 0; i < n4 - 1; i++) {
    h.push(pts[i + 1][0] - pts[i][0]);
    d.push((pts[i + 1][1] - pts[i][1]) / h[i]);
  }
  const m = new Array(n4).fill(0);
  for (let i = 1; i < n4 - 1; i++) {
    if (d[i - 1] * d[i] <= 0) m[i] = 0;
    else {
      const w1 = 2 * h[i] + h[i - 1];
      const w2 = h[i] + 2 * h[i - 1];
      m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
    }
  }
  return (u) => {
    let i = 0;
    while (i < n4 - 2 && u > pts[i + 1][0]) i++;
    const t = (u - pts[i][0]) / h[i];
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * pts[i][1] + (t3 - 2 * t2 + t) * h[i] * m[i] + (-2 * t3 + 3 * t2) * pts[i + 1][1] + (t3 - t2) * h[i] * m[i + 1];
  };
}
var r32 = (v) => Math.round(v * 1e3) / 1e3;
function sampleStops(pts, easing) {
  if (easing === "linear") return pts.map(([t, o]) => ({ t, o }));
  const f = pchip(pts);
  const us = new Set(pts.map((p) => p[0]));
  for (let i = 0; i <= SAMPLES; i++) us.add(r32(i / SAMPLES));
  const sorted = [...us].sort((a, b) => a - b);
  return sorted.map((t) => {
    let o = Math.min(1, Math.max(0, f(t)));
    if (easing === "steps") o = Math.round(o * 3) / 3;
    return { t, o: r32(o) };
  });
}
function taillightStops(band, stagger, easing, floor) {
  const fl = r32(Math.min(0.4, Math.max(0, floor)));
  const sweepWindow = Math.min(0.38, 0.08 + Math.min(1, Math.max(0, stagger)) * 0.35);
  const start = Math.min(1, Math.max(0, band)) * sweepWindow;
  const rise = 0.1;
  const oAt = (t) => {
    if (t < start) return fl;
    if (t < start + rise) return fl + (1 - fl) * ((t - start) / rise);
    if (t < 0.52) return 1;
    if (t < 0.66) return 1 - 0.55 * Math.sin((t - 0.52) / 0.14 * Math.PI);
    if (t < 0.8) return 1;
    return 1 - (1 - fl) * ((t - 0.8) / 0.2);
  };
  const stops = [];
  for (let i = 0; i <= 20; i++) {
    const t = r32(i / 20);
    let o = oAt(t);
    if (easing === "steps") o = Math.round(o * 3) / 3;
    stops.push({ t, o: r32(Math.min(1, Math.max(0, o))) });
  }
  stops[0] = { t: 0, o: r32(oAt(0)) };
  stops[stops.length - 1] = { t: 1, o: r32(oAt(1)) };
  return stops;
}
var EASING_CSS = {
  smooth: "linear",
  linear: "linear",
  steps: "step-end"
};
var DIRECTIONS = [
  { id: "right", label: "Right" },
  { id: "left", label: "Left" },
  { id: "down", label: "Down" },
  { id: "up", label: "Up" },
  { id: "diagonal", label: "Diagonal" },
  { id: "outward", label: "Outward" },
  { id: "inward", label: "Inward" },
  { id: "cw", label: "Clockwise" },
  { id: "ccw", label: "Counter-clockwise" }
];
function meterLevel(u, variant) {
  const t = (u % 1 + 1) % 1;
  const pulse3 = (center, width, height) => {
    let d = Math.abs(t - center);
    if (d > 0.5) d = 1 - d;
    const x = d / width;
    if (x >= 1) return 0;
    return height * (0.5 + 0.5 * Math.cos(Math.PI * x));
  };
  const floor = 0.06;
  const v = variant & 1;
  const raw = v === 0 ? Math.max(pulse3(0.18, 0.16, 0.94), pulse3(0.55, 0.14, 0.55), pulse3(0.82, 0.12, 0.78)) : Math.max(pulse3(0.08, 0.13, 0.62), pulse3(0.38, 0.15, 0.95), pulse3(0.72, 0.13, 0.48));
  return floor + (1 - floor) * raw;
}
function meterBrightness(u, bottom, top, variant) {
  const L2 = meterLevel(u, variant);
  const span = Math.max(1e-6, top - bottom);
  return Math.min(1, Math.max(0, (L2 - bottom) / span));
}
function meterStops(bottom, top, variant, easing, floor) {
  const us = [];
  for (let i = 0; i <= SAMPLES; i++) us.push(r32(i / SAMPLES));
  let stops = us.map((t) => {
    let o = meterBrightness(t, bottom, top, variant);
    if (easing === "steps") o = Math.round(o * 3) / 3;
    return { t, o: r32(o) };
  });
  if (easing === "linear") {
  }
  const out = stops.map((s) => ({ t: s.t, o: r32(floor + (1 - floor) * s.o) }));
  if (out.length) out[out.length - 1] = { t: 1, o: out[0].o };
  return out;
}
function cssEaseInOut(t) {
  const x = Math.min(1, Math.max(0, t));
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  let u = x;
  for (let i = 0; i < 8; i++) {
    const mt2 = 1 - u;
    const Xu = 3 * mt2 * mt2 * u * 0.42 + 3 * mt2 * u * u * 0.58 + u * u * u;
    const dXu = 3 * mt2 * mt2 * 0.42 + 6 * mt2 * u * (0.58 - 0.42) + 3 * u * u * (1 - 0.58);
    if (Math.abs(dXu) < 1e-6) break;
    u = Math.min(1, Math.max(0, u - (Xu - x) / dXu));
  }
  const mt = 1 - u;
  return 3 * mt * u * u * 1 + u * u * u;
}
function barwaveOrigin(direction) {
  if (direction === "up") return "bottom";
  if (direction === "down") return "top";
  return "center";
}
function barwaveLevel(u, easing) {
  const t = (u % 1 + 1) % 1;
  const rising = t < 0.5;
  const s = rising ? t / 0.5 : (t - 0.5) / 0.5;
  let e = s;
  if (easing === "smooth") e = cssEaseInOut(s);
  else if (easing === "steps") e = Math.round(s * 3) / 3;
  return rising ? 0.3 + 0.7 * e : 1 - 0.7 * e;
}
function barwaveBrightness(u, bottom, top, origin, easing) {
  const L2 = barwaveLevel(u, easing);
  const span = Math.max(1e-6, top - bottom);
  const lo = origin === "bottom" ? 0 : origin === "top" ? 1 - L2 : 0.5 - L2 / 2;
  const hi = origin === "bottom" ? L2 : origin === "top" ? 1 : 0.5 + L2 / 2;
  const overlap = Math.max(0, Math.min(top, hi) - Math.max(bottom, lo));
  return Math.min(1, Math.max(0, overlap / span));
}
function barwaveStops(bottom, top, origin, easing, floor) {
  const us = [];
  for (let i = 0; i <= SAMPLES; i++) us.push(r32(i / SAMPLES));
  const stops = us.map((t) => {
    let o = barwaveBrightness(t, bottom, top, origin, easing);
    if (easing === "steps") o = Math.round(o * 3) / 3;
    return { t, o: r32(o) };
  });
  const out = stops.map((s) => ({ t: s.t, o: r32(floor + (1 - floor) * s.o) }));
  if (out.length) out[out.length - 1] = { t: 1, o: out[0].o };
  return out;
}
function easeUnit(t, easing) {
  const x = Math.min(1, Math.max(0, t));
  if (easing === "linear") return x;
  if (easing === "steps") return Math.round(x * 3) / 3;
  return x * x * (3 - 2 * x);
}
function flyoutOffset(u, travel, easing) {
  const t = (u % 1 + 1) % 1;
  if (t < FLYOUT_ENTER) return Math.round(-travel + easeUnit(t / FLYOUT_ENTER, easing) * travel);
  if (t < FLYOUT_ENTER + FLYOUT_HOLD) return 0;
  return Math.round(easeUnit((t - FLYOUT_ENTER - FLYOUT_HOLD) / FLYOUT_EXIT, easing) * travel);
}
function flyoutShift(direction, offset) {
  switch (direction) {
    case "left":
      return { dx: -offset, dy: 0 };
    case "down":
      return { dx: 0, dy: offset };
    case "up":
      return { dx: 0, dy: -offset };
    default:
      return { dx: offset, dy: 0 };
  }
}
var FLYOUT_HOLD_U = FLYOUT_ENTER + FLYOUT_HOLD / 2;
function flyoutStops(occupied, travel, easing, floor) {
  const times = /* @__PURE__ */ new Set([0, 1, FLYOUT_ENTER, r32(FLYOUT_ENTER + FLYOUT_HOLD)]);
  for (let i = 0; i <= 160; i++) times.add(r32(i / 160));
  const samples = [...times].sort((a, b) => a - b).map((t) => ({ t, on: occupied(flyoutOffset(t, travel, easing)) }));
  const raw = [];
  for (let i = 0; i < samples.length; i++) {
    const s = samples[i];
    const prev = samples[i - 1];
    if (!prev || prev.on !== s.on) {
      if (prev && s.t - prev.t > 8e-4) raw.push({ t: r32(Math.max(0, s.t - 1e-3)), o: prev.on ? 1 : 0 });
      raw.push({ t: s.t, o: s.on ? 1 : 0 });
    }
  }
  if (!raw.length || raw[0].t !== 0) raw.unshift({ t: 0, o: 0 });
  if (raw[raw.length - 1].t !== 1) raw.push({ t: 1, o: samples[samples.length - 1]?.on ? 1 : 0 });
  raw[0] = { t: 0, o: 0 };
  raw[raw.length - 1] = { t: 1, o: 0 };
  void floor;
  return raw.map((s) => ({ t: s.t, o: s.o ? 1 : 0 }));
}
var pulse2 = (t, peak, attack, decay) => {
  if (t <= peak - attack || t >= peak + decay) return 0;
  if (t < peak) return (t - (peak - attack)) / Math.max(1e-6, attack);
  const u = (t - peak) / Math.max(1e-6, decay);
  return (1 - u) * (1 - u);
};
function fireworksStops(r, rMax, rc, role, easing) {
  const oAt = (t) => {
    let o = 0;
    if (role === "center") return pulse2(t, 0.07, 0.05, 0.16);
    if (rc <= 1.2) {
      if (role === "cardinal") o = Math.max(o, pulse2(t, 0.16, 0.05, 0.12));
      if (role === "diagonal") o = Math.max(o, pulse2(t, 0.24, 0.05, 0.12));
      o = Math.max(o, pulse2(t, 0.32, 0.04, 0.1));
    }
    const u = rMax <= 1 ? 0 : Math.min(1, Math.max(0, (r - 1) / Math.max(1e-6, rMax - 1)));
    const peak = 0.36 + 0.34 * u;
    const decay = 0.18 + 0.08 * u;
    o = Math.max(o, pulse2(t, peak, 0.06, decay));
    return Math.min(1, o);
  };
  const n4 = 80;
  const stops = [];
  for (let i = 0; i <= n4; i++) {
    const t = r32(i / n4);
    let o = oAt(t);
    if (easing === "steps") o = Math.round(o * 3) / 3;
    stops.push({ t, o: r32(o) });
  }
  stops[0] = { t: 0, o: 0 };
  stops[stops.length - 1] = { t: 1, o: 0 };
  return stops;
}

// ../app/src/lib/pixel/model.ts
var round = (n4, d = 2) => {
  const f = 10 ** d;
  return Math.round(n4 * f) / f;
};
var hex = (c) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(c.trim());
  if (!m) return [255, 255, 255];
  const v = parseInt(m[1], 16);
  return [v >> 16 & 255, v >> 8 & 255, v & 255];
};
var mixHex = (a, b, t) => {
  const A = hex(a);
  const B = hex(b);
  const m = A.map((v, i) => Math.round(v + (B[i] - v) * t));
  return "#" + m.map((v) => v.toString(16).padStart(2, "0")).join("");
};
function paletteAt(colors, t) {
  if (colors.length === 1) return colors[0];
  const x = Math.min(1, Math.max(0, t)) * (colors.length - 1);
  const i = Math.min(colors.length - 2, Math.floor(x));
  return mixHex(colors[i], colors[i + 1], x - i);
}
function floorStops(stops, floor) {
  return stops.map((s) => ({ t: s.t, o: round(floor + (1 - floor) * s.o, 3) }));
}
var glowAmount = (cfg) => cfg.glowOn ? cfg.glow : 0;
function denseRank(vals, tol) {
  const idx = vals.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v);
  const rank = new Array(vals.length).fill(0);
  let level = -1;
  let anchor = -Infinity;
  for (const e of idx) {
    if (e.v - anchor > tol) {
      level++;
      anchor = e.v;
    }
    rank[e.i] = level;
  }
  return { rank, levels: level + 1 };
}
function buildModel(cfg) {
  const { cols, rows } = cfg;
  const cell = cfg.dotSize + cfg.gap;
  const inset = cfg.gap / 2;
  const reach = cfg.glow * cfg.dotSize * 1.15;
  const padCells = Math.max(cfg.padding, Math.ceil(reach / cell * 2) / 2);
  const cellsX = cols + padCells * 2;
  const cellsY = rows + padCells * 2;
  const padPx = padCells * cell;
  const viewW = round(cellsX * cell);
  const viewH = round(cellsY * cell);
  const mask = buildMask(cfg);
  const all = [];
  const litCells = [];
  for (let gy = 0; gy < rows; gy++) {
    for (let gx = 0; gx < cols; gx++) {
      const x = round(padPx + gx * cell + inset, 3);
      const y = round(padPx + gy * cell + inset, 3);
      all.push({ x, y });
      if (mask[gy * cols + gx]) litCells.push({ cx: gx + 0.5, cy: gy + 0.5, gx, gy, x, y });
    }
  }
  const flyout = cfg.rhythm === "flyout";
  const flyoutTravel = flyout && (cfg.direction === "up" || cfg.direction === "down") ? rows : cols;
  if (flyout) {
    const ever = [];
    for (const c of all.map((cell2, i) => {
      const gx = i % cols;
      const gy = Math.floor(i / cols);
      return { cx: gx + 0.5, cy: gy + 0.5, gx, gy, x: cell2.x, y: cell2.y };
    })) {
      let hit = false;
      for (let off2 = -flyoutTravel; off2 <= flyoutTravel && !hit; off2++) {
        const { dx, dy } = flyoutShift(cfg.direction, off2);
        const sx = c.gx - dx;
        const sy = c.gy - dy;
        if (sx >= 0 && sy >= 0 && sx < cols && sy < rows && mask[sy * cols + sx]) hit = true;
      }
      if (hit) ever.push(c);
    }
    litCells.length = 0;
    litCells.push(...ever);
  }
  const mx = cols / 2;
  const my = rows / 2;
  const angle = (c) => {
    const a = Math.atan2(c.cx - mx, -(c.cy - my));
    return (a < 0 ? a + Math.PI * 2 : a) / (Math.PI * 2);
  };
  const scalar = (c) => {
    switch (cfg.direction) {
      case "right":
        return c.cx;
      case "left":
        return -c.cx;
      case "down":
        return c.cy;
      case "up":
        return -c.cy;
      case "diagonal":
        return c.cx + c.cy;
      case "outward":
        return Math.hypot(c.cx - mx, c.cy - my);
      case "inward":
        return -Math.hypot(c.cx - mx, c.cy - my);
      case "cw":
        return angle(c);
      case "ccw":
        return 1 - angle(c);
    }
  };
  const rectangularPerimeterOrder = (cells) => {
    if (cells.length < 4) return null;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const c of cells) {
      if (c.gx < minX) minX = c.gx;
      if (c.gx > maxX) maxX = c.gx;
      if (c.gy < minY) minY = c.gy;
      if (c.gy > maxY) maxY = c.gy;
    }
    if (maxX - minX < 1 || maxY - minY < 1) return null;
    for (const c of cells) {
      if (c.gx !== minX && c.gx !== maxX && c.gy !== minY && c.gy !== maxY) return null;
    }
    const path = [];
    for (let x = minX; x < maxX; x++) path.push(`${x},${minY}`);
    for (let y = minY; y < maxY; y++) path.push(`${maxX},${y}`);
    for (let x = maxX; x > minX; x--) path.push(`${x},${maxY}`);
    for (let y = maxY; y > minY; y--) path.push(`${minX},${y}`);
    const index = new Map(path.map((k, i) => [k, i]));
    const order2 = [];
    for (const c of cells) {
      const i = index.get(`${c.gx},${c.gy}`);
      if (i == null) return null;
      order2.push(i);
    }
    return order2;
  };
  let raw = litCells.map(() => 0);
  let phases = litCells.map(() => 0);
  const angular = cfg.direction === "cw" || cfg.direction === "ccw";
  if (litCells.length) {
    if (cfg.rhythm === "typewriter" && !angular && !["diagonal", "outward", "inward"].includes(cfg.direction)) {
      const order2 = litCells.map((c, i) => ({ i, c }));
      const rowMajor = cfg.direction === "right" || cfg.direction === "left";
      order2.sort((a, b) => rowMajor ? a.c.cy - b.c.cy || a.c.cx - b.c.cx : a.c.cx - b.c.cx || a.c.cy - b.c.cy);
      if (cfg.direction === "left" || cfg.direction === "up") order2.reverse();
      order2.forEach((o, rank) => raw[o.i] = rank / Math.max(1, order2.length));
      phases = raw.map((r) => r * 0.9 * cfg.stagger);
    } else if (cfg.rhythm === "sparkle") {
      raw = litCells.map((c) => hash(cfg.seed, c.gx, c.gy));
      phases = raw.map((r) => r * cfg.stagger);
    } else if (cfg.rhythm === "meter") {
      const colsSeen = [];
      litCells.forEach((c) => {
        if (!colsSeen.includes(c.gx)) colsSeen.push(c.gx);
      });
      raw = litCells.map((c) => colsSeen.length <= 1 ? 0 : colsSeen.indexOf(c.gx) / (colsSeen.length - 1));
      phases = litCells.map((c) => hash(cfg.seed, c.gx, 3));
    } else if (cfg.rhythm === "barwave") {
      const colsSeen = [];
      litCells.forEach((c) => {
        if (!colsSeen.includes(c.gx)) colsSeen.push(c.gx);
      });
      const n4 = Math.max(1, colsSeen.length);
      const rev = cfg.direction === "left" || cfg.direction === "ccw" || cfg.direction === "inward";
      raw = litCells.map((c) => {
        const i = colsSeen.indexOf(c.gx);
        const k = rev ? n4 - 1 - i : i;
        return k / n4;
      });
      phases = raw.map((r) => r * cfg.stagger);
    } else {
      const peri = angular ? rectangularPerimeterOrder(litCells) : null;
      if (peri) {
        const max = Math.max(...peri);
        const ordered = cfg.direction === "ccw" ? peri.map((r) => max - r) : peri;
        const { rank, levels } = denseRank(ordered, 0.5);
        raw = rank.map((r) => r / Math.max(1, levels));
        phases = raw.map((r) => r * cfg.stagger);
      } else {
        const vals = litCells.map(scalar);
        const { rank, levels } = denseRank(vals, angular ? 0.012 : 1e-6);
        raw = rank.map((r) => angular ? r / Math.max(1, levels) : levels <= 1 ? 0 : r / (levels - 1));
        phases = raw.map((r) => r * cfg.stagger);
      }
    }
    if (cfg.art === "helix") {
      raw = litCells.map((c) => {
        const along = rows <= 1 ? 0 : c.gy / Math.max(1, rows - 1);
        const strand = c.cx < cols / 2 ? 0 : 0.5;
        return (along + strand) % 1;
      });
      phases = raw.map((r) => r * cfg.stagger);
    }
    if (cfg.rhythm === "fireworks" || cfg.rhythm === "pond") {
      const mx2 = (cols - 1) / 2;
      const my2 = (rows - 1) / 2;
      const radii = litCells.map((c) => Math.hypot(c.gx - mx2, c.gy - my2));
      const rMax = Math.max(1e-6, ...radii);
      raw = radii.map((r) => r / rMax);
      phases = raw.map(() => 0);
    }
    if (cfg.rhythm === "none") phases = phases.map(() => 0);
  }
  const palette = cfg.colors.length ? cfg.colors : ["#ffffff"];
  const curves = [];
  const curveKeys = /* @__PURE__ */ new Map();
  const curveAt = (bottom, top, variant) => {
    const key = `${variant}|${bottom}|${top}`;
    let i = curveKeys.get(key);
    if (i == null) {
      i = curves.length;
      curveKeys.set(key, i);
      curves.push(meterStops(bottom, top, variant, cfg.easing, cfg.floor));
    }
    return i;
  };
  const fwMx = (cols - 1) / 2;
  const fwMy = (rows - 1) / 2;
  const fwRMax = litCells.reduce((m, c) => Math.max(m, Math.hypot(c.gx - fwMx, c.gy - fwMy)), 0);
  const lit = litCells.map((c, i) => {
    const d = { x: c.x, y: c.y, p: round((phases[i] % 1 + 1) % 1, 3), m: 1 };
    if (cfg.rhythm === "sparkle") d.m = 1;
    if (cfg.rhythm === "meter") {
      d.m = 1;
      d.p = round(hash(cfg.seed, c.gx, 3), 3);
      const variant = hash(cfg.seed + 9, c.gx, 2) < 0.5 ? 0 : 1;
      const bottom = (rows - 1 - c.gy) / rows;
      const top = (rows - c.gy) / rows;
      d.ci = curveAt(bottom, top, variant);
    }
    if (cfg.rhythm === "barwave") {
      d.m = 1;
      d.p = round((phases[i] % 1 + 1) % 1, 3);
      const bottom = (rows - 1 - c.gy) / rows;
      const top = (rows - c.gy) / rows;
      const origin = barwaveOrigin(cfg.direction);
      const key = `bw|${origin}|${bottom}|${top}`;
      let ci = curveKeys.get(key);
      if (ci == null) {
        ci = curves.length;
        curveKeys.set(key, ci);
        curves.push(barwaveStops(bottom, top, origin, cfg.easing, cfg.floor));
      }
      d.ci = ci;
    }
    if (cfg.rhythm === "taillight") {
      d.m = 1;
      d.p = 0;
      const nBands = 8;
      const band = Math.round(Math.min(1, Math.max(0, raw[i] ?? 0)) * (nBands - 1));
      const key = `tl|${band}|${round(cfg.stagger, 3)}|${round(cfg.floor, 3)}|${cfg.easing}`;
      let ci = curveKeys.get(key);
      if (ci == null) {
        ci = curves.length;
        curveKeys.set(key, ci);
        curves.push(taillightStops(band / Math.max(1, nBands - 1), cfg.stagger, cfg.easing, cfg.floor));
      }
      d.ci = ci;
    }
    if (cfg.art === "arcs" && !flyout && cfg.rhythm !== "meter" && cfg.rhythm !== "barwave" && cfg.rhythm !== "taillight" && cfg.rhythm !== "none") {
      const mx2 = (cols - 1) / 2;
      const my2 = (rows - 1) / 2;
      if (Math.hypot(c.gx - mx2, c.gy - my2) < 0.85) {
        d.m = 1;
        d.p = 0;
        const key = "hold1";
        let hi = curveKeys.get(key);
        if (hi == null) {
          hi = curves.length;
          curveKeys.set(key, hi);
          curves.push([{ t: 0, o: 1 }, { t: 1, o: 1 }]);
        }
        d.ci = hi;
      }
    }
    if (flyout) {
      d.m = 1;
      d.p = 0;
      const occupied = (offset) => {
        const { dx, dy } = flyoutShift(cfg.direction, offset);
        const sx = c.gx - dx;
        const sy = c.gy - dy;
        return sx >= 0 && sy >= 0 && sx < cols && sy < rows && !!mask[sy * cols + sx];
      };
      let sig = "";
      for (let off2 = -flyoutTravel; off2 <= flyoutTravel; off2++) sig += occupied(off2) ? "1" : "0";
      const key = `fly|${sig}`;
      let i2 = curveKeys.get(key);
      if (i2 == null) {
        i2 = curves.length;
        curveKeys.set(key, i2);
        curves.push(flyoutStops(occupied, flyoutTravel, cfg.easing, cfg.floor));
      }
      d.ci = i2;
    }
    if (cfg.rhythm === "fireworks") {
      d.m = 1;
      d.p = 0;
      const dx = c.gx - fwMx;
      const dy = c.gy - fwMy;
      const r = Math.hypot(dx, dy);
      const ax = Math.abs(dx);
      const ay = Math.abs(dy);
      const rc = Math.max(ax, ay);
      const role = r < 0.85 ? "center" : Math.min(ax, ay) <= 0.51 ? "cardinal" : "diagonal";
      const key = `fw|${role}|${r.toFixed(3)}`;
      let fi = curveKeys.get(key);
      if (fi == null) {
        fi = curves.length;
        curveKeys.set(key, fi);
        curves.push(fireworksStops(r, fwRMax, rc, role, cfg.easing));
      }
      d.ci = fi;
    }
    if (cfg.rhythm === "pond") {
      const mx2 = (cols - 1) / 2;
      const my2 = (rows - 1) / 2;
      const r = Math.hypot(c.gx - mx2, c.gy - my2);
      const onDrop = Math.abs(c.gx - mx2) < 0.51 && c.gy <= my2 + 0.51;
      const key = `pond|${r.toFixed(3)}|${onDrop ? c.gy : ""}`;
      let fi = curveKeys.get(key);
      if (fi == null) {
        fi = curves.length;
        curveKeys.set(key, fi);
        curves.push(pondStops(r, fwRMax || Math.max(mx2, my2), onDrop ? c.gy : null, my2, cfg.easing));
      }
      d.ci = fi;
      d.p = 0;
      d.m = 1;
    }
    if (palette.length > 1 && !isColorLocked(cfg)) {
      const gridT = (c.cx / cols + c.cy / rows) / 2;
      if (cfg.colorMap === "scatter") d.fill = palette[Math.min(palette.length - 1, Math.floor(hash(cfg.seed + 23, c.gx, c.gy) * palette.length))];
      else if (cfg.rhythm === "pond" || cfg.rhythm === "fireworks") d.fill = paletteAt(palette, raw[i]);
      else if (cfg.colorMap === "grid" || cfg.rhythm === "none") d.fill = paletteAt(palette, gridT);
      else d.fill = paletteAt(palette, raw[i]);
    }
    return d;
  });
  const special = isPacman(cfg) ? pacmanDots(cfg, cfg.easing) : isUsFlag(cfg) ? usflagDots(cfg, cfg.easing) : isFlame(cfg) ? flameDots(cfg, cfg.easing) : isRocket(cfg) ? rocketDots(cfg, cfg.easing) : isGlobe(cfg) ? globeDots(cfg, cfg.easing) : null;
  if (special) {
    const cellAt = (gx, gy) => {
      const x = round(padPx + gx * cell + inset, 3);
      const y = round(padPx + gy * cell + inset, 3);
      return { x, y };
    };
    const built = special;
    curves.length = 0;
    const keys = /* @__PURE__ */ new Map();
    const next = [];
    for (const d of built) {
      const sig = d.stops.map((st) => `${st.t}:${st.o}`).join("|") + `|${d.overlay ? 1 : 0}`;
      let ci = keys.get(sig);
      if (ci == null) {
        ci = curves.length;
        keys.set(sig, ci);
        curves.push(d.stops);
      }
      const pos = cellAt(d.gx, d.gy);
      next.push({ x: pos.x, y: pos.y, p: d.p ?? 0, m: 1, fill: d.fill, ci, overlay: d.overlay || void 0 });
    }
    lit.length = 0;
    lit.push(...next);
  }
  const order = /* @__PURE__ */ new Map();
  lit.forEach((d) => {
    const k = `${d.p}|${d.m}|${d.fill ?? ""}|${d.ci ?? ""}`;
    if (!order.has(k)) order.set(k, order.size);
  });
  lit.sort((a, b) => order.get(`${a.p}|${a.m}|${a.fill ?? ""}|${a.ci ?? ""}`) - order.get(`${b.p}|${b.m}|${b.fill ?? ""}|${b.ci ?? ""}`));
  const def = RHYTHM_BY_ID[cfg.rhythm];
  const stops = cfg.rhythm === "meter" || cfg.rhythm === "barwave" || cfg.rhythm === "taillight" || flyout || cfg.rhythm === "fireworks" || isPacman(cfg) || isPond(cfg) || isUsFlag(cfg) || isFlame(cfg) || isRocket(cfg) || isGlobe(cfg) ? curves[0] ?? [] : def ? floorStops(sampleStops(def.pts, cfg.easing), cfg.floor) : [];
  const cornerR = cfg.dotShape === "rounded" ? round(cfg.dotSize * 0.28) : 0;
  const litKey = new Set(lit.map((d) => `${d.x},${d.y}`));
  const off = (isUsFlag(cfg) || isRocket(cfg) || isFlame(cfg)) && cfg.showOff ? all : all.filter((c) => !litKey.has(`${c.x},${c.y}`));
  return { viewW, viewH, cell, padPx, inset, cellsX, cellsY, dotSize: cfg.dotSize, cornerR, lit, all, off, stops, curves, cfg };
}
function patternTilePhase(cfg, gx, gy) {
  const cols = Math.max(1, cfg.cols);
  const rows = Math.max(1, cfg.rows);
  const wrapDelta = (i, n4) => {
    let d = (i % n4 + n4) % n4;
    if (d > n4 / 2) d -= n4;
    return d;
  };
  let u = 0;
  switch (cfg.direction) {
    case "right":
      u = gx / cols;
      break;
    case "left":
      u = -gx / cols;
      break;
    case "down":
      u = gy / rows;
      break;
    case "up":
      u = -gy / rows;
      break;
    case "diagonal":
      u = gx / cols + gy / rows;
      break;
    case "outward":
    case "inward": {
      const cx = (cols - 1) / 2;
      const cy = (rows - 1) / 2;
      const dx = wrapDelta(gx - cx, cols);
      const dy = wrapDelta(gy - cy, rows);
      const max = Math.hypot(cols / 2, rows / 2) || 1;
      u = Math.hypot(dx, dy) / max;
      if (cfg.direction === "inward") u = -u;
      break;
    }
    default:
      u = gx / cols + gy / rows;
  }
  return u * cfg.stagger;
}
function tileGridMetrics(cfg, tilePxW, destW, destH) {
  const m = buildModel(cfg);
  const cellPx = Math.max(1, Math.round(m.cell * (tilePxW / m.viewW)));
  const scale = cellPx / m.cell;
  const reach = cfg.glow * cfg.dotSize * 1.15;
  const overscan = Math.max(1, Math.ceil(reach / m.cell));
  const nX = Math.ceil(Math.max(1, destW) / cellPx) + overscan;
  const nY = Math.ceil(Math.max(1, destH) / cellPx) + overscan;
  return {
    cellPx,
    scale,
    overscan,
    nX,
    nY,
    periodX: cellPx * cfg.cols,
    periodY: cellPx * cfg.rows,
    cell: m.cell,
    inset: m.inset,
    padPx: m.padPx,
    viewW: m.viewW,
    viewH: m.viewH
  };
}

// ../app/src/lib/pixel/svg.ts
var n = (v) => String(round(v, 2));
function configId(cfg) {
  const s = JSON.stringify(cfg);
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = (h << 5) + h + s.charCodeAt(i) | 0;
  return "pxl-" + (h >>> 0).toString(36);
}
function dotPathD(m, pts) {
  const s = m.dotSize;
  const r = s / 2;
  const parts = [];
  for (const p of pts) {
    switch (m.cfg.dotShape) {
      case "square":
        parts.push(`M${n(p.x)} ${n(p.y)}h${n(s)}v${n(s)}h${n(-s)}z`);
        break;
      case "rounded": {
        const c = m.cornerR;
        const l = s - 2 * c;
        parts.push(`M${n(p.x + c)} ${n(p.y)}h${n(l)}a${n(c)} ${n(c)} 0 0 1 ${n(c)} ${n(c)}v${n(l)}a${n(c)} ${n(c)} 0 0 1 ${n(-c)} ${n(c)}h${n(-l)}a${n(c)} ${n(c)} 0 0 1 ${n(-c)} ${n(-c)}v${n(-l)}a${n(c)} ${n(c)} 0 0 1 ${n(c)} ${n(-c)}z`);
        break;
      }
      case "round":
        parts.push(`M${n(p.x)} ${n(p.y + r)}a${n(r)} ${n(r)} 0 1 0 ${n(s)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-s)} 0z`);
        break;
      case "diamond":
        parts.push(`M${n(p.x + r)} ${n(p.y)}L${n(p.x + s)} ${n(p.y + r)}L${n(p.x + r)} ${n(p.y + s)}L${n(p.x)} ${n(p.y + r)}z`);
        break;
    }
  }
  return parts.join("");
}
function dotElement(m, d, animated) {
  const s = m.dotSize;
  const r = s / 2;
  const style = animated ? ` class="d" style="--p:${d.p ?? 0}${d.m && d.m !== 1 ? `;--m:${d.m}` : ""}"` : "";
  const fill = d.fill ? ` fill="${d.fill}"` : "";
  switch (m.cfg.dotShape) {
    case "square":
      return `<rect x="${n(d.x)}" y="${n(d.y)}" width="${n(s)}" height="${n(s)}"${fill}${style}/>`;
    case "rounded":
      return `<rect x="${n(d.x)}" y="${n(d.y)}" width="${n(s)}" height="${n(s)}" rx="${n(m.cornerR)}"${fill}${style}/>`;
    case "round":
      return `<circle cx="${n(d.x + r)}" cy="${n(d.y + r)}" r="${n(r)}"${fill}${style}/>`;
    case "diamond":
      return `<polygon points="${n(d.x + r)},${n(d.y)} ${n(d.x + s)},${n(d.y + r)} ${n(d.x + r)},${n(d.y + s)} ${n(d.x)},${n(d.y + r)}"${fill}${style}/>`;
  }
}
var lift = (o, floor) => floor >= 1 ? 0 : Math.max(0, Math.min(1, (o - floor) / (1 - floor)));
var pct = (v) => `${round(v * 100, 1)}%`;
var glowRadius = (cfg) => glowAmount(cfg) * cfg.dotSize * 0.45;
var glowPeak = (cfg) => Math.min(1, 0.45 + glowAmount(cfg) * 0.5);
function keyframesCssFromStops(m, stops, name) {
  const glow = glowAmount(m.cfg) > 0;
  const R = n(glowRadius(m.cfg));
  const frames = stops.map((s) => {
    const g = glow ? `;filter:drop-shadow(0 0 ${R}px color-mix(in srgb,var(--on) ${pct(lift(s.o, m.cfg.floor) * glowPeak(m.cfg))},transparent))` : "";
    return `${n(s.t * 100)}%{fill:color-mix(in srgb,var(--on) ${pct(s.o)},var(--off))${g}}`;
  }).join("");
  return `@keyframes ${name}{${frames}}`;
}
function keyframesCss(m, name) {
  return keyframesCssFromStops(m, m.stops, name);
}
function litGroups(m) {
  const by = /* @__PURE__ */ new Map();
  for (const d of m.lit) {
    const k = `${d.p}|${d.m}|${d.fill ?? ""}|${d.ci ?? ""}|${d.overlay ? 1 : 0}`;
    let g = by.get(k);
    if (!g) by.set(k, g = { p: d.p, m: d.m, fill: d.fill, ci: d.ci, overlay: d.overlay, dots: [] });
    g.dots.push(d);
  }
  return [...by.values()];
}
var groupStyle = (g, id) => {
  let s = `--p:${g.p}`;
  if (g.m !== 1) s += `;--m:${g.m}`;
  if (g.fill) s += `;--on:${g.fill}`;
  if (g.overlay) s += `;--off:transparent`;
  if (id && g.ci != null) s += `;--k:${id}-k${g.ci}`;
  return s;
};
function opacityAtTime(stops, u) {
  u -= Math.floor(u);
  if (!stops.length) return 0;
  if (u <= stops[0].t) return stops[0].o;
  for (let i = 1; i < stops.length; i++) {
    const b = stops[i];
    if (u <= b.t) {
      const a = stops[i - 1];
      const d = b.t - a.t;
      return d <= 0 ? b.o : a.o + (b.o - a.o) * ((u - a.t) / d);
    }
  }
  return stops[stops.length - 1].o;
}
function frozenLit(m, freeze) {
  const glow = glowAmount(m.cfg) > 0;
  const R = n(glowRadius(m.cfg));
  const peak = glowPeak(m.cfg);
  const out = [];
  for (const d of m.lit) {
    const stops = d.ci != null && m.curves[d.ci] ? m.curves[d.ci] : m.stops;
    const o = opacityAtTime(stops, freeze - (d.p ?? 0));
    if (o <= 1e-3 && d.overlay) continue;
    const on = d.fill ?? (m.cfg.colors[0] ?? "#ffffff");
    const offMix = d.overlay || !m.cfg.showOff ? "transparent" : m.cfg.offOpacity < 1 ? `color-mix(in srgb,${m.cfg.colorOff} ${pct(m.cfg.offOpacity)},transparent)` : m.cfg.colorOff;
    const fill = `color-mix(in srgb,${on} ${pct(o)},${offMix})`;
    let el = dotElement(m, { x: d.x, y: d.y, fill }, false);
    if (glow && lift(o, m.cfg.floor) > 0.01) {
      const filter = `filter:drop-shadow(0 0 ${R}px color-mix(in srgb,${on} ${pct(lift(o, m.cfg.floor) * peak)},transparent))`;
      el = el.replace(/\/>$/, ` style="${filter}"/>`);
    }
    out.push(el);
  }
  return out;
}
function svgParts(cfg, opts = {}, model) {
  const m = model ?? buildModel(cfg);
  const id = opts.id ?? configId(cfg);
  const animated = cfg.rhythm !== "none";
  const dur = `${n(cfg.duration)}s`;
  const css = [];
  const primary = cfg.colors[0] ?? "#ffffff";
  const on = opts.themeVars ? `var(--pixel-on,${primary})` : primary;
  const off = opts.themeVars ? `var(--pixel-off,${cfg.colorOff})` : cfg.colorOff;
  const offMix = !cfg.showOff ? "transparent" : cfg.offOpacity < 1 ? `color-mix(in srgb,${off} ${pct(cfg.offOpacity)},transparent)` : off;
  css.push(`.${id}{--dur:${opts.themeVars ? `var(--pixel-duration,${dur})` : dur};--on:${on};--off:${offMix};overflow:visible}`);
  const frozen = animated && typeof opts.freeze === "number";
  if (animated && !frozen) {
    const ease = cfg.rhythm === "flyout" ? "step-end" : EASING_CSS[cfg.easing];
    css.push(`.${id} .d{fill:var(--on);animation:var(--k,${id}-k0) var(--dur) ${ease} infinite;animation-duration:calc(var(--dur)*var(--m,1));animation-delay:calc((var(--p) - 1)*var(--dur)*var(--m,1))}`);
    if (m.curves.length) m.curves.forEach((stops, i) => css.push(keyframesCssFromStops(m, stops, `${id}-k${i}`)));
    else css.push(keyframesCssFromStops(m, m.stops, `${id}-k0`));
    if (opts.reducedMotion) css.push(`@media (prefers-reduced-motion:reduce){.${id} .d{animation:none}}`);
  } else if (!frozen) {
    css.push(`.${id} .on{fill:var(--on)${glowAmount(cfg) > 0 ? `;filter:drop-shadow(0 0 ${n(glowRadius(cfg))}px color-mix(in srgb,var(--on) ${pct(glowPeak(cfg))},transparent))` : ""}}`);
  } else {
    css.push(`.${id} .on{fill:var(--on)}`);
  }
  const bgRect = cfg.bg ? `<rect width="${n(m.viewW)}" height="${n(m.viewH)}" rx="${n(cfg.bgRadius * m.cell)}" fill="${cfg.colorBg}"/>` : "";
  const offOpen = cfg.showOff && m.off.length ? `<g class="off" fill="${off}"${cfg.offOpacity < 1 ? ` fill-opacity="${n(cfg.offOpacity)}"` : ""}>` : "";
  const offCells = offOpen ? m.off.map((d) => dotElement(m, d, false)) : [];
  const lit = animated && !frozen ? litGroups(m).map((g) => `<g class="d" style="${groupStyle(g, id)}">${g.dots.map((d) => dotElement(m, { x: d.x, y: d.y }, false)).join("")}</g>`) : frozen ? frozenLit(m, opts.freeze) : m.lit.map((d) => dotElement(m, d, false));
  const litOpen = animated && !frozen ? "" : `<g class="on">`;
  return { id, css: css.join("\n"), viewBox: `0 0 ${n(m.viewW)} ${n(m.viewH)}`, bgRect, offOpen, offCells, litOpen, lit, model: m };
}
function renderSvg(cfg, opts = {}, model) {
  const p = svgParts(cfg, opts, model);
  const m = p.model;
  const w = opts.size ?? 0;
  const h = w ? round(w * m.viewH / m.viewW, 2) : 0;
  const attrs = [
    opts.xmlns ? `xmlns="http://www.w3.org/2000/svg"` : "",
    `viewBox="${p.viewBox}"`,
    w ? `width="${n(w)}" height="${n(h)}"` : "",
    `fill="none"`,
    `role="img"`,
    `aria-label="${opts.title ?? "Pixel animation"}"`,
    `class="${p.id}"`
  ].filter(Boolean);
  const svg = [`<svg ${attrs.join(" ")}>`, `<style>`, p.css, `</style>`, p.bgRect, p.offOpen, ...p.offCells, p.offOpen ? `</g>` : "", p.litOpen, ...p.lit, p.litOpen ? `</g>` : ""].filter(Boolean).concat(`</svg>`).join("\n");
  return { svg, width: w, height: h, model: m };
}
var svgDataUri = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

// ../app/src/lib/pixel/export.ts
var n2 = (v) => String(round(v, 2));
var n3 = (v) => String(round(v, 3));
var pascal = (s) => {
  const w = s.replace(/[^a-zA-Z0-9]+/g, " ").trim().split(" ").filter(Boolean);
  const p = w.map((x) => x[0].toUpperCase() + x.slice(1)).join("");
  return /^[A-Za-z]/.test(p) ? p : "Pixel" + p;
};
var kebab = (s) => {
  const k = pascal(s).replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
  return k.includes("-") ? k : "pixel-" + k;
};
function exportSvg(cfg, o) {
  return renderSvg(cfg, { size: o.size, reducedMotion: o.reducedMotion, xmlns: true, title: o.name }).svg;
}
function exportReact(cfg, o, model) {
  const comp = pascal(o.name);
  const p = svgParts(cfg, { reducedMotion: o.reducedMotion }, model);
  const m = p.model;
  const animated = cfg.rhythm !== "none";
  const S = n2(m.dotSize);
  const R = n2(m.dotSize / 2);
  const row = (d) => `[${n2(d.x)}, ${n2(d.y)}${d.fill ? `, "${d.fill}"` : ""}]`;
  const data = animated ? litGroups(m).map((g) => `[${g.p}, ${g.m}, ${g.fill ? `"${g.fill}"` : "null"}, ${g.ci ?? 0}, ${g.overlay ? 1 : 0}, [${g.dots.map((d) => `[${n2(d.x)}, ${n2(d.y)}]`).join(", ")}]]`).join(",\n    ") : m.lit.map(row).join(", ");
  const offData = m.off.map((d) => `[${n2(d.x)}, ${n2(d.y)}]`).join(", ");
  const shape = (fill) => {
    const f = fill ? " fill={fill}" : "";
    switch (cfg.dotShape) {
      case "square":
        return `<rect key={i} x={x} y={y} width={${S}} height={${S}}${f} />`;
      case "rounded":
        return `<rect key={i} x={x} y={y} width={${S}} height={${S}} rx={${n2(m.cornerR)}}${f} />`;
      case "round":
        return `<circle key={i} cx={x + ${R}} cy={y + ${R}} r={${R}}${f} />`;
      default:
        return `<polygon key={i} points={\`\${x + ${R}},\${y} \${x + ${S}},\${y + ${R}} \${x + ${R}},\${y + ${S}} \${x},\${y + ${R}}\`}${f} />`;
    }
  };
  const bg = p.bgRect ? `
            ${p.bgRect}` : "";
  const offG = p.offOpen ? `
            <g className="off" fill="${cfg.colorOff}"${cfg.offOpacity < 1 ? ` fillOpacity={${n2(cfg.offOpacity)}}` : ""}>
                {OFF.map(([x, y], i) => (
                    ${shape(false)}
                ))}
            </g>` : "";
  const litJsx = animated ? `
            {GROUPS.map(([p, m, c, k, ov, ds], g) => (
                <g key={g} className="d" style={{ "--p": p, "--m": m, "--k": "${p.id}-k" + k, ...(c ? { "--on": c } : null), ...(ov ? { "--off": "transparent" } : null) } as CSSProperties}>
                    {ds.map(([x, y], i) => (
                        ${shape(false)}
                    ))}
                </g>
            ))}` : `
            <g className="on">
                {DOTS.map(([x, y, fill], i) => (
                    ${shape(true)}
                ))}
            </g>`;
  const cssBlock = `
const CSS = \`
${p.css}
\`;
`;
  const src = `import type { CSSProperties } from "react";

// One layer of cells: every cell is a single shape. Lit cells animate their fill between the off colour and the on colour.
${animated ? `// [phase, speed multiplier, on colour (null = the \`color\` prop), curve index, [[x, y], ...]] \u2014 generated with pixel-lab
const GROUPS: [number, number, string | null, number, number, [number, number][]][] = [
    ${data},
];` : `// [x, y, fill?] \u2014 generated with pixel-lab
const DOTS: [number, number, string?][] = [${data}];`}
${p.offOpen ? `// Cells that are never lit.
const OFF: [number, number][] = [${offData}];
` : ""}${cssBlock}
export interface ${comp}Props {
    /** Width in px. Height follows the grid's aspect ratio. */
    size?: number;
    /** On colour for single-colour palettes (multi-colour palettes carry their own colours). Any CSS colour, e.g. "currentColor". */
    color?: string;
    /** Seconds per loop. */
    duration?: number;
    className?: string;
    style?: CSSProperties;
    title?: string;
}

export function ${comp}({ size = ${n2(o.size)}, color = "${cfg.colors[0]}", duration = ${n2(cfg.duration)}, className, style, title = "${o.name.replace(/"/g, "")}" }: ${comp}Props) {
    return (
        <svg
            viewBox="${p.viewBox}"
            width={size}
            height={(size * ${n2(m.viewH)}) / ${n2(m.viewW)}}
            fill="none"
            role="img"
            aria-label={title}
            className={"${p.id}" + (className ? " " + className : "")}
            style={{ "--dur": \`\${duration}s\`, "--on": color, ...style } as CSSProperties}
        >
            <style>{CSS}</style>${bg}${offG}${litJsx}
        </svg>
    );
}
`;
  return src;
}
function exportHtml(cfg, o, model) {
  const tag = kebab(o.name);
  const cls = pascal(o.name);
  const { svg, model: m } = renderSvg(cfg, { reducedMotion: o.reducedMotion, themeVars: true, title: o.name }, model);
  const ratio = `${n2(m.viewH)} / ${n2(m.viewW)}`;
  return `<!-- Usage: <${tag} size="${n2(o.size)}"></${tag}>
     Optional CSS: --pixel-on, --pixel-off, --pixel-duration -->
<script>
class ${cls} extends HTMLElement {
  static get observedAttributes() { return ["size"]; }
  connectedCallback() {
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" }).innerHTML =
        \`<style>:host{display:inline-block;line-height:0}</style>${svg.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${")}\`;
    }
    this._size();
  }
  attributeChangedCallback() { this._size(); }
  _size() {
    const svg = this.shadowRoot && this.shadowRoot.querySelector("svg");
    if (!svg) return;
    const s = parseFloat(this.getAttribute("size")) || ${n2(o.size)};
    svg.setAttribute("width", s);
    svg.setAttribute("height", (s * ${ratio.split(" / ")[0]}) / ${ratio.split(" / ")[1]});
  }
}
customElements.define("${tag}", ${cls});
</script>

<${tag} size="${n2(o.size)}"></${tag}>
`;
}
var hexToSwift = (c) => {
  const mm = /^#?([0-9a-f]{6})$/i.exec(c);
  if (!mm) return "Color.white";
  const v = parseInt(mm[1], 16);
  const f = (x) => (Math.round(x / 255 * 1e3) / 1e3).toString();
  return `Color(red: ${f(v >> 16 & 255)}, green: ${f(v >> 8 & 255)}, blue: ${f(v & 255)})`;
};
var hex32 = (c) => "0x" + c.replace("#", "").toUpperCase();
function exportSwift(cfg, o, model) {
  const comp = pascal(o.name);
  const { model: m } = svgParts(cfg, {}, model);
  const animated = cfg.rhythm !== "none";
  const useCurves = animated && m.curves.length > 0;
  const dots = m.lit.map((d) => `        Dot(x: ${n2(d.x)}, y: ${n2(d.y)}, p: ${d.p}, m: ${d.m}${d.fill ? `, c: ${hex32(d.fill)}` : ""}${useCurves && d.ci != null ? `, k: ${d.ci}` : ""}${d.overlay ? ", ov: true" : ""})`).join(",\n");
  const kfLine = (s, pad) => `${pad}(t: ${n3(s.t)}, o: ${n3(s.o)})`;
  const kfs = (animated ? m.stops : [{ t: 0, o: 1 }, { t: 1, o: 1 }]).map((s) => kfLine(s, "        ")).join(",\n");
  const curvesBlock = useCurves ? m.curves.map((c) => `        [
` + c.map((s) => kfLine(s, "            ")).join(",\n") + `
        ]`).join(",\n") : "";
  const easeBody = (cfg.easing === "steps" || cfg.rhythm === "flyout") && animated ? "        return 0" : "        return x";
  const shapeFn = (() => {
    switch (cfg.dotShape) {
      case "square":
        return `Path(CGRect(x: x, y: y, width: s, height: s))`;
      case "rounded":
        return `Path(roundedRect: CGRect(x: x, y: y, width: s, height: s), cornerRadius: s * 0.28)`;
      case "round":
        return `Path(ellipseIn: CGRect(x: x, y: y, width: s, height: s))`;
      case "diamond":
        return `var p = Path()
        p.move(to: CGPoint(x: x + s / 2, y: y))
        p.addLine(to: CGPoint(x: x + s, y: y + s / 2))
        p.addLine(to: CGPoint(x: x + s / 2, y: y + s))
        p.addLine(to: CGPoint(x: x, y: y + s / 2))
        p.closeSubpath()
        return p`;
    }
  })();
  const shapeBody = cfg.dotShape === "diamond" ? `        ${shapeFn}` : `        return ${shapeFn}`;
  const glowAmt = glowAmount(cfg);
  const glow = n2(glowRadius(cfg) * 2);
  return `import SwiftUI

/// ${o.name} \u2014 animated dot-matrix view generated with pixel-lab.
/// Drop it anywhere: \`${comp}(size: ${n2(o.size)})\`
struct ${comp}: View {
    var size: CGFloat = ${n2(o.size)}
    /// On colour for single-colour palettes (multi-colour palettes carry their own colours per dot).
    var color: Color = ${hexToSwift(cfg.colors[0])}
    /// On colour as 0xRRGGBB, used to blend each cell between its off and on colour.
    var colorHex: UInt32 = ${hex32(cfg.colors[0])}
    /// Seconds per loop.
    var duration: Double = ${n2(cfg.duration)}

    @Environment(\\.accessibilityReduceMotion) private var reduceMotion

    private struct Dot {
        let x: Double, y: Double, p: Double, m: Double
        var c: UInt32? = nil
        var k: Int = 0
        var ov: Bool = false
    }

    // View-box geometry (units match the SVG export).
    private static let viewW: Double = ${n2(m.viewW)}
    private static let viewH: Double = ${n2(m.viewH)}
    private static let dotSize: Double = ${n2(m.dotSize)}
    private static let cell: Double = ${n2(m.cell)}
    private static let pad: Double = ${n2(m.padPx)}
    private static let inset: Double = ${n2(m.inset)}
    private static let cols: Int = ${cfg.cols}
    private static let rows: Int = ${cfg.rows}
    private static let glow: Double = ${glow}
    private static let glowPeak: Double = ${n2(glowPeak(cfg))}
    private static let floorLevel: Double = ${n3(cfg.floor)}
    // Off colour and its opacity: a cell at brightness 0 is exactly this.
    private static let off: UInt32 = ${hex32(cfg.colorOff)}
    private static let offAlpha: Double = ${cfg.showOff ? n2(cfg.offOpacity) : "0"}

    // x, y = top-left of each lit cell; p = phase (0\u20131); m = duration multiplier.
    private static let dots: [Dot] = [
${dots}
    ]
${cfg.showOff ? `
    // Cells that are never lit (x, y = top-left).
    private static let offCells: [(x: Double, y: Double)] = [
${m.off.map((d) => `        (${n2(d.x)}, ${n2(d.y)})`).join(",\n")}
    ]
` : ""}
    // Keyframes: t = time (0\u20131), o = brightness 0\u20131. Each cell's fill blends from the off colour (0) to its on colour (1).
${useCurves ? `    private static let curves: [[(t: Double, o: Double)]] = [
${curvesBlock}
    ]
` : `    private static let keyframes: [(t: Double, o: Double)] = [
${kfs}
    ]
`}
    private static func ease(_ x: Double) -> Double {
${easeBody}
    }

${useCurves ? `    private static func sample(_ u: Double, _ k: Int) -> Double {
        let keyframes = curves[min(max(k, 0), curves.count - 1)]
        var i = 0
        while i < keyframes.count - 2 && u >= keyframes[i + 1].t { i += 1 }
        let a = keyframes[i], b = keyframes[i + 1]
        let e = ease((u - a.t) / (b.t - a.t))
        return a.o + (b.o - a.o) * e
    }
` : `    private static func sample(_ u: Double) -> Double {
        var i = 0
        while i < keyframes.count - 2 && u >= keyframes[i + 1].t { i += 1 }
        let a = keyframes[i], b = keyframes[i + 1]
        let e = ease((u - a.t) / (b.t - a.t))
        return a.o + (b.o - a.o) * e
    }
`}

    private static func rgb(_ v: UInt32) -> Color {
        Color(red: Double((v >> 16) & 255) / 255, green: Double((v >> 8) & 255) / 255, blue: Double(v & 255) / 255)
    }

    private static func shape(_ x: Double, _ y: Double, _ s: Double) -> Path {
${shapeBody}
    }

    /// Fill for a cell at brightness o: the off colour blended into the on colour (premultiplied, like CSS color-mix).
    private static func blend(_ onHex: UInt32, _ o: Double, _ overlay: Bool = false) -> Color {
        func ch(_ v: UInt32, _ s: UInt32) -> Double { Double((v >> s) & 255) / 255 }
        if overlay {
            return Color(.sRGB, red: ch(onHex, 16), green: ch(onHex, 8), blue: ch(onHex, 0), opacity: o)
        }
        let a = offAlpha + (1 - offAlpha) * o
        func mix(_ s: UInt32) -> Double {
            let premul = ch(off, s) * offAlpha + (ch(onHex, s) - ch(off, s) * offAlpha) * o
            return a > 0 ? premul / a : ch(onHex, s)
        }
        return Color(.sRGB, red: mix(16), green: mix(8), blue: mix(0), opacity: a)
    }

    /// Draws every cell exactly once at time t. ONE layer: a lit cell is a single shape whose colour moves between off and on;
    /// nothing is drawn underneath it or on top of it.
    private func drawCells(_ ctx: inout GraphicsContext, t: Double, k: Double) {
${cfg.showOff ? `        for c in Self.offCells {
            ctx.fill(Self.shape(c.x, c.y, Self.dotSize), with: .color(Self.blend(Self.off, 0)))
        }
` : ""}        for d in Self.dots {
            var u = t / (duration * d.m) - d.p
            u -= floor(u)
            let o = reduceMotion ? 1.0 : ${useCurves ? "Self.sample(u, d.k)" : "Self.sample(u)"}
            let on = d.c ?? colorHex
            let path = Self.shape(d.x, d.y, Self.dotSize)
${glowAmt > 0 ? `            let g = reduceMotion ? 1.0 : max(0, (o - Self.floorLevel) / max(0.001, 1 - Self.floorLevel))
            ctx.drawLayer { layer in
                // glow = a soft shadow of THIS cell only (never a separate layer), strongest when the cell is on
                layer.addFilter(.shadow(color: Self.rgb(on).opacity(g * Self.glowPeak), radius: Self.glow * k, x: 0, y: 0))
                layer.fill(path, with: .color(Self.blend(on, o, d.ov)))
            }
` : `            ctx.fill(path, with: .color(Self.blend(on, o, d.ov)))
`}        }
    }

    var body: some View {
        graphic
    }

    @ViewBuilder private var graphic: some View {
        TimelineView(.animation(paused: reduceMotion)) { timeline in
            Canvas { ctx, canvasSize in
                let k = canvasSize.width / Self.viewW
                ctx.scaleBy(x: k, y: k)
                let t = timeline.date.timeIntervalSinceReferenceDate
${cfg.bg ? `                ctx.fill(Path(roundedRect: CGRect(x: 0, y: 0, width: Self.viewW, height: Self.viewH), cornerRadius: ${n2(cfg.bgRadius * m.cell)}), with: .color(${hexToSwift(cfg.colorBg)}))
` : ""}                drawCells(&ctx, t: t, k: k)
            }
            .frame(width: size, height: size * CGFloat(Self.viewH / Self.viewW))
        }
        .accessibilityLabel("${o.name.replace(/"/g, "")}")
    }
}

#Preview {
    ${comp}(size: 96)
        .padding()
}
`;
}
function exportCode(format, cfg, o) {
  switch (format) {
    case "react":
      return exportReact(cfg, o);
    case "svg":
      return exportSvg(cfg, o);
    case "html":
      return exportHtml(cfg, o);
    case "swift":
      return exportSwift(cfg, o);
  }
}
var FORMAT_META = {
  react: { label: "React", ext: "tsx", mime: "text/plain", file: (n4) => `${pascal(n4)}.tsx` },
  svg: { label: "SVG + CSS", ext: "svg", mime: "image/svg+xml", file: (n4) => `${kebab(n4)}.svg` },
  html: { label: "HTML", ext: "html", mime: "text/html", file: (n4) => `${kebab(n4)}.html` },
  swift: { label: "SwiftUI", ext: "swift", mime: "text/plain", file: (n4) => `${pascal(n4)}.swift` }
};

// ../app/src/lib/pixel/presets.ts
var GRID = 9;
var DOT_SIZE = 6;
var GAP = 2;
var PADDING = 1;
var CELL = DOT_SIZE + GAP;
var DENSITY = { cols: GRID, rows: GRID, dotSize: DOT_SIZE, gap: GAP, padding: PADDING };
var DEFAULT_OFF_OPACITY = 0.25;
var DEFAULT_PREVIEW_SIZE = 96;
var LEGACY_PREVIEW_SIZE = 24;
function viewCells(c) {
  const cell = c.dotSize + c.gap;
  const reach = c.glow * c.dotSize * 1.15;
  const padCells = Math.max(c.padding, Math.ceil(reach / cell * 2) / 2);
  return { cell, padCells, cellsX: c.cols + padCells * 2, cellsY: c.rows + padCells * 2, fill: c.dotSize / cell };
}
function screenPitch(c, size = c.size) {
  return size / viewCells(c).cellsX;
}
function motionThumbConfig(dc, rhythm) {
  const def = rhythm === "none" ? null : RHYTHM_BY_ID[rhythm];
  const fly = rhythm === "flyout";
  return {
    ...dc,
    kind: fly ? "icon" : "loader",
    art: fly ? "plus" : "ring",
    rhythm,
    direction: def?.defaultDirection ?? "right",
    stagger: def?.defaultStagger ?? 0,
    duration: def?.defaultDuration ?? 1.6,
    flipX: false,
    flipY: false,
    invert: false,
    cols: 9,
    rows: 9,
    padding: 1
  };
}
function withLockedColors(c) {
  if (c.art === "usflag" || isUsFlag(c)) return { ...c, art: "usflag", rhythm: "usflag", ...FLAG_COLOR_STATE, cols: 9, rows: 9 };
  if (c.art === "rocket" || isRocket(c) || isLegacySunset(c)) return { ...c, art: "rocket", rhythm: "rocket", ...ROCKET_COLOR_STATE, cols: 9, rows: 9 };
  if (c.art === "flame" || isFlame(c)) return { ...c, art: "flame", rhythm: "flame", ...FLAME_COLOR_STATE, cols: 9, rows: 9 };
  if (c.art === "pacman" || isPacman(c)) return { ...c, art: "pacman", rhythm: "pacman", ...PACMAN_COLOR_STATE, cols: 9, rows: 9 };
  return c;
}
function thumbConfig(dc, artId) {
  if (dc.kind === "pattern") return { ...dc, art: artId, rhythm: "none" };
  return withLockedColors({ ...dc, art: artId });
}
var BASE = {
  kind: "loader",
  art: "ring",
  ...DENSITY,
  dotShape: "round",
  colors: ["#ffffff"],
  colorMap: "motion",
  colorOff: "#4a4a4a",
  offOpacity: DEFAULT_OFF_OPACITY,
  showOff: true,
  bg: false,
  colorBg: "#0b0b10",
  bgRadius: 1.5,
  glowOn: true,
  glow: 0.5,
  weight: 1,
  density: 0.5,
  scale: 2,
  flipX: false,
  flipY: false,
  invert: false,
  iconFilled: false,
  rhythm: "orbit",
  duration: 1.5,
  easing: "smooth",
  stagger: 1,
  direction: "cw",
  floor: 0.05,
  seed: 7,
  size: DEFAULT_PREVIEW_SIZE
};
var withRhythm = (c, r) => {
  const d = RHYTHM_BY_ID[r];
  return { rhythm: r, direction: d.defaultDirection, stagger: d.defaultStagger, duration: d.defaultDuration, ...c };
};
var L = (id, name, art, rhythm, c) => ({
  id,
  name,
  config: { kind: "loader", art, ...withRhythm(c, rhythm) }
});
var LOADER_PRESETS = [
  L("orbit", "Orbit", "ring", "orbit", { glow: 0.7, duration: 1.4 }),
  L("halo", "Halo", "ring", "orbit", { direction: "ccw", duration: 2, glow: 0.8, weight: 1 }),
  L("sparkle", "Sparkle", "grid", "sparkle", { glow: 0.7, duration: 2.2, seed: 11 }),
  L("seek", "Corner scan", "frame", "scan", { direction: "cw", duration: 1.3 }),
  L("sonar", "Sonar", "target", "ripple", { duration: 1.8, glow: 0.8 }),
  L("arrow", "Seek", "arrow-right", "scan", { duration: 1.2, glow: 0.8, weight: 2 }),
  L("typing", "Typing", "row", "wave", { duration: 1.2, stagger: 0.7 }),
  L("heartbeat", "Heartbeat", "heart", "pulse", { duration: 1.3, glow: 0.8 }),
  L("equalizer", "Equalizer", "bars", "meter", { duration: 1.6, stagger: 1, dotShape: "rounded" }),
  L("wave", "Wave", "bars", "barwave", { duration: 0.9, stagger: 1, easing: "smooth", direction: "outward", glow: 0.7, dotShape: "rounded" }),
  L("spokes", "Spokes", "spokes", "orbit", { duration: 1.8, glow: 0.8 }),
  L("breathe", "Breathe", "disc", "breathe", { duration: 2.8, stagger: 0.5, glow: 0.8 }),
  L("rain", "Rain", "grid", "scan", { direction: "down", duration: 1.6, glow: 0.8, dotShape: "square" }),
  L("type", "Typewriter", "grid", "typewriter", { dotShape: "rounded", duration: 3.2, glow: 0.3 }),
  L("bullseye", "Bullseye", "bullseye", "ripple", { direction: "outward", duration: 1.8, stagger: 1, glow: 0.7 }),
  L("monitor", "Monitor", "ecg", "scan", { direction: "right", duration: 1.5, stagger: 1, glow: 0.6 }),
  L("dna", "DNA", "helix", "wave", { direction: "down", duration: 2, stagger: 1 }),
  L("arcs", "Arcs", "arcs", "orbit", { direction: "cw", duration: 1.6, stagger: 1, glow: 0.7 }),
  L("triangle", "Triangle", "triangle", "scan", { direction: "cw", duration: 1.6, stagger: 1 }),
  L("fireworks", "Fireworks", "fireworks", "fireworks", { glow: 0.8 }),
  L("pacman", "Pac-Man", "pacman", "pacman", { glow: 0.5, duration: 2.8, showOff: true }),
  L("pond", "Ripple", "pond", "pond", { glow: 0.7, duration: 2.4 }),
  L("aventador", "Aventador", "aventador", "taillight", { glow: 0.85, duration: 2, stagger: 0.28, direction: "right", showOff: true, floor: 0.12, dotShape: "rounded" }),
  L("globe", "Globe", "globe", "globe", { glow: 0.7, duration: 2.8, stagger: 0, direction: "right", showOff: true, floor: 0, easing: "linear", dotShape: "rounded" }),
  L("usflag", "US Flag", "usflag", "usflag", { glow: 0.6, duration: 2.8, showOff: true, dotShape: "rounded" }),
  L("rocket", "Rocket", "rocket", "rocket", { glow: 0.7, duration: 2.8, showOff: true, dotShape: "rounded", ...ROCKET_COLOR_STATE }),
  L("flame", "Flame", "flame", "flame", { glow: 0.8, duration: 1.1, showOff: true, dotShape: "rounded", ...FLAME_COLOR_STATE })
];
var MORE_LOADER_IDS = /* @__PURE__ */ new Set(["pacman", "usflag", "rocket", "flame"]);
var MAIN_LOADER_PRESETS = LOADER_PRESETS.filter((p) => !MORE_LOADER_IDS.has(p.id));
var MORE_LOADER_PRESETS = LOADER_PRESETS.filter((p) => MORE_LOADER_IDS.has(p.id));
var ICON_DEFAULTS = {
  kind: "icon",
  art: "arrow-right",
  ...DENSITY,
  dotShape: "rounded",
  colors: ["#ffffff"],
  colorOff: "#4a4a4a",
  offOpacity: DEFAULT_OFF_OPACITY,
  colorBg: "#000000",
  bg: false,
  bgRadius: 1.5,
  glowOn: true,
  glow: 0.5,
  weight: 1,
  ...withRhythm({}, "breathe"),
  duration: 2,
  stagger: 0.5,
  floor: 0.35
};
var PATTERN_DEFAULTS = {
  kind: "pattern",
  art: "checker",
  ...DENSITY,
  dotShape: "square",
  colors: ["#ffffff"],
  colorOff: "#4a4a4a",
  offOpacity: DEFAULT_OFF_OPACITY,
  colorBg: "#000000",
  bg: false,
  glowOn: true,
  glow: 0.5,
  weight: 1,
  scale: 2,
  density: 0.5,
  ...withRhythm({}, "wave"),
  direction: "diagonal",
  duration: 3,
  stagger: 1,
  floor: 0.25
};
var COLOR_KEYS = ["colors", "colorMap", "colorOff", "colorBg", "offOpacity", "showOff", "bg"];
function colorState(c) {
  return {
    colors: [...c.colors],
    colorMap: c.colorMap,
    colorOff: c.colorOff,
    colorBg: c.colorBg,
    offOpacity: c.offOpacity,
    showOff: c.showOff,
    bg: c.bg
  };
}
function withoutColors(c) {
  const out = { ...c };
  for (const k of COLOR_KEYS) delete out[k];
  return out;
}
var PRESET_IDENTITY_KEYS = ["kind", "art", "rhythm"];
var USER_PARAM_KEYS = [
  "cols",
  "rows",
  "dotShape",
  "dotSize",
  "gap",
  "padding",
  "duration",
  "easing",
  "stagger",
  "direction",
  "floor",
  "seed",
  "weight",
  "density",
  "scale",
  "flipX",
  "flipY",
  "invert",
  "iconFilled",
  "glowOn",
  "glow",
  "size",
  "bgRadius",
  ...COLOR_KEYS
];
function applyDirty(base, current, dirty) {
  if (!current || dirty == null) return base;
  const next = { ...base };
  const skip = new Set(PRESET_IDENTITY_KEYS);
  for (const k of dirty) {
    if (skip.has(k)) continue;
    if (k in current && current[k] !== void 0) {
      next[k] = current[k];
    }
  }
  return next;
}
function kindDefaults(kind, keep, dirty) {
  const motion = kind === "icon" ? { ...BASE, ...withoutColors(ICON_DEFAULTS) } : kind === "pattern" ? { ...BASE, ...withoutColors(PATTERN_DEFAULTS) } : { ...BASE, ...withoutColors(LOADER_PRESETS[0].config) };
  if (dirty != null && keep) {
    return clampConfig({ ...applyDirty(motion, keep, dirty), kind, art: motion.art });
  }
  return keep ? { ...motion, ...colorState(keep) } : motion;
}
function applyLoaderPreset(p, keep, dirty) {
  const next = { ...BASE, ...withoutColors(p.config), kind: "loader" };
  const lockedColors = p.id === "usflag" ? FLAG_COLOR_STATE : p.id === "pacman" ? PACMAN_COLOR_STATE : p.id === "rocket" ? ROCKET_COLOR_STATE : p.id === "flame" ? FLAME_COLOR_STATE : null;
  const forcedColors = lockedColors;
  if (dirty != null && keep) {
    const merged = applyDirty(next, keep, dirty);
    return clampConfig({ ...merged, kind: "loader", art: next.art, rhythm: next.rhythm, ...forcedColors ?? {} });
  }
  return { ...next, ...forcedColors ?? (keep ? colorState(keep) : {}) };
}
var RETIRED_BUTTON_KEYS = [
  "buttonOn",
  "buttonMatch",
  "buttonLabel",
  "buttonPos",
  "buttonColor",
  "buttonLabelColor",
  "buttonRadius",
  "buttonPadding",
  "buttonGap",
  "buttonFillOpacity"
];
var stripRetiredFields = (c) => {
  const out = { ...c };
  for (const k of RETIRED_BUTTON_KEYS) delete out[k];
  return out;
};
function clampConfig(c) {
  const cl = (v, a, b) => Math.min(b, Math.max(a, v));
  const fromSunset = isLegacySunset(c);
  const fallbackArt = c.kind === "icon" ? "arrow-right" : c.kind === "pattern" ? "checker" : "ring";
  const art = fromSunset ? "rocket" : ART_BY_ID[c.art] ? c.art : fallbackArt;
  let rhythm = fromSunset ? "rocket" : c.rhythm;
  let direction = c.direction;
  if (rhythm === "flyout" && c.kind !== "icon") rhythm = c.kind === "pattern" ? "wave" : "orbit";
  if (rhythm === "flyout" && !["right", "left", "up", "down"].includes(direction)) direction = "right";
  const locked = { ...c, art, rhythm };
  const lockGrid = isUsFlag(locked) || isRocket(locked) || isFlame(locked) || isPacman(locked);
  const forcedColors = fromSunset ? ROCKET_COLOR_STATE : {};
  const out = {
    ...c,
    ...forcedColors,
    art,
    rhythm,
    direction,
    cols: Math.round(cl(lockGrid ? 9 : c.cols, 3, 48)),
    rows: Math.round(cl(lockGrid ? 9 : c.rows, 3, 48)),
    dotSize: cl(c.dotSize, 1, 16),
    gap: cl(c.gap, 0, 12),
    duration: cl(c.duration, 0.2, 10),
    stagger: cl(c.stagger, 0, 1),
    floor: cl(c.floor, 0, 1),
    glow: cl(c.glow, 0.05, 1.5),
    glowOn: !!c.glowOn,
    offOpacity: cl(c.offOpacity, 0, 1),
    weight: cl(c.weight, 1, 4),
    density: cl(c.density, 0, 1),
    scale: Math.round(cl(c.scale, 1, 8)),
    size: Math.round(cl(c.size ?? DEFAULT_PREVIEW_SIZE, 8, 512)),
    colors: (c.colors?.length ? c.colors : ["#ffffff"]).slice(0, 3),
    iconFilled: !!c.iconFilled
  };
  return withLockedColors(stripRetiredFields(out));
}

// ../app/src/lib/pixel/gradients.ts
var GRADIENT_PRESETS = [
  { id: "neutral", name: "Neutral", colors: ["#ffffff"], colorOff: "#4a4a4a" },
  { id: "voltage", name: "Voltage", colors: ["#3b82f6", "#c8ff00"], colorOff: "#3d4e63" },
  { id: "safety", name: "Safety", colors: ["#f5c400", "#ff7a00"], colorOff: "#534422" },
  { id: "violet", name: "Violet", colors: ["#7f56d9", "#c4a8ff"], colorOff: "#46385a" },
  { id: "sunset", name: "Sunset", colors: ["#ff5a1f", "#ff9d3d", "#ffe3b3"], colorOff: "#553426" },
  { id: "ocean", name: "Ocean", colors: ["#0ea5e9", "#22d3ee", "#a5f3fc"], colorOff: "#2c4e58" },
  { id: "mint", name: "Mint", colors: ["#0d9488", "#5eead4", "#ccfbf1"], colorOff: "#2c4e46" },
  { id: "magma", name: "Magma", colors: ["#ff0044", "#ff6b00", "#ffd166"], colorOff: "#542830" },
  { id: "aurora", name: "Aurora", colors: ["#22c55e", "#22d3ee", "#a78bfa"], colorOff: "#324a40" },
  { id: "dawn", name: "Dawn", colors: ["#2f5bea", "#e24fb0", "#ff9a1f"], colorOff: "#3d3558" },
  { id: "prism", name: "Prism", colors: ["#ff4a4a", "#ff8a3d", "#2fe3f0"], colorOff: "#453a3c" },
  { id: "pulse", name: "Pulse", colors: ["#f92edc", "#811fee", "#001af5"], colorOff: "#3a2458" },
  { id: "reef", name: "Reef", colors: ["#12f55d", "#079ba5", "#1320ac"], colorOff: "#243e44" },
  { id: "citrus", name: "Citrus", colors: ["#fbe240", "#8ff090", "#0ffcef"], colorOff: "#3a4a32" },
  { id: "hotline", name: "Hotline", colors: ["#0ad3fa", "#c74d97", "#e20c75"], colorOff: "#3a2e44" },
  { id: "ion", name: "Ion", colors: ["#0de7fa", "#079ba5", "#1203fa"], colorOff: "#24344e" },
  { id: "candy", name: "Candy", colors: ["#fffbc8", "#df3d4d", "#ec0958"], colorOff: "#4a3034" },
  { id: "attitude", name: "Attitude", colors: ["#ff5a57", "#e02f75", "#6700a3"], colorOff: "#4a2a44" },
  { id: "black-pearl", name: "Black Pearl", colors: ["#64dbe8", "#ff6d04"], colorOff: "#04141e" },
  { id: "peach", name: "Peach", colors: ["#ffb199", "#ff0844"], colorOff: "#552832" },
  { id: "electric", name: "Electric", colors: ["#7f00ff", "#e100ff"], colorOff: "#3a2458" }
];
var samePalette = (a, b) => a.length === b.length && a.every((c, i) => c.toLowerCase() === b[i].toLowerCase());
var sameGradient = (g, colors, colorOff) => samePalette(colors, g.colors) && g.colorOff.toLowerCase() === colorOff.toLowerCase();

// ../app/src/lib/pixel/pack.ts
var PACK_STEP = 0.05;
var snap = (n4) => Math.round(n4 * 2) / 2;
var lerp = (a, b, u) => a + (b - a) * u;
function packFromT(t) {
  const x = Math.min(1, Math.max(0, Math.round(t / PACK_STEP) * PACK_STEP));
  if (x <= 0.5) {
    const u2 = x / 0.5;
    return { dotSize: snap(lerp(2, 6, u2)), gap: snap(lerp(10, 2, u2)) };
  }
  const u = (x - 0.5) / 0.5;
  return { dotSize: snap(lerp(6, 16, u)), gap: snap(lerp(2, 0, u)) };
}
function tFromPack(dotSize, gap) {
  for (let i = 0; i <= Math.round(1 / PACK_STEP); i++) {
    const t = i * PACK_STEP;
    const p = packFromT(t);
    if (p.dotSize === dotSize && p.gap === gap) return t;
  }
  return null;
}
function nearestPackT(dotSize, gap) {
  let best = 0.5;
  let bestD = Infinity;
  for (let i = 0; i <= Math.round(1 / PACK_STEP); i++) {
    const t = i * PACK_STEP;
    const p = packFromT(t);
    const d = (p.dotSize - dotSize) ** 2 + (p.gap - gap) ** 2;
    if (d < bestD) {
      bestD = d;
      best = t;
    }
  }
  return best;
}
function packLabel(t) {
  if (Math.abs(t - 0) < 1e-9) return "Airy";
  if (Math.abs(t - 0.5) < 1e-9) return "Balanced";
  if (Math.abs(t - 1) < 1e-9) return "Chunky";
  return `${Math.round(t * 100)}%`;
}

// ../app/src/lib/pixel/pixel-font.ts
var FONT_W = 5;
var FONT_H = 7;
var FONT_GAP = 1;
var GLYPHS = {
  " ": [0, 0, 0, 0, 0, 0, 0],
  ".": [0, 0, 0, 0, 0, 0, 4],
  ",": [0, 0, 0, 0, 0, 4, 8],
  "!": [4, 4, 4, 4, 4, 0, 4],
  "?": [14, 17, 1, 6, 4, 0, 4],
  "'": [4, 4, 8, 0, 0, 0, 0],
  "-": [0, 0, 0, 31, 0, 0, 0],
  ":": [0, 4, 0, 0, 0, 4, 0],
  ";": [0, 4, 0, 0, 0, 4, 8],
  "/": [1, 2, 2, 4, 8, 8, 16],
  "+": [0, 4, 4, 31, 4, 4, 0],
  "=": [0, 0, 31, 0, 31, 0, 0],
  "#": [10, 31, 10, 10, 31, 10, 0],
  "%": [25, 26, 2, 4, 8, 11, 19],
  "&": [12, 18, 20, 12, 21, 18, 13],
  "(": [6, 8, 16, 16, 16, 8, 6],
  ")": [12, 2, 1, 1, 1, 2, 12],
  '"': [10, 10, 0, 0, 0, 0, 0],
  "_": [0, 0, 0, 0, 0, 0, 31],
  "0": [14, 17, 19, 21, 25, 17, 14],
  "1": [4, 12, 4, 4, 4, 4, 14],
  "2": [14, 17, 1, 6, 8, 16, 31],
  "3": [14, 17, 1, 6, 1, 17, 14],
  "4": [2, 6, 10, 18, 31, 2, 2],
  "5": [31, 16, 30, 1, 1, 17, 14],
  "6": [14, 16, 16, 30, 17, 17, 14],
  "7": [31, 1, 2, 4, 8, 8, 8],
  "8": [14, 17, 17, 14, 17, 17, 14],
  "9": [14, 17, 17, 15, 1, 1, 14],
  "A": [14, 17, 17, 31, 17, 17, 17],
  "B": [30, 17, 17, 30, 17, 17, 30],
  "C": [15, 16, 16, 16, 16, 16, 15],
  "D": [30, 17, 17, 17, 17, 17, 30],
  "E": [31, 16, 16, 30, 16, 16, 31],
  "F": [31, 16, 16, 30, 16, 16, 16],
  "G": [15, 16, 16, 23, 17, 17, 14],
  "H": [17, 17, 17, 31, 17, 17, 17],
  "I": [14, 4, 4, 4, 4, 4, 14],
  "J": [7, 2, 2, 2, 2, 18, 12],
  "K": [17, 18, 20, 24, 20, 18, 17],
  "L": [16, 16, 16, 16, 16, 16, 31],
  "M": [17, 27, 21, 21, 17, 17, 17],
  "N": [17, 25, 21, 21, 19, 17, 17],
  "O": [14, 17, 17, 17, 17, 17, 14],
  "P": [30, 17, 17, 30, 16, 16, 16],
  "Q": [14, 17, 17, 17, 21, 18, 13],
  "R": [30, 17, 17, 30, 20, 18, 17],
  "S": [15, 16, 16, 14, 1, 1, 30],
  "T": [31, 4, 4, 4, 4, 4, 4],
  "U": [17, 17, 17, 17, 17, 17, 14],
  "V": [17, 17, 17, 17, 17, 10, 4],
  "W": [17, 17, 17, 21, 21, 27, 17],
  "X": [17, 17, 10, 4, 10, 17, 17],
  "Y": [17, 17, 10, 4, 4, 4, 4],
  "Z": [31, 1, 2, 4, 8, 16, 31],
  "a": [0, 0, 14, 1, 15, 17, 15],
  "b": [16, 16, 30, 17, 17, 17, 30],
  "c": [0, 0, 14, 16, 16, 16, 14],
  "d": [1, 1, 15, 17, 17, 17, 15],
  "e": [0, 0, 14, 17, 31, 16, 14],
  "f": [6, 8, 8, 30, 8, 8, 8],
  "g": [0, 15, 17, 17, 15, 1, 14],
  "h": [16, 16, 30, 17, 17, 17, 17],
  "i": [4, 0, 14, 4, 4, 4, 14],
  "j": [2, 0, 6, 2, 2, 18, 12],
  "k": [16, 16, 18, 20, 24, 20, 18],
  "l": [12, 4, 4, 4, 4, 4, 14],
  "m": [0, 0, 26, 21, 21, 21, 21],
  "n": [0, 0, 30, 17, 17, 17, 17],
  "o": [0, 0, 14, 17, 17, 17, 14],
  "p": [0, 30, 17, 17, 30, 16, 16],
  "q": [0, 15, 17, 17, 15, 1, 1],
  "r": [0, 0, 22, 24, 16, 16, 16],
  "s": [0, 0, 15, 16, 14, 1, 30],
  "t": [8, 8, 30, 8, 8, 8, 6],
  "u": [0, 0, 17, 17, 17, 17, 15],
  "v": [0, 0, 17, 17, 17, 10, 4],
  "w": [0, 0, 17, 21, 21, 21, 10],
  "x": [0, 0, 17, 10, 4, 10, 17],
  "y": [0, 17, 17, 17, 15, 1, 14],
  "z": [0, 0, 31, 2, 4, 8, 31]
};
function layoutLabel(text) {
  const raw = (text || "Loading").slice(0, 48);
  const chars = [...raw];
  const cells = [];
  let x = 0;
  for (const ch of chars) {
    const g = GLYPHS[ch] ?? GLYPHS["?"];
    if (ch === " ") {
      x += FONT_W + FONT_GAP;
      continue;
    }
    for (let row = 0; row < FONT_H; row++) {
      const bits = g[row] ?? 0;
      for (let col = 0; col < FONT_W; col++) {
        if (bits & 16 >> col) cells.push({ x: x + col, y: row });
      }
    }
    x += FONT_W + FONT_GAP;
  }
  const cols = Math.max(0, x - FONT_GAP);
  return { cols: Math.max(cols, 1), rows: FONT_H, cells, text: raw };
}

// ../app/src/lib/pixel/library.ts
var KEY = "pixel-lab:library:v1";
var DRAFT = "pixel-lab:draft:v1";
var SIZE_DEFAULT_KEY = "pixel-lab:default-size-v213";
var uid = () => crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2);
function normalize(input) {
  const c = { ...input };
  if (!Array.isArray(c.colors) || c.colors.length === 0) {
    const colors = [typeof c.colorOn === "string" ? c.colorOn : BASE.colors[0]];
    if (c.gradient && typeof c.colorOn2 === "string") colors.push(c.colorOn2);
    c.colors = colors;
    c.colorMap = "grid";
  }
  if (typeof c.glowOn !== "boolean") {
    const g = typeof c.glow === "number" ? c.glow : BASE.glow;
    c.glowOn = g > 0;
    c.glow = g > 0 ? g : BASE.glow;
  }
  if (c.easing !== "smooth" && c.easing !== "linear" && c.easing !== "steps") c.easing = "smooth";
  delete c.colorOn;
  delete c.colorOn2;
  delete c.gradient;
  return clampConfig({ ...BASE, ...stripRetiredFields(c) });
}
var isLegacy = (c) => !Array.isArray(c.colors) || "colorOn" in c || "gradient" in c || typeof c.glowOn !== "boolean" || !["smooth", "linear", "steps"].includes(String(c.easing)) || c.art === "sunset" || c.rhythm === "sunset" || RETIRED_BUTTON_KEYS.some((k) => k in c);
function loadLibrary() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    const migrated = arr.map((i) => ({ ...i, config: normalize(i.config) }));
    if (arr.some((i) => isLegacy(i.config))) saveLibrary(migrated);
    return migrated;
  } catch {
    return [];
  }
}
function saveLibrary(items) {
  localStorage.setItem(KEY, JSON.stringify(items));
}
function addItem(items, name, config) {
  const now = Date.now();
  const item = { id: uid(), name: name.trim() || "Untitled", createdAt: now, updatedAt: now, config };
  return { items: [item, ...items], item };
}
var updateItem = (items, id, patch) => items.map((i) => i.id === id ? { ...i, ...patch, updatedAt: Date.now() } : i);
function duplicateItem(items, id) {
  const src = items.find((i) => i.id === id);
  if (!src) return items;
  const now = Date.now();
  const copy = { ...src, id: uid(), name: `${src.name} copy`, createdAt: now, updatedAt: now, config: { ...src.config } };
  const idx = items.findIndex((i) => i.id === id);
  return [...items.slice(0, idx), copy, ...items.slice(idx)];
}
var deleteItem = (items, id) => items.filter((i) => i.id !== id);
function applyDefaultSizeMigration(config, storage) {
  const store = storage === void 0 ? typeof localStorage !== "undefined" ? localStorage : null : storage;
  if (!store) {
    return config.size === LEGACY_PREVIEW_SIZE ? { ...config, size: DEFAULT_PREVIEW_SIZE } : config;
  }
  try {
    if (store.getItem(SIZE_DEFAULT_KEY)) return config;
    store.setItem(SIZE_DEFAULT_KEY, "1");
    if (config.size === LEGACY_PREVIEW_SIZE) return { ...config, size: DEFAULT_PREVIEW_SIZE };
    return config;
  } catch {
    return config.size === LEGACY_PREVIEW_SIZE ? { ...config, size: DEFAULT_PREVIEW_SIZE } : config;
  }
}
function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT);
    if (!raw) return null;
    const d = JSON.parse(raw);
    return { ...d, config: applyDefaultSizeMigration(normalize(d.config)) };
  } catch {
    return null;
  }
}
var pendingDraft = null;
var draftTimer;
var writeDraft = () => {
  draftTimer = void 0;
  if (!pendingDraft) return;
  const d = pendingDraft;
  pendingDraft = null;
  try {
    localStorage.setItem(DRAFT, JSON.stringify(d));
  } catch {
  }
};
var flushDraft = writeDraft;
function saveDraft(d) {
  pendingDraft = d;
  if (draftTimer) clearTimeout(draftTimer);
  draftTimer = setTimeout(() => {
    const ric = globalThis.requestIdleCallback;
    if (ric) ric(writeDraft, { timeout: 1500 });
    else writeDraft();
  }, 400);
}
if (typeof window !== "undefined") {
  window.addEventListener("pagehide", flushDraft);
  document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && flushDraft());
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ARTS,
  ART_BY_ID,
  BASE,
  CELL,
  COLOR_KEYS,
  DEFAULT_OFF_OPACITY,
  DEFAULT_PREVIEW_SIZE,
  DENSITY,
  DIRECTIONS,
  DOT_SIZE,
  EASING_CSS,
  FLAG_BLUE,
  FLAG_COLOR_STATE,
  FLAG_COLS,
  FLAG_CONTENT_ROWS,
  FLAG_GRID,
  FLAG_OFF,
  FLAG_RED,
  FLAG_ROWS,
  FLAG_SPARE,
  FLAG_WAVE_CELLS,
  FLAG_WAVE_SPAN,
  FLAG_WHITE,
  FLAME_COLOR_STATE,
  FLAME_CORE,
  FLAME_OFF,
  FLAME_ORANGE,
  FLAME_RED,
  FLYOUT_DIRECTIONS,
  FLYOUT_ENTER,
  FLYOUT_EXIT,
  FLYOUT_HOLD,
  FLYOUT_HOLD_U,
  FONT_GAP,
  FONT_H,
  FONT_W,
  FORMAT_META,
  GAP,
  GLYPHS,
  GRADIENT_PRESETS,
  GRID,
  ICON_DEFAULTS,
  LEGACY_PREVIEW_SIZE,
  LOADER_PRESETS,
  MAIN_LOADER_PRESETS,
  MORE_LOADER_IDS,
  MORE_LOADER_PRESETS,
  PACK_STEP,
  PACMAN_COLOR_STATE,
  PACMAN_GHOST,
  PACMAN_OFF,
  PACMAN_PELLET,
  PACMAN_YELLOW,
  PADDING,
  PATTERN_DEFAULTS,
  PRESET_IDENTITY_KEYS,
  RETIRED_BUTTON_KEYS,
  RHYTHMS,
  RHYTHM_BY_ID,
  ROCKET_BLUE,
  ROCKET_BODY,
  ROCKET_COLOR_STATE,
  ROCKET_OFF,
  ROCKET_ORANGE,
  ROCKET_RED,
  ROCKET_STAR,
  ROCKET_STAR_DIM,
  ROCKET_YELLOW,
  SIZE_DEFAULT_KEY,
  USER_PARAM_KEYS,
  addItem,
  applyDefaultSizeMigration,
  applyDirty,
  applyLoaderPreset,
  artsOfKind,
  barwaveBrightness,
  barwaveLevel,
  barwaveOrigin,
  barwaveStops,
  buildMask,
  buildModel,
  clampConfig,
  colorState,
  configId,
  deleteItem,
  dotElement,
  dotPathD,
  duplicateItem,
  easeUnit,
  exportCode,
  exportHtml,
  exportReact,
  exportSvg,
  exportSwift,
  fireworksStops,
  flagCanton,
  flagColumnDelay,
  flagFill,
  flagPhase,
  flagRowOffset,
  flagSample,
  flagSpare,
  flameDots,
  flameFill,
  flameRole,
  floorStops,
  flushDraft,
  flyoutOffset,
  flyoutShift,
  flyoutStops,
  globeDots,
  globeHit,
  globeIsOutline,
  globeMeridianCells,
  globeMeridianLons,
  globeOnAtRest,
  glowAmount,
  glowPeak,
  glowRadius,
  groupStyle,
  inGhost,
  inPacman,
  isChoreographed,
  isChoreographedRhythm,
  isColorLocked,
  isFlame,
  isFlyoutDir,
  isGlobe,
  isLegacy,
  isLegacySunset,
  isPacman,
  isPond,
  isRocket,
  isUsFlag,
  kebab,
  keyframesCss,
  keyframesCssFromStops,
  kindDefaults,
  layoutLabel,
  litGroups,
  loadDraft,
  loadLibrary,
  lockedColorState,
  meterBrightness,
  meterLevel,
  meterStops,
  midRow,
  mixHex,
  motionThumbConfig,
  nearestPackT,
  normalize,
  opacityAtTime,
  packFromT,
  packLabel,
  pacmanDots,
  paletteAt,
  pascal,
  patternTilePhase,
  patternWraps,
  pondStops,
  renderSvg,
  rocketDots,
  rocketFill,
  rocketRole,
  round,
  sameGradient,
  samePalette,
  samplePattern,
  sampleStops,
  saveDraft,
  saveLibrary,
  screenPitch,
  selectableRhythms,
  snapPeriod,
  stripRetiredFields,
  svgDataUri,
  svgParts,
  tFromPack,
  taillightStops,
  thumbConfig,
  tileGridMetrics,
  updateItem,
  usflagDots,
  viewCells,
  withLockedColors,
  withoutColors
});

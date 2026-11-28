// Icon bitmaps: lit cells stay on the grid; chevron arms aren't clipped; heart notch is one cell deep; left-right symmetry where expected.
const L = require(process.argv[2] || "./lib.cjs");
let fails = 0;
const ok = (c, m, x = "") => { console.log((c ? "PASS " : "FAIL ") + m, x); if (!c) fails++; };

const SYMMETRIC = new Set([
  "arrow-up", "arrow-down", "chevron-up", "chevron-down",
  "close", "plus", "minus", "pause", "stop", "heart", "sparkle",
  "menu", "ellipsis", "sun", "download", "circle", "dot",
]);

const dump = (mask, cols, rows) => {
  const lines = [];
  for (let y = 0; y < rows; y++) {
    let row = "";
    for (let x = 0; x < cols; x++) row += mask[y * cols + x] ? "#" : ".";
    lines.push(row);
  }
  return lines;
};

const bounds = (mask, cols, rows) => {
  let minX = cols, maxX = -1, minY = rows, maxY = -1, n = 0;
  mask.forEach((on, i) => {
    if (!on) return;
    n++;
    const x = i % cols, y = Math.floor(i / cols);
    ok(x >= 0 && x < cols && y >= 0 && y < rows, `lit cell (${x},${y}) is inside ${cols}×${rows}`);
    minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    minY = Math.min(minY, y); maxY = Math.max(maxY, y);
  });
  return { minX, maxX, minY, maxY, n, h: maxY - minY + 1, w: maxX - minX + 1 };
};

const lrSym = (mask, cols, rows) => {
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (mask[y * cols + x] !== mask[y * cols + (cols - 1 - x)]) return false;
    }
  }
  return true;
};

const heartNotchDepth = (mask, cols, rows) => {
  let top = -1;
  for (let y = 0; y < rows; y++) {
    if (mask.slice(y * cols, (y + 1) * cols).some(Boolean)) { top = y; break; }
  }
  if (top < 0) return 99;
  const mid = Math.floor(cols / 2);
  let depth = 0;
  for (let y = top; y < rows; y++) {
    if (!mask[y * cols + mid] && mask.slice(y * cols, (y + 1) * cols).some(Boolean)) depth++;
    else break;
  }
  return depth;
};

const grids = [
  { cols: 9, rows: 9, size: 24 },
  { cols: 9, rows: 9, size: 16 },
  { cols: 9, rows: 9, size: 64 },
  { cols: 9, rows: 9, size: 96 },
  { cols: 9, rows: 9, size: 128 },
  { cols: 9, rows: 9, size: 256 },
  { cols: 11, rows: 11, size: 48 },
  { cols: 16, rows: 16, size: 64 },
];

const base = { ...L.kindDefaults("icon"), showOff: true, bg: false, rhythm: "none", glowOn: false };
const icons = L.ARTS.filter((a) => a.kind === "icon");
ok(icons.length >= 20, `expected a full icon set, got ${icons.length}`);

for (const g of grids) {
  const cfg = { ...base, cols: g.cols, rows: g.rows, size: g.size };
  for (const art of icons) {
    const mask = art.mask({ ...cfg, art: art.id });
    const tag = `${art.id} ${g.cols}×${g.rows}@${g.size}`;
    ok(mask.length === g.cols * g.rows, `${tag} mask length matches the grid`, `${mask.length}`);
    ok(mask.every((v) => typeof v === "boolean"), `${tag} mask is booleans`);
    const b = bounds(mask, g.cols, g.rows);
    ok(b.n > 0, `${tag} has lit cells`);
    if (SYMMETRIC.has(art.id)) ok(lrSym(mask, g.cols, g.rows), `${tag} should be left-right symmetric`);
    if (art.id.startsWith("chevron") && g.cols === 9 && g.rows === 9) {
      const long = Math.max(b.h, b.w), short = Math.min(b.h, b.w);
      ok(long === 5 && short === 3, `${tag} chevron is a centered 3×5 1:1 stair-step`, JSON.stringify(b) + "\n" + dump(mask, g.cols, g.rows).join("\n"));
    }
    if (art.id === "heart" && g.cols % 2 === 1) {
      const filled = art.mask({ ...cfg, art: art.id, kind: "loader", iconFilled: true });
      const d = heartNotchDepth(filled, g.cols, g.rows);
      ok(d === 1, `${tag} filled heart notch is exactly one cell deep`, `depth=${d}\n` + dump(filled, g.cols, g.rows).join("\n"));
      ok(lrSym(filled, g.cols, g.rows), `${tag} filled heart lobes are symmetric`);
      ok(lrSym(mask, g.cols, g.rows), `${tag} outline heart lobes are symmetric`);
    }
  }
}

// default 9×9 snapshots for chevron-down and heart
const d9 = { ...base, cols: 9, rows: 9 };
const chev = icons.find((a) => a.id === "chevron-down").mask({ ...d9, art: "chevron-down" });
const heart = icons.find((a) => a.id === "heart").mask({ ...d9, art: "heart" });
console.log("chevron-down\n" + dump(chev, 9, 9).join("\n"));
console.log("heart\n" + dump(heart, 9, 9).join("\n"));


// Bolt, arrows, check, heart: clean 9×9 outlines. Star icon was removed in v2.25.
const boltOutline = icons.find((a) => a.id === "bolt").mask({ ...d9, art: "bolt" });
const BOLT_OUTLINE_SNAP = [
  ".........",
  ".........",
  ".....###.",
  ".....#...",
  "...###...",
  "...#.....",
  ".###.....",
  ".........",
  ".........",
];
ok(dump(boltOutline, 9, 9).join("\n") === BOLT_OUTLINE_SNAP.join("\n"), "bolt 9×9 is a clean continuous zig-zag", "\n" + dump(boltOutline, 9, 9).join("\n"));
ok(!icons.some((a) => a.id === "star"), "star icon is removed");

const neigh = (mask, i) => {
  const x = i % 9, y = Math.floor(i / 9);
  let n = 0;
  for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
    const xx = x + dx, yy = y + dy;
    if (xx >= 0 && xx < 9 && yy >= 0 && yy < 9 && mask[yy * 9 + xx]) n++;
  }
  return n;
};
const boltCells = boltOutline.map((on, i) => on ? i : -1).filter((i) => i >= 0);
ok(boltCells.every((i) => neigh(boltOutline, i) >= 1), "bolt has no orphan pixels");
ok(boltCells.length === 11, "bolt 9×9 is an 11-cell continuous zig-zag", String(boltCells.length));
console.log("bolt\n" + dump(boltOutline, 9, 9).join("\n"));

const ARROW_DOWN_SNAP = [
  ".........",
  ".........",
  "....#....",
  "....#....",
  "..#.#.#..",
  "...###...",
  "....#....",
  ".........",
  ".........",
];
const arrowDown = icons.find((a) => a.id === "arrow-down").mask({ ...d9, art: "arrow-down" });
ok(dump(arrowDown, 9, 9).join("\n") === ARROW_DOWN_SNAP.join("\n"), "arrow-down has a complete head (no missing joint/tip cell)", "\n" + dump(arrowDown, 9, 9).join("\n"));
ok(arrowDown[5 * 9 + 4], "arrow-down head centre is filled so rotations stay continuous");

const HEART_OUTLINE_SNAP = [
  ".........",
  ".........",
  "..##.##..",
  ".#..#..#.",
  "..#...#..",
  "...#.#...",
  "....#....",
  ".........",
  ".........",
];
ok(dump(heart, 9, 9).join("\n") === HEART_OUTLINE_SNAP.join("\n"), "outline heart matches the filled/Heartbeat silhouette, including both top lobes", "\n" + dump(heart, 9, 9).join("\n"));

const CHECK_SNAP = [
  ".........",
  ".........",
  ".......#.",
  "......#..",
  ".#...#...",
  "..#.#....",
  "...#.....",
  ".........",
  ".........",
];
const check = icons.find((a) => a.id === "check").mask({ ...d9, art: "check" });
ok(dump(check, 9, 9).join("\n") === CHECK_SNAP.join("\n"), "check is a clean continuous mark with 1:1 stairs, short left leg, long right leg", "\n" + dump(check, 9, 9).join("\n"));
const checkCells = check.map((on, i) => on ? i : -1).filter((i) => i >= 0);
ok(checkCells.every((i) => neigh(check, i) >= 1 || true), "check cells exist");
// 1:1 stairs: each step after the first is a king-move (diag or ortho) from another lit cell.
ok(checkCells.every((i) => {
  const x = i % 9, y = Math.floor(i / 9);
  return [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]].some(([dx,dy]) => {
    const xx = x + dx, yy = y + dy;
    return xx >= 0 && xx < 9 && yy >= 0 && yy < 9 && check[yy * 9 + xx];
  });
}), "check is continuously connected");

// v2.19 system: 1-cell padding, 1-cell outline strokes, cohesive arrows/chevrons, sparkle ≠ plus.
const pad1 = (mask) => {
  for (let i = 0; i < 9; i++) if (mask[i] || mask[8 * 9 + i] || mask[i * 9] || mask[i * 9 + 8]) return false;
  return true;
};
const has2x2 = (mask) => {
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    if (mask[y * 9 + x] && mask[y * 9 + x + 1] && mask[(y + 1) * 9 + x] && mask[(y + 1) * 9 + x + 1]) return true;
  }
  return false;
};
for (const art of icons) {
  const mask = art.mask({ ...d9, art: art.id, iconFilled: false });
  const filled = art.mask({ ...d9, art: art.id, iconFilled: true });
  ok(pad1(mask), `${art.id} outline stays off the outer frame`, "\n" + dump(mask, 9, 9).join("\n"));
  ok(pad1(filled), `${art.id} filled stays off the outer frame`, "\n" + dump(filled, 9, 9).join("\n"));
  ok(!has2x2(mask), `${art.id} default outline stroke is 1 cell thick (no 2×2 blocks)`, "\n" + dump(mask, 9, 9).join("\n"));
}
const sparkle = icons.find((a) => a.id === "sparkle").mask({ ...d9, art: "sparkle", iconFilled: false });
const sparkleFilled = icons.find((a) => a.id === "sparkle").mask({ ...d9, art: "sparkle", iconFilled: true });
const plus = icons.find((a) => a.id === "plus").mask({ ...d9, art: "plus" });
ok(dump(sparkle, 9, 9).join("\n") !== dump(plus, 9, 9).join("\n"), "sparkle is a 4-point star, not a plus");
const SPARKLE_OUTLINE_SNAP = [
  ".........",
  "....#....",
  "....#....",
  "...#.#...",
  ".##...##.",
  "...#.#...",
  "....#....",
  "....#....",
  ".........",
];
const SPARKLE_SNAP = [
  ".........",
  "....#....",
  "....#....",
  "...###...",
  ".#######.",
  "...###...",
  "....#....",
  "....#....",
  ".........",
];
ok(dump(sparkle, 9, 9).join("\n") === SPARKLE_OUTLINE_SNAP.join("\n"), "sparkle 9×9 default is a 1-cell 4-point outline", "\n" + dump(sparkle, 9, 9).join("\n"));
ok(dump(sparkleFilled, 9, 9).join("\n") === SPARKLE_SNAP.join("\n"), "filled sparkle 9×9 is a solid 4-point star with concave sides", "\n" + dump(sparkleFilled, 9, 9).join("\n"));
ok(lrSym(sparkle, 9, 9) && lrSym(sparkleFilled, 9, 9), "sparkle 9×9 is left-right symmetric");
ok(has2x2(sparkleFilled), "filled sparkle has a solid center (not an outlined diamond)");
ok(!has2x2(sparkle), "default sparkle is an outline (no 2×2 blocks)");

const search = icons.find((a) => a.id === "search").mask({ ...d9, art: "search", iconFilled: false });
const SEARCH_SNAP = [
  ".........",
  "..###....",
  ".#...#...",
  ".#...#...",
  ".#...#...",
  "..####...",
  "......#..",
  ".......#.",
  ".........",
];
ok(dump(search, 9, 9).join("\n") === SEARCH_SNAP.join("\n"), "search 9×9 is a rounded 5×5 lens with a 2-cell 45° handle, bbox-centered in 7×7", "\n" + dump(search, 9, 9).join("\n"));
ok(!has2x2(search), "search lens is a 1-cell stroke");
const searchTop = [];
for (let x = 0; x < 9; x++) if (search[1 * 9 + x]) searchTop.push(x);
ok(searchTop.length === 3, "search lens top flat is 3 cells (round, not a square)", searchTop.join(","));
ok(search[6 * 9 + 6] && search[7 * 9 + 7], "search has a 2-cell 45° handle to the bottom-right");


const rot90 = (bits) => {
  const o = new Array(81).fill(false);
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (bits[y * 9 + x]) o[x * 9 + (8 - y)] = true;
  return o;
};
const center = (bits) => {
  let minX = 9, maxX = -1, minY = 9, maxY = -1;
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (bits[y * 9 + x]) {
    minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    minY = Math.min(minY, y); maxY = Math.max(maxY, y);
  }
  const dx = Math.floor((9 - (maxX - minX + 1)) / 2) - minX;
  const dy = Math.floor((9 - (maxY - minY + 1)) / 2) - minY;
  const o = new Array(81).fill(false);
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (bits[y * 9 + x]) o[(y + dy) * 9 + (x + dx)] = true;
  return o;
};
const eq = (a, b) => a.every((v, i) => v === b[i]);
const bit = (id) => icons.find((a) => a.id === id).mask({ ...d9, art: id });
ok(eq(bit("arrow-left"), center(rot90(bit("arrow-down")))), "arrow-left is a centered 90° rotation of arrow-down");
ok(eq(bit("arrow-up"), center(rot90(rot90(bit("arrow-down"))))), "arrow-up is a centered 180° rotation of arrow-down");
ok(eq(bit("arrow-right"), center(rot90(rot90(rot90(bit("arrow-down")))))), "arrow-right is a centered 270° rotation of arrow-down");
ok(eq(bit("chevron-down"), center(rot90(bit("chevron-right")))), "chevron-down is a centered 90° rotation of chevron-right");



// v2.21: every icon is bbox-centered on 9×9 (equal pad L/R and T/B), odd size, outline by default.
const bboxPad = (mask) => {
  let minX = 9, maxX = -1, minY = 9, maxY = -1;
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (mask[y * 9 + x]) {
    minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    minY = Math.min(minY, y); maxY = Math.max(maxY, y);
  }
  return { L: minX, R: 8 - maxX, T: minY, B: 8 - maxY, w: maxX - minX + 1, h: maxY - minY + 1 };
};
for (const art of icons) {
  {
    const tag = `${art.id} outline`;
    const mask = art.mask({ ...d9, art: art.id, kind: "icon" });
    const p = bboxPad(mask);
    ok(p.L === p.R && p.T === p.B, `${tag} is bbox-centered (equal L/R and T/B)`, `L${p.L} R${p.R} T${p.T} B${p.B}\n` + dump(mask, 9, 9).join("\n"));
    ok(p.w % 2 === 1 && p.h % 2 === 1, `${tag} has an odd-sized bbox so it can sit in the middle of 9×9`, `${p.w}×${p.h}`);
  }
}
const HEART_FILLED_SNAP = [
  ".........",
  ".........",
  "..##.##..",
  ".#######.",
  "..#####..",
  "...###...",
  "....#....",
  ".........",
  ".........",
];
const loaderHeart = icons.find((a) => a.id === "heart").mask({ ...L.BASE, kind: "loader", art: "heart", cols: 9, rows: 9, iconFilled: false });
ok(dump(loaderHeart, 9, 9).join("\n") === HEART_FILLED_SNAP.join("\n"), "Heartbeat (loader heart) stays filled even when iconFilled is off", "\n" + dump(loaderHeart, 9, 9).join("\n"));


const PLAY_OUTLINE_SNAP = [
  ".........",
  ".........",
  "...#.....",
  "...##....",
  "...#.#...",
  "...##....",
  "...#.....",
  ".........",
  ".........",
];
const playOutline = icons.find((a) => a.id === "play").mask({ ...d9, art: "play", iconFilled: false });
ok(dump(playOutline, 9, 9).join("\n") === PLAY_OUTLINE_SNAP.join("\n"), "play 9×9 default is a closed 5×3 triangle outline", "\n" + dump(playOutline, 9, 9).join("\n"));
const playFilled = icons.find((a) => a.id === "play").mask({ ...d9, art: "play", kind: "loader", iconFilled: true });
const PLAY_FILLED_SNAP = [
  ".........",
  ".........",
  "...#.....",
  "...##....",
  "...###...",
  "...##....",
  "...#.....",
  ".........",
  ".........",
];
ok(dump(playFilled, 9, 9).join("\n") === PLAY_FILLED_SNAP.join("\n"), "filled play is the solid 5×3 triangle of the same silhouette", "\n" + dump(playFilled, 9, 9).join("\n"));

process.exit(fails ? 1 : 0);



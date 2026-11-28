import type { Config, Kind } from "./types";
import { hash } from "./rand";
import { flameRole, rocketRole } from "./special";

type Pt = [number, number];
export type ParamKey = "weight" | "density" | "scale";

export interface Art {
    id: string;
    label: string;
    kind: Kind;
    params: ParamKey[];
    mask: (c: Config) => boolean[];
}

// ---------- geometry helpers ----------
interface G {
    cols: number;
    rows: number;
    cx: number;
    cy: number;
    half: number;
    w: number;
}

const geo = (c: Config): G => {
    const S = Math.min(c.cols, c.rows);
    const margin = S >= 9 ? 1 : 0.5;
    return { cols: c.cols, rows: c.rows, cx: c.cols / 2, cy: c.rows / 2, half: S / 2 - margin, w: c.weight };
};

const segDist = (px: number, py: number, a: Pt, b: Pt) => {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l2 = dx * dx + dy * dy;
    let t = l2 === 0 ? 0 : ((px - a[0]) * dx + (py - a[1]) * dy) / l2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (a[0] + t * dx), py - (a[1] + t * dy));
};

const inPoly = (px: number, py: number, poly: Pt[]) => {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const [xi, yi] = poly[i];
        const [xj, yj] = poly[j];
        if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
};

interface Prim {
    lines?: Pt[][]; // polylines (stroked)
    polys?: Pt[][]; // filled polygons
    rings?: { c: Pt; r: number }[]; // stroked circles
    discs?: { c: Pt; r: number }[]; // filled circles
}

const raster = (c: Config, build: (g: G) => Prim): boolean[] => {
    const g = geo(c);
    const prim = build(g);
    const out = new Array<boolean>(c.cols * c.rows).fill(false);
    const T = (p: Pt): Pt => [g.cx + p[0] * g.half, g.cy + p[1] * g.half];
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
            if (!on) for (const p of polys) if (inPoly(px, py, p)) { on = true; break; }
            if (!on) for (const r of rings) if (Math.abs(Math.hypot(px - r.c[0], py - r.c[1]) - r.r) <= hw) { on = true; break; }
            if (!on) for (const r of discs) if (Math.hypot(px - r.c[0], py - r.c[1]) <= r.r) { on = true; break; }
            out[y * c.cols + x] = on;
        }
    }
    return out;
};

/** Ring radius that lands on cell centres for a 1-cell stroke. */
const ringR = (g: G) => (g.half - 0.5) / g.half;

/** Polyline on the canonical 0..8 grid, scaled to any cols×rows with no gaps. */
const strokeCanon = (c: Config, paths: Pt[][]): boolean[] => {
    const out = new Array<boolean>(c.cols * c.rows).fill(false);
    const mx = (x: number) => (x * (c.cols - 1)) / 8;
    const my = (y: number) => (y * (c.rows - 1)) / 8;
    const set = (x: number, y: number) => {
        const xi = Math.round(x);
        const yi = Math.round(y);
        if (xi >= 0 && xi < c.cols && yi >= 0 && yi < c.rows) out[yi * c.cols + xi] = true;
    };
    for (const path of paths) {
        for (let i = 0; i < path.length - 1; i++) {
            const x0 = mx(path[i][0]), y0 = my(path[i][1]);
            const x1 = mx(path[i + 1][0]), y1 = my(path[i + 1][1]);
            const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 4));
            for (let k = 0; k <= n; k++) {
                const t = k / n;
                set(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t);
            }
        }
    }
    return out;
};

const stampCanon = (c: Config, pts: Pt[]): boolean[] => {
    const out = new Array<boolean>(c.cols * c.rows).fill(false);
    const set = (x: number, y: number) => {
        const xi = Math.round(x);
        const yi = Math.round(y);
        if (xi >= 0 && xi < c.cols && yi >= 0 && yi < c.rows) out[yi * c.cols + xi] = true;
    };
    for (const [x, y] of pts) set((x * (c.cols - 1)) / 8, (y * (c.rows - 1)) / 8);
    return out;
};

const mirrorLR = (c: Config, out: boolean[]): boolean[] => {
    for (let y = 0; y < c.rows; y++) {
        for (let x = 0; x < c.cols; x++) {
            const a = y * c.cols + x;
            const b = y * c.cols + (c.cols - 1 - x);
            out[a] = out[b] = out[a] || out[b];
        }
    }
    return out;
};


/** Parse a 9-row canonical bitmap (`#` on, `.` off), then scale it or fill a polygon. */
const parseCanonBits = (art: string): boolean[] => {
    const rows = art.trim().split("\n").map((r) => r.trim());
    const out = new Array<boolean>(81).fill(false);
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (rows[y]?.[x] === "#") out[y * 9 + x] = true;
    return out;
};

/** Rotate a 9×9 bitmap 90° clockwise. */
const rotate9 = (bits: boolean[]): boolean[] => {
    const o = new Array<boolean>(81).fill(false);
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (bits[y * 9 + x]) o[x * 9 + (8 - y)] = true;
    return o;
};

/** Translate a 9×9 bitmap so its bbox is as centered as possible (extra pad goes bottom / right). */
const center9 = (bits: boolean[]): boolean[] => {
    let minX = 9, maxX = -1, minY = 9, maxY = -1;
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (bits[y * 9 + x]) {
        minX = Math.min(minX, x); maxX = Math.max(maxX, x);
        minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    }
    if (maxX < 0) return bits;
    const dx = Math.floor((9 - (maxX - minX + 1)) / 2) - minX;
    const dy = Math.floor((9 - (maxY - minY + 1)) / 2) - minY;
    if (dx === 0 && dy === 0) return bits;
    const o = new Array<boolean>(81).fill(false);
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (bits[y * 9 + x]) {
        const xx = x + dx, yy = y + dy;
        if (xx >= 0 && xx < 9 && yy >= 0 && yy < 9) o[yy * 9 + xx] = true;
    }
    return o;
};

const dilate4 = (m: boolean[], cols: number, rows: number, times: number): boolean[] => {
    let cur = m;
    for (let t = 0; t < times; t++) {
        const n = cur.slice();
        for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
                if (cur[y * cols + x]) continue;
                if ((x > 0 && cur[y * cols + x - 1]) || (x + 1 < cols && cur[y * cols + x + 1]) || (y > 0 && cur[(y - 1) * cols + x]) || (y + 1 < rows && cur[(y + 1) * cols + x])) n[y * cols + x] = true;
            }
        }
        cur = n;
    }
    return cur;
};

/**
 * Stamp a canonical 9×9 bitmap onto any grid (nearest-neighbour) and thicken by weight
 * (weight 1 = the authored 1-cell stroke).
 */
const stamp9 = (c: Config, bits: boolean[]): boolean[] => {
    let out: boolean[];
    if (c.cols === 9 && c.rows === 9) out = bits.slice();
    else {
        out = new Array<boolean>(c.cols * c.rows).fill(false);
        for (let y = 0; y < c.rows; y++) {
            for (let x = 0; x < c.cols; x++) {
                const sx = Math.min(8, Math.max(0, Math.floor(((x + 0.5) / c.cols) * 9)));
                const sy = Math.min(8, Math.max(0, Math.floor(((y + 0.5) / c.rows) * 9)));
                out[y * c.cols + x] = bits[sy * 9 + sx];
            }
        }
    }
    const extra = Math.max(0, Math.round(c.weight) - 1);
    return extra ? dilate4(out, c.cols, c.rows, extra) : out;
};

// ---------- icon bitmaps (9×9, 1-cell stroke, bbox-centered) ----------
// Icons are outline only. Smaller glyphs keep their natural size and sit
// in the middle of the grid; they do not have to fill the 7×7 live area.
// Prefer odd width and height so padding is equal on an odd grid.
// Filled variants are used only when a loader reuses an icon art
// (Heartbeat). Closed outlines are flood-filled; sparkle, heart and bolt
// have hand-authored solids.

const floodFill9 = (bits: boolean[]): boolean[] => {
    const out = bits.slice();
    const seen = new Array(81).fill(false);
    const q: number[] = [];
    const tryPush = (x: number, y: number) => {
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
        const i = q.pop()!;
        const x = i % 9, y = Math.floor(i / 9);
        tryPush(x + 1, y);
        tryPush(x - 1, y);
        tryPush(x, y + 1);
        tryPush(x, y - 1);
    }
    for (let i = 0; i < 81; i++) if (!bits[i] && !seen[i]) out[i] = true;
    return out;
};

const ARROW_DOWN_9 = parseCanonBits(`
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

const CHEVRON_RIGHT_9 = parseCanonBits(`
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

const CHECK_9 = parseCanonBits(`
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

const CLOSE_9 = parseCanonBits(`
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

const PLUS_9 = parseCanonBits(`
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

const MINUS_9 = parseCanonBits(`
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

const PLAY_9 = parseCanonBits(`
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

const PLAY_FILLED_9 = parseCanonBits(`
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

const PAUSE_9 = parseCanonBits(`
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

const STOP_9 = parseCanonBits(`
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

const HEART_9 = parseCanonBits(`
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

const HEART_FILLED_9 = parseCanonBits(`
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



const BOLT_9 = parseCanonBits(`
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

const BOLT_FILLED_9 = parseCanonBits(`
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

const SPARKLE_9 = parseCanonBits(`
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

const SPARKLE_FILLED_9 = parseCanonBits(`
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

const SEARCH_9 = parseCanonBits(`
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

const MENU_9 = parseCanonBits(`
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

const ELLIPSIS_9 = parseCanonBits(`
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

const SUN_9 = parseCanonBits(`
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

const DOWNLOAD_9 = parseCanonBits(`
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

const CIRCLE_9 = parseCanonBits(`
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

const DOT_9 = parseCanonBits(`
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

/** If the row under the top of a heart has a one-cell center gap, fill it so the notch is only one cell deep. */
const shallowHeartNotch = (mask: boolean[], cols: number, rows: number): boolean[] => {
    const out = mask.slice();
    let top = -1;
    for (let y = 0; y < rows; y++) {
        if (out.slice(y * cols, (y + 1) * cols).some(Boolean)) {
            top = y;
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

const iconBits: Record<string, boolean[]> = {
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
    dot: DOT_9,
};

const iconFilledBits: Record<string, boolean[]> = {
    play: PLAY_FILLED_9,
    pause: floodFill9(PAUSE_9),
    stop: floodFill9(STOP_9),
    heart: HEART_FILLED_9,
    bolt: BOLT_FILLED_9,
    sparkle: SPARKLE_FILLED_9,
    search: floodFill9(SEARCH_9),
    sun: floodFill9(SUN_9),
    circle: floodFill9(CIRCLE_9),
};

const iconLabels: Record<string, string> = {
    "arrow-right": "Arrow right", "arrow-left": "Arrow left", "arrow-up": "Arrow up", "arrow-down": "Arrow down",
    "chevron-right": "Chevron right", "chevron-left": "Chevron left", "chevron-up": "Chevron up", "chevron-down": "Chevron down",
    check: "Check", close: "Close", plus: "Plus", minus: "Minus", play: "Play", pause: "Pause", stop: "Stop", heart: "Heart",
    bolt: "Bolt", sparkle: "Sparkle", search: "Search", menu: "Menu", ellipsis: "More", sun: "Sun", download: "Download", circle: "Circle", dot: "Dot",
};

const icons: Art[] = Object.keys(iconBits).map((id) => ({
    id,
    label: iconLabels[id],
    kind: "icon" as const,
    params: ["weight"] as ParamKey[],
    mask: (c: Config) => {
        const useFilled = c.kind !== "icon";
        const bits = useFilled ? (iconFilledBits[id] ?? iconBits[id]) : iconBits[id];
        const m = stamp9(c, bits);
        return id === "heart" && useFilled ? shallowHeartNotch(m, c.cols, c.rows) : m;
    },
}));

// ---------- loader shapes ----------
const frameLines = (g: G): Prim => {
    const r = (g.half - 0.5) / g.half;
    return { lines: [[[-r, -r], [r, -r], [r, r], [-r, r], [-r, -r]]] };
};

const loaderPrims: Record<string, { label: string; prim: (g: G) => Prim; mask?: (c: Config) => boolean[]; params?: ParamKey[] }> = {
    ring: { label: "Ring", prim: (g) => ({ rings: [{ c: [0, 0], r: ringR(g) }] }) },
    frame: { label: "Frame", prim: frameLines },
    corner: {
        label: "Corner",
        prim: (g) => {
            const r = (g.half - 0.5) / g.half;
            return { lines: [[[-r, -r], [-r, r], [r, r]]] };
        },
    },
    target: { label: "Target", prim: (g) => ({ rings: [{ c: [0, 0], r: ringR(g) }], discs: [{ c: [0, 0], r: 0.2 }] }) },
    diamond: {
        label: "Diamond",
        prim: (g) => {
            const r = (g.half - 0.5) / g.half;
            return { lines: [[[0, -r], [r, 0], [0, r], [-r, 0], [0, -r]]] };
        },
    },
    arc: {
        label: "Arc",
        prim: (g) => {
            const r = ringR(g);
            const pts: Pt[] = [];
            for (let i = 0; i <= 24; i++) {
                const a = Math.PI * (0.12 + (0.76 * i) / 24);
                pts.push([-Math.cos(a) * r, Math.sin(a) * r * 0.85 - 0.1]);
            }
            return { lines: [pts] };
        },
    },
    smile: {
        label: "Smile",
        prim: () => ({}),
        // Canonical 9×9: eyes at (2,2)/(6,2), mouth a U with corners at the same height.
        // Scaled to any grid, then mirrored so the face stays left-right symmetric.
        mask: (c) => {
            const { cols, rows } = c;
            const out = new Array<boolean>(cols * rows).fill(false);
            const set = (x: number, y: number) => {
                const xi = Math.round(x), yi = Math.round(y);
                if (xi >= 0 && xi < cols && yi >= 0 && yi < rows) out[yi * cols + xi] = true;
            };
            const canon: Pt[] = [[2, 2], [6, 2], [1, 5], [2, 6], [3, 7], [4, 7], [5, 7], [6, 6], [7, 5]];
            for (const [cx, cy] of canon) set((cx * (cols - 1)) / 8, (cy * (rows - 1)) / 8);
            for (let y = 0; y < rows; y++) {
                for (let x = 0; x < cols; x++) {
                    const a = y * cols + x, b = y * cols + (cols - 1 - x);
                    out[a] = out[b] = out[a] || out[b];
                }
            }
            return out;
        },
    },
    spokes: {
        label: "Spokes",
        prim: (g) => {
            const lines: Pt[][] = [];
            const R = ringR(g);
            for (let i = 0; i < 8; i++) {
                const a = (i * Math.PI) / 4;
                lines.push([[Math.cos(a) * R * 0.62, Math.sin(a) * R * 0.62], [Math.cos(a) * R, Math.sin(a) * R]]);
            }
            return { lines };
        },
    },
    block: { label: "Block", prim: (g) => { const r = (g.half - 0.5) / g.half; return { polys: [[[-r - 0.2, -r - 0.2], [r + 0.2, -r - 0.2], [r + 0.2, r + 0.2], [-r - 0.2, r + 0.2]]] }; } },
    disc: { label: "Disc", prim: (g) => ({ discs: [{ c: [0, 0], r: (g.half + 0.4) / g.half }] }) },
    row: {
        label: "Typing",
        prim: () => ({ discs: [{ c: [-0.62, 0], r: 0.18 }, { c: [0, 0], r: 0.18 }, { c: [0.62, 0], r: 0.18 }] }),
        // Three dots centered on a square grid (9×9 → row 4, columns 2/4/6), so Typing is no longer a wide 9×5 strip.
        mask: (c) => {
            const { cols, rows } = c;
            const out = new Array<boolean>(cols * rows).fill(false);
            const y = Math.floor(rows / 2);
            const mid = Math.floor(cols / 2);
            const span = Math.max(1, Math.round((cols - 1) / 4));
            for (const x of [mid - span, mid, mid + span]) {
                if (x >= 0 && x < cols) out[y * cols + x] = true;
            }
            return out;
        },
    },
    bars: {
        label: "Bars",
        prim: () => ({}),
        mask: (c) => {
            // Full-height columns in every other cell: a meter rhythm then fills each bar from the bottom.
            const out = new Array<boolean>(c.cols * c.rows).fill(false);
            for (let x = 0; x < c.cols; x += 2)
                for (let y = 0; y < c.rows; y++) out[y * c.cols + x] = true;
            return out;
        },
    },
    grid: { label: "Grid", prim: () => ({}), mask: (c) => new Array<boolean>(c.cols * c.rows).fill(true) },
    bullseye: {
        label: "Bullseye",
        prim: () => ({}),
        mask: (c) => mirrorLR(c, stampCanon(c, [
            [4, 4],
            [4, 2], [2, 4], [6, 4], [4, 6], [3, 3], [5, 3], [3, 5], [5, 5],
            [4, 0], [0, 4], [8, 4], [4, 8],
            [1, 1], [7, 1], [1, 7], [7, 7],
            [0, 2], [0, 6], [8, 2], [8, 6], [2, 0], [6, 0], [2, 8], [6, 8],
        ])),
    },
    ecg: {
        label: "Monitor",
        prim: () => ({}),
        mask: (c) => strokeCanon(c, [[[0, 4], [2, 4], [3, 1], [4, 7], [5, 3], [6, 4], [8, 4]]]),
    },
    helix: {
        label: "DNA",
        prim: () => ({}),
        mask: (c) => {
            const left: Pt[] = [];
            const right: Pt[] = [];
            for (let i = 0; i <= 16; i++) {
                const t = i / 16;
                const y = t * 8;
                const a = Math.sin(t * Math.PI * 2) * 3.5;
                left.push([4 + a, y]);
                right.push([4 - a, y]);
            }
            return mirrorLR(c, strokeCanon(c, [left, right]));
        },
    },
    arcs: {
        label: "Arcs",
        prim: () => ({}),
        mask: (c) => {
            const left: Pt[] = [];
            const right: Pt[] = [];
            // Parenthesis-like half circles with a gap at the top and bottom, plus a centre dot.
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
                const cx = Math.round((4 * (c.cols - 1)) / 8);
                const cy = Math.round((4 * (c.rows - 1)) / 8);
                return on || (x === cx && y === cy);
            });
        },
    },
    triangle: {
        label: "Triangle",
        prim: () => ({}),
        mask: (c) => mirrorLR(c, strokeCanon(c, [[[4, 0], [8, 8], [0, 8], [4, 0]]])),
    },
    pacman: {
        label: "Pac-Man",
        prim: () => ({}),
        params: [],
        mask: (c) => new Array<boolean>(c.cols * c.rows).fill(true),
    },
    pond: {
        label: "Ripple",
        prim: () => ({}),
        params: [],
        mask: (c) => new Array<boolean>(c.cols * c.rows).fill(true),
    },
    usflag: {
        label: "US Flag",
        prim: () => ({}),
        params: [],
        mask: (c) => new Array<boolean>(c.cols * c.rows).fill(true),
    },
    rocket: {
        label: "Rocket",
        prim: () => ({}),
        params: [],
        mask: (c) => {
            const out = new Array<boolean>(c.cols * c.rows).fill(false);
            for (let y = 0; y < c.rows; y++)
                for (let x = 0; x < c.cols; x++)
                    if (rocketRole(x, y, c.cols, c.rows)) out[y * c.cols + x] = true;
            return out;
        },
    },
    flame: {
        label: "Flame",
        prim: () => ({}),
        params: [],
        mask: (c) => {
            const out = new Array<boolean>(c.cols * c.rows).fill(false);
            for (let y = 0; y < c.rows; y++)
                for (let x = 0; x < c.cols; x++)
                    if (flameRole(x, y, c.cols, c.rows)) out[y * c.cols + x] = true;
            return out;
        },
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
        },
    },
    aventador: {
        label: "Aventador",
        prim: () => ({}),
        params: [],
        // One Aventador taillight: two 5-tall chevrons pointing right, joined by a
        // horizontal spine on the middle row from the left edge through both tips
        // (the Y-light bar). 7 wide, centered on 9×9 (and on larger grids).
        mask: (c: Config) => {
            const canon = [
                ".........",
                ".........",
                ".#...#...",
                "..#...#..",
                ".#######.",
                "..#...#..",
                ".#...#...",
                ".........",
                ".........",
            ];
            const { cols, rows } = c;
            const out = new Array<boolean>(cols * rows).fill(false);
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
        },
    },
};

const loaders: Art[] = Object.entries(loaderPrims).map(([id, v]) => ({
    id,
    label: v.label,
    kind: "loader" as const,
    params: (v.params ?? ["weight"]) as ParamKey[],
    mask: v.mask ?? ((c: Config) => raster(c, v.prim)),
}));

// ---------- patterns ----------
const bayer4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
];
const mod = (a: number, n: number) => ((a % n) + n) % n;

type PatFn = (x: number, y: number, c: Config) => boolean;
const patterns: Record<string, { label: string; params: ParamKey[]; fn: PatFn }> = {
    checker: { label: "Checker", params: ["scale"], fn: (x, y, c) => (Math.floor(x / c.scale) + Math.floor(y / c.scale)) % 2 === 0 },
    "stripes-h": { label: "Stripes H", params: ["scale", "density"], fn: (_x, y, c) => { const p = c.scale * 2; return mod(y, p) < Math.max(1, Math.round(p * c.density)); } },
    "stripes-v": { label: "Stripes V", params: ["scale", "density"], fn: (x, _y, c) => { const p = c.scale * 2; return mod(x, p) < Math.max(1, Math.round(p * c.density)); } },
    "stripes-d": { label: "Stripes diagonal", params: ["scale", "density"], fn: (x, y, c) => { const p = c.scale * 2; return mod(x + y, p) < Math.max(1, Math.round(p * c.density)); } },
    dots: { label: "Dot lattice", params: ["scale"], fn: (x, y, c) => { const p = c.scale + 1; return mod(x, p) === 0 && mod(y, p) === 0; } },
    "dots-hex": { label: "Hex dots", params: ["scale"], fn: (x, y, c) => { const p = c.scale + 1; const r = Math.floor(y / p); return mod(y, p) === 0 && mod(x + (r % 2) * Math.ceil(p / 2), p) === 0; } },
    bayer: { label: "Dither", params: ["density"], fn: (x, y, c) => bayer4[mod(y, 4)][mod(x, 4)] / 16 < c.density },
    noise: { label: "Noise", params: ["density"], fn: (x, y, c) => hash(c.seed, mod(x, c.cols), mod(y, c.rows)) < c.density },
    gradient: { label: "Dither gradient", params: [], fn: (x, y, c) => bayer4[mod(y, 4)][mod(x, 4)] / 16 + 0.03 < x / Math.max(1, c.cols - 1) },
    vignette: { label: "Vignette", params: [], fn: (x, y, c) => { const dx = (x + 0.5 - c.cols / 2) / (c.cols / 2); const dy = (y + 0.5 - c.rows / 2) / (c.rows / 2); return bayer4[mod(y, 4)][mod(x, 4)] / 16 + 0.03 < Math.min(1, Math.hypot(dx, dy)); } },
    "plus-grid": { label: "Plus grid", params: ["scale"], fn: (x, y, c) => { const p = c.scale + 3; const a = mod(x, p); const b = mod(y, p); return (a === 1 && b <= 2) || (b === 1 && a <= 2); } },
    zigzag: { label: "Zigzag", params: ["scale", "weight"], fn: (x, y, c) => { const s = c.scale + 1; const tw = Math.abs(mod(x, s * 2) - s); return mod(y + tw, s * 2 + 2) < Math.max(1, c.weight); } },
    waves: { label: "Waves", params: ["scale", "weight"], fn: (x, y, c) => { const A = c.scale; const P = 4 * c.scale + 4; return mod(Math.round(y - A * Math.sin((x * Math.PI * 2) / P)), P / 2 + 2) < Math.max(1, c.weight); } },
    bricks: { label: "Bricks", params: ["scale"], fn: (x, y, c) => { const h = c.scale + 1; const w = h * 2 + 1; const r = Math.floor(y / h); return mod(y, h) === 0 || mod(x + (r % 2) * Math.ceil(w / 2), w) === 0; } },
    squares: { label: "Squares", params: ["scale"], fn: (x, y, c) => { const d = Math.max(Math.abs(x - Math.floor(c.cols / 2)), Math.abs(y - Math.floor(c.rows / 2))); return mod(d, c.scale * 2) < c.scale; } },
    diamonds: { label: "Diamonds", params: ["scale", "weight"], fn: (x, y, c) => { const d = Math.abs(x - Math.floor(c.cols / 2)) + Math.abs(y - Math.floor(c.rows / 2)); return mod(d, c.scale + 2) < Math.max(1, c.weight); } },
    rings: { label: "Rings", params: ["scale"], fn: (x, y, c) => { const d = Math.hypot(x - Math.floor(c.cols / 2), y - Math.floor(c.rows / 2)); return mod(Math.round(d), c.scale * 2) < c.scale; } },
    crosshatch: { label: "Crosshatch", params: ["scale"], fn: (x, y, c) => { const p = c.scale + 2; return mod(x + y, p) === 0 || mod(x - y, p) === 0; } },
};

const patternArts: Art[] = Object.entries(patterns).map(([id, v]) => ({
    id,
    label: v.label,
    kind: "pattern" as const,
    params: v.params,
    mask: (c: Config) => {
        const out = new Array<boolean>(c.cols * c.rows);
        for (let y = 0; y < c.rows; y++) for (let x = 0; x < c.cols; x++) out[y * c.cols + x] = v.fn(x, y, c);
        return out;
    },
}));

export function samplePattern(c: Config, x: number, y: number): boolean | null {
    const rec = patterns[c.art];
    if (!rec) return null;
    return rec.fn(x, y, c);
}

/** Whether the pattern formula is periodic in the current grid (fn(x+cols,y) === fn(x,y) and same in y). */
export function patternWraps(c: Config): { x: boolean; y: boolean } {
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

export const ARTS: Art[] = [...loaders, ...icons, ...patternArts];
export const ART_BY_ID: Record<string, Art> = Object.fromEntries(ARTS.map((a) => [a.id, a]));
export const artsOfKind = (k: Kind) => ARTS.filter((a) => a.kind === k);

export function buildMask(c: Config): boolean[] {
    const art = ART_BY_ID[c.art] ?? ARTS[0];
    let m = art.mask(c);
    if (c.flipX || c.flipY) {
        const o = new Array<boolean>(m.length);
        for (let y = 0; y < c.rows; y++)
            for (let x = 0; x < c.cols; x++) o[y * c.cols + x] = m[(c.flipY ? c.rows - 1 - y : y) * c.cols + (c.flipX ? c.cols - 1 - x : x)];
        m = o;
    }
    if (c.invert) m = m.map((v) => !v);
    return m;
}

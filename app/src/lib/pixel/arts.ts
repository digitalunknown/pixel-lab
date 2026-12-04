import type { Config, Kind } from "./types";
import { hash } from "./rand";
import { flameRole, globeOnAtRest, rocketRole } from "./special";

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
        // Full field: a rocket climbs the centre column, then an 8-ray burst plus
        // off-axis crackle sparkles light around it. Occupancy keeps unused cells dark.
        mask: (c) => new Array<boolean>(c.cols * c.rows).fill(true),
    },
    aventador: {
        label: "Aventador",
        prim: () => ({}),
        params: [],
        // One Aventador taillight: three identical 5-tall chevrons pointing right, joined
        // by a horizontal spine on the middle row through all three tips, with 2-col gaps
        // between the arms. 12×5 motif (the right chevron's tip is the middle-row pixel
        // one column past its arms), centered on the 16×9 bake with even 2-col / 2-row margins.
        mask: (c: Config) => {
            const motif = [
                ".#...#...#..",
                "..#...#...#.",
                ".###########",
                "..#...#...#.",
                ".#...#...#..",
            ];
            const mw = motif[0].length, mh = motif.length;
            const { cols, rows } = c;
            const out = new Array<boolean>(cols * rows).fill(false);
            const ox = Math.floor((cols - mw) / 2);
            const oy = Math.floor((rows - mh) / 2);
            for (let y = 0; y < mh; y++) {
                for (let x = 0; x < mw; x++) {
                    if (motif[y][x] !== "#") continue;
                    const gx = ox + x, gy = oy + y;
                    if (gx >= 0 && gx < cols && gy >= 0 && gy < rows) out[gy * cols + gx] = true;
                }
            }
            return out;
        },
    },
    globe: {
        label: "Earth",
        prim: () => ({}),
        params: [],
        // Thin circular outline, equator and a central meridian at rest (ω = 0).
        // Rotation is occupancy on the Globe rhythm (see globeDots).
        mask: (c: Config) => {
            const { cols, rows } = c;
            const out = new Array<boolean>(cols * rows).fill(false);
            for (let y = 0; y < rows; y++)
                for (let x = 0; x < cols; x++)
                    if (globeOnAtRest(x, y, cols, rows)) out[y * cols + x] = true;
            return out;
        },
    },
    marquee: {
        label: "Marquee",
        prim: () => ({}),
        params: [],
        mask: (c: Config) => new Array<boolean>(c.cols * c.rows).fill(true),
    },
    clock: {
        label: "Local time",
        prim: () => ({}),
        params: [],
        mask: (c: Config) => new Array<boolean>(c.cols * c.rows).fill(true),
    },
    sonar: {
        label: "Sonar",
        prim: () => ({}),
        params: [],
        mask: (c: Config) => new Array<boolean>(c.cols * c.rows).fill(true),
    },
    weather: {
        label: "Weather",
        prim: () => ({}),
        params: [],
        mask: (c: Config) => new Array<boolean>(c.cols * c.rows).fill(true),
    },
    plasma: {
        label: "Plasma",
        prim: () => ({}),
        params: [],
        mask: (c: Config) => new Array<boolean>(c.cols * c.rows).fill(true),
    },
    lava: {
        label: "Lava lamp",
        prim: () => ({}),
        params: [],
        mask: (c: Config) => new Array<boolean>(c.cols * c.rows).fill(true),
    },
    think: {
        label: "Thinking",
        prim: () => ({}),
        params: [],
        mask: (c: Config) => new Array<boolean>(c.cols * c.rows).fill(true),
    },
    upload: {
        label: "Upload",
        prim: () => ({}),
        params: [],
        mask: (c: Config) => new Array<boolean>(c.cols * c.rows).fill(true),
    },
    ufo: {
        label: "UFO",
        prim: () => ({}),
        params: [],
        mask: (c: Config) => new Array<boolean>(c.cols * c.rows).fill(true),
    },
    "battery-full": {
        label: "Battery full",
        prim: () => ({}),
        params: [],
        mask: (c: Config) => new Array<boolean>(c.cols * c.rows).fill(true),
    },
    "battery-low": {
        label: "Battery low",
        prim: () => ({}),
        params: [],
        mask: (c: Config) => new Array<boolean>(c.cols * c.rows).fill(true),
    },
    subway: {
        label: "Subway",
        prim: () => ({}),
        params: [],
        mask: (c: Config) => new Array<boolean>(c.cols * c.rows).fill(true),
    },
    orb: {
        label: "Thinking orb",
        prim: () => ({}),
        params: [],
        mask: (c: Config) => new Array<boolean>(c.cols * c.rows).fill(true),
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
const bayer3 = [
    [0, 7, 3],
    [6, 5, 1],
    [4, 2, 8],
];
const bayer2 = [
    [0, 2],
    [3, 1],
];
const mod = (a: number, n: number) => ((a % n) + n) % n;

const gcd = (a: number, b: number): number => {
    let x = Math.abs(a), y = Math.abs(b);
    while (y) { const t = y; y = x % y; x = t; }
    return x || 1;
};

/** Nearest positive divisor of `n` to `desired`. When distances tie, prefer the larger (so a period-6/12 motif snaps to 9, not 3). */
export function snapPeriod(desired: number, n: number): number {
    const want = Math.max(1, Math.round(desired));
    if (n <= 1) return 1;
    if (want <= 1) return 1;
    if (n % want === 0) return want;
    // Never snap to 1 (that collapses the motif to all-on / all-off); if n is prime the period is n itself.
    let best = n;
    let bestDist = Math.abs(n - want);
    for (let p = 2; p < n; p++) {
        if (n % p !== 0) continue;
        const dist = Math.abs(p - want);
        if (dist < bestDist || (dist === bestDist && p > best)) {
            bestDist = dist;
            best = p;
        }
    }
    return best;
}

const wrapAbs = (i: number, n: number) => {
    const d = mod(i, n);
    return Math.min(d, n - d);
};

const ditherSize = (n: number) => {
    if (n % 4 === 0) return 4;
    if (n % 3 === 0) return 3;
    if (n % 2 === 0) return 2;
    return 1;
};

const ditherThresh = (x: number, y: number, c: Config): number => {
    const px = ditherSize(c.cols);
    const py = ditherSize(c.rows);
    if (px === 4 && py === 4) return bayer4[mod(y, 4)][mod(x, 4)] / 16;
    if (px === 3 && py === 3) return bayer3[mod(y, 3)][mod(x, 3)] / 9;
    if (px === 2 && py === 2) return bayer2[mod(y, 2)][mod(x, 2)] / 4;
    return hash(c.seed, mod(x, c.cols), mod(y, c.rows));
};


const hexLattice = (c: Config) => {
    const want = c.scale + 1;
    const px = snapPeriod(want, c.cols);
    const wantShift = Math.max(1, Math.ceil(px / 3));
    let best: { py: number; shift: number; dist: number } | null = null;
    for (let py = 1; py <= c.rows; py++) {
        if (c.rows % py !== 0) continue;
        const courses = c.rows / py;
        for (let shift = 0; shift < px; shift++) {
            if ((courses * shift) % px !== 0) continue;
            const dist = Math.abs(py - want) + 0.25 * Math.abs(shift - wantShift) + (shift === 0 ? 2.2 : 0);
            if (!best || dist < best.dist || (dist === best.dist && py > best.py)) best = { py, shift, dist };
        }
    }
    return best ?? { py: snapPeriod(want, c.rows), shift: 0 };
};

type PatFn = (x: number, y: number, c: Config) => boolean;
const patterns: Record<string, { label: string; params: ParamKey[]; fn: PatFn }> = {
    // Classic block checker when 2×scale divides both axes; otherwise a period-3
    // 2-on 1-off diagonal checker (a 2-colour block checker cannot wrap on an odd grid).
    checker: { label: "Checker", params: ["scale"], fn: (x, y, c) => {
        const b = Math.max(1, c.scale);
        if ((c.cols % (2 * b) === 0) && (c.rows % (2 * b) === 0)) {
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
    dots: { label: "Dot lattice", params: ["scale"], fn: (x, y, c) => { const p = c.scale + 1; return mod(x, p) === 0 && mod(y, p) === 0; } },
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
        const wave = 0.5 - 0.5 * Math.cos((Math.PI * 2 * (x + 0.5)) / Math.max(1, c.cols));
        return ditherThresh(x, y, c) + 0.03 < wave;
    } },
    // Separable cosine window, dark at every edge, so a tiled copy is a repeating vignette unit with matching edges.
    vignette: { label: "Vignette", params: [], fn: (x, y, c) => {
        const vx = 0.5 - 0.5 * Math.cos((Math.PI * 2 * (x + 0.5)) / Math.max(1, c.cols));
        const vy = 0.5 - 0.5 * Math.cos((Math.PI * 2 * (y + 0.5)) / Math.max(1, c.rows));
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
        return mod(Math.round(y - mid - A * Math.sin((x * Math.PI * 2) / Px)), Py) < Math.max(1, c.weight);
    } },
    bricks: { label: "Bricks", params: ["scale"], fn: (x, y, c) => {
        const h = snapPeriod(c.scale + 1, c.rows);
        const w = snapPeriod((c.scale + 1) * 2 + 1, c.cols);
        const r = Math.floor(y / h);
        const courses = Math.max(1, Math.floor(c.rows / h));
        const shift = (courses % 2 === 0)
            ? Math.ceil(w / 2) * (r % 2)
            : Math.round(w / courses) * (r % courses);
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
    } },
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

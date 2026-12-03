/** 5×7 bitmap glyphs. Each glyph is 7 row masks; bit 16 is the leftmost column. */
export const FONT_W = 5;
export const FONT_H = 7;
export const FONT_GAP = 1;

export const GLYPHS: Record<string, number[]> = {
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
    "\"": [10, 10, 0, 0, 0, 0, 0],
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
    "z": [0, 0, 31, 2, 4, 8, 31],
};

export interface FontCell { x: number; y: number }

/** Lay out `text` on a 5×7 grid with a 1-cell gap between letters. Unknown glyphs are skipped (space is kept). */
export function layoutLabel(text: string): { cols: number; rows: number; cells: FontCell[]; text: string } {
    const raw = (text || "Loading").slice(0, 48);
    const chars = [...raw];
    const cells: FontCell[] = [];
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
                if (bits & (16 >> col)) cells.push({ x: x + col, y: row });
            }
        }
        x += FONT_W + FONT_GAP;
    }
    const cols = Math.max(0, x - FONT_GAP);
    return { cols: Math.max(cols, 1), rows: FONT_H, cells, text: raw };
}

/** Default city ticker, including a trailing gap so the loop doesn't slam TOKYO into NEW YORK. */
export const DEFAULT_MARQUEE_TEXT = "NEW YORK  LOS ANGELES  TORONTO  TOKYO";

const TRAIL_GAP = "  ";

export function normalizeMarqueeText(raw: string | undefined | null): string {
    const s = (raw ?? "").replace(/\s+/g, " ").trim();
    return (s || DEFAULT_MARQUEE_TEXT).slice(0, 80);
}

/** Lay out `text` plus a trailing gap; `on(x, y)` reads the looping tape (y is 0..6 in glyph space). */
export function marqueeTape(text: string): { period: number; on: (x: number, y: number) => boolean } {
    const laid = layoutLabel(normalizeMarqueeText(text) + TRAIL_GAP);
    const set = new Set(laid.cells.map((c) => `${c.x},${c.y}`));
    const period = Math.max(1, laid.cols);
    return {
        period,
        on: (x, y) => set.has(`${((x % period) + period) % period},${y}`),
    };
}

/** 24-hour HH:MM — compact enough for a 43-wide strip at 5px pitch. */
export function formatClock(d: Date = new Date()): string {
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
}

export function colonLit(d: Date = new Date()): boolean {
    return d.getSeconds() % 2 === 0;
}

/** Cells of `text` centred in a cols×rows grid. Colon cells are included even when the colon is blinking off, so the caller can gate them. */
export function layoutCentered(text: string, cols: number, rows: number): { cells: FontCell[]; colon: FontCell[] } {
    const laid = layoutLabel(text);
    const ox = Math.floor((cols - laid.cols) / 2);
    const oy = Math.floor((rows - FONT_H) / 2);
    const cells: FontCell[] = [];
    const colon: FontCell[] = [];
    // Find colon columns in the source layout (glyph ":").
    const colonXs = new Set<number>();
    let x = 0;
    for (const ch of [...text]) {
        if (ch === ":") {
            for (let col = 0; col < FONT_W; col++) colonXs.add(x + col);
        }
        x += FONT_W + FONT_GAP;
    }
    for (const c of laid.cells) {
        const cell = { x: c.x + ox, y: c.y + oy };
        if (cell.x < 0 || cell.y < 0 || cell.x >= cols || cell.y >= rows) continue;
        if (colonXs.has(c.x)) colon.push(cell);
        else cells.push(cell);
    }
    return { cells, colon };
}

/** Whether grid cell (gx, gy) is lit for a centred clock at `date`. */
export function clockCellOn(gx: number, gy: number, cols: number, rows: number, date: Date = new Date()): boolean {
    const { cells, colon } = layoutCentered(formatClock(date), cols, rows);
    if (cells.some((c) => c.x === gx && c.y === gy)) return true;
    return colonLit(date) && colon.some((c) => c.x === gx && c.y === gy);
}

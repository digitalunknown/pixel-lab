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
    "9": [14, 17, 17, 15, 1, 17, 14],
    "A": [14, 17, 17, 31, 17, 17, 17],
    "B": [30, 17, 17, 30, 17, 17, 30],
    "C": [14, 17, 16, 16, 16, 17, 14],
    "D": [30, 17, 17, 17, 17, 17, 30],
    "E": [31, 16, 16, 30, 16, 16, 31],
    "F": [31, 16, 16, 30, 16, 16, 16],
    "G": [14, 17, 16, 19, 17, 17, 14],
    "H": [17, 17, 17, 31, 17, 17, 17],
    "I": [14, 4, 4, 4, 4, 4, 14],
    "J": [15, 2, 2, 2, 2, 18, 12],
    "K": [17, 18, 20, 24, 20, 18, 17],
    "L": [16, 16, 16, 16, 16, 16, 31],
    "M": [17, 27, 21, 21, 17, 17, 17],
    "N": [17, 25, 21, 21, 19, 17, 17],
    "O": [14, 17, 17, 17, 17, 17, 14],
    "P": [30, 17, 17, 30, 16, 16, 16],
    "Q": [14, 17, 17, 17, 21, 18, 13],
    "R": [30, 17, 17, 30, 20, 18, 17],
    "S": [14, 17, 16, 14, 1, 17, 14],
    "T": [31, 4, 4, 4, 4, 4, 4],
    "U": [17, 17, 17, 17, 17, 17, 14],
    "V": [17, 17, 17, 17, 17, 10, 4],
    "W": [17, 17, 17, 21, 21, 27, 17],
    "X": [17, 17, 10, 4, 10, 17, 17],
    "Y": [17, 17, 10, 10, 4, 4, 4],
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
type MarqueeTape = { period: number; on: (x: number, y: number) => boolean };
// The live canvas asks for the tape once per cell group per frame (hundreds of times a frame), so lay the text out once per string.
const TAPES = new Map<string, MarqueeTape>();
export function marqueeTape(text: string): MarqueeTape {
    const hit = TAPES.get(text);
    if (hit) return hit;
    const laid = layoutMarquee(normalizeMarqueeText(text) + TRAIL_GAP);
    const set = new Set(laid.cells.map((c) => `${c.x},${c.y}`));
    const period = Math.max(1, laid.cols);
    const tape: MarqueeTape = {
        period,
        on: (x, y) => set.has(`${((x % period) + period) % period},${y}`),
    };
    if (TAPES.size >= 32) TAPES.delete(TAPES.keys().next().value as string);
    TAPES.set(text, tape);
    return tape;
}

/** 24-hour HH:MM:SS. Uses the 3×5 clock font so the strip stays tight at a 5px pitch. */
export function formatClock(d: Date = new Date()): string {
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    const ss = String(d.getSeconds()).padStart(2, "0");
    return `${hh}:${mm}:${ss}`;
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
    // Colons stay on so HH:MM:SS stays readable as the seconds tick.
    const { cells, colon } = layoutClock(formatClock(date), cols, rows);
    return cells.some((c) => c.x === gx && c.y === gy) || colon.some((c) => c.x === gx && c.y === gy);
}

/** 3×5 clock font. Bit 4 is the leftmost column. Digits match Local time; letters and basic punctuation share the same style. Colons, periods, commas and apostrophes are one column. */
export const CLOCK_W = 3;
export const CLOCK_H = 5;
export const CLOCK_GAP = 1;
export const CLOCK_GLYPHS: Record<string, number[]> = {
    "0": [7, 5, 5, 5, 7],
    "1": [2, 6, 2, 2, 7],
    "2": [7, 1, 7, 4, 7],
    "3": [7, 1, 7, 1, 7],
    "4": [5, 5, 7, 1, 1],
    "5": [7, 4, 7, 1, 7],
    "6": [7, 4, 7, 5, 7],
    "7": [7, 1, 1, 1, 1],
    "8": [7, 5, 7, 5, 7],
    "9": [7, 5, 7, 1, 7],
    "A": [7, 5, 7, 5, 5],
    "B": [6, 5, 6, 5, 6],
    "C": [7, 4, 4, 4, 7],
    "D": [6, 5, 5, 5, 6],
    "E": [7, 4, 7, 4, 7],
    "F": [7, 4, 7, 4, 4],
    "G": [7, 4, 5, 5, 7],
    "H": [5, 5, 7, 5, 5],
    "I": [7, 2, 2, 2, 7],
    "J": [1, 1, 1, 5, 7],
    "K": [5, 6, 4, 6, 5],
    "L": [4, 4, 4, 4, 7],
    "M": [5, 7, 5, 5, 5],
    "N": [7, 5, 5, 5, 5],
    "O": [7, 5, 5, 5, 7],
    "P": [7, 5, 7, 4, 4],
    "Q": [7, 5, 5, 7, 1],
    "R": [7, 5, 7, 6, 5],
    "S": [7, 4, 7, 1, 7],
    "T": [7, 2, 2, 2, 2],
    "U": [5, 5, 5, 5, 7],
    "V": [5, 5, 5, 5, 2],
    "W": [5, 5, 5, 7, 5],
    "X": [5, 5, 2, 5, 5],
    "Y": [5, 5, 2, 2, 2],
    "Z": [7, 1, 2, 4, 7],
    ":": [0, 4, 0, 4, 0],
    " ": [0, 0, 0, 0, 0],
    ".": [0, 0, 0, 0, 4],
    ",": [0, 0, 0, 4, 4],
    "!": [2, 2, 2, 0, 2],
    "?": [7, 1, 2, 0, 2],
    "'": [2, 2, 0, 0, 0],
    "\"": [5, 5, 0, 0, 0],
    "-": [0, 0, 7, 0, 0],
    ";": [0, 2, 0, 2, 4],
    "/": [1, 1, 2, 4, 4],
    "+": [0, 2, 7, 2, 0],
    "=": [0, 7, 0, 7, 0],
    "_": [0, 0, 0, 0, 7],
    "(": [2, 4, 4, 4, 2],
    ")": [2, 1, 1, 1, 2],
};

const clockBit = (col: number) => 4 >> col;

/** Column width of one clock glyph: digits are 3, colons (and space) are 1. */
export function clockGlyphWidth(ch: string): number {
    return ch === ":" || ch === " " ? 1 : CLOCK_W;
}

/** Column width of a 3×5 text glyph: letters/digits are 3, a few punctuation marks are 1, space is 3. */
export function textGlyphWidth(ch: string): number {
    if (ch === ":" || ch === "." || ch === "'" || ch === ",") return 1;
    return CLOCK_W;
}

/** Lay out a string in the 3×5 clock font (uppercase letters) for the scrolling marquee tape. */
export function layoutMarquee(text: string): { cols: number; rows: number; cells: FontCell[] } {
    const chars = [...text];
    const cells: FontCell[] = [];
    let x = 0;
    for (const raw of chars) {
        const ch = raw.length === 1 && raw >= "a" && raw <= "z" ? raw.toUpperCase() : raw;
        const g = CLOCK_GLYPHS[ch] ?? CLOCK_GLYPHS["?"];
        const gw = textGlyphWidth(ch);
        for (let row = 0; row < CLOCK_H; row++) {
            const bits = g[row] ?? 0;
            for (let col = 0; col < gw; col++) {
                if (bits & clockBit(col)) cells.push({ x: x + col, y: row });
            }
        }
        x += gw + CLOCK_GAP;
    }
    return { cols: Math.max(1, x - CLOCK_GAP), rows: CLOCK_H, cells };
}

/** Width of `text` in the 3×5 clock font (1-col gaps, no trailing gap). */
export function clockTextWidth(text: string): number {
    const chars = [...text];
    if (!chars.length) return 1;
    let w = 0;
    for (let i = 0; i < chars.length; i++) {
        w += clockGlyphWidth(chars[i]);
        if (i < chars.length - 1) w += CLOCK_GAP;
    }
    return w;
}

/** Lay out a clock string in the 3×5 font, centred in a cols×rows grid. */
export function layoutClock(text: string, cols: number, rows: number): { cells: FontCell[]; colon: FontCell[] } {
    const chars = [...text];
    const tw = clockTextWidth(text);
    const ox = Math.floor((cols - tw) / 2);
    const oy = Math.floor((rows - CLOCK_H) / 2);
    const cells: FontCell[] = [];
    const colon: FontCell[] = [];
    let x = 0;
    for (const ch of chars) {
        const g = CLOCK_GLYPHS[ch] ?? CLOCK_GLYPHS["0"];
        const isColon = ch === ":";
        const gw = clockGlyphWidth(ch);
        for (let row = 0; row < CLOCK_H; row++) {
            const bits = g[row] ?? 0;
            for (let col = 0; col < gw; col++) {
                if (!(bits & clockBit(col))) continue;
                const cell = { x: ox + x + col, y: oy + row };
                if (cell.x < 0 || cell.y < 0 || cell.x >= cols || cell.y >= rows) continue;
                (isColon ? colon : cells).push(cell);
            }
        }
        x += gw + CLOCK_GAP;
    }
    return { cells, colon };
}

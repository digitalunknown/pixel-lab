import { CLOCK_H, FONT_H, clockCellOn, marqueeTape } from "./pixel-font";
import type { Config, Easing, Stop } from "./types";
import type { SpecialDot } from "./special";

export const isMarquee = (c: Pick<Config, "art" | "rhythm">) => c.art === "marquee" && c.rhythm === "marquee";
export const isClock = (c: Pick<Config, "art" | "rhythm">) => c.art === "clock" || c.art === "local-time" || c.rhythm === "clock";

const r3 = (n: number) => Math.round(n * 1000) / 1000;

/** Stepped occupancy: at t = i/P the cell shows bits[i] (hold / step-end). */
function tapeStops(bits: boolean[]): Stop[] {
    const P = bits.length;
    if (!P) return [{ t: 0, o: 0 }, { t: 1, o: 0 }];
    const stops: Stop[] = [{ t: 0, o: bits[0] ? 1 : 0 }];
    let prev = bits[0] ? 1 : 0;
    for (let i = 1; i < P; i++) {
        const o = bits[i] ? 1 : 0;
        if (o === prev) continue;
        stops.push({ t: Math.round((i / P) * 1e6) / 1e6, o });
        prev = o;
    }
    stops.push({ t: 1, o: bits[0] ? 1 : 0 });
    return stops;
}

/**
 * Wide departures-board ticker: the 3×5 clock-style text loops right-to-left.
 * One compact curve per font row; each column is a phase delay, so exports stay small.
 */
export function marqueeDots(cfg: Config, _easing: Easing): SpecialDot[] {
    const { cols, rows } = cfg;
    const tape = marqueeTape(cfg.text ?? "");
    const oy = Math.floor((rows - CLOCK_H) / 2);
    const fill = cfg.colors[0] ?? "#ffd000";
    const out: SpecialDot[] = [];
    for (let row = 0; row < CLOCK_H; row++) {
        const gy = oy + row;
        if (gy < 0 || gy >= rows) continue;
        const bits: boolean[] = [];
        for (let i = 0; i < tape.period; i++) bits.push(tape.on(i, row));
        const stops = tapeStops(bits);
        const P = tape.period;
        for (let gx = 0; gx < cols; gx++) {
            // p in (0, 1]: at t=0 the cell shows tape[gx]. Scrolling increases t, so the tape moves left.
            const p = Math.round((((P - (gx % P)) % P) / P) * 1e6) / 1e6;
            out.push({ gx, gy, fill, overlay: false, p, stops });
        }
    }
    return out;
}

/**
 * Placeholder lit cells for the live clock. Canvas and the React/HTML/Swift
 * exports evaluate the current local time; these stops are only a still fallback
 * (colon on) used by the SVG+CSS export.
 */
export function clockDots(cfg: Config, _easing: Easing): SpecialDot[] {
    const { cols, rows } = cfg;
    const fill = cfg.colors[0] ?? "#c8f000";
    const oy = Math.floor((rows - FONT_H) / 2);
    const on: Stop[] = [{ t: 0, o: 1 }, { t: 1, o: 1 }];
    const out: SpecialDot[] = [];
    let i = 0;
    const n = cols * FONT_H;
    for (let row = 0; row < FONT_H; row++) {
        const gy = oy + row;
        if (gy < 0 || gy >= rows) continue;
        for (let gx = 0; gx < cols; gx++) {
            // Unique phase so the live canvas can evaluate each cell against the wall clock.
            out.push({ gx, gy, fill, overlay: false, p: r3(n ? i / n : 0), stops: on });
            i++;
        }
    }
    return out;
}

export function clockGroupOn(cfg: Config, gx: number, gy: number, date: Date = new Date()): boolean {
    return clockCellOn(gx, gy, cfg.cols, cfg.rows, date);
}


/** Live sample: column `gx` shows tape[gx + floor(phase * period)], scrolling left as phase increases. */
export function marqueeCellOn(cfg: Config, gx: number, gy: number, phase: number): boolean {
    const tape = marqueeTape(cfg.text ?? "");
    const oy = Math.floor((cfg.rows - CLOCK_H) / 2);
    const row = gy - oy;
    if (row < 0 || row >= CLOCK_H) return false;
    const u = ((phase % 1) + 1) % 1;
    const shift = Math.floor(u * tape.period) % tape.period;
    return tape.on(gx + shift, row);
}

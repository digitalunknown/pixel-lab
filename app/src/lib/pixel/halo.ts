import type { Easing, Stop } from "./types";
import type { SpecialDot } from "./special";

const r3 = (n: number) => Math.round(n * 1000) / 1000;

/** Sample a 0..1 occupancy curve into the stop list the model already interpolates. */
export const sampleCurve = (oAt: (t: number) => number, easing: Easing, n = 48): Stop[] => {
    const stops: Stop[] = [];
    for (let i = 0; i <= n; i++) {
        const t = r3(i / n);
        let o = oAt(t);
        if (easing === "steps") o = Math.round(o * 3) / 3;
        stops.push({ t, o: r3(Math.min(1, Math.max(0, o))) });
    }
    stops[0] = { t: 0, o: r3(oAt(0)) };
    stops[stops.length - 1] = { t: 1, o: r3(oAt(1)) };
    return stops;
};

export const mixHex = (a: string, b: string, t: number) => {
    const hx = (c: string): [number, number, number] => {
        const m = /^#?([0-9a-f]{6})$/i.exec(c.trim());
        if (!m) return [255, 255, 255];
        const v = parseInt(m[1], 16);
        return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
    };
    const A = hx(a), B = hx(b);
    const M = A.map((v, i) => Math.round(v + (B[i] - v) * t));
    return "#" + M.map((v) => v.toString(16).padStart(2, "0")).join("");
};

/** Darker shade of a colour, mixed toward black. Used for hot-core lighting falloff. */
export const darkenHex = (hex: string, amount: number) => mixHex(hex, "#000000", Math.min(1, Math.max(0, amount)));

export type HaloFill = string | ((gx: number, gy: number) => string);

export type HaloLayer = {
    fill: HaloFill;
    /** Map a 0..∞ heat field to occupancy in 0..1. Lower thresholds give a wider, dimmer halo. */
    oAt: (field: number) => number;
    /** Optional tighter or looser field for this layer; defaults to the shared fieldAt. */
    fieldAt?: (gx: number, gy: number, t: number) => number;
};

/**
 * Layered lighting around a scalar heat field.
 *
 * Fill is static on each SpecialDot, so a glow that gets darker as it falls off
 * is stacked overlays: a dim, dark shade with a wide threshold under a bright,
 * tight core. Shared by Lava and Plasma; other hot scenes can reuse it later.
 */
export function haloDots(
    cols: number,
    rows: number,
    easing: Easing,
    fieldAt: (gx: number, gy: number, t: number) => number,
    layers: HaloLayer[],
    opts?: { samples?: number; minOcc?: number },
): SpecialDot[] {
    const samples = opts?.samples ?? 40;
    const minOcc = opts?.minOcc ?? 0.04;
    const out: SpecialDot[] = [];
    for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
            for (const layer of layers) {
                const heat = layer.fieldAt ?? fieldAt;
                const oAt = (t: number) => layer.oAt(heat(gx, gy, t));
                const stops = sampleCurve(oAt, easing, samples);
                if (!stops.some((s) => s.o > minOcc)) continue;
                const fill = typeof layer.fill === "function" ? layer.fill(gx, gy) : layer.fill;
                out.push({ gx, gy, fill, overlay: true, p: 0, stops });
            }
        }
    }
    return out;
}

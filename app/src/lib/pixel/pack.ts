/** Dot-pack tightness: 0 = Airy (small dots, wide gaps), 1 = Chunky (big dots, no gap). */
export const PACK_STEP = 0.05;

const snap = (n: number) => Math.round(n * 2) / 2;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

/** Anchors: Airy (2, 10) → Balanced / default (6, 2) → Chunky (16, 0). */
export function packFromT(t: number): { dotSize: number; gap: number } {
    const x = Math.min(1, Math.max(0, Math.round(t / PACK_STEP) * PACK_STEP));
    if (x <= 0.5) {
        const u = x / 0.5;
        return { dotSize: snap(lerp(2, 6, u)), gap: snap(lerp(10, 2, u)) };
    }
    const u = (x - 0.5) / 0.5;
    return { dotSize: snap(lerp(6, 16, u)), gap: snap(lerp(2, 0, u)) };
}

/** Exact step on the curve, or null when size/gap were set by hand (Custom). */
export function tFromPack(dotSize: number, gap: number): number | null {
    for (let i = 0; i <= Math.round(1 / PACK_STEP); i++) {
        const t = i * PACK_STEP;
        const p = packFromT(t);
        if (p.dotSize === dotSize && p.gap === gap) return t;
    }
    return null;
}

export function nearestPackT(dotSize: number, gap: number): number {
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

export function packLabel(t: number): string {
    if (Math.abs(t - 0) < 1e-9) return "Airy";
    if (Math.abs(t - 0.5) < 1e-9) return "Balanced";
    if (Math.abs(t - 1) < 1e-9) return "Chunky";
    return `${Math.round(t * 100)}%`;
}

export function hash(seed: number, a: number, b = 0): number {
    let h = (seed * 374761393 + a * 668265263 + b * 2147483647) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h = h ^ (h >>> 16);
    return ((h >>> 0) % 100000) / 100000;
}

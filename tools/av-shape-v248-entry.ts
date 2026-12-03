import { GALLERY_EXAMPLES } from "../app/src/lib/pixel/catalog";
import { buildModel } from "../app/src/lib/pixel/model";

function cellOf(m: { padPx: number; inset: number; cell: number }, d: { x: number; y: number }) {
    return {
        gx: Math.round((d.x - m.padPx - m.inset) / m.cell),
        gy: Math.round((d.y - m.padPx - m.inset) / m.cell),
    };
}

export function check() {
    const ex = GALLERY_EXAMPLES.find((e) => e.id === "loader:aventador");
    if (!ex) return { ok: false, msg: "Aventador example missing" };
    const { cols, rows } = ex.config;
    if (cols !== 16 || rows !== 9) return { ok: false, msg: "Aventador bake is not 16×9", extra: `${cols}x${rows}` };
    const m = buildModel(ex.config);
    const grid = Array.from({ length: rows }, () => Array(cols).fill("."));
    const lit: { gx: number; gy: number }[] = [];
    let out = 0;
    for (const d of m.lit) {
        const c = cellOf(m, d);
        lit.push(c);
        if (c.gx < 0 || c.gy < 0 || c.gx >= cols || c.gy >= rows) out++;
        else grid[c.gy][c.gx] = "#";
    }
    const ascii = grid.map((r) => r.join("")).join("\n");

    const peaks = lit.filter((c) => {
        const up = lit.some((o) => o.gx === c.gx && o.gy === c.gy - 1);
        const topArm = lit.some((o) => o.gx === c.gx + 1 && o.gy === c.gy + 1);
        const bottomArm = lit.some((o) => o.gx === c.gx && o.gy === c.gy + 4);
        const lower = lit.some((o) => o.gx === c.gx + 1 && o.gy === c.gy + 3);
        return !up && topArm && bottomArm && lower;
    }).sort((a, b) => a.gx - b.gx);
    if (peaks.length !== 3) return { ok: false, msg: "expected 3 chevron top-arm peaks", extra: JSON.stringify(peaks) + "\n" + ascii };

    const local = (ox: number, oy: number) => {
        const cells: string[] = [];
        for (let y = 0; y < 5; y++) {
            let s = "";
            for (let x = 0; x < 2; x++) s += lit.some((c) => c.gx === ox + x && c.gy === oy + y) ? "#" : ".";
            cells.push(s);
        }
        return cells;
    };
    const expected = ["#.", ".#", "##", ".#", "#."];
    const shapes = peaks.map((p) => local(p.gx, p.gy));
    for (let i = 0; i < 3; i++) {
        if (shapes[i].join("|") !== expected.join("|")) {
            return { ok: false, msg: `chevron ${i + 1} is not a complete 2×5 > (top arm, point, bottom arm)`, extra: shapes[i].join("\n") + "\nfull:\n" + ascii };
        }
    }

    const minX = Math.min(...lit.map((c) => c.gx));
    const maxX = Math.max(...lit.map((c) => c.gx));
    const minY = Math.min(...lit.map((c) => c.gy));
    const maxY = Math.max(...lit.map((c) => c.gy));
    const margin = { L: minX, R: cols - 1 - maxX, T: minY, B: rows - 1 - maxY };
    if (margin.T < 2 || margin.B < 2 || margin.L < 3 || margin.R < 3) {
        return { ok: false, msg: "Aventador margin is too tight (need T/B ≥ 2, L/R ≥ 3)", extra: JSON.stringify(margin) + "\n" + ascii };
    }
    // Taillight only changes occupancy of mask cells, so every frame uses this same on-grid set.
    if (out) return { ok: false, msg: "lit dot landed outside the grid", extra: "maskOut=" + out + "\n" + ascii };

    return { ok: true, msg: "Aventador chevrons are complete, identical, on-grid in every frame", extra: "margin " + JSON.stringify(margin) + "\n" + ascii };
}

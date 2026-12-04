import { buildMask } from "./arts";
import { hash } from "./rand";
import { RHYTHM_BY_ID, barwaveOrigin, barwaveStops, fireworksStops, flyoutShift, flyoutStops, meterStops, sampleStops, taillightStops } from "./rhythms";
import { flameDots, FIREWORK_HOT, fireworksHaloDots, globeDots, heartbeatDots, isBattery, isBatteryFull, isBatteryLow, isColorLocked, isFlame, isGlobe, isHeartbeat, isPacman, isPond, isRocket, isSonar, isOrb, isSubway, isUfo, isUsFlag, pacmanDots, pondStops, rocketDots, sonarDots, usflagDots } from "./special";
import { clockDots, isClock, isMarquee, marqueeDots } from "./text-arts";
import { batteryFullDots, batteryLowDots, isLava, isPlasma, isThink, isUpload, isWeather, lavaDots, plasmaDots, orbDots, subwayDots, thinkDots, ufoDots, uploadDots, weatherDots } from "./scene-arts";
import type { Config, Dot, Model, Stop } from "./types";

export const round = (n: number, d = 2) => {
    const f = 10 ** d;
    return Math.round(n * f) / f;
};

const hex = (c: string): [number, number, number] => {
    const m = /^#?([0-9a-f]{6})$/i.exec(c.trim());
    if (!m) return [255, 255, 255];
    const v = parseInt(m[1], 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
};
export const mixHex = (a: string, b: string, t: number) => {
    const A = hex(a);
    const B = hex(b);
    const m = A.map((v, i) => Math.round(v + (B[i] - v) * t));
    return "#" + m.map((v) => v.toString(16).padStart(2, "0")).join("");
};

/** Sample a 1–3 colour palette at t (0..1), blending linearly between neighbouring colours. */
export function paletteAt(colors: string[], t: number): string {
    if (colors.length === 1) return colors[0];
    const x = Math.min(1, Math.max(0, t)) * (colors.length - 1);
    const i = Math.min(colors.length - 2, Math.floor(x));
    return mixHex(colors[i], colors[i + 1], x - i);
}

export function floorStops(stops: Stop[], floor: number): Stop[] {
    return stops.map((s) => ({ t: s.t, o: round(floor + (1 - floor) * s.o, 3) }));
}

/** Effective glow intensity (0 when the toggle is off). */
export const glowAmount = (cfg: Config) => (cfg.glowOn ? cfg.glow : 0);
/** Omitted or true: the cell emits glow. false: the body can still be lit, but it does not feed the glow pass. */
export const isEmissive = (d: { emissive?: boolean }) => d.emissive !== false;

/** Dense rank of values, merging values closer than `tol`: 0,0,1,2,2,... */
function denseRank(vals: number[], tol: number): { rank: number[]; levels: number } {
    const idx = vals.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v);
    const rank: number[] = new Array(vals.length).fill(0);
    let level = -1;
    let anchor = -Infinity;
    for (const e of idx) {
        if (e.v - anchor > tol) {
            level++;
            anchor = e.v;
        }
        rank[e.i] = level;
    }
    return { rank, levels: level + 1 };
}

export function buildModel(cfg: Config): Model {
    const { cols, rows } = cfg;
    const cell = cfg.dotSize + cfg.gap;
    const inset = cfg.gap / 2;
    // The view is a whole number of cells, with every dot centred in its cell. The glow reserve depends on the glow
    // *intensity* only (not the on/off toggle), so switching glow never changes the footprint or the dot size.
    const reach = cfg.glow * cfg.dotSize * 1.15;
    const padCells = Math.max(cfg.padding, Math.ceil((reach / cell) * 2) / 2);
    const cellsX = cols + padCells * 2;
    const cellsY = rows + padCells * 2;
    const padPx = padCells * cell;
    const viewW = round(cellsX * cell);
    const viewH = round(cellsY * cell);

    const mask = buildMask(cfg);
    const all: { x: number; y: number }[] = [];
    const litCells: { cx: number; cy: number; gx: number; gy: number; x: number; y: number }[] = [];
    for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
            const x = round(padPx + gx * cell + inset, 3);
            const y = round(padPx + gy * cell + inset, 3);
            all.push({ x, y });
            if (mask[gy * cols + gx]) litCells.push({ cx: gx + 0.5, cy: gy + 0.5, gx, gy, x, y });
        }
    }

    const flyout = cfg.rhythm === "flyout";
    const flyoutTravel = flyout && (cfg.direction === "up" || cfg.direction === "down") ? rows : cols;
    if (flyout) {
        const ever: typeof litCells = [];
        for (const c of all.map((cell, i) => {
            const gx = i % cols;
            const gy = Math.floor(i / cols);
            return { cx: gx + 0.5, cy: gy + 0.5, gx, gy, x: cell.x, y: cell.y };
        })) {
            let hit = false;
            for (let off = -flyoutTravel; off <= flyoutTravel && !hit; off++) {
                const { dx, dy } = flyoutShift(cfg.direction, off);
                const sx = c.gx - dx;
                const sy = c.gy - dy;
                if (sx >= 0 && sy >= 0 && sx < cols && sy < rows && mask[sy * cols + sx]) hit = true;
            }
            if (hit) ever.push(c);
        }
        litCells.length = 0;
        litCells.push(...ever);
    }

    // scalar used for phase
    const mx = cols / 2;
    const my = rows / 2;
    const angle = (c: { cx: number; cy: number }) => {
        const a = Math.atan2(c.cx - mx, -(c.cy - my));
        return (a < 0 ? a + Math.PI * 2 : a) / (Math.PI * 2);
    };
    const scalar = (c: { cx: number; cy: number }) => {
        switch (cfg.direction) {
            case "right": return c.cx;
            case "left": return -c.cx;
            case "down": return c.cy;
            case "up": return -c.cy;
            case "diagonal": return c.cx + c.cy;
            case "outward": return Math.hypot(c.cx - mx, c.cy - my);
            case "inward": return -Math.hypot(c.cx - mx, c.cy - my);
            case "cw": return angle(c);
            case "ccw": return 1 - angle(c);
        }
    };

    /** Clockwise path index along the lit cells' bounding-box border, or null if any cell is interior. */
    const rectangularPerimeterOrder = (cells: { gx: number; gy: number }[]): number[] | null => {
        if (cells.length < 4) return null;
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        for (const c of cells) {
            if (c.gx < minX) minX = c.gx;
            if (c.gx > maxX) maxX = c.gx;
            if (c.gy < minY) minY = c.gy;
            if (c.gy > maxY) maxY = c.gy;
        }
        if (maxX - minX < 1 || maxY - minY < 1) return null;
        for (const c of cells) {
            if (c.gx !== minX && c.gx !== maxX && c.gy !== minY && c.gy !== maxY) return null;
        }
        const path: string[] = [];
        for (let x = minX; x < maxX; x++) path.push(`${x},${minY}`);
        for (let y = minY; y < maxY; y++) path.push(`${maxX},${y}`);
        for (let x = maxX; x > minX; x--) path.push(`${x},${maxY}`);
        for (let y = maxY; y > minY; y--) path.push(`${minX},${y}`);
        const index = new Map(path.map((k, i) => [k, i]));
        const order: number[] = [];
        for (const c of cells) {
            const i = index.get(`${c.gx},${c.gy}`);
            if (i == null) return null;
            order.push(i);
        }
        return order;
    };

    // `raw` is each dot's normalised position in the animation order (0..1), independent of stagger.
    // Dots that share a position (same column / ring / spoke) share a phase; distinct positions are spaced EVENLY in
    // time, so trails advance at a constant cadence instead of speeding up and slowing down with the grid geometry.
    let raw: number[] = litCells.map(() => 0);
    let phases: number[] = litCells.map(() => 0);
    const angular = cfg.direction === "cw" || cfg.direction === "ccw";
    if (litCells.length) {
        if (cfg.rhythm === "typewriter" && !angular && !["diagonal", "outward", "inward"].includes(cfg.direction)) {
            const order = litCells.map((c, i) => ({ i, c }));
            const rowMajor = cfg.direction === "right" || cfg.direction === "left";
            order.sort((a, b) => (rowMajor ? a.c.cy - b.c.cy || a.c.cx - b.c.cx : a.c.cx - b.c.cx || a.c.cy - b.c.cy));
            if (cfg.direction === "left" || cfg.direction === "up") order.reverse();
            order.forEach((o, rank) => (raw[o.i] = rank / Math.max(1, order.length)));
            phases = raw.map((r) => r * 0.9 * cfg.stagger);
        } else if (cfg.rhythm === "sparkle") {
            raw = litCells.map((c) => hash(cfg.seed, c.gx, c.gy));
            phases = raw.map((r) => r * cfg.stagger);
        } else if (cfg.rhythm === "meter") {
            // Each COLUMN shares a phase and speed; height is encoded in the per-cell curve, not in phase
            // (a left-to-right phase would look like a sweep, not independent peaks and valleys).
            const colsSeen: number[] = [];
            litCells.forEach((c) => { if (!colsSeen.includes(c.gx)) colsSeen.push(c.gx); });
            raw = litCells.map((c) => (colsSeen.length <= 1 ? 0 : colsSeen.indexOf(c.gx) / (colsSeen.length - 1)));
            phases = litCells.map((c) => hash(cfg.seed, c.gx, 3));
        } else if (cfg.rhythm === "barwave") {
            // loading.dev Wave: each column shares a phase; stagger is index/n so 5 bars sit 0.2 apart.
            const colsSeen: number[] = [];
            litCells.forEach((c) => { if (!colsSeen.includes(c.gx)) colsSeen.push(c.gx); });
            const n = Math.max(1, colsSeen.length);
            const rev = cfg.direction === "left" || cfg.direction === "ccw" || cfg.direction === "inward";
            raw = litCells.map((c) => {
                const i = colsSeen.indexOf(c.gx);
                const k = rev ? n - 1 - i : i;
                return k / n;
            });
            phases = raw.map((r) => r * cfg.stagger);
        } else {
            const peri = angular ? rectangularPerimeterOrder(litCells) : null;
            if (peri) {
                // Even one-cell steps around a square (or rectangular) frame, including corners; wraps seamlessly.
                const max = Math.max(...peri);
                const ordered = cfg.direction === "ccw" ? peri.map((r) => max - r) : peri;
                const { rank, levels } = denseRank(ordered, 0.5);
                raw = rank.map((r) => r / Math.max(1, levels));
                phases = raw.map((r) => r * cfg.stagger);
            } else {
                const vals = litCells.map(scalar);
                const { rank, levels } = denseRank(vals, angular ? 0.012 : 1e-6);
                // angular: levels tile the full circle (last level is one step before the first); linear: first..last
                raw = rank.map((r) => (angular ? r / Math.max(1, levels) : levels <= 1 ? 0 : r / (levels - 1)));
                phases = raw.map((r) => r * cfg.stagger);
            }
        }
        if (cfg.art === "helix") {
            raw = litCells.map((c) => {
                const along = rows <= 1 ? 0 : c.gy / Math.max(1, rows - 1);
                const strand = c.cx < cols / 2 ? 0 : 0.5;
                return (along + strand) % 1;
            });
            phases = raw.map((r) => r * cfg.stagger);
        }
        if (cfg.rhythm === "fireworks" || cfg.rhythm === "pond") {
            // Palette follows Euclidean radius so a gradient reads core → edge (circular, not diamond).
            const mx = (cols - 1) / 2;
            const my = (rows - 1) / 2;
            const radii = litCells.map((c) => Math.hypot(c.gx - mx, c.gy - my));
            const rMax = Math.max(1e-6, ...radii);
            raw = radii.map((r) => r / rMax);
            phases = raw.map(() => 0);
        }
        if (cfg.rhythm === "none") phases = phases.map(() => 0);
    }

    const palette = cfg.colors.length ? cfg.colors : ["#ffffff"];
    const curves: Stop[][] = [];
    const curveKeys = new Map<string, number>();
    const curveAt = (bottom: number, top: number, variant: number) => {
        const key = `${variant}|${bottom}|${top}`;
        let i = curveKeys.get(key);
        if (i == null) {
            i = curves.length;
            curveKeys.set(key, i);
            curves.push(meterStops(bottom, top, variant, cfg.easing, cfg.floor));
        }
        return i;
    };

    const fwMx = (cols - 1) / 2;
    // Tall fireworks (launch from the bottom) burst in the upper half so the rocket has room.
    const fwMy = rows > cols + 1 ? Math.round((rows - 1) * 0.36) : (rows - 1) / 2;
    const fwRMax = Math.max(0.5, Math.min(fwMx, fwMy, cols - 1 - fwMx) - 0.2);

    const lit: Dot[] = litCells.map((c, i) => {
        const d: Dot = { x: c.x, y: c.y, p: round(((phases[i] % 1) + 1) % 1, 3), m: 1 };
        // Keep m = 1 so every cell twinkles once per loop and the whole grid returns together.
        if (cfg.rhythm === "sparkle") d.m = 1;
        if (cfg.rhythm === "meter") {
            // Speed stays 1× so every column returns to the start in `duration` (a seamless loop).
            d.m = 1;
            d.p = round(hash(cfg.seed, c.gx, 3), 3);
            const variant = hash(cfg.seed + 9, c.gx, 2) < 0.5 ? 0 : 1;
            const bottom = (rows - 1 - c.gy) / rows;
            const top = (rows - c.gy) / rows;
            d.ci = curveAt(bottom, top, variant);
        }
        if (cfg.rhythm === "barwave") {
            d.m = 1;
            d.p = round(((phases[i] % 1) + 1) % 1, 3);
            const bottom = (rows - 1 - c.gy) / rows;
            const top = (rows - c.gy) / rows;
            const origin = barwaveOrigin(cfg.direction);
            const key = `bw|${origin}|${bottom}|${top}`;
            let ci = curveKeys.get(key);
            if (ci == null) {
                ci = curves.length;
                curveKeys.set(key, ci);
                curves.push(barwaveStops(bottom, top, origin, cfg.easing, cfg.floor));
            }
            d.ci = ci;
        }
        if (cfg.rhythm === "taillight") {
            d.m = 1;
            d.p = 0;
            const nBands = 8;
            const band = Math.round(Math.min(1, Math.max(0, raw[i] ?? 0)) * (nBands - 1));
            const key = `tl|${band}|${round(cfg.stagger, 3)}|${round(cfg.floor, 3)}|${cfg.easing}`;
            let ci = curveKeys.get(key);
            if (ci == null) {
                ci = curves.length;
                curveKeys.set(key, ci);
                curves.push(taillightStops(band / Math.max(1, nBands - 1), cfg.stagger, cfg.easing, cfg.floor));
            }
            d.ci = ci;
        }
        if (cfg.art === "arcs" && !flyout && cfg.rhythm !== "meter" && cfg.rhythm !== "barwave" && cfg.rhythm !== "taillight" && cfg.rhythm !== "none") {
            const mx = (cols - 1) / 2;
            const my = (rows - 1) / 2;
            if (Math.hypot(c.gx - mx, c.gy - my) < 0.85) {
                d.m = 1;
                d.p = 0;
                const key = "hold1";
                let hi = curveKeys.get(key);
                if (hi == null) {
                    hi = curves.length;
                    curveKeys.set(key, hi);
                    curves.push([{ t: 0, o: 1 }, { t: 1, o: 1 }]);
                }
                d.ci = hi;
            }
        }
        if (flyout) {
            d.m = 1;
            d.p = 0;
            const occupied = (offset: number) => {
                const { dx, dy } = flyoutShift(cfg.direction, offset);
                const sx = c.gx - dx;
                const sy = c.gy - dy;
                return sx >= 0 && sy >= 0 && sx < cols && sy < rows && !!mask[sy * cols + sx];
            };
            let sig = "";
            for (let off = -flyoutTravel; off <= flyoutTravel; off++) sig += occupied(off) ? "1" : "0";
            const key = `fly|${sig}`;
            let i = curveKeys.get(key);
            if (i == null) {
                i = curves.length;
                curveKeys.set(key, i);
                curves.push(flyoutStops(occupied, flyoutTravel, cfg.easing, cfg.floor));
            }
            d.ci = i;
        }
        if (cfg.rhythm === "fireworks") {
            d.m = 1;
            d.p = 0;
            const dx = c.gx - fwMx;
            const dy = c.gy - fwMy;
            const r = Math.hypot(dx, dy);
            const ax = Math.abs(dx);
            const ay = Math.abs(dy);
            const rc = Math.max(ax, ay);
            const onLaunch = Math.abs(dx) < 0.51 && c.gy > fwMy;
            const onCardinal = Math.min(ax, ay) <= 0.51;
            const onDiagonal = Math.abs(ax - ay) <= 0.51;
            const isSparkle = r >= 1.1 && r <= fwRMax + 0.9 && !onLaunch && !onCardinal && !onDiagonal
                && hash(cfg.seed + 41, c.gx, c.gy) > 0.34;
            const role = r < 0.85 ? "center" : onLaunch ? "launch" : onCardinal ? "cardinal" : onDiagonal ? "diagonal" : isSparkle ? "sparkle" : null;
            const opts = { gx: c.gx, gy: c.gy, burstX: fwMx, burstY: fwMy, bottomY: rows - 1, seed: cfg.seed };
            if (role) {
                const key = `fw|${role}|${r.toFixed(3)}|${c.gx}|${c.gy}`;
                let fi = curveKeys.get(key);
                if (fi == null) {
                    fi = curves.length;
                    curveKeys.set(key, fi);
                    curves.push(fireworksStops(r, fwRMax, rc, role, cfg.easing, opts));
                }
                d.ci = fi;
            } else {
                let zi = curveKeys.get("fw|zero");
                if (zi == null) {
                    zi = curves.length;
                    curveKeys.set("fw|zero", zi);
                    curves.push([{ t: 0, o: 0 }, { t: 1, o: 0 }]);
                }
                d.ci = zi;
            }
        }
        if (cfg.rhythm === "pond") {
            const mx = (cols - 1) / 2;
            const my = (rows - 1) / 2;
            const r = Math.hypot(c.gx - mx, c.gy - my);
            const rInscribed = Math.min(mx, my);
            const onDrop = Math.abs(c.gx - mx) < 0.51 && c.gy <= my + 0.51;
            const key = `pond|${r.toFixed(3)}|${onDrop ? c.gy : ""}`;
            let fi = curveKeys.get(key);
            if (fi == null) {
                fi = curves.length;
                curveKeys.set(key, fi);
                curves.push(pondStops(r, rInscribed, onDrop ? c.gy : null, my, cfg.easing));
            }
            d.ci = fi;
            d.p = 0;
            d.m = 1;
        }
        if (palette.length > 1 && !isColorLocked(cfg)) {
            const gridT = (c.cx / cols + c.cy / rows) / 2;
            if (cfg.colorMap === "scatter") d.fill = palette[Math.min(palette.length - 1, Math.floor(hash(cfg.seed + 23, c.gx, c.gy) * palette.length))];
            else if (cfg.rhythm === "pond" || cfg.rhythm === "fireworks") d.fill = paletteAt(palette, raw[i]);
            else if (cfg.colorMap === "grid" || cfg.rhythm === "none") d.fill = paletteAt(palette, gridT);
            else d.fill = paletteAt(palette, raw[i]);
        }
        return d;
    });

    const special = isPacman(cfg) ? pacmanDots(cfg, cfg.easing) : isUsFlag(cfg) ? usflagDots(cfg, cfg.easing) : isFlame(cfg) ? flameDots(cfg, cfg.easing) : isRocket(cfg) ? rocketDots(cfg, cfg.easing) : isGlobe(cfg) ? globeDots(cfg, cfg.easing) : isMarquee(cfg) ? marqueeDots(cfg, cfg.easing) : isClock(cfg) ? clockDots(cfg, cfg.easing) : isSonar(cfg) ? sonarDots(cfg, cfg.easing) : isWeather(cfg) ? weatherDots(cfg, cfg.easing) : isPlasma(cfg) ? plasmaDots(cfg, cfg.easing) : isLava(cfg) ? lavaDots(cfg, cfg.easing) : isThink(cfg) ? thinkDots(cfg, cfg.easing) : isUpload(cfg) ? uploadDots(cfg, cfg.easing) : isHeartbeat(cfg) ? heartbeatDots(cfg, cfg.easing) : isUfo(cfg) ? ufoDots(cfg, cfg.easing) : isBatteryFull(cfg) ? batteryFullDots(cfg, cfg.easing) : isBatteryLow(cfg) ? batteryLowDots(cfg, cfg.easing) : isSubway(cfg) ? subwayDots(cfg, cfg.easing) : isOrb(cfg) ? orbDots(cfg, cfg.easing) : null;
    if (special) {
        const cellAt = (gx: number, gy: number) => {
            const x = round(padPx + gx * cell + inset, 3);
            const y = round(padPx + gy * cell + inset, 3);
            return { x, y };
        };
        const built = special;
        curves.length = 0;
        const keys = new Map<string, number>();
        const next: Dot[] = [];
        for (const d of built) {
            const sig = d.stops.map((st) => `${st.t}:${st.o}`).join("|") + `|${d.overlay ? 1 : 0}`;
            let ci = keys.get(sig);
            if (ci == null) {
                ci = curves.length;
                keys.set(sig, ci);
                curves.push(d.stops);
            }
            const pos = cellAt(d.gx, d.gy);
            next.push({ x: pos.x, y: pos.y, p: d.p ?? 0, m: 1, fill: d.fill, ci, overlay: d.overlay || undefined, emissive: d.emissive === false ? false : undefined });
        }
        lit.length = 0;
        lit.push(...next);
    } else if (cfg.rhythm === "fireworks") {
        const cellAt = (gx: number, gy: number) => {
            const x = round(padPx + gx * cell + inset, 3);
            const y = round(padPx + gy * cell + inset, 3);
            return { x, y };
        };
        const keys = new Map<string, number>();
        // Reuse existing fireworks curves; only add new halo curve indices.
        curves.forEach((st, i) => {
            const sig = st.map((s) => `${s.t}:${s.o}`).join("|") + "|0";
            if (!keys.has(sig)) keys.set(sig, i);
        });
        for (const d of fireworksHaloDots(cfg, cfg.easing)) {
            const sig = d.stops.map((st) => `${st.t}:${st.o}`).join("|") + `|${d.overlay ? 1 : 0}`;
            let ci = keys.get(sig);
            if (ci == null) {
                ci = curves.length;
                keys.set(sig, ci);
                curves.push(d.stops);
            }
            const pos = cellAt(d.gx, d.gy);
            lit.push({ x: pos.x, y: pos.y, p: d.p ?? 0, m: 1, fill: d.fill, ci, overlay: d.overlay || undefined });
        }
        // Hot cores: the gold body never reached a full-bright peak, so a short
        // near-white overlay lights only when occupancy is already high (t400u).
        const cores = lit.filter((d) => !d.overlay);
        for (const d of cores) {
            if (d.ci == null) continue;
            const src = curves[d.ci] ?? [];
            const stops: Stop[] = src.map((st) => ({ t: st.t, o: Math.max(0, Math.min(1, (st.o - 0.55) / 0.45)) }));
            if (!stops.some((st) => st.o > 0.05)) continue;
            const sig = stops.map((st) => `${st.t}:${st.o}`).join("|") + "|hot";
            let ci = keys.get(sig);
            if (ci == null) {
                ci = curves.length;
                keys.set(sig, ci);
                curves.push(stops);
            }
            lit.push({ x: d.x, y: d.y, p: d.p ?? 0, m: 1, fill: FIREWORK_HOT, ci, overlay: true });
        }
    }

    // Order dots by animation group (same phase + speed together, first-appearance order) so every export agrees.
    const order = new Map<string, number>();
    lit.forEach((d) => { const k = `${d.p}|${d.m}|${d.fill ?? ""}|${d.ci ?? ""}`; if (!order.has(k)) order.set(k, order.size); });
    lit.sort((a, b) => order.get(`${a.p}|${a.m}|${a.fill ?? ""}|${a.ci ?? ""}`)! - order.get(`${b.p}|${b.m}|${b.fill ?? ""}|${b.ci ?? ""}`)!);

    const def = RHYTHM_BY_ID[cfg.rhythm];
    const stops = cfg.rhythm === "meter" || cfg.rhythm === "barwave" || cfg.rhythm === "taillight" || flyout || cfg.rhythm === "fireworks" || isPacman(cfg) || isPond(cfg) || isUsFlag(cfg) || isFlame(cfg) || isRocket(cfg) || isGlobe(cfg) || isMarquee(cfg) || isClock(cfg) || isSonar(cfg) || isWeather(cfg) || isPlasma(cfg) || isLava(cfg) || isThink(cfg) || isUpload(cfg) || isUfo(cfg) || isBattery(cfg) || isSubway(cfg) || isOrb(cfg) ? (curves[0] ?? []) : def ? floorStops(sampleStops(def.pts, cfg.easing), cfg.floor) : [];
    const cornerR = cfg.dotShape === "rounded" ? round(cfg.dotSize * 0.28) : 0;
    const litKey = new Set(lit.map((d) => `${d.x},${d.y}`));
    // Flag, Rocket and Flame overlays sit on the shared 9×9 grid: every cell keeps a static off
    // dot underneath so unused (shifted-away or flickering) cells stay on-grid in the off colour.
    const off = (isUsFlag(cfg) || isRocket(cfg) || isFlame(cfg) || isMarquee(cfg) || isClock(cfg) || isPacman(cfg) || isSonar(cfg) || isWeather(cfg) || isPlasma(cfg) || isLava(cfg) || isThink(cfg) || isUpload(cfg) || isGlobe(cfg) || isUfo(cfg) || isBattery(cfg) || isSubway(cfg) || isOrb(cfg)) && cfg.showOff ? all : all.filter((c) => !litKey.has(`${c.x},${c.y}`));
    return { viewW, viewH, cell, padPx, inset, cellsX, cellsY, dotSize: cfg.dotSize, cornerR, lit, all, off, stops, curves, cfg };
}


/** Periodic phase for a tiled pattern field: p(x+cols,y) = p(x,y)+stagger (and same in y), so motion wraps with the art. */
export function patternTilePhase(cfg: Config, gx: number, gy: number): number {
    const cols = Math.max(1, cfg.cols);
    const rows = Math.max(1, cfg.rows);
    const wrapDelta = (i: number, n: number) => {
        let d = ((i % n) + n) % n;
        if (d > n / 2) d -= n;
        return d;
    };
    let u = 0;
    switch (cfg.direction) {
        case "right": u = gx / cols; break;
        case "left": u = -gx / cols; break;
        case "down": u = gy / rows; break;
        case "up": u = -gy / rows; break;
        case "diagonal": u = gx / cols + gy / rows; break;
        case "outward":
        case "inward": {
            const cx = (cols - 1) / 2;
            const cy = (rows - 1) / 2;
            const dx = wrapDelta(gx - cx, cols);
            const dy = wrapDelta(gy - cy, rows);
            const max = Math.hypot(cols / 2, rows / 2) || 1;
            u = Math.hypot(dx, dy) / max;
            if (cfg.direction === "inward") u = -u;
            break;
        }
        default:
            u = gx / cols + gy / rows;
    }
    return u * cfg.stagger;
}

/** Pitch and coverage for a preview-only tiled field. One tile period is `cols` cells at the same pitch as the single-tile preview (padding is not repeated). */
export function tileGridMetrics(cfg: Config, tilePxW: number, destW: number, destH: number) {
    const m = buildModel(cfg);
    const cellPx = Math.max(1, Math.round(m.cell * (tilePxW / m.viewW)));
    const scale = cellPx / m.cell;
    const reach = cfg.glow * cfg.dotSize * 1.15;
    const overscan = Math.max(1, Math.ceil(reach / m.cell));
    const nX = Math.ceil(Math.max(1, destW) / cellPx) + overscan;
    const nY = Math.ceil(Math.max(1, destH) / cellPx) + overscan;
    return {
        cellPx,
        scale,
        overscan,
        nX,
        nY,
        periodX: cellPx * cfg.cols,
        periodY: cellPx * cfg.rows,
        cell: m.cell,
        inset: m.inset,
        padPx: m.padPx,
        viewW: m.viewW,
        viewH: m.viewH,
    };
}


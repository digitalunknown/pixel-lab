export type Kind = "loader" | "icon" | "pattern";
export type DotShape = "square" | "rounded" | "round" | "diamond" | "hex" | "plus";
export type Rhythm = "none" | "breathe" | "pulse" | "wave" | "scan" | "orbit" | "ripple" | "sparkle" | "typewriter" | "meter" | "barwave" | "taillight" | "flyout" | "fireworks" | "pacman" | "pond" | "usflag" | "flame" | "rocket" | "globe" | "marquee" | "clock" | "sonar" | "weather" | "plasma" | "lava" | "think" | "upload" | "ufo" | "battery-full" | "battery-low" | "subway" | "orb";
/** smooth = monotone-cubic through the rhythm's key points; linear = straight lines; steps = 4 held brightness levels. */
export type Easing = "smooth" | "linear" | "steps";
export type ColorMap = "motion" | "grid" | "scatter";
export type Direction = "right" | "left" | "down" | "up" | "diagonal" | "outward" | "inward" | "cw" | "ccw";

export interface Config {
    kind: Kind;
    /** Id of the glyph / loader shape / pattern. */
    art: string;
    cols: number;
    rows: number;
    // Dots
    dotShape: DotShape;
    /** Dot size in user units. */
    dotSize: number;
    /** Gap between dots in user units. */
    gap: number;
    // Colour
    /** Palette of 1–3 lit-dot colours. See `colorMap` for how they are applied. */
    colors: string[];
    /** How a 2–3 colour palette is spread over the dots. */
    colorMap: ColorMap;
    colorOff: string;
    offOpacity: number;
    showOff: boolean;
    bg: boolean;
    colorBg: string;
    /** Background corner radius, in dots. */
    bgRadius: number;
    /** Padding around the grid, in dots. */
    padding: number;
    /** Glow on/off. The intensity below is kept while it is off. */
    glowOn: boolean;
    /** Glow intensity 0..1.5 (only used when glowOn). */
    glow: number;
    // Shape params
    weight: number;
    density: number;
    scale: number;
    flipX: boolean;
    flipY: boolean;
    invert: boolean;
    /** When kind is icon, fill closed shapes. Default off (outline). */
    iconFilled: boolean;
    // Motion
    rhythm: Rhythm;
    duration: number;
    easing: Easing;
    stagger: number;
    direction: Direction;
    floor: number;
    seed: number;
    /** Ticker text for the Marquee example. */
    text?: string;
    /** Export / preview size in px (width). */
    size: number;
}

export interface Stop {
    t: number;
    /** opacity 0..1 (before floor mapping) */
    o: number;
}

export interface Dot {
    x: number;
    y: number;
    /** phase 0..1 */
    p: number;
    /** duration multiplier */
    m: number;
    /** per-dot fill when gradient is on */
    fill?: string;
    /** Index into model.curves when a rhythm uses more than one brightness curve (meter, flyout). */
    ci?: number;
    /** When set, brightness is alpha on the on-colour (transparent when off) so sprites can overlap a cell. */
    overlay?: boolean;
    /** When false, this cell stays lit but does not emit glow. Omitted or true = emits glow whenever the example's glow is on. */
    emissive?: boolean;
}

export interface Model {
    viewW: number;
    viewH: number;
    cell: number;
    padPx: number;
    /** Offset of a dot inside its cell (half the gap), so the view is a whole number of cells. */
    inset: number;
    /** View size measured in cells. */
    cellsX: number;
    cellsY: number;
    dotSize: number;
    cornerR: number;
    lit: Dot[];
    /** all cell centres (top-left of dot box) for the off layer */
    all: { x: number; y: number }[];
    /** cells that are never lit (the mask excludes them): drawn once, static, in the off colour. lit + off = rows*cols cells, no overlap. */
    off: { x: number; y: number }[];
    stops: Stop[];
    /** Extra keyframe sets (meter, flyout): curves[ci] is the brightness curve for that cell. Empty = every cell uses `stops`. */
    curves: Stop[][];
    cfg: Config;
}

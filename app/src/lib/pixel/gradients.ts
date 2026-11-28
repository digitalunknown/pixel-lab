/** Named palettes for the lit-dot picker. Each one also sets a matched off colour (a dim tint of the on colours). */
export interface GradientPreset {
    id: string;
    name: string;
    colors: string[];
    /** Dim, low-contrast tint of the on colours — visible on a black background, clearly below the lit dots. */
    colorOff: string;
}

export const GRADIENT_PRESETS: GradientPreset[] = [
    { id: "neutral", name: "Neutral", colors: ["#ffffff"], colorOff: "#4a4a4a" },
    { id: "voltage", name: "Voltage", colors: ["#3b82f6", "#c8ff00"], colorOff: "#3d4e63" },
    { id: "safety", name: "Safety", colors: ["#f5c400", "#ff7a00"], colorOff: "#534422" },
    { id: "violet", name: "Violet", colors: ["#7f56d9", "#c4a8ff"], colorOff: "#46385a" },
    { id: "sunset", name: "Sunset", colors: ["#ff5a1f", "#ff9d3d", "#ffe3b3"], colorOff: "#553426" },
    { id: "ocean", name: "Ocean", colors: ["#0ea5e9", "#22d3ee", "#a5f3fc"], colorOff: "#2c4e58" },
    { id: "mint", name: "Mint", colors: ["#0d9488", "#5eead4", "#ccfbf1"], colorOff: "#2c4e46" },
    { id: "magma", name: "Magma", colors: ["#ff0044", "#ff6b00", "#ffd166"], colorOff: "#542830" },
    { id: "aurora", name: "Aurora", colors: ["#22c55e", "#22d3ee", "#a78bfa"], colorOff: "#324a40" },
    { id: "dawn", name: "Dawn", colors: ["#2f5bea", "#e24fb0", "#ff9a1f"], colorOff: "#3d3558" },
    { id: "prism", name: "Prism", colors: ["#ff4a4a", "#ff8a3d", "#2fe3f0"], colorOff: "#453a3c" },
    { id: "pulse", name: "Pulse", colors: ["#f92edc", "#811fee", "#001af5"], colorOff: "#3a2458" },
    { id: "reef", name: "Reef", colors: ["#12f55d", "#079ba5", "#1320ac"], colorOff: "#243e44" },
    { id: "citrus", name: "Citrus", colors: ["#fbe240", "#8ff090", "#0ffcef"], colorOff: "#3a4a32" },
    { id: "hotline", name: "Hotline", colors: ["#0ad3fa", "#c74d97", "#e20c75"], colorOff: "#3a2e44" },
    { id: "ion", name: "Ion", colors: ["#0de7fa", "#079ba5", "#1203fa"], colorOff: "#24344e" },
    { id: "candy", name: "Candy", colors: ["#fffbc8", "#df3d4d", "#ec0958"], colorOff: "#4a3034" },
    { id: "attitude", name: "Attitude", colors: ["#ff5a57", "#e02f75", "#6700a3"], colorOff: "#4a2a44" },
    { id: "black-pearl", name: "Black Pearl", colors: ["#64dbe8", "#ff6d04"], colorOff: "#04141e" },
    { id: "peach", name: "Peach", colors: ["#ffb199", "#ff0844"], colorOff: "#552832" },
    { id: "electric", name: "Electric", colors: ["#7f00ff", "#e100ff"], colorOff: "#3a2458" },
];

export const samePalette = (a: string[], b: string[]) =>
    a.length === b.length && a.every((c, i) => c.toLowerCase() === b[i].toLowerCase());

export const sameGradient = (g: GradientPreset, colors: string[], colorOff: string) =>
    samePalette(colors, g.colors) && g.colorOff.toLowerCase() === colorOff.toLowerCase();

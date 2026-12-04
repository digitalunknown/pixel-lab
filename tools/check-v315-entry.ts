import { GALLERY_EXAMPLES, GALLERY_GLOW } from "../app/src/lib/pixel/catalog";
import {
    SUBWAY_COUPLER,
    SUBWAY_DOOR,
    SUBWAY_FRAME,
    SUBWAY_HIGH,
    SUBWAY_LIGHT,
    SUBWAY_LOW,
    SUBWAY_NOSE,
    SUBWAY_OFF,
    SUBWAY_ROOF,
    SUBWAY_STRIPE,
    SUBWAY_TAIL,
    SUBWAY_WHEEL,
    SUBWAY_WINDOW,
} from "../app/src/lib/pixel/special";

function lin(c: number) {
    const x = c / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
}
function Y(hex: string) {
    const h = hex.replace("#", "");
    const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
function rgb(hex: string) {
    const h = hex.replace("#", "");
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)] as const;
}
function sat(hex: string) {
    const [r, g, b] = rgb(hex).map((v) => v / 255);
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const l = (max + min) / 2;
    if (max === min) return 0;
    return (max - min) / (1 - Math.abs(2 * l - 1));
}

function fail(msg: string, extra?: unknown): never {
    console.error("FAIL", msg, extra ?? "");
    process.exit(1);
}

const ex = GALLERY_EXAMPLES.find((e) => e.id === "more:subway");
if (!ex) fail("missing more:subway");
if (ex.config.glowOn !== true || Math.abs(ex.config.glow - GALLERY_GLOW) > 1e-9) {
    fail("Subway should stay at the 60% gallery glow unless we decide otherwise", { glow: ex.config.glow, glowOn: ex.config.glowOn });
}

const yHigh = Y(SUBWAY_HIGH);
const yRoof = Y(SUBWAY_ROOF);
const yLow = Y(SUBWAY_LOW);
const yWheel = Y(SUBWAY_WHEEL);
const yOff = Y(SUBWAY_OFF);
const yFrame = Y(SUBWAY_FRAME);
const yDoor = Y(SUBWAY_DOOR);
const yWin = Y(SUBWAY_WINDOW);

if (yHigh < 0.85) fail("highlight should be near-white silver", { HIGH: SUBWAY_HIGH, yHigh });
if (yRoof < 0.28 || yRoof > 0.50) fail("roof/body should be mid steel", { ROOF: SUBWAY_ROOF, yRoof });
if (yLow < 0.05 || yLow > 0.16) fail("belly should be clearly dark steel, not mid-gray", { LOW: SUBWAY_LOW, yLow });
if (!(yHigh > yRoof * 2)) fail("highlight should be well above mid steel", { yHigh, yRoof });
if (!(yRoof > yLow * 2)) fail("mid steel should be well above the belly", { yRoof, yLow });
if (!(yLow > yWheel * 1.4)) fail("belly should sit clearly above the trucks", { yLow, yWheel });
if (!(yWheel > yOff * 3)) fail("trucks should be distinguishable from off pixels", { yWheel, yOff, WHEEL: SUBWAY_WHEEL, OFF: SUBWAY_OFF });
if (!(yFrame > yOff * 2)) fail("door slits should be distinguishable from off pixels", { yFrame, yOff, FRAME: SUBWAY_FRAME });
if (!(yDoor > yLow * 1.3 && yDoor < yRoof * 0.75)) fail("doors should sit between belly and mid steel", { yDoor, yLow, yRoof, DOOR: SUBWAY_DOOR });
if (Y(SUBWAY_NOSE) !== yLow) fail("nose should match the dark belly steel", { NOSE: SUBWAY_NOSE, LOW: SUBWAY_LOW });
if (SUBWAY_STRIPE !== SUBWAY_TAIL) fail("stripe and marker should use the same clean red", { STRIPE: SUBWAY_STRIPE, TAIL: SUBWAY_TAIL });
if (sat(SUBWAY_STRIPE) < 0.7) fail("stripe red should stay saturated", { STRIPE: SUBWAY_STRIPE, sat: sat(SUBWAY_STRIPE) });
if (sat(SUBWAY_WINDOW) < 0.7) fail("windows should be saturated warm light, not cream-gray", { WINDOW: SUBWAY_WINDOW, sat: sat(SUBWAY_WINDOW) });
if (yWin < 0.55 || yWin > 0.85) fail("windows should be bright but below the silver highlight", { WINDOW: SUBWAY_WINDOW, yWin, yHigh });
if (Y(SUBWAY_LIGHT) < 0.88) fail("headlight should stay hot", { LIGHT: SUBWAY_LIGHT, y: Y(SUBWAY_LIGHT) });

// Cool steel: highlight/roof/belly should not be warmer than they are cool (b >= r).
for (const [name, hex] of [["HIGH", SUBWAY_HIGH], ["ROOF", SUBWAY_ROOF], ["LOW", SUBWAY_LOW]] as const) {
    const [r, , b] = rgb(hex);
    if (b < r) fail(`${name} should carry a cool steel tint`, { hex, r, b });
}

console.log("PASS", JSON.stringify({
    glow: ex.config.glow,
    Y: {
        HIGH: +yHigh.toFixed(3),
        ROOF: +yRoof.toFixed(3),
        DOOR: +yDoor.toFixed(3),
        LOW: +yLow.toFixed(3),
        WHEEL: +yWheel.toFixed(3),
        FRAME: +yFrame.toFixed(3),
        OFF: +yOff.toFixed(3),
        WINDOW: +yWin.toFixed(3),
    },
    hex: {
        HIGH: SUBWAY_HIGH,
        ROOF: SUBWAY_ROOF,
        LOW: SUBWAY_LOW,
        DOOR: SUBWAY_DOOR,
        FRAME: SUBWAY_FRAME,
        WINDOW: SUBWAY_WINDOW,
        STRIPE: SUBWAY_STRIPE,
        TAIL: SUBWAY_TAIL,
        LIGHT: SUBWAY_LIGHT,
        COUPLER: SUBWAY_COUPLER,
        WHEEL: SUBWAY_WHEEL,
        NOSE: SUBWAY_NOSE,
        OFF: SUBWAY_OFF,
    },
}));

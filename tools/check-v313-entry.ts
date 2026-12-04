import { BAKE_COLORS, GALLERY_EXAMPLES, GALLERY_GLOW } from "../app/src/lib/pixel/catalog";
import { NEXT_IDS } from "../app/src/next/examples";

function fail(msg: string, extra?: unknown): never {
    console.error("FAIL", msg, extra ?? "");
    process.exit(1);
}

if (GALLERY_GLOW !== 0.6) fail("GALLERY_GLOW should be 0.6", GALLERY_GLOW);

const byId = new Map(GALLERY_EXAMPLES.map((e) => [e.id, e]));
const noGlow = new Set(["more:marquee", "more:clock"]);

for (const id of NEXT_IDS) {
    const ex = byId.get(id);
    if (!ex) fail(`missing ${id}`);
    if (noGlow.has(id)) {
        if (ex.config.glowOn !== false || ex.config.glow !== 0) fail(`${id} should default to no glow`, { glow: ex.config.glow, glowOn: ex.config.glowOn });
    } else if (ex.config.glowOn !== true || Math.abs(ex.config.glow - 0.6) > 1e-9) {
        fail(`${id} should default to 60% glow`, { glow: ex.config.glow, glowOn: ex.config.glowOn });
    }
}

const clock = byId.get("more:clock")!;
const mq = byId.get("more:marquee")!;
const breathe = byId.get("loader:breathe")!;
const wave = byId.get("loader:wave")!;
const type = byId.get("loader:type")!;
const sparkle = byId.get("loader:sparkle")!;
const aventador = byId.get("loader:aventador")!;

if (clock.config.colors[0] !== mq.config.colors[0] || clock.config.colors[0] !== BAKE_COLORS.yellow) {
    fail("Local time should use the Marquee yellow", [clock.config.colors, mq.config.colors]);
}
if (wave.config.colors[0] !== breathe.config.colors[0] || type.config.colors[0] !== breathe.config.colors[0] || breathe.config.colors[0] !== BAKE_COLORS.white) {
    fail("Wave and Typewriter should use Breathe white", [wave.config.colors, type.config.colors, breathe.config.colors]);
}
if (sparkle.config.colors[0] !== BAKE_COLORS.white) fail("Sparkle should be white", sparkle.config.colors);
if (aventador.config.dotShape !== "hex") fail("Aventador default should be hex", aventador.config.dotShape);

console.log("PASS", JSON.stringify({
    galleryGlow: GALLERY_GLOW,
    clockGlow: clock.config.glow,
    marqueeGlow: mq.config.glow,
    clockColor: clock.config.colors[0],
    breatheColor: breathe.config.colors[0],
    sparkle: sparkle.config.colors[0],
    aventador: aventador.config.dotShape,
}));

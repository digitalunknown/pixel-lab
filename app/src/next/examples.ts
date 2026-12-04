import { GALLERY_EXAMPLES, type GalleryExample } from "@/lib/pixel/catalog";

/**
 * Peter's picks for Pixel Lab Next (t353u), in his order. Any GALLERY_EXAMPLES id works here — the
 * engine bakes configs generically — so changing the set is just editing this list.
 * Name → id: Local time = more:clock, Lava lamp = more:lava (9×9), Sparkle = loader:sparkle (13×13),
 * Typewriter = loader:type, Ripple = loader:pond. Pac-Man (more:pacman, 9×9) added t360u; Marquee (more:marquee, 33×7) added t363u; UFO (more:ufo, 9×9) added t373u/t374u; Battery full / Battery low (more:battery-full, more:battery-low, 9×9) added t391u–t393u; Subway (more:subway, 33×7) added t402u; Thinking orb (more:orb, 17×17) added t407u.
 */
export const NEXT_IDS = [
    "more:rocket",
    "more:usflag",
    "more:clock",
    "more:lava",
    "loader:sparkle",
    "loader:heartbeat",
    "loader:equalizer",
    "loader:wave",
    "loader:breathe",
    "loader:rain",
    "loader:type",
    "loader:fireworks",
    "loader:pond",
    "loader:aventador",
    "more:pacman",
    "more:marquee",
    "more:subway",
    "more:orb",
    "more:ufo",
    "more:battery-full",
    "more:battery-low",
] as const;

/** `?ids=all` (every old example, for scale tests) or `?ids=a,b` overrides the list. */
export function nextExamples(search = typeof location !== "undefined" ? location.search : ""): GalleryExample[] {
    const q = new URLSearchParams(search).get("ids");
    if (q === "all") return GALLERY_EXAMPLES;
    const ids = q ? q.split(",") : [...NEXT_IDS];
    return ids.map((id) => GALLERY_EXAMPLES.find((e) => e.id === id)).filter((e): e is GalleryExample => !!e);
}

export const nextExampleById = (id: string) => GALLERY_EXAMPLES.find((e) => e.id === id);

import { GALLERY_EXAMPLES, GALLERY_SECTIONS, galleryArtSize } from "../app/src/lib/pixel/catalog";
import { buildScene, drawScene } from "../app/src/lib/pixel/canvas-scene";
import { buildModel } from "../app/src/lib/pixel/model";
import { viewCells } from "../app/src/lib/pixel/presets";

export function drawExample(canvas: HTMLCanvasElement, id: string, cssW?: number, phase?: number) {
    const ex = GALLERY_EXAMPLES.find((e) => e.id === id);
    if (!ex) return null;
    const width = cssW ?? galleryArtSize(ex.config);
    const dpr = 2;
    const scene = buildScene(ex.config, Math.round(width * dpr));
    canvas.width = scene.w;
    canvas.height = scene.h;
    const cssH = width * (scene.h / Math.max(1, scene.w));
    canvas.style.width = width + "px";
    canvas.style.height = Math.round(cssH) + "px";
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const p = phase ?? ex.stillPhase ?? 0.35;
    const t = ex.config.rhythm === "none" ? 0 : p * ex.config.duration;
    drawScene(ctx, scene, t);
    const model = buildModel(ex.config);
    return {
        name: ex.name,
        tab: ex.tab,
        cols: ex.config.cols,
        rows: ex.config.rows,
        duration: ex.config.duration,
        color: ex.config.colors[0],
        size: ex.config.size,
        stillPhase: p,
        model,
        cells: viewCells(ex.config),
        cssW: width,
        cssH,
    };
}

export { GALLERY_EXAMPLES, GALLERY_SECTIONS, galleryArtSize };

export { GLYPHS, FONT_W, FONT_H, CLOCK_GLYPHS, CLOCK_W, CLOCK_H } from "../app/src/lib/pixel/pixel-font";

import { GALLERY_EXAMPLES, GALLERY_SECTIONS } from "../app/src/lib/pixel/catalog";
import { buildScene, drawScene } from "../app/src/lib/pixel/canvas-scene";
import { buildModel } from "../app/src/lib/pixel/model";

export function drawExample(canvas: HTMLCanvasElement, id: string, css = 160, phase = 0.35) {
    const ex = GALLERY_EXAMPLES.find((e) => e.id === id);
    if (!ex) return null;
    const dpr = 2;
    const scene = buildScene(ex.config, Math.round(css * dpr));
    canvas.width = scene.w;
    canvas.height = scene.h;
    canvas.style.width = css + "px";
    canvas.style.height = Math.round(css * (scene.h / Math.max(1, scene.w))) + "px";
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const t = ex.config.rhythm === "none" ? 0 : phase * ex.config.duration;
    drawScene(ctx, scene, t);
    return { name: ex.name, tab: ex.tab, cols: ex.config.cols, duration: ex.config.duration, color: ex.config.colors[0], model: buildModel(ex.config) };
}

export { GALLERY_EXAMPLES, GALLERY_SECTIONS };

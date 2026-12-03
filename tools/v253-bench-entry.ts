import { buildScene, drawScene } from "../app/src/lib/pixel/canvas-scene";
import { GALLERY_EXAMPLES, galleryArtSize } from "../app/src/lib/pixel/catalog";
import { buildModel } from "../app/src/lib/pixel/model";
import type { Config } from "../app/src/lib/pixel/types";

export { GALLERY_EXAMPLES, galleryArtSize };

/** Per-example cost of a gallery live card: scene build once, then N frames. dpr like the gallery (1 for art>=72px else 1.25, mobile screens are 3 but dprCap clamps). */
export function benchExample(id: string, frames: number, dprOverride?: number) {
  const ex = GALLERY_EXAMPLES.find((e) => e.id === id)!;
  const cfg: Config = ex.config;
  const draw = galleryArtSize(cfg);
  const dpr = dprOverride ?? (draw >= 72 ? 1 : 1.25);
  const t0 = performance.now();
  const model = buildModel(cfg);
  const tModel = performance.now() - t0;
  const t1 = performance.now();
  const scene = buildScene(cfg, Math.round(draw * dpr));
  const tScene = performance.now() - t1;
  const canvas = new OffscreenCanvas(scene.w, scene.h);
  const ctx = canvas.getContext("2d")!;
  // warm up
  for (let i = 0; i < 5; i++) drawScene(ctx as never, scene, i * 0.016);
  const times: number[] = [];
  for (let i = 0; i < frames; i++) {
    const a = performance.now();
    drawScene(ctx as never, scene, (i * 0.016) % cfg.duration);
    // force the work to complete: tiny readback is too heavy; getImageData of 1px flushes the queue
    ctx.getImageData(0, 0, 1, 1);
    times.push(performance.now() - a);
  }
  times.sort((a, b) => a - b);
  const mean = times.reduce((s, v) => s + v, 0) / times.length;
  return {
    id, name: ex.name, groups: scene.groups.length, dots: model.lit.length + model.off.length, px: `${scene.w}x${scene.h}`, glow: scene.glow,
    modelMs: +tModel.toFixed(2), sceneMs: +tScene.toFixed(2), meanMs: +mean.toFixed(3), p95Ms: +times[Math.floor(times.length * 0.95)].toFixed(3),
  };
}
export const ids = () => GALLERY_EXAMPLES.map((e) => e.id);

import { buildScene, drawScene } from "../app/src/lib/pixel/canvas-scene";
import { galleryArtSize, GALLERY_PITCH } from "../app/src/lib/pixel/catalog";
import { clampConfig, kindDefaults } from "../app/src/lib/pixel/presets";
import type { Config, DotShape } from "../app/src/lib/pixel/types";

export const SHAPES: { id: DotShape; label: string }[] = [
  { id: "square", label: "Square" },
  { id: "rounded", label: "Rounded" },
  { id: "round", label: "Round" },
  { id: "diamond", label: "Diamond" },
  { id: "hex", label: "Hex" },
  { id: "plus", label: "Plus" },
];

function baseLoader(): Config {
  return clampConfig({
    ...kindDefaults("loader"),
    art: "halo",
    rhythm: "orbit",
    kind: "loader",
    cols: 9,
    rows: 9,
    showOff: true,
    colors: ["#ffffff"],
    colorOff: "#2a2a2a",
    duration: 2,
  });
}

function basePattern(): Config {
  return clampConfig({
    ...kindDefaults("pattern"),
    art: "checker",
    rhythm: "none",
    kind: "pattern",
    cols: 9,
    rows: 9,
    showOff: true,
    colors: ["#ffffff"],
    colorOff: "#2a2a2a",
  });
}

function atPitch(cfg: Config, pitch: number, glowOn: boolean, shape: DotShape): Config {
  const next = clampConfig({ ...cfg, dotShape: shape, glowOn, glow: glowOn ? 1 : cfg.glow });
  const size = Math.max(8, Math.round(pitch * (galleryArtSize(next) / GALLERY_PITCH)));
  return clampConfig({ ...next, size });
}

export const PITCHES = [
  { id: "gallery", label: `Gallery pitch (${GALLERY_PITCH}px)`, pitch: GALLERY_PITCH },
  { id: "large", label: "Larger pitch (12px)", pitch: 12 },
];

export function makeConfig(kind: "loader" | "pattern", shape: DotShape, pitch: number, glowOn: boolean): Config {
  return atPitch(kind === "loader" ? baseLoader() : basePattern(), pitch, glowOn, shape);
}

export function renderToCanvas(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  cfg: Config,
  cssW: number,
  dpr: number,
  t = 0.35,
) {
  const scene = buildScene(cfg, cssW * dpr);
  canvas.width = scene.w;
  canvas.height = scene.h;
  const ctx = canvas.getContext("2d")!;
  drawScene(ctx as CanvasRenderingContext2D, scene, t * (cfg.duration || 1));
  return { w: scene.w, h: scene.h };
}

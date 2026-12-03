// Shared browser launcher. GPU=1 runs Chrome on SwiftShader with "hardware" canvas/compositing,
// which mirrors a real GPU machine's code paths (accelerated 2D canvases, no WebGL readbacks).
const pw = require("playwright-core");
const GPU_ARGS = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--enable-gpu-rasterization", "--enable-accelerated-2d-canvas"];
module.exports = (eng) =>
  eng === "webkit" ? pw.webkit.launch() : pw.chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox", ...(process.env.GPU === "0" ? [] : GPU_ARGS)] });

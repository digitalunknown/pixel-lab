// Pac-Man locked colors + motion, Ripple radial rings. usage: node pacman-pond-test.cjs ./lib.cjs
const L = require(process.argv[2] || "./lib.cjs");
let fails = 0;
const ok = (c, m, x = "") => { console.log((c ? "PASS " : "FAIL ") + m, x); if (!c) fails++; };

const opacityAt = (stops, u) => {
  if (!stops.length) return 0;
  let i = 0;
  while (i < stops.length - 2 && u >= stops[i + 1].t) i++;
  const a = stops[i], b = stops[i + 1] ?? a;
  const span = b.t - a.t;
  return span <= 0 ? b.o : a.o + (b.o - a.o) * Math.min(1, Math.max(0, (u - a.t) / span));
};

const p = L.LOADER_PRESETS.find((x) => x.id === "pacman");
ok(!!p, "pacman preset exists");
const cfg = L.applyLoaderPreset(p);
const m = L.buildModel(cfg);
const fills = new Set(m.lit.map((d) => (d.fill || "").toLowerCase()));
ok(fills.has("#ffd800"), "has Pac-Man yellow", [...fills].join(","));
ok(fills.has("#ffffff"), "has pellet white");
ok(fills.has("#ff0000"), "has ghost red");
ok(m.lit.some((d) => d.overlay), "sprite dots are overlays");

// Midway through the chase, some yellow and red cells are on, some pellets already eaten.
const mid = 0.4;
const onOf = (fill, u) => m.lit.filter((d) => (d.fill || "").toLowerCase() === fill && opacityAt(m.curves[d.ci], u) > 0.5);
ok(onOf("#ffd800", mid).length >= 3, "Pac-Man is on-screen mid-loop", onOf("#ffd800", mid).length);
ok(onOf("#ff0000", mid).length >= 3, "ghost is on-screen mid-loop", onOf("#ff0000", mid).length);
ok(onOf("#ffffff", 0.02).length >= 5, "pellets start visible", onOf("#ffffff", 0.02).length);
ok(onOf("#ffffff", 0.9).length === 0, "pellets are gone at the end of the pass", onOf("#ffffff", 0.9).length);
ok(onOf("#ffd800", 0.95).length === 0 && onOf("#ff0000", 0.95).length === 0, "characters leave before the loop resets");

// Colors stay locked even if dirty colors are applied
const dirty = L.applyLoaderPreset(p, { ...cfg, colors: ["#00ff00"], colorOff: "#123456" }, ["colors", "colorOff"]);
const m2 = L.buildModel(dirty);
const fills2 = new Set(m2.lit.map((d) => (d.fill || "").toLowerCase()));
ok(fills2.has("#ffd800") && fills2.has("#ff0000") && fills2.has("#ffffff"), "dirty colors do not override Pac-Man fills");
ok(!fills2.has("#00ff00"), "user green is not used");

// Exports contain the locked hex
for (const fmt of ["react", "svg", "html", "swift"]) {
  const code = L.exportCode(fmt, cfg, { name: "Pacman", size: 24, reducedMotion: false });
  ok(/#ffd800/i.test(code) || /0xFFD800/.test(code) || /1,\s*0\.847/.test(code), `${fmt} export has Pac-Man yellow`);
  ok(/#ff0000/i.test(code) || /0xFF0000/.test(code), `${fmt} export has ghost red`);
}

const pondP = L.LOADER_PRESETS.find((x) => x.id === "pond");
ok(!!pondP && pondP.name === "Ripple", "Ripple preset exists", pondP && pondP.name);
const pond = L.applyLoaderPreset(pondP);
const pm = L.buildModel(pond);
ok(pm.lit.length === pond.cols * pond.rows, "Ripple uses the full grid", pm.lit.length);
const cx = (pond.cols - 1) / 2, cy = (pond.rows - 1) / 2;
const rOf = (d) => {
  const gx = Math.round((d.x - pm.padPx - pm.inset) / pm.cell);
  const gy = Math.round((d.y - pm.padPx - pm.inset) / pm.cell);
  return Math.hypot(gx - cx, gy - cy);
};
// Early: center (drop/impact) is brighter than a far corner
const center = pm.lit.reduce((a, d) => (rOf(d) < rOf(a) ? d : a));
const corner = pm.lit.reduce((a, d) => (rOf(d) > rOf(a) ? d : a));
const oC = (d, u) => opacityAt(pm.curves[d.ci], u);
ok(oC(center, 0.18) > 0.5, "center lights on impact", oC(center, 0.18));
ok(oC(corner, 0.18) < 0.2, "corner is still dark at impact", oC(corner, 0.18));
ok(oC(corner, 0.55) > 0.2, "corner lights as a later ring arrives", oC(corner, 0.55));
ok(oC(center, 0.55) < oC(center, 0.18) || oC(corner, 0.55) > 0, "rings have moved outward");
ok(oC(center, 0.95) < 0.05 && oC(corner, 0.95) < 0.05, "Ripple pauses dark at the end of the loop");

const magma = (L.GRADIENT_PRESETS || []).find((g) => g.id === "magma");
if (magma) {
  const colored = L.buildModel({ ...pond, colors: magma.colors, colorOff: magma.colorOff, colorMap: "motion" });
  const fills = new Set(colored.lit.map((d) => d.fill).filter(Boolean));
  ok(fills.size >= 2, "Ripple gradients map across radius", [...fills].join(","));
}

// Button export wrapper
const btn = { ...cfg, buttonOn: true, buttonLabel: "Loading", buttonPos: "left", buttonColor: "#ffffff", buttonLabelColor: "auto", buttonRadius: 28, buttonPadding: 12, buttonGap: 8 };
for (const fmt of ["react", "svg", "html", "swift"]) {
  const code = L.exportCode(fmt, btn, { name: "Loader", size: 24, reducedMotion: false });
  ok(/Loading/.test(code), `${fmt} button export includes the label`);
}

if (fails) { console.log(`\n${fails} failed`); process.exit(1); }
console.log("\nall pacman/pond tests passed");

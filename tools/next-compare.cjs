// Visual match: /compare?t=T renders the v2.55 renderer (left) and the shared renderer (right) at the same frozen time.
// Prints mean abs RGB difference per example (0-255) and saves review/next/compare-tT.png.
const pw = require("playwright-core");
(async () => {
  const [base, eng = "chromium", ts = "0.5,1.3"] = process.argv.slice(2);
  const b = await require("./next-launch.cjs")(eng);
  const p = await b.newPage({ viewport: { width: 520, height: 1400 }, deviceScaleFactor: 2 });
  for (const t of ts.split(",")) {
    await p.goto(`${base}compare?t=${t}`, { waitUntil: "networkidle" });
    await p.waitForTimeout(1200);
    await p.screenshot({ path: `review/next/compare-${eng}-t${t}.png`, fullPage: true });
    const out = await p.evaluate(() => [...document.querySelectorAll("[data-testid=compare-row]")].map((r) => {
      const A = r.querySelector("[data-testid=old] canvas"), C = r.querySelector("[data-testid=new] canvas");
      // the new canvas can be larger than the art (MIN_SIDE); the art is centred like Renderer.sizeCard
      const aw = Math.round(A.getBoundingClientRect().width * devicePixelRatio), ah = Math.round(A.getBoundingClientRect().height * devicePixelRatio);
      const ox = Math.floor((C.width - aw) / 2), oy = Math.floor((C.height - ah) / 2);
      const w = Math.min(A.width, aw), h = Math.min(A.height, ah);
      const a = A.getContext("2d").getImageData(0, 0, w, h).data, c = C.getContext("2d").getImageData(ox, oy, w, h).data;
      // compare composited over the well colour (#0c0e12-ish black): premultiplied rgb is what you see
      let s = 0, n = 0, big = 0;
      for (let i = 0; i < a.length; i += 4) {
        const d = (Math.abs(a[i] * a[i + 3] - c[i] * c[i + 3]) + Math.abs(a[i + 1] * a[i + 3] - c[i + 1] * c[i + 3]) + Math.abs(a[i + 2] * a[i + 3] - c[i + 2] * c[i + 3])) / (3 * 255);
        s += d; n++; if (d > 48) big++;
      }
      return `${r.dataset.example.split(":")[1]}=${(s / n).toFixed(2)}/${((100 * big) / n).toFixed(1)}%`;
    }));
    console.log(`t=${t} ${eng}: ` + out.join("  "));
  }
  await b.close();
})();

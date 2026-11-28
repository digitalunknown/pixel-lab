const pw = require("playwright-core");
const fs = require("fs");
const path = require("path");
const url = process.argv[2] || "http://127.0.0.1:4173/";
const out = process.argv[3] || "/workspace/pixel-lab/review/v21";
fs.mkdirSync(out, { recursive: true });

const profiles = [
  ["mobile", { width: 390, height: 844 }, 3, true],
  ["desktop", { width: 1400, height: 1000 }, 2, false],
];

(async () => {
  for (const engine of ["chromium", "webkit"]) {
    for (const [profile, viewport, dpr, mobile] of profiles) {
      for (const mode of ["dark", "light"]) {
        const b = await pw[engine].launch();
        const ctx = await b.newContext({ viewport, deviceScaleFactor: dpr, isMobile: mobile, hasTouch: mobile });
        const pg = await ctx.newPage();
        await pg.addInitScript((m) => { localStorage.clear(); localStorage.setItem("ui-theme", m); }, mode);
        await pg.goto(url, { waitUntil: "networkidle" });
        await pg.waitForTimeout(800);
        await pg.screenshot({ path: path.join(out, `${profile}-${mode}-${engine}-top.png`) });
        if (engine === "chromium") {
          await pg.screenshot({ path: path.join(out, `${profile}-${mode}-${engine}-full.png`), fullPage: true });
        }
        await b.close();
      }
    }
  }
  console.log("wrote\n" + fs.readdirSync(out).sort().join("\n"));
})();

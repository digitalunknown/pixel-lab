// v2.36: always-dark UI, no OS theme, no light/dark toggle.
const pw = require("playwright-core");
const fs = require("fs");
const L = require("./lib.cjs");
const url = process.argv[2] || "http://127.0.0.1:4180/";
let failed = 0;
function ok(cond, msg, extra) {
  if (cond) console.log("ok  " + msg);
  else {
    failed++;
    console.log("FAIL " + msg + (extra !== undefined ? "  " + extra : ""));
  }
}

const html = fs.readFileSync("/workspace/pixel-lab/app/index.html", "utf8");
ok(/<html[^>]*\bclass="[^"]*\bdark-mode\b/.test(html), "index.html ships with dark-mode on <html> (no flash of light)");
ok(/name="color-scheme"\s+content="dark"/.test(html), "color-scheme meta is dark only");
ok(!/prefers-color-scheme/.test(html), "index.html does not consult prefers-color-scheme");
ok(/localStorage\.removeItem\("ui-theme"\)/.test(html), "boot script clears a leftover ui-theme preference");
ok(/<head[\s\S]*force dark before first paint[\s\S]*<\/head>/i.test(html) || /<head[\s\S]*classList\.add\("dark-mode"\)[\s\S]*<\/head>/.test(html), "dark-mode is forced in <head> before first paint");

const fav = fs.readFileSync("/workspace/pixel-lab/app/public/favicon.svg", "utf8");
ok(!/prefers-color-scheme/.test(fav), "favicon does not follow the OS theme");
ok(/#ffffff|#fff\b/i.test(fav), "favicon dots are white for the dark UI");

const home = fs.readFileSync("/workspace/pixel-lab/app/src/pages/home-screen.tsx", "utf8");
ok(!/theme-toggle/.test(home), "home screen has no theme-toggle");
ok(!/setTheme|useTheme|Moon01/.test(home), "home screen no longer switches themes");

const orbitCfg = L.applyLoaderPreset(L.LOADER_PRESETS[0]);
const checkCfg = L.clampConfig({ ...L.kindDefaults("pattern"), art: "checker" });
const LIBRARY = [
  { id: "lib-orbit", name: "My orbit", createdAt: 2, updatedAt: 2, config: orbitCfg },
  { id: "lib-check", name: "Checker save", createdAt: 3, updatedAt: 3, config: checkCfg },
];

function oklchL(color) {
  const m = String(color).match(/oklch\(\s*([0-9.]+)/);
  return m ? Number(m[1]) : null;
}
function isDarkColor(color) {
  const L = oklchL(color);
  if (L !== null) return L < 0.4;
  const m = String(color).match(/rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)/);
  if (!m) return false;
  return Number(m[1]) + Number(m[2]) + Number(m[3]) < 80;
}
function isLightColor(color) {
  const L = oklchL(color);
  if (L !== null) return L > 0.7;
  const m = String(color).match(/rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)/);
  if (!m) return false;
  return Number(m[1]) + Number(m[2]) + Number(m[3]) > 400;
}

async function themeState(pg) {
  return pg.evaluate(() => {
    const root = document.documentElement;
    const body = getComputedStyle(document.body);
    const text = getComputedStyle(document.querySelector("[data-testid=app-title]") || document.body);
    return {
      hasDark: root.classList.contains("dark-mode"),
      colorScheme: getComputedStyle(root).colorScheme,
      bg: body.backgroundColor,
      fg: text.color,
      themeKey: localStorage.getItem("ui-theme"),
      toggle: !!document.querySelector("[data-testid=theme-toggle]"),
      switchText: document.body.innerText.includes("Switch to light") || document.body.innerText.includes("Switch to dark"),
    };
  });
}

async function assertChrome(pg, tag) {
  const st = await themeState(pg);
  ok(st.hasDark, `${tag} html has dark-mode`, JSON.stringify(st));
  ok(/dark/i.test(st.colorScheme) && !/light/i.test(st.colorScheme), `${tag} color-scheme is dark only`, st.colorScheme);
  ok(isDarkColor(st.bg), `${tag} page background is dark`, st.bg);
  ok(isLightColor(st.fg), `${tag} title text is light`, st.fg);
  ok(st.themeKey === null, `${tag} leftover ui-theme preference was cleared`, st.themeKey);
  ok(!st.toggle, `${tag} has no theme toggle`);
  ok(!st.switchText, `${tag} has no light/dark switch copy`);

  ok(await pg.locator("[data-testid=app-title]").isVisible(), `${tag} title is visible`);
  ok(await pg.locator("[data-testid=main-preview]").isVisible(), `${tag} preview canvas is visible`);
  ok(await pg.locator("[data-testid=toolbar]").isVisible(), `${tag} toolbar is visible`);
  const thumbs = pg.locator("[data-testid^=thumb-]");
  ok((await thumbs.count()) >= 4, `${tag} preset thumbnails render`, String(await thumbs.count()));
  ok(await pg.locator("[data-testid=export]").isVisible(), `${tag} export pane is visible`);
  ok(await pg.locator("[data-testid=export-name]").isVisible(), `${tag} export name field is visible`);
  ok(await pg.locator("[data-testid=library]").isVisible(), `${tag} library pane is visible`);
  ok((await pg.locator("[data-testid=library-item]").count()) === 2, `${tag} library tiles render`, String(await pg.locator("[data-testid=library-item]").count()));

  await pg.getByRole("tab", { name: "Patterns" }).click();
  await pg.waitForTimeout(400);
  const sw = pg.locator("[data-testid=switch-preview-tile]");
  ok(await sw.isVisible(), `${tag} Preview tile switch is on the Patterns tab`);
  await sw.click();
  await pg.waitForTimeout(500);
  const tiled = await pg.locator("[data-testid=stage]").getAttribute("data-tiled");
  ok(tiled === "on", `${tag} Preview tile fills the stage when on`, tiled);
  const preview = pg.locator("[data-testid=main-preview]");
  await preview.scrollIntoViewIfNeeded();
  const box = await preview.boundingBox();
  ok(!!box && box.height > 200 && box.width > 200, `${tag} tiled preview still draws at a usable size`, box && `${box.width}x${box.height}`);
}

const IPHONE = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
  userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
};

(async () => {
  const b = await pw.chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });

  // Desktop with a light OS theme and a leftover light preference.
  {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: "light" });
    const pg = await ctx.newPage();
    const errors = [];
    pg.on("pageerror", (e) => errors.push(String(e)));
    await pg.addInitScript((items) => {
      localStorage.clear();
      localStorage.setItem("ui-theme", "light");
      localStorage.setItem("pixel-lab:library:v1", JSON.stringify(items));
    }, LIBRARY);
    await pg.goto(url, { waitUntil: "networkidle" });
    await pg.waitForTimeout(600);
    await assertChrome(pg, "desktop (OS light)");
    ok(errors.length === 0, "desktop has no page errors", errors.join(" | "));
    await ctx.close();
  }

  // Same checks under a dark OS theme, to prove the UI does not depend on it.
  {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: "dark" });
    const pg = await ctx.newPage();
    await pg.addInitScript((items) => {
      localStorage.clear();
      localStorage.setItem("pixel-lab:library:v1", JSON.stringify(items));
    }, LIBRARY);
    await pg.goto(url, { waitUntil: "networkidle" });
    await pg.waitForTimeout(500);
    const st = await themeState(pg);
    ok(st.hasDark && isDarkColor(st.bg), "desktop (OS dark) is also dark", JSON.stringify(st));
    await ctx.close();
  }

  // Mobile, light OS + leftover light preference.
  {
    const ctx = await b.newContext({ ...IPHONE, colorScheme: "light" });
    const pg = await ctx.newPage();
    const errors = [];
    pg.on("pageerror", (e) => errors.push(String(e)));
    await pg.addInitScript((items) => {
      localStorage.clear();
      localStorage.setItem("ui-theme", "light");
      localStorage.setItem("pixel-lab:library:v1", JSON.stringify(items));
    }, LIBRARY);
    await pg.goto(url, { waitUntil: "networkidle" });
    await pg.waitForTimeout(600);
    await assertChrome(pg, "mobile (OS light)");
    ok(errors.length === 0, "mobile has no page errors", errors.join(" | "));
    await ctx.close();
  }

  await b.close();
  if (failed) {
    console.log("\n" + failed + " failed");
    process.exit(1);
  }
  console.log("\nall passed");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

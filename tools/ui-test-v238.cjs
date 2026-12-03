// v2.38: baked Gallery (default) + separate Builder; card export/save/remix; no SVG-filter thumbs.
const pw = require("playwright-core");
const url = process.argv[2] || "http://127.0.0.1:4180/";
let failed = 0;
function ok(cond, msg, extra) {
  if (cond) console.log("ok  " + msg);
  else {
    failed++;
    console.log("FAIL " + msg + (extra !== undefined ? "  " + extra : ""));
  }
}

const IPHONE = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
  userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
};

async function inspectMedia(pg) {
  return pg.evaluate(() => {
    const imgs = [...document.querySelectorAll("img")];
    let svg = 0, png = 0, colorMix = 0, keyframes = 0, dropShadow = 0;
    for (const img of imgs) {
      const s = img.src || "";
      if (s.startsWith("data:image/svg")) {
        svg++;
        let body = "";
        try { body = decodeURIComponent(s.slice(s.indexOf(",") + 1)); } catch {}
        if (/color-mix/.test(body)) colorMix++;
        if (/@keyframes/.test(body)) keyframes++;
        if (/drop-shadow/.test(body)) dropShadow++;
      } else if (s.startsWith("data:image/png") || s.startsWith("blob:")) png++;
    }
    return {
      svg, png, colorMix, keyframes, dropShadow,
      imgs: imgs.length,
      live: document.querySelectorAll("[data-testid=pixel-live], canvas[data-live='1']").length,
      cards: document.querySelectorAll("[data-testid=gallery-card]").length,
      gallery: !!document.querySelector("[data-testid=gallery]"),
      builder: !!document.querySelector("[data-testid=builder]"),
      preview: !!document.querySelector("[data-testid=main-preview]"),
      themeToggle: !!document.querySelector("[data-testid=theme-toggle], [aria-label='Switch to light mode'], [aria-label='Switch to dark mode']"),
      dark: document.documentElement.classList.contains("dark-mode"),
    };
  });
}

function card(pg, id) {
  return pg.locator(`[data-testid=gallery-card][data-example="${id}"]`);
}
function filterTab(pg, name) {
  return pg.locator("[data-testid=gallery-filter]").getByRole("tab", { name, exact: true });
}
function viewTab(pg, name) {
  return pg.locator("[data-testid=view-nav]").getByRole("tab", { name, exact: true });
}

(async () => {
  const b = await pw.chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });

  {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: "light" });
    await ctx.grantPermissions(["clipboard-read", "clipboard-write"]);
    const pg = await ctx.newPage();
    const errors = [];
    pg.on("pageerror", (e) => errors.push(String(e)));
    await pg.addInitScript(() => { try { localStorage.clear(); } catch {} });
    await pg.goto(url, { waitUntil: "networkidle" });
    await pg.waitForTimeout(800);

    const t = await inspectMedia(pg);
    ok(t.gallery, "desktop opens on the Gallery");
    ok(!t.builder && !t.preview, "desktop Gallery has no central Builder preview", JSON.stringify({ builder: t.builder, preview: t.preview }));
    ok(t.dark, "html is dark-mode even when the OS is light");
    ok(!t.themeToggle, "theme toggle is absent");
    ok(t.cards >= 40, "gallery shows baked example cards", String(t.cards));
    ok(t.svg === 0 && t.colorMix === 0 && t.keyframes === 0 && t.dropShadow === 0, "gallery has no live SVG color-mix / drop-shadow thumbs", JSON.stringify(t));
    ok(t.live >= 1 && t.live <= 13, "only visible gallery cards + logo use live canvases (capped)", String(t.live));
    ok(t.png >= 1, "off-screen / overflow cards use raster stills", String(t.png));
    ok(errors.length === 0, "desktop gallery has no page errors", errors.join(" | "));

    const sections = await pg.evaluate(() => ({
      loader: document.querySelectorAll("[data-testid=gallery-section-loader] [data-testid=gallery-card]").length,
      icon: document.querySelectorAll("[data-testid=gallery-section-icon] [data-testid=gallery-card]").length,
      pattern: document.querySelectorAll("[data-testid=gallery-section-pattern] [data-testid=gallery-card]").length,
      more: document.querySelectorAll("[data-testid=gallery-section-more] [data-testid=gallery-card]").length,
    }));
    ok(sections.loader >= 15, "Loaders section is populated", JSON.stringify(sections));
    ok(sections.icon >= 15, "Icons section is populated", JSON.stringify(sections));
    ok(sections.pattern >= 10, "Patterns section is populated", JSON.stringify(sections));
    ok(sections.more === 4, "More section has Pac-Man, Flag, Flame, Rocket", JSON.stringify(sections));

    await filterTab(pg, "Icons").click();
    await pg.waitForTimeout(200);
    const onlyIcons = await pg.evaluate(() => ({
      sections: [...document.querySelectorAll("[data-testid^=gallery-section-]")].map((el) => el.getAttribute("data-testid")),
      cards: document.querySelectorAll("[data-testid=gallery-card]").length,
    }));
    ok(onlyIcons.sections.length === 1 && onlyIcons.sections[0] === "gallery-section-icon", "Icons filter shows only the Icons section", JSON.stringify(onlyIcons));
    await filterTab(pg, "All").click();
    await pg.waitForTimeout(200);

    const orbit = card(pg, "loader:orbit");
    ok(await orbit.isVisible(), "Orbit card is visible");
    ok(await orbit.locator("[data-testid=gallery-color]").count() === 1, "Orbit offers a palette colour tweak");
    const pacman = card(pg, "more:pacman");
    await pacman.scrollIntoViewIfNeeded();
    await pg.waitForTimeout(200);
    ok(await pacman.isVisible(), "Pac-Man card is visible");
    ok(await pacman.locator("[data-testid=gallery-color]").count() === 0, "Pac-Man has no colour control (locked)");

    await orbit.scrollIntoViewIfNeeded();
    await orbit.locator("[data-testid=gallery-color]").evaluate((el) => {
      el.value = "#ff3b30";
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    });
    const orbitColor = await orbit.locator("[data-testid=gallery-color]").inputValue();
    ok(orbitColor.toLowerCase() === "#ff3b30", "Orbit palette colour updates locally", orbitColor);

    await orbit.locator("[data-testid=gallery-export]").click();
    await pg.waitForTimeout(300);
    ok(await pg.locator("[data-testid=gallery-export-dialog]").isVisible(), "Export dialog opens from the card");
    const code = await pg.locator("[data-testid=gallery-export-code]").innerText();
    ok(/export function|color-mix|Orbit/i.test(code) && code.length > 200, "Export dialog shows generated React code", String(code.length));
    await pg.locator("[data-testid=gallery-copy-button]").click();
    await pg.waitForTimeout(200);
    const clip = await pg.evaluate(() => navigator.clipboard.readText());
    ok(clip.length > 200 && clip === code, "Copy writes the export to the clipboard", String(clip.length));
    await pg.getByRole("button", { name: "Close" }).click();
    await pg.waitForTimeout(200);

    await orbit.locator("[data-testid=gallery-save]").click();
    await pg.waitForTimeout(200);
    ok(await orbit.getByRole("button", { name: "Saved" }).isVisible(), "Save confirms on the card");
    const libCount = await pg.evaluate(() => {
      try { return JSON.parse(localStorage.getItem("pixel-lab:library:v1") || "[]").length; } catch { return -1; }
    });
    ok(libCount === 1, "Save writes one item to the existing library key", String(libCount));

    await orbit.locator("[data-testid=gallery-remix]").click();
    await pg.waitForURL(/\/builder/);
    await pg.waitForTimeout(600);
    const built = await inspectMedia(pg);
    ok(built.builder && built.preview, "Remix opens the Builder with the central preview", JSON.stringify(built));
    const remixName = await pg.locator("[data-testid=builder]").getAttribute("data-example-name");
    ok(remixName === "Orbit", "Builder draft is named after the remixed example", remixName);
    ok(await pg.locator("[data-testid=main-preview]").isVisible(), "Builder preview canvas is visible");
    ok(await pg.locator("[data-testid=controls-pane]").isVisible(), "Builder shows parameter controls");
    ok(await pg.locator("[data-testid=export]").count() > 0 || await pg.getByRole("heading", { name: "Export" }).count() > 0, "Builder shows the Export pane");
    ok(await pg.locator("[data-testid=library]").count() > 0, "Builder shows the library");
    const savedTile = await pg.locator("[data-testid=library-grid] [data-testid=library-item]").count();
    ok(savedTile === 1, "Library in Builder includes the item saved from the Gallery", String(savedTile));

    // Preview tile still exists on Patterns
    await pg.locator("[data-testid=controls-pane]").getByRole("tab", { name: "Patterns", exact: true }).click();
    await pg.waitForTimeout(400);
    ok(await pg.locator("[data-testid=switch-preview-tile]").isVisible(), "Preview tile switch is in the Builder Patterns tab");

    await viewTab(pg, "Gallery").click();
    await pg.waitForURL(/\/$/);
    await pg.waitForTimeout(500);
    const back = await inspectMedia(pg);
    ok(back.gallery && !back.builder, "Gallery tab returns to the baked gallery");
    const orbitColorAfter = await card(pg, "loader:orbit").locator("[data-testid=gallery-color]").inputValue();
    ok(orbitColorAfter.toLowerCase() === "#ffffff" || orbitColorAfter.toLowerCase() === "#fff", "Remix / navigation does not mutate the baked Orbit example", orbitColorAfter);
    ok(errors.length === 0, "no page errors after remix round-trip", errors.join(" | "));
    await ctx.close();
  }

  {
    const ctx = await b.newContext({ ...IPHONE, colorScheme: "dark" });
    const pg = await ctx.newPage();
    const errors = [];
    pg.on("pageerror", (e) => errors.push(String(e)));
    await pg.addInitScript(() => { try { localStorage.clear(); } catch {} });
    await pg.goto(url, { waitUntil: "networkidle" });
    await pg.waitForTimeout(800);
    const t = await inspectMedia(pg);
    ok(t.gallery, "mobile opens on the Gallery");
    ok(t.dark, "mobile is dark");
    ok(!t.themeToggle, "mobile has no theme toggle");
    ok(t.cards >= 4, "mobile gallery renders cards", String(t.cards));
    ok(t.svg === 0 && t.colorMix === 0, "mobile gallery has no SVG color-mix thumbs", JSON.stringify(t));
    ok(t.live >= 1 && t.live <= 13, "mobile live canvases are capped", String(t.live));
    ok(await card(pg, "loader:orbit").isVisible(), "mobile Orbit card is visible");
    await viewTab(pg, "Builder").click();
    await pg.waitForTimeout(600);
    ok(await pg.locator("[data-testid=builder]").isVisible(), "mobile Builder is reachable from the header");
    ok(await pg.locator("[data-testid=main-preview]").isVisible(), "mobile Builder preview is visible");
    ok(errors.length === 0, "mobile has no page errors", errors.join(" | "));
    await ctx.close();
  }

  await b.close();
  console.log(failed ? `FAILED ${failed}` : "ALL PASSED");
  process.exit(failed ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

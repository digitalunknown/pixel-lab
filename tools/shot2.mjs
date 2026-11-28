import puppeteer from "puppeteer-core";
// usage: node shot2.mjs out theme width height  "<js actions as module>"
const [,, out, theme='light', w='1500', h='1000', actions=''] = process.argv;
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"], headless: "new" });
const p = await b.newPage();
await p.setViewport({ width: +w, height: +h, deviceScaleFactor: 1 });
p.on("console", (m) => { if (['error','warning'].includes(m.type())) console.log("console:", m.type(), m.text()) });
p.on("pageerror", (e) => console.log("pageerror:", e.message));
await p.evaluateOnNewDocument((t) => { localStorage.setItem("ui-theme", t); localStorage.setItem("theme", t); }, theme);
await p.goto("http://127.0.0.1:5199/", { waitUntil: "networkidle0" });
const click = async (text) => { const h = await p.evaluateHandle((t) => [...document.querySelectorAll('button,[role=tab]')].find(e => e.textContent.trim() === t), text); await h.asElement().click(); await new Promise(r=>setTimeout(r,500)); };
for (const a of actions.split('|').filter(Boolean)) { if (a.startsWith('click:')) await click(a.slice(6)); else if (a.startsWith('wait:')) await new Promise(r=>setTimeout(r,+a.slice(5))); }
await new Promise(r => setTimeout(r, 600));
await p.screenshot({ path: out });
await b.close();

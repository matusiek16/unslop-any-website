// Still before/after image for posts and DMs.
// usage: node compare.mjs <project dir> [--format post|story|wide] [--lang pl|en] [--view desktop|mobile]
//   post  1080x1350 (Instagram/LinkedIn), story 1080x1920, wide 1920x1080
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { launch, loadConfig } from "./lib.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (n, f) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : f; };
const dir = resolve(args.find((a) => !a.startsWith("--")) || "");
const format = opt("format", "post");
const lang = opt("lang", "pl");
const view = opt("view", format === "story" ? "mobile" : "desktop");
const [W, H] = { post: [540, 675], story: [540, 960], wide: [960, 540] }[format] || [540, 675];
const b = join(dir, "before", `${view}-fold.png`);
const a = join(dir, "after", "shots", `${view}-fold.png`);
if (!existsSync(b) || !existsSync(a)) { console.error(`missing ${!existsSync(b) ? b : a}`); process.exit(1); }
const config = loadConfig();
const snap = JSON.parse(readFileSync(join(dir, "before", "snapshot.json"), "utf8"));
const domain = (() => { try { return new URL(snap.url).host.replace(/^www\./, ""); } catch { return ""; } })();
const t = lang === "pl" ? ["Przed", "Po", "Koncepcja"] : ["Before", "After", "Concept"];
const side = format === "wide";
const wmConf = config.watermark || {};
const wmText = args.includes("--no-watermark") || wmConf.enabled === false ? "" : opt("watermark", wmConf.text || config.brand || config.name || config.handle || "");
const escX = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const tileSvg = wmText && wmConf.tile !== false && !args.includes("--no-tile")
  ? `url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='240' height='130'><text x='120' y='70' text-anchor='middle' transform='rotate(-24 120 65)' font-family='Arial,sans-serif' font-size='17' font-weight='700' fill='white'>${escX(wmText)}</text></svg>`)}")`
  : "";
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}body{width:${W}px;height:${H}px;background:#111113;font-family:"Inter","Helvetica Neue",Arial,sans-serif;color:#ededed;padding:24px;display:flex;flex-direction:column;gap:12px}
.g{flex:1;display:grid;${side ? "grid-template-columns:1fr 1fr" : "grid-template-rows:1fr 1fr"};gap:12px;min-height:0}
.c{position:relative;border-radius:12px;overflow:hidden;border:1px solid rgba(255,255,255,.08);background:#fff}
.c img{width:100%;height:100%;object-fit:cover;object-position:top}
.l{position:absolute;left:10px;top:10px;font-size:12px;font-weight:600;padding:3px 10px;border-radius:6px}
.t{position:absolute;inset:0;background-repeat:repeat;mix-blend-mode:difference;opacity:.14}
.w{font-weight:600;color:#ededed}
.f{display:flex;justify-content:space-between;font-size:12px;color:#a1a1a6}
</style></head><body><div class="g">
<div class="c"><img src="${pathToFileURL(b).href}"><span class="l" style="background:#ff3b30;color:#fff">${t[0]}</span></div>
<div class="c"><img src="${pathToFileURL(a).href}">${tileSvg ? `<div class="t" style="background-image:${tileSvg.replace(/"/g, "&quot;")}"></div>` : ""}<span class="l" style="background:#ededed;color:#111">${t[1]}</span><span class="l" style="left:auto;right:10px;top:auto;bottom:10px;background:rgba(0,0,0,.55);color:#fff;font-weight:400;font-size:9px">${t[2]}</span></div>
</div><div class="f"><span>${domain}</span><span>${[config.name, config.handle || config.website].filter(Boolean).join(" · ")}</span></div></body></html>`;
const stage = join(dir, ".compare.html");
writeFileSync(stage, html);
const browser = await launch({ args: ["--allow-file-access-from-files"] });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
await page.goto(pathToFileURL(stage).href);
await page.waitForLoadState("load");
const outFile = join(dir, `compare-${format}.png`);
await page.screenshot({ path: outFile });
await browser.close();
console.log(`saved ${outFile}`);

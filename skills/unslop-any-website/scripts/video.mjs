// Renders a before/after video from a project folder made by this skill.
// Frames are drawn deterministically (one screenshot per frame) and piped to
// ffmpeg, so the motion is smooth whatever the machine.
//
// usage: node video.mjs <project dir> [--style ifixed|classic|split] [--format vertical|wide|square]
//        [--view desktop|mobile] [--lang pl|en] [--fps 30] [--music track.mp3] [--out file.mp4] [--preview] [--anon]
//   --anon hides the domain, for public posts without the owner's permission
//   --watermark "Text"   your name or brand in the corner (default: config.watermark.text, brand, name or handle)
//   --watermark-logo f   a PNG/SVG logo next to the text     --watermark-pos top-left|top-right|bottom-left|bottom-right
//   --no-watermark       no corner mark                       --no-tile   no faint repeated mark over the concept
//   --price "od 1 500 zł" price on the end card               --no-price  no price on the end card
//
// Project dir layout:
//   before/desktop-full.png, before/mobile-full.png, before/snapshot.json   (capture.mjs <url> before)
//   after/shots/desktop-full.png, after/shots/mobile-full.png, after/shots/snapshot.json (capture.mjs after/index.html after/shots)
//   fixes.json (optional): { "fixes": ["Czytelny kontrast", ...], "price": "od 1 900 zł", "hook": "...", "cta": "..." }
import { spawn, execFileSync } from "node:child_process";
import { existsSync, readFileSync, mkdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { launch, loadConfig } from "./lib.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : fallback;
};
const dir = resolve(args.find((a) => !a.startsWith("--")) || "");
if (!args.length || !existsSync(join(dir, "before"))) {
  console.error("usage: node video.mjs <project dir> [--style ifixed|classic|split] [--format vertical|wide|square] [--view desktop|mobile] [--lang pl|en] [--music file] [--out file.mp4] [--preview]");
  process.exit(1);
}
const style = opt("style", "ifixed");
const format = opt("format", style === "ifixed" ? "vertical" : "wide");
const view = opt("view", format === "wide" ? "desktop" : "mobile");
const lang = opt("lang", "pl");
const fps = Number(opt("fps", "30"));
const music = opt("music", "");
const preview = args.includes("--preview");
const out = resolve(opt("out", join(dir, "video", `${style}-${format}.mp4`)));

const readJson = (p) => (existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : null);
const config = loadConfig();
const fixes = readJson(join(dir, "fixes.json")) || {};
const before = readJson(join(dir, "before", "snapshot.json"));
const afterSnap = readJson(join(dir, "after", "shots", "snapshot.json"));
const beforeImg = join(dir, "before", `${view}-full.png`);
const afterImg = join(dir, "after", "shots", `${view}-full.png`);
for (const f of [beforeImg, afterImg]) {
  if (!existsSync(f)) {
    console.error(`missing ${f}\nRun capture.mjs for both the original (before/) and the redesign (after/index.html -> after/shots/) first.`);
    process.exit(1);
  }
}
if (!preview) {
  try { execFileSync("ffmpeg", ["-version"], { stdio: "ignore" }); } catch {
    console.error("ffmpeg is not installed (macOS: `brew install ffmpeg`, Ubuntu: `sudo apt install ffmpeg`, Windows: `winget install ffmpeg`).");
    process.exit(1);
  }
}

const anon = args.includes("--anon");
const domainRaw = (() => { try { return new URL(before.url).host.replace(/^www\./, "") || before.desktop?.title || "twoja-strona.pl"; } catch { return "twoja-strona.pl"; } })();
const domain = anon ? (lang === "pl" ? "strona klienta" : "client site") : domainRaw;
const T = {
  pl: { hook: "Naprawiłem Twoją stronę", before: "Przed", after: "Po", issues: "problemów", score: "Wynik", concept: "Koncepcja, nie oficjalna strona", want: "Chcesz taką zmianę?", from: "Wycena" },
  en: { hook: "I fixed your website", before: "Before", after: "After", issues: "issues", score: "Score", concept: "Concept, not the official site", want: "Want this for your site?", from: "Quote" },
}[lang] || {};
// Page width in CSS px of the original shot: 390 on phones, 980 when the page has no viewport tag.
const srcW = before?.[view]?.viewport?.width || (view === "mobile" ? 390 : 1440);
const sizes = { vertical: [540, 960], wide: [960, 540], square: [720, 720] };
const [W, H] = sizes[format] || sizes.vertical;

// Pick the clearest slop boxes: one per type first, spread over the page.
const signals = (before?.[view === "mobile" ? "mobile" : "desktop"]?.signals || []).filter((s) => s.box && s.box.w > 4 && s.box.h > 4 && s.severity > 0);
const picked = [];
for (const s of [...signals].sort((a, b) => b.severity - a.severity)) {
  if (picked.length >= 9) break;
  const overlaps = picked.some((p) => Math.abs(p.box.y - s.box.y) < 30 && Math.abs(p.box.x - s.box.x) < 60);
  const sameType = picked.filter((p) => p.type === s.type).length;
  if (!overlaps && sameType < 2) picked.push(s);
}
const EN = { "gradient-text": "Gradient text", "heavy-heading": "Heavy heading", "tracked-caps": "Spaced caps", emoji: "Emoji as icon", exclamation: "Exclamation marks", hype: "Empty buzzwords", italic: "Italic emphasis", contrast: "Low contrast", gradient: "Color gradient", glow: "Glow", glass: "Glassmorphism", "loop-motion": "Looping animation", "transition-all": "transition: all", alt: "Missing alt", "tap-targets": "Tiny tap targets", h1: "H1 issue", overflow: "Overflows the screen" };
const label = (s) => (lang === "en" && EN[s.type] ? EN[s.type] : short(s.label));
const short = (label) => label.replace(/\s*\(.*\)$/, "").replace(/^Słaby kontrast.*/, "Słaby kontrast").replace(/^Low contrast.*/, "Low contrast");
const fixList = (fixes.fixes && fixes.fixes.length ? fixes.fixes : [...new Set(signals.map((s) => s.label.replace(/\s\d.*$/, "")))].slice(0, 5)).slice(0, 5);
const defaultPrice = config.pricing?.from ? `${lang === "pl" ? "od" : "from"} ${config.pricing.from} ${config.pricing.currency || "zł"}` : "";
const price = args.includes("--no-price") ? "" : opt("price", "price" in fixes ? fixes.price || "" : defaultPrice);
const wmConf = config.watermark || {};
const wmOff = args.includes("--no-watermark") || wmConf.enabled === false;
const wmLogo = opt("watermark-logo", wmConf.logo || "");
const watermark = wmOff ? null : {
  text: opt("watermark", wmConf.text || config.brand || config.name || config.handle || ""),
  logo: wmLogo && existsSync(resolve(wmLogo.replace(/^~/, process.env.HOME || ""))) ? pathToFileURL(resolve(wmLogo.replace(/^~/, process.env.HOME || ""))).href : "",
  pos: opt("watermark-pos", wmConf.position || "bottom-right"),
  opacity: Number(wmConf.opacity ?? 0.7),
  tile: !args.includes("--no-tile") && wmConf.tile !== false,
};
if (watermark && !watermark.text && !watermark.logo) watermark.text = "";
const contact = [config.website, config.email, config.phone, config.handle].filter(Boolean);

const data = {
  W, H, style, srcW, domain, T, picked: picked.map((s) => ({ ...s, label: label(s) })), fixList, price, contact,
  beforeScore: before?.score ?? null, afterScore: afterSnap?.score ?? null,
  hook: fixes.hook || T.hook, cta: fixes.cta || T.want, name: config.name || "", credit: config.credit ?? "", watermark,
  before: pathToFileURL(beforeImg).href, after: pathToFileURL(afterImg).href,
  beforeH: 0, afterH: 0, accent: config.accent || "#e8590c",
};
const pngSize = (file) => { const b = readFileSync(file); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const [bw, bh] = pngSize(beforeImg);
const [aw, ah] = pngSize(afterImg);
data.beforeH = (bh / bw) * srcW;
data.afterH = (ah / aw) * srcW;
// Stop scrolling where the content ends, not at an empty tail of the page.
const contentEnd = (snap, h) => (snap?.[view]?.contentBottom ? Math.min(h, snap[view].contentBottom + 48) : h);
data.beforeEnd = contentEnd(before, data.beforeH);
data.afterEnd = contentEnd(afterSnap, data.afterH);

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:#111113;font-family:"Inter","Helvetica Neue",Arial,sans-serif;color:#ededed;-webkit-font-smoothing:antialiased}
.win{position:absolute;border-radius:14px;overflow:hidden;background:#1c1c1f;box-shadow:0 24px 60px rgba(0,0,0,.45);border:1px solid rgba(255,255,255,.08)}
.bar{height:28px;display:flex;align-items:center;gap:6px;padding:0 10px;background:#202023;border-bottom:1px solid rgba(255,255,255,.06)}
.dot{width:8px;height:8px;border-radius:50%;background:#3a3a3e}
.url{margin-left:8px;flex:1;height:16px;border-radius:5px;background:#2a2a2e;font-size:9px;line-height:16px;padding:0 8px;color:#9a9aa0}
.vp{position:absolute;left:0;right:0;bottom:0;overflow:hidden;background:#fff}
.layer{position:absolute;left:0;top:0;width:100%;will-change:transform}
.layer img{display:block;width:100%}
.band{position:absolute;left:0;width:100%;overflow:hidden}
.band img{position:absolute;left:0;width:100%}
.box{position:absolute;border:2px solid #ff3b30;border-radius:3px}
.box span{position:absolute;left:-2px;bottom:100%;margin-bottom:2px;background:#ff3b30;color:#fff;font-size:10px;font-weight:600;padding:2px 5px;border-radius:3px;white-space:nowrap}
.box.ok{border-color:#30d158}.box.ok span{background:#30d158}
.scan{position:absolute;left:0;width:100%;height:2px;background:#fff;box-shadow:0 0 18px 4px rgba(255,255,255,.55)}
.pill{position:absolute;padding:6px 12px;border-radius:8px;font-size:13px;font-weight:600;background:#ededed;color:#111}
.hook{position:absolute;left:0;right:0;text-align:center;font-weight:600;letter-spacing:-.02em;line-height:1.05}
.hook .w{display:inline-block;margin:0 .12em}
.chip{position:absolute;left:50%;transform:translateX(-50%);font-size:13px;color:#a1a1a6;background:#1c1c1f;border:1px solid rgba(255,255,255,.1);padding:6px 12px;border-radius:8px;white-space:nowrap}
.fixes{position:absolute;display:flex;flex-direction:column;gap:6px}
.fix{display:flex;gap:8px;align-items:center;font-size:13px;color:#ededed;background:#1c1c1f;border:1px solid rgba(255,255,255,.08);padding:7px 10px;border-radius:8px}
.fix i{width:14px;height:14px;border-radius:50%;background:#30d158;flex:none;position:relative}
.fix i:after{content:"";position:absolute;left:4px;top:2px;width:4px;height:7px;border:solid #111;border-width:0 2px 2px 0;transform:rotate(45deg)}
.score{position:absolute;font-size:12px;color:#a1a1a6;background:#1c1c1f;border:1px solid rgba(255,255,255,.1);padding:6px 10px;border-radius:8px;font-variant-numeric:tabular-nums}
.score b{font-size:16px;color:#ededed;margin-left:6px}
.wm{position:absolute;z-index:50;display:flex;align-items:center;gap:6px;font-size:14px;font-weight:600;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.6);pointer-events:none;white-space:nowrap}
.wm img{height:20px;width:auto;display:block}
.tile{position:absolute;inset:0;background-repeat:repeat;pointer-events:none;mix-blend-mode:difference;opacity:0}
.concept{position:absolute;right:8px;bottom:8px;font-size:9px;color:#fff;background:rgba(0,0,0,.55);padding:3px 6px;border-radius:4px}
.end{position:absolute;inset:0;background:#111113;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;padding:40px}
.end h2{font-weight:600;letter-spacing:-.02em;line-height:1.05}
.end .price{font-size:20px;color:#111;background:${data.accent};padding:8px 16px;border-radius:10px;font-weight:600}
.end .c{font-size:15px;color:#a1a1a6;line-height:1.6}
.end .credit{position:absolute;bottom:14px;font-size:9px;color:#5a5a60}
.handle{position:absolute;left:12px;bottom:10px;width:3px;background:#fff;box-shadow:0 0 0 1px rgba(0,0,0,.2)}
.knob{position:absolute;width:30px;height:30px;border-radius:50%;background:#fff;box-shadow:0 4px 14px rgba(0,0,0,.35)}
</style></head><body><div id="root"></div><script>
const D = ${JSON.stringify(data)};
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (x) => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const out = (x) => 1 - Math.pow(1 - clamp(x), 3);
const seg = (t, a, b) => clamp((t - a) / (b - a));
const root = document.getElementById("root");
const el = (tag, cls, parent = root, html = "") => { const n = document.createElement(tag); if (cls) n.className = cls; n.innerHTML = html; parent.appendChild(n); return n; };

function windowEl(x, y, w, h) {
  const win = el("div", "win"); Object.assign(win.style, { left: x + "px", top: y + "px", width: w + "px", height: h + "px" });
  const bar = el("div", "bar", win, '<i class="dot"></i><i class="dot"></i><i class="dot"></i><div class="url">' + D.domain + '</div>');
  const vp = el("div", "vp", win); vp.style.top = "28px";
  return { win, vp, w, h: h - 28 };
}
function pageLayer(vp, src, k) {
  const layer = el("div", "layer", vp); el("img", "", layer).src = src; return layer;
}
const BANDS = 10;
function bands(vp, src, viewH) {
  const list = [];
  for (let i = 0; i < BANDS; i++) {
    const b = el("div", "band", vp); const bh = viewH / BANDS;
    Object.assign(b.style, { top: i * bh + "px", height: Math.ceil(bh) + 1 + "px", opacity: 0 });
    const img = el("img", "", b); img.src = src; img.style.top = -i * bh + "px";
    list.push(b);
  }
  return list;
}

let render;
const S = D.style;
if (S === "split") {
  const gap = 16, pad = 28, w = (D.W - pad * 2 - gap) / 2, h = D.H - 110;
  const A = windowEl(pad, 70, w, h), B = windowEl(pad + w + gap, 70, w, h);
  const ka = A.w / D.srcW, kb = B.w / D.srcW;
  const la = pageLayer(A.vp, D.before), lb = pageLayer(B.vp, D.after);
  const t1 = el("div", "pill"); t1.textContent = D.T.before; Object.assign(t1.style, { left: pad + "px", top: "24px", background: "#2a2a2e", color: "#ededed" });
  const t2 = el("div", "pill"); t2.textContent = D.T.after; Object.assign(t2.style, { left: pad + w + gap + "px", top: "24px" });
  const tileB = tileLayer(B.vp);
  const end = endCard();
  const wm = wmEl();
  const maxA = Math.max(0, D.beforeEnd * ka - A.h), maxB = Math.max(0, D.afterEnd * kb - B.h);
  render = (t) => {
    const p = ease(seg(t, 1, 8));
    la.style.transform = "translateY(" + -p * Math.min(maxA, A.h * 3) + "px)";
    lb.style.transform = "translateY(" + -p * Math.min(maxB, B.h * 3) + "px)";
    end.style.opacity = ease(seg(t, 9, 9.6));
    if (tileB) tileB.style.opacity = 0.14;
    if (wm) wm.style.opacity = D.watermark.opacity * (1 - ease(seg(t, 9, 9.6)));
  };
  render.duration = 12;
} else {
  const vertical = D.H > D.W * 1.2, square = Math.abs(D.H - D.W) < 10;
  let fx, fy, fw, fh;
  if (vertical) { fw = D.W - 56; fx = 28; fy = 176; fh = D.H - 176 - 200; }
  else if (S === "classic") { fw = D.W - 64; fx = 32; fy = 32; fh = D.H - 64; }
  else if (square) { fw = D.W - 220; fx = 24; fy = 70; fh = D.H - 100; }
  else { fw = D.W * 0.66; fx = 32; fy = 56; fh = D.H - 88; }
  const F = windowEl(fx, fy, fw, fh);
  const k = F.w / D.srcW;
  const bl = pageLayer(F.vp, D.before);
  const al = pageLayer(F.vp, D.after); al.style.opacity = 0;
  const bs = bands(F.vp, D.after, F.h);
  const tile = tileLayer(F.vp);
  const marks = el("div", "layer", F.vp);
  const scan = el("div", "scan", F.vp); scan.style.opacity = 0;
  const concept = el("div", "concept", F.vp); concept.textContent = D.T.concept; concept.style.opacity = 0;
  const label = el("div", "pill"); Object.assign(label.style, { right: D.W - fx - fw + 10 + "px", top: fy + 4 + "px", padding: "2px 10px", fontSize: "12px", borderRadius: "6px" });
  const boxes = D.picked.map((s) => {
    const b = el("div", "box", marks, "<span>" + s.label + "</span>");
    Object.assign(b.style, { left: s.box.x * k - 3 + "px", top: s.box.y * k - 3 + "px", width: s.box.w * k + 6 + "px", height: s.box.h * k + 6 + "px", opacity: 0 });
    return { b, s };
  });
  // Hook
  const hook = el("div", "hook"); hook.style.fontSize = (vertical ? 40 : 52) + "px"; hook.style.padding = "0 24px";
  hook.style.top = (vertical ? 30 : D.H / 2 - 60) + "px";
  hook.innerHTML = D.hook.split(" ").map((w) => '<span class="w">' + w + "</span>").join(" ");
  const words = [...hook.querySelectorAll(".w")];
  const chip = el("div", "chip"); chip.textContent = D.domain; chip.style.top = (vertical ? 128 : D.H / 2 + 20) + "px";
  // Score + fixes
  const score = el("div", "score");
  const fixesBox = el("div", "fixes");
  if (vertical) { Object.assign(score.style, { left: fx + "px", top: fy + fh + 16 + "px" }); Object.assign(fixesBox.style, { left: fx + "px", top: fy + fh + 56 + "px", width: fw + "px", flexDirection: "row", flexWrap: "wrap" }); }
  else { Object.assign(score.style, { left: fx + fw + 20 + "px", top: fy + "px" }); Object.assign(fixesBox.style, { left: fx + fw + 20 + "px", top: fy + 50 + "px", width: D.W - fx - fw - 44 + "px" }); }
  const fixEls = D.fixList.map((f) => { const n = el("div", "fix", fixesBox, "<i></i><span>" + f + "</span>"); n.style.opacity = 0; return n; });
  const end = endCard();
  const wm = wmEl();

  const classic = S === "classic";
  const handle = el("div", "handle", F.vp); handle.style.opacity = 0; handle.style.top = "0"; handle.style.height = "100%";
  const knob = el("div", "knob", handle); Object.assign(knob.style, { left: "-14px", top: "50%" });

  const maxB = Math.max(0, D.beforeEnd * k - F.h), maxA = Math.max(0, D.afterEnd * k - F.h);
  const scrollB = Math.min(maxB, F.h * 2.2), scrollA = Math.min(maxA, F.h * 2.6);
  const tl = classic
    ? { hook: [0, 0], b0: 0.3, b1: 3.0, back: 3.6, w0: 3.9, w1: 6.6, a0: 7.0, a1: 10.2, end: 10.6, dur: 13.5 }
    : { hook: [0, 2.2], b0: 2.2, b1: 6.2, back: 7.0, w0: 7.3, w1: 10.0, a0: 10.3, a1: 13.0, end: 13.2, dur: 16.2 };
  render = (t) => {
    // Hook words
    words.forEach((w, i) => { const p = out(seg(t, 0.15 + i * 0.12, 0.45 + i * 0.12)); const gone = ease(seg(t, tl.hook[1] - 0.35, tl.hook[1])); w.style.opacity = classic ? 0 : p * (vertical ? 1 : 1 - gone); w.style.transform = "translateY(" + (1 - p) * 18 + "px)"; });
    chip.style.opacity = classic ? 0 : out(seg(t, 0.8, 1.2)) * (vertical ? 1 : 1 - ease(seg(t, tl.hook[1] - 0.35, tl.hook[1])));
    F.win.style.opacity = classic || vertical ? 1 : ease(seg(t, tl.hook[1] - 0.3, tl.hook[1]));
    F.vp.style.filter = !classic && t < tl.hook[1] ? "blur(" + (1 - ease(seg(t, tl.hook[1] - 0.5, tl.hook[1]))) * 3 + "px) brightness(.82)" : "none";
    // Before scroll down and back
    let y = 0;
    if (t < tl.b1) y = ease(seg(t, tl.b0 + 0.3, tl.b1)) * scrollB;
    else y = (1 - ease(seg(t, tl.b1, tl.back))) * scrollB;
    if (t >= tl.a0) y = 0;
    bl.style.transform = marks.style.transform = "translateY(" + -y + "px)";
    // Redlines appear when they enter the view while scrolling down
    let shown = 0;
    boxes.forEach(({ b, s }, i) => {
      const top = s.box.y * k;
      const enter = top - F.h * 0.75 <= 0 ? tl.b0 + 0.4 + i * 0.12 : tl.b0 + 0.3 + (tl.b1 - tl.b0 - 0.3) * clamp(Math.acos(1 - 2 * clamp((top - F.h * 0.75) / Math.max(1, scrollB))) / Math.PI);
      let o = classic ? 0 : out(seg(t, enter, enter + 0.25));
      if (o > 0.5) shown++;
      const passed = t > tl.w0 && (top + s.box.h * k) / F.h < ease(seg(t, tl.w0, tl.w1));
      b.classList.toggle("ok", passed);
      if (passed) o *= 1 - seg(t, tl.w1 - 0.2, tl.w1 + 0.4);
      if (t > tl.w1 + 0.4) o = 0;
      b.style.opacity = o;
    });
    // Wave reveal (ifixed) or slider wipe (classic)
    const p = ease(seg(t, tl.w0, tl.w1));
    if (classic) {
      al.style.opacity = t >= tl.w0 ? 1 : 0;
      al.style.clipPath = t < tl.a0 ? "inset(0 " + (1 - p) * 100 + "% 0 0)" : "none";
      handle.style.opacity = t > tl.w0 && t < tl.w1 + 0.2 ? 1 : 0; handle.style.left = p * F.w + "px";
    } else {
      bs.forEach((b, i) => { const s0 = tl.w0 + i * (tl.w1 - tl.w0 - 0.6) / BANDS; const q = out(seg(t, s0, s0 + 0.6)); b.style.opacity = t >= tl.a0 ? 0 : q; b.style.filter = "blur(" + (1 - q) * 8 + "px)"; b.style.transform = "translateY(" + (1 - q) * 10 + "px)"; });
      scan.style.opacity = t > tl.w0 && t < tl.w1 ? 1 : 0; scan.style.top = p * F.h + "px";
      al.style.opacity = t >= tl.a0 ? 1 : 0;
    }
    const ay = ease(seg(t, tl.a0 + 0.2, tl.a1)) * scrollA;
    al.style.transform = "translateY(" + -ay + "px)";
    concept.style.opacity = t > tl.w1 ? 1 : 0;
    // Label, score, fixes
    const after = t >= tl.w1 - 0.3;
    label.textContent = after ? D.T.after : D.T.before;
    label.style.background = after ? "#ededed" : "#ff3b30"; label.style.color = after ? "#111" : "#fff";
    label.style.opacity = classic || t > tl.hook[1] ? 1 : 0;
    const issues = Math.max(shown, D.picked.length ? Math.round(D.picked.length * seg(t, tl.b0, tl.b1)) : 0);
    if (D.beforeScore != null && D.afterScore != null) {
      const v = Math.round(D.beforeScore + (D.afterScore - D.beforeScore) * ease(seg(t, tl.w0, tl.w1 + 0.5)));
      score.innerHTML = D.T.score + "<b style='color:" + (v >= 80 ? "#30d158" : v >= 50 ? "#ffd60a" : "#ff453a") + "'>" + v + "/100</b>";
    } else score.innerHTML = D.T.issues + "<b>" + issues + "</b>";
    score.style.opacity = classic ? 0 : out(seg(t, tl.b0 + 0.3, tl.b0 + 0.7));
    fixEls.forEach((f, i) => { const q = out(seg(t, tl.w0 + 0.3 + i * 0.35, tl.w0 + 0.6 + i * 0.35)); f.style.opacity = classic ? 0 : q; f.style.transform = "translateY(" + (1 - q) * 8 + "px)"; });
    end.style.opacity = ease(seg(t, tl.end, tl.end + 0.5));
    if (tile) tile.style.opacity = 0.14 * (t >= tl.a0 ? 1 : p);
    if (wm) wm.style.opacity = D.watermark.opacity * (1 - ease(seg(t, tl.end, tl.end + 0.5))) * (classic || t > 0.6 ? 1 : 0);
    end.querySelectorAll(".r").forEach((n, i) => { const q = out(seg(t, tl.end + 0.3 + i * 0.15, tl.end + 0.7 + i * 0.15)); n.style.opacity = q; n.style.transform = "translateY(" + (1 - q) * 10 + "px)"; });
  };
  render.duration = tl.dur;
}
function esc(v) { return String(v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]); }
function tileLayer(vp) {
  const w = D.watermark;
  if (!w || !w.tile || !w.text) return null;
  const svg = "<svg xmlns='http://www.w3.org/2000/svg' width='240' height='130'><text x='120' y='70' text-anchor='middle' transform='rotate(-24 120 65)' font-family='Arial,sans-serif' font-size='17' font-weight='700' fill='white'>" + esc(w.text) + "</text></svg>";
  const t = el("div", "tile", vp);
  t.style.backgroundImage = "url('data:image/svg+xml;utf8," + encodeURIComponent(svg).replace(/'/g, "%27") + "')";
  return t;
}
function wmEl() {
  const w = D.watermark;
  if (!w || (!w.text && !w.logo)) return null;
  const n = el("div", "wm", root, (w.logo ? '<img src="' + w.logo + '">' : "") + (w.text ? "<span>" + esc(w.text) + "</span>" : ""));
  const [v, h] = w.pos.split("-");
  n.style[v === "top" ? "top" : "bottom"] = "14px";
  n.style[h === "left" ? "left" : "right"] = "16px";
  n.style.opacity = 0;
  return n;
}
function endCard() {
  const e = el("div", "end");
  const big = D.H > D.W ? 44 : 48;
  e.innerHTML = '<h2 class="r" style="font-size:' + big + 'px">' + D.cta + "</h2>" +
    (D.price ? '<div class="price r">' + D.price + "</div>" : "") +
    '<div class="c r">' + (D.name ? "<b style=color:#ededed>" + D.name + "</b><br>" : "") + D.contact.join("<br>") + "</div>" +
    '<div class="credit">' + D.credit + "</div>";
  e.style.opacity = 0;
  return e;
}
window.render = render;
window.duration = render.duration;
</script></body></html>`;

const stage = join(dir, "video", `.stage-${style}-${format}.html`);
mkdirSync(dirname(stage), { recursive: true });
mkdirSync(dirname(out), { recursive: true });
(await import("node:fs")).writeFileSync(stage, html);

const browser = await launch({ args: ["--allow-file-access-from-files"], headless: !preview });
try {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  await page.goto(pathToFileURL(stage).href);
  await page.evaluate(() => Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((d) => { i.onload = i.onerror = d; })))));
  const duration = await page.evaluate(() => window.duration);
  if (preview) {
    console.log("preview: looping in the browser window, close it to stop");
    await page.evaluate((d) => { const s = performance.now(); const loop = () => { window.render(((performance.now() - s) / 1000) % d); requestAnimationFrame(loop); }; loop(); }, duration);
    await page.waitForEvent("close", { timeout: 0 });
  } else {
    const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(fps), "-c:v", "mjpeg", "-i", "-",
      ...(music ? ["-i", music, "-af", `afade=t=out:st=${duration - 1.5}:d=1.5`, "-shortest", "-c:a", "aac", "-b:a", "160k"] : []),
      "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "medium", "-crf", "18", "-movflags", "+faststart", out], { stdio: ["pipe", "inherit", "inherit"] });
    const frames = Math.round(duration * fps);
    for (let f = 0; f < frames; f++) {
      await page.evaluate((t) => window.render(t), f / fps);
      const jpg = await page.screenshot({ type: "jpeg", quality: 92 });
      if (!ff.stdin.write(jpg)) await new Promise((d) => ff.stdin.once("drain", d));
      if (f % (fps * 2) === 0) process.stdout.write(`\rframe ${f}/${frames}`);
    }
    ff.stdin.end();
    await new Promise((d, e) => ff.on("close", (c) => (c === 0 ? d() : e(new Error("ffmpeg failed " + c)))));
    console.log(`\nsaved ${out} (${duration.toFixed(1)}s, ${W * 2}x${H * 2})`);
  }
} finally {
  await browser.close();
}

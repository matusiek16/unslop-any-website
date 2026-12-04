// Captures a public page exactly as a visitor sees it: screenshots, visible
// content and automatic slop signals with their positions on the page.
// It opens one page like a normal browser, never logs in, never bypasses
// paywalls or captchas, and stops when robots.txt disallows the path.
//
// usage: node capture.mjs <url | local.html> <out dir> [--quick] [--owner-ok] [--dark | --light]
//        node capture.mjs <dir with snapshot.json> --rescore   (after deleting false positives)
//   --quick     desktop only, no full-page mobile shot (for /unslop-leads)
//   --owner-ok  the site owner allowed it, so a robots.txt block is only a warning
import { existsSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { launch } from "./lib.mjs";

const args = process.argv.slice(2);
const [input, outArg] = args.filter((a) => !a.startsWith("--"));
const quick = args.includes("--quick");
const ownerOk = args.includes("--owner-ok");
const scheme = args.includes("--dark") ? "dark" : args.includes("--light") ? "light" : "no-preference";
if (!input || (!outArg && !args.includes("--rescore"))) {
  console.error("usage: node capture.mjs <url | local.html> <out dir> [--quick] [--owner-ok] [--dark | --light]");
  process.exit(1);
}
const isFile = statSync(input, { throwIfNoEntry: false })?.isFile();
let target = isFile ? pathToFileURL(resolve(input)).href : input;
if (!isFile && !/^https?:\/\//i.test(target)) target = "https://" + target;
const out = resolve(outArg || input);
mkdirSync(out, { recursive: true });


// robots.txt: group for "*", longest matching rule wins, Allow wins ties.
function robotsAllows(text, path) {
  let applies = false;
  let inGroup = false;
  const rules = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, "").trim();
    const m = /^([a-z-]+)\s*:\s*(.*)$/i.exec(line);
    if (!m) continue;
    const key = m[1].toLowerCase();
    const value = m[2].trim();
    if (key === "user-agent") {
      if (!inGroup) applies = false;
      inGroup = true;
      if (value === "*") applies = true;
    } else {
      inGroup = false;
      if (applies && (key === "allow" || key === "disallow") && value) rules.push({ allow: key === "allow", value });
    }
  }
  let best = null;
  for (const rule of rules) {
    const pattern = new RegExp("^" + rule.value.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\\$$/, "$"));
    if (pattern.test(path) && (!best || rule.value.length > best.value.length || (rule.value.length === best.value.length && rule.allow))) best = rule;
  }
  return !best || best.allow;
}

const browser = await launch();

// Everything below runs inside the page and only reads what is rendered.
function analyse() {
  const doc = document.documentElement;
  const W = innerWidth;
  const pageH = Math.max(doc.scrollHeight, document.body?.scrollHeight || 0);
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    const s = getComputedStyle(el);
    return s.visibility !== "hidden" && s.display !== "none" && Number(s.opacity) > 0.05;
  };
  const box = (el) => {
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.left + scrollX), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height) };
  };
  const text = (el) => (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim();
  const all = [...document.body.querySelectorAll("*")].filter((el) => !["SCRIPT", "STYLE", "NOSCRIPT", "SVG", "PATH"].includes(el.tagName.toUpperCase()));
  const shown = all.filter(visible);

  const parse = (c) => {
    const m = /rgba?\(([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:[,/ ]+([\d.]+))?/.exec(c || "");
    return m ? [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])] : null;
  };
  const lum = ([r, g, b]) => {
    const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const contrast = (a, b) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
  const bgOf = (el) => {
    for (let n = el; n; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.backgroundImage !== "none") return null; // image or gradient behind: unknown
      const c = parse(s.backgroundColor);
      if (c && c[3] > 0.9) return c;
    }
    return [255, 255, 255, 1];
  };
  const saturated = (c) => {
    const p = parse(c);
    if (!p) return false;
    const max = Math.max(p[0], p[1], p[2]);
    const min = Math.min(p[0], p[1], p[2]);
    return max - min > 60;
  };

  const signals = [];
  const add = (type, label, severity, el, sample) => {
    if (signals.filter((s) => s.type === type).length >= 12) return;
    signals.push({ type, label, severity, box: el ? box(el) : null, sample: (sample || (el ? text(el) : "")).slice(0, 90) });
  };
  const emoji = /\p{Extended_Pictographic}/u;
  const hype = /\b(unlock|supercharge|seamless(ly)?|revolutioni[sz]e|game[- ]?chang\w*|next[- ]level|cutting[- ]edge|empower\w*|elevate|unleash|effortless(ly)?|ai[- ]powered|magic(al)?|rewolucyj\w*|innowacyjn\w*|kompleksow\w*|najwyższ\w* jakoś\w*|profesjonaln\w*|nowoczesn\w*|indywidualne podejście|z pasją|na najwyższym poziomie|wychodzimy naprzeciw|szyt\w* na miarę)\b/iu;

  const textEls = shown.filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1));
  const fontSizes = new Set();
  const families = new Set();
  const colors = {};
  let lowContrast = 0;
  let tinyText = 0;
  for (const el of textEls) {
    const s = getComputedStyle(el);
    const size = parseFloat(s.fontSize);
    fontSizes.add(Math.round(size));
    families.add(s.fontFamily.split(",")[0].replace(/["']/g, "").trim());
    colors[s.color] = (colors[s.color] || 0) + 1;
    const t = text(el);
    const isHeading = /^H[1-3]$/.test(el.tagName) || size >= 28;
    const isControl = el.closest("a, button, [role=button], nav, label");
    if (s.backgroundClip === "text" || s.webkitBackgroundClip === "text") add("gradient-text", "Gradient na tekście", 3, el);
    if (isHeading && Number(s.fontWeight) >= 800) add("heavy-heading", "Nagłówek 800-900", 2, el);
    if (s.textTransform === "uppercase" && parseFloat(s.letterSpacing) > size * 0.05 && size < 16) add("tracked-caps", "WERSALIKI z rozstrzeleniem", 1, el);
    if ((isHeading || isControl) && emoji.test(t) && t.length < 120) add("emoji", "Emoji jako ikona", 2, el);
    if ((isHeading || isControl) && /!/.test(t) && t.length < 140) add("exclamation", "Wykrzyknik w nagłówku/przycisku", 1, el);
    if (hype.test(t) && t.length < 260) add("hype", "Pusty marketingowy slogan", 2, el, (t.match(hype) || [""])[0] + " | " + t);
    if (s.fontStyle === "italic" && t.length < 80 && isHeading) add("italic", "Kursywa dla wyróżnienia", 1, el);
    if (size < 12 && t.length > 3) tinyText++;
    const fg = parse(s.color);
    const bg = bgOf(el);
    if (fg && bg && fg[3] > 0.5 && t.length > 2) {
      const ratio = contrast(fg, bg);
      const large = size >= 24 || (size >= 18.6 && Number(s.fontWeight) >= 700);
      if (ratio < (large ? 3 : 4.5)) {
        lowContrast++;
        add("contrast", `Słaby kontrast ${ratio.toFixed(1)}:1`, ratio < 2.5 ? 3 : 2, el);
      }
    }
  }
  let offGrid = 0;
  let spacingCount = 0;
  for (const el of shown) {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const bgImg = s.backgroundImage;
    const grads = bgImg.match(/(linear|radial|conic)-gradient/g);
    if (grads && r.width * r.height > 2500) {
      const stops = bgImg.match(/rgba?\([^)]+\)/g) || [];
      const hues = new Set(stops.map((c) => { const p = parse(c); if (!p || Math.max(p[0], p[1], p[2]) - Math.min(p[0], p[1], p[2]) < 40) return "n"; const [R, G, B] = p; return R >= G && R >= B ? "r" : G >= B ? "g" : "b"; }));
      if (hues.size > 1 || (bgImg.startsWith("radial") && stops.some(saturated))) add("gradient", "Kolorowy gradient na tle", 2, el, bgImg.slice(0, 80));
    }
    const shadow = s.boxShadow + " " + s.textShadow + " " + (s.filter.includes("drop-shadow") ? s.filter : "");
    for (const part of shadow.split(/,(?![^(]*\))/)) {
      const c = (part.match(/rgba?\([^)]+\)/) || [])[0];
      const blur = (part.replace(/rgba?\([^)]+\)/, "").match(/-?\d+(\.\d+)?px/g) || []).map(parseFloat)[2] || 0;
      if (c && saturated(c) && blur >= 12) { add("glow", "Kolorowa poświata (glow)", 2, el); break; }
    }
    if (s.backdropFilter && s.backdropFilter !== "none" && r.width > 120) add("glass", "Efekt szkła (glassmorphism)", 1, el);
    if (s.animationName !== "none" && s.animationIterationCount === "infinite" && r.width > 8) add("loop-motion", "Zapętlona animacja", 1, el, s.animationName);
    if (s.transitionProperty === "all" && parseFloat(s.transitionDuration) > 0 && el.matches("a, button, [class*=card]")) add("transition-all", "transition: all", 0, el);
    for (const p of ["paddingTop", "paddingLeft", "marginTop", "marginBottom", "gap"]) {
      const v = parseFloat(s[p]);
      if (v > 0) { spacingCount++; if (Math.round(v) % 4 !== 0 && Math.round(v) !== 1 && Math.round(v) !== 2) offGrid++; }
    }
  }
  if (fontSizes.size > 12) add("type-sizes", `${fontSizes.size} różnych rozmiarów czcionki`, 2, null, [...fontSizes].sort((a, b) => a - b).join(", "));
  if (families.size > 3) add("type-families", `${families.size} kroje pisma`, 2, null, [...families].join(", "));
  if (tinyText > 5) add("tiny-text", `${tinyText} tekstów poniżej 12px`, 2, null);
  if (spacingCount > 20 && offGrid / spacingCount > 0.3) add("off-grid", `${Math.round((offGrid / spacingCount) * 100)}% odstępów poza siatką 4px`, 1, null);
  if (doc.scrollWidth > W + 4) add("overflow", `Strona wychodzi poza ekran o ${doc.scrollWidth - W}px`, 3, null);

  const imgs = [...document.images].filter(visible);
  const noAlt = imgs.filter((i) => !i.getAttribute("alt") && i.width > 40);
  if (noAlt.length) add("alt", `${noAlt.length} obrazów bez alt`, 1, noAlt[0]);
  const ctas = shown.filter((el) => el.matches("a, button, [role=button]") && text(el).length && text(el).length < 40);
  const smallTaps = W < 600 ? ctas.filter((el) => { const r = el.getBoundingClientRect(); return r.height < 36 && r.width < 200; }) : [];
  if (smallTaps.length > 4) add("tap-targets", `${smallTaps.length} za małych przycisków/linków na telefonie`, 2, smallTaps[0]);
  const meta = (n) => document.querySelector(`meta[name="${n}"]`)?.content || "";
  if (!meta("viewport")) add("viewport", "Brak meta viewport (zły widok na telefonie)", 3, null);
  if (!meta("description")) add("meta-desc", "Brak meta description (SEO)", 1, null);
  const h1 = [...document.querySelectorAll("h1")].filter(visible);
  if (h1.length !== 1) add("h1", h1.length ? `${h1.length} nagłówki H1` : "Brak H1", 1, h1[0] || null);

  const bodyText = document.body.innerText;
  const emails = [...new Set([...document.querySelectorAll("a[href^='mailto:']")].map((a) => a.href.replace(/^mailto:/, "").split("?")[0]).concat(bodyText.match(/[\w.+-]+@[\w-]+\.[\w.-]+/g) || []))].slice(0, 5);
  const phones = [...new Set([...document.querySelectorAll("a[href^='tel:']")].map((a) => a.href.replace(/^tel:/, "")).concat(bodyText.match(/(?:\+\d{2}\s?)?\d{3}[\s-]?\d{3}[\s-]?\d{3}\b/g) || []))].slice(0, 5);
  const socials = [...new Set([...document.querySelectorAll("a[href]")].map((a) => a.href).filter((h) => /facebook\.com|instagram\.com|linkedin\.com|tiktok\.com|x\.com|twitter\.com|youtube\.com/.test(h)))].slice(0, 8);

  return {
    title: document.title,
    lang: doc.lang || "",
    description: meta("description"),
    viewport: { width: W, height: innerHeight, pageHeight: pageH },
    contentBottom: Math.round(Math.max(0, ...textEls.concat(imgs).map((el) => el.getBoundingClientRect().bottom + scrollY))),
    headings: [...document.querySelectorAll("h1, h2, h3")].filter(visible).slice(0, 40).map((h) => ({ tag: h.tagName.toLowerCase(), text: text(h).slice(0, 160) })),
    nav: [...document.querySelectorAll("nav a, header a")].filter(visible).slice(0, 20).map((a) => ({ text: text(a).slice(0, 40), href: a.href })),
    ctas: ctas.slice(0, 20).map((el) => text(el)),
    images: imgs.slice(0, 40).map((i) => ({ src: i.currentSrc || i.src, alt: i.alt, w: i.naturalWidth, h: i.naturalHeight })),
    hasForm: !!document.querySelector("form input, form textarea"),
    contact: { emails, phones, socials },
    palette: Object.entries(colors).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([c]) => c),
    fonts: [...families].slice(0, 6),
    fontSizes: [...fontSizes].sort((a, b) => a - b),
    text: bodyText.replace(/\n{3,}/g, "\n\n").slice(0, 20000),
    signals,
  };
}

function score(signals) {
  // Each kind of problem costs its weight once, plus a little per repeat.
  const weight = { 0: 1, 1: 3, 2: 6, 3: 10 };
  const byType = {};
  for (const s of signals) {
    const t = byType[s.type] || { w: 0, n: 0 };
    t.w = Math.max(t.w, weight[s.severity] ?? 3);
    t.n++;
    byType[s.type] = t;
  }
  const penalty = Object.values(byType).reduce((a, t) => a + t.w + Math.min(t.n - 1, 3), 0);
  return Math.max(0, Math.min(100, 100 - penalty));
}
const combined = (r) => [...r.desktop.signals, ...(r.mobile?.signals || []).filter((s) => ["overflow", "tap-targets", "viewport"].includes(s.type))];

// --rescore <dir>: after removing false positives from snapshot.json by hand
if (args.includes("--rescore")) {
  const { readFileSync } = await import("node:fs");
  const file = join(resolve(input), "snapshot.json");
  const snap = JSON.parse(readFileSync(file, "utf8"));
  snap.score = score(combined(snap));
  writeFileSync(file, JSON.stringify(snap, null, 2));
  console.log(`score ${snap.score}/100`);
  process.exit(0);
}

async function settle(page) {
  try { await page.waitForLoadState("networkidle", { timeout: 15000 }); } catch {}
  await page.evaluate(() => document.fonts?.ready).catch(() => {});
  // Close a cookie banner the way a visitor would, choosing the least consent.
  for (const label of [/odrzuć|odrzuc|tylko niezbędne|reject all|reject|decline|only necessary|necessary only/i, /zamknij|close/i]) {
    const button = page.getByRole("button", { name: label }).first();
    if (await button.isVisible({ timeout: 300 }).catch(() => false)) { await button.click({ timeout: 1500 }).catch(() => {}); break; }
  }
  await page.evaluate(async () => {
    const pause = (ms) => new Promise((d) => setTimeout(d, ms));
    const root = document.scrollingElement || document.documentElement;
    for (let i = 0; i < 40 && root.scrollTop < 30000; i++) {
      window.scrollBy(0, innerHeight * 0.8);
      await pause(120);
      if (root.scrollTop + innerHeight >= root.scrollHeight - 2) break;
    }
    window.scrollTo(0, 0);
    await pause(400);
  });
}

async function shoot(page, name) {
  const h = await page.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body?.scrollHeight || 0));
  const w = page.viewportSize().width;
  await page.screenshot({ path: join(out, `${name}-fold.png`) });
  await page.screenshot({ path: join(out, `${name}-full.png`), fullPage: true, clip: { x: 0, y: 0, width: w, height: Math.min(h, 14000) } });
}

const result = { url: target, capturedAt: new Date().toISOString(), robots: "n/a" };
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, colorScheme: scheme, locale: "pl-PL" });
  if (!isFile) {
    const u = new URL(target);
    try {
      const res = await context.request.get(`${u.origin}/robots.txt`, { timeout: 10000 });
      if (res.ok()) {
        const allowed = robotsAllows(await res.text(), u.pathname + u.search);
        result.robots = allowed ? "allowed" : "disallowed";
        if (!allowed && !ownerOk) {
          console.error(`STOP: robots.txt na ${u.host} nie pozwala na automatyczne odwiedzanie ${u.pathname}. Uruchom z --owner-ok tylko jeśli właściciel strony się zgodził.`);
          process.exit(3);
        }
      } else result.robots = "none";
    } catch { result.robots = "unreachable"; }
  }
  const page = await context.newPage();
  const started = Date.now();
  let bytes = 0;
  page.on("response", async (r) => { const len = Number(r.headers()["content-length"] || 0); bytes += len; });
  const response = await page.goto(target, { waitUntil: "load", timeout: 45000 });
  result.loadMs = Date.now() - started;
  result.status = response?.status() ?? null;
  if (result.status && result.status >= 400) console.error(`warning: page answered HTTP ${result.status}`);
  await settle(page);
  result.transferKB = Math.round(bytes / 1024);
  result.https = target.startsWith("https://") || isFile;
  result.desktop = await page.evaluate(analyse);
  await shoot(page, "desktop");
  if (!result.https) result.desktop.signals.push({ type: "http", label: "Brak HTTPS", severity: 3, box: null, sample: "" });

  if (!quick) {
    const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: scheme, locale: "pl-PL" });
    let mpage = await mobile.newPage();
    await mpage.goto(target, { waitUntil: "load", timeout: 45000 });
    await settle(mpage);
    // Without a viewport meta tag a phone lays the page out 980px wide and shows it
    // zoomed out. Reproduce that, so the shot shows the whole page instead of a crop.
    if (!(await mpage.evaluate(() => !!document.querySelector('meta[name="viewport"]')))) {
      const zoomed = await browser.newContext({ viewport: { width: 980, height: Math.round((980 * 844) / 390) }, deviceScaleFactor: 780 / 980, hasTouch: true, colorScheme: scheme, locale: "pl-PL" });
      mpage = await zoomed.newPage();
      await mpage.goto(target, { waitUntil: "load", timeout: 45000 });
      await settle(mpage);
    }
    result.mobile = await mpage.evaluate(analyse);
    delete result.mobile.text;
    await shoot(mpage, "mobile");
  }
  const allSignals = combined(result);
  result.score = score(allSignals);
  writeFileSync(join(out, "snapshot.json"), JSON.stringify(result, null, 2));
  const lines = [...new Map(allSignals.map((s) => [s.type + s.label, s])).values()].sort((a, b) => b.severity - a.severity);
  console.log(`captured ${target} -> ${out}`);
  console.log(`score ${result.score}/100, ${allSignals.length} signals, load ${result.loadMs}ms, robots ${result.robots}`);
  for (const s of lines.slice(0, 25)) console.log(`  [${"!".repeat(s.severity) || "-"}] ${s.label}${s.sample ? ` — ${s.sample.slice(0, 70)}` : ""}`);
} finally {
  await browser.close();
}

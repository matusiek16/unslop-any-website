// Builds a one-page quote (HTML + PDF) from <project dir>/quote.json and the
// seller profile in ~/.unslop/config.json (see /unslop-setup).
//
// usage: node quote.mjs <project dir> [--lang pl|en]
//
// quote.json:
// {
//   "number": "2026/12/001", "lang": "pl",
//   "client": { "name": "SuperFirma", "domain": "superfirma.pl", "email": "kontakt@superfirma.pl" },
//   "intro": "Two sentences on what is wrong and what changes.",
//   "findings": [{ "title": "Słaby kontrast", "detail": "Szary tekst na granatowym tle, 2,6:1" }],
//   "items": [{ "name": "Pełny unslop", "desc": "...", "price": 2490, "qty": 1 }],
//   "days": 7, "validDays": 14, "notes": "...",
//   "discount": { "label": "Rabat na start", "percent": 10 }   (or "amount": 300),
//   "payment": "50% zaliczki, 50% po odbiorze"   (default: config.payment)
// }
import { existsSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { launch, loadConfig } from "./lib.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const dir = resolve(args.find((a) => !a.startsWith("--")) || "");
const read = (p) => (existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : null);
const q = read(join(dir, "quote.json"));
if (!q) {
  console.error("usage: node quote.mjs <project dir>  (needs <project dir>/quote.json)");
  process.exit(1);
}
const c = loadConfig();
const lang = args.includes("--lang") ? args[args.indexOf("--lang") + 1] : q.lang || c.language || "pl";
const cur = c.pricing?.currency || "zł";
const vatRate = parseFloat(c.pricing?.vat || "0") / 100;
const vatIncluded = !!c.pricing?.vatIncluded;
const L = {
  pl: { title: "Wycena poprawek strony", for: "Dla", from: "Od", date: "Data", valid: "Ważna do", found: "Co znalazłem", scope: "Zakres i cena", item: "Pozycja", qty: "Ilość", price: "Cena", net: "Razem netto", vat: "VAT", gross: "Razem brutto", total: "Razem", time: "Czas realizacji", days: "dni roboczych", before: "Teraz", after: "Po poprawkach (koncepcja)", next: "Jak zacząć", nextText: "Odpisz na tę wiadomość albo zadzwoń. Ustalimy termin, a pracę zaczynam po akceptacji zakresu.", legal: "Koncepcja graficzna jest poglądowa i powstała na podstawie publicznie dostępnej strony. Treści, logo i znaki należą do ich właściciela. Wycena nie jest fakturą." },
  en: { title: "Website fix quote", for: "For", from: "From", date: "Date", valid: "Valid until", found: "What I found", scope: "Scope and price", item: "Item", qty: "Qty", price: "Price", net: "Total net", vat: "VAT", gross: "Total gross", total: "Total", time: "Delivery", days: "working days", before: "Now", after: "After (concept)", next: "Next step", nextText: "Reply to this message or call me. We agree a date and I start once the scope is accepted.", legal: "The design concept is illustrative and based on the publicly available site. Content, logos and marks belong to their owner. This quote is not an invoice." },
}[lang] || {};
const money = (n) => new Intl.NumberFormat(lang === "pl" ? "pl-PL" : "en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }).format(n) + " " + cur;
const esc = (s = "") => String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
const items = q.items || [];
const subtotal = items.reduce((a, i) => a + (Number(i.price) || 0) * (Number(i.qty) || 1), 0);
const d = q.discount || null;
const discountValue = d ? Math.round((d.amount ? Number(d.amount) : (subtotal * Number(d.percent || 0)) / 100) * 100) / 100 : 0;
const sum = subtotal - discountValue;
const payment = q.payment ?? c.payment ?? "";
const today = new Date();
const valid = new Date(today.getTime() + (q.validDays || 14) * 864e5);
const fmtDate = (d) => d.toLocaleDateString(lang === "pl" ? "pl-PL" : "en-GB");
const img = (p) => (existsSync(p) ? "data:image/png;base64," + readFileSync(p).toString("base64") : "");
const beforeImg = img(join(dir, "before", "desktop-fold.png"));
const afterImg = img(join(dir, "after", "shots", "desktop-fold.png"));
const discountRow = discountValue ? `<tr><td colspan=3>${esc(d.label || (lang === "pl" ? "Rabat" : "Discount"))}${d.percent && !d.amount ? ` ${d.percent}%` : ""}</td><td>−${money(discountValue)}</td></tr>` : "";
const totals = discountRow + (vatRate && !vatIncluded
  ? `<tr><td colspan=3>${L.net}</td><td>${money(sum)}</td></tr><tr><td colspan=3>${L.vat} ${Math.round(vatRate * 100)}%</td><td>${money(sum * vatRate)}</td></tr><tr class=t><td colspan=3>${L.gross}</td><td>${money(sum * (1 + vatRate))}</td></tr>`
  : `<tr class=t><td colspan=3>${L.total}</td><td>${money(sum)}</td></tr>`);

const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>${esc(L.title)} ${esc(q.number || "")}</title><style>
@page{size:A4;margin:16mm}
*{box-sizing:border-box}body{margin:0;font-family:"Inter","Helvetica Neue",Arial,sans-serif;color:#1f1b16;font-size:12px;line-height:1.55}
h1{font-size:26px;font-weight:500;letter-spacing:-.02em;margin:0 0 4px}h2{font-size:14px;font-weight:600;margin:24px 0 8px}
.muted{color:#7b7266}.row{display:flex;justify-content:space-between;gap:24px}
.meta{display:grid;grid-template-columns:auto auto;gap:2px 12px;font-size:11px}
.shots{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:8px}.shots figure{margin:0}.shots img{width:100%;border-radius:8px;border:1px solid rgba(31,27,22,.12)}
figcaption{font-size:10px;color:#7b7266;margin-top:4px}
ul{margin:0;padding-left:16px}li{margin:2px 0}
table{width:100%;border-collapse:collapse;margin-top:4px}th,td{text-align:left;padding:8px 6px;border-bottom:1px solid rgba(31,27,22,.08);vertical-align:top}
th{font-weight:500;color:#7b7266;font-size:11px}td:last-child,th:last-child{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
tr.t td{font-weight:600;font-size:14px;border-bottom:0}
.box{background:#f7f4ee;border-radius:10px;padding:14px 16px;margin-top:20px}
.legal{margin-top:20px;font-size:9px;color:#9a9186}
</style></head><body>
<div class="row"><div><h1>${esc(L.title)}</h1><div class="muted">${esc(q.client?.domain || "")}</div></div>
<div class="meta"><span class="muted">${L.date}</span><span>${fmtDate(today)}</span><span class="muted">${L.valid}</span><span>${fmtDate(valid)}</span>${q.number ? `<span class="muted">Nr</span><span>${esc(q.number)}</span>` : ""}</div></div>
<div class="row" style="margin-top:18px"><div><div class="muted">${L.for}</div><b>${esc(q.client?.name || q.client?.domain || "")}</b><br>${esc(q.client?.email || "")}</div>
<div style="text-align:right"><div class="muted">${L.from}</div><b>${esc(c.name || c.brand || "")}</b><br>${[c.brand && c.name ? c.brand : "", c.email, c.phone, c.website].filter(Boolean).map(esc).join("<br>")}</div></div>
${q.intro ? `<p style="margin-top:18px;font-size:13px">${esc(q.intro)}</p>` : ""}
${beforeImg && afterImg ? `<div class="shots"><figure><img src="${beforeImg}"><figcaption>${L.before}</figcaption></figure><figure><img src="${afterImg}"><figcaption>${L.after}</figcaption></figure></div>` : ""}
${(q.findings || []).length ? `<h2>${L.found}</h2><ul>${q.findings.map((f) => `<li><b>${esc(f.title)}</b>${f.detail ? ` <span class="muted">${esc(f.detail)}</span>` : ""}</li>`).join("")}</ul>` : ""}
<h2>${L.scope}</h2><table><tr><th>${L.item}</th><th></th><th>${L.qty}</th><th>${L.price}</th></tr>
${items.map((i) => `<tr><td><b>${esc(i.name)}</b>${i.desc ? `<br><span class="muted">${esc(i.desc)}</span>` : ""}</td><td></td><td>${i.qty || 1}</td><td>${money((Number(i.price) || 0) * (Number(i.qty) || 1))}</td></tr>`).join("")}
${totals}</table>
${q.days ? `<p><span class="muted">${L.time}:</span> ${q.days} ${L.days}</p>` : ""}
${payment ? `<p><span class="muted">${lang === "pl" ? "Płatność" : "Payment"}:</span> ${esc(payment)}</p>` : ""}
<div class="box"><b>${L.next}</b><br>${esc(q.next || L.nextText)}</div>
${q.notes ? `<p class="muted">${esc(q.notes)}</p>` : ""}
<div class="legal">${L.legal}</div>
</body></html>`;

writeFileSync(join(dir, "quote.html"), html);
const browser = await launch();
const page = await browser.newPage();
await page.goto(pathToFileURL(join(dir, "quote.html")).href);
await page.pdf({ path: join(dir, "quote.pdf"), format: "A4", printBackground: true, preferCSSPageSize: true });
await browser.close();
console.log(`saved ${join(dir, "quote.html")} and ${join(dir, "quote.pdf")} — total ${money(sum)}${vatRate && !vatIncluded ? " netto" : ""}`);

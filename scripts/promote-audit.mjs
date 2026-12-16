#!/usr/bin/env node
/**
 * Pricing / schema / messaging sync audit for the money pages and the
 * marketing kit. The /promote command runs this; it is also fine on its own.
 *
 *   npm run promote:audit                          audit the live site
 *   npm run promote:audit -- --base=http://localhost:3119   audit a local `next start`
 *
 * Source of truth is lib/pricing.ts (dayRates). Everything else must agree:
 *   • each landing page: 200, one <h1>, title + meta description, every
 *     current day rate on the page, no retired price or vehicle wording
 *   • JSON-LD: parses, and every price in it is a current day rate or a
 *     7-day total of one
 *   • sitemap.xml lists every landing page
 *   • MARKETING_KIT.md: every rate and 7-day total present, nothing retired,
 *     Google RSA headlines ≤ 30 chars and descriptions ≤ 90
 *
 * Read-only: GET requests only. Exit code 1 when anything fails.
 */
import fs from "node:fs";

const args = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, ...v] = a.replace(/^--/, "").split("="); return [k, v.join("=") || true]; }));
const BASE = (typeof args.base === "string" ? args.base : "https://islandroutesrilanka.com").replace(/\/$/, "");
const PAGES = ["/services", "/south-coast-airport-transfers", "/south-coast-day-trips", "/winter-sun-tour-7-days"];
const TOUR_DAYS = 7;

/* Prices and wording that must never come back. Extend when a rate changes. */
const RETIRED = [
  /US\$\s?80\b/, /(?<![\w$])\$80\b/, /US\$\s?560\b/, /(?<![\w$])\$560\b/,
  /\beco-luxury\b/i,
  // Earlier tier names. The SUV tier now seats 1–4, not 5.
  /\bSUV \/ Mini Van\b/, /\bSedan Car\b/, /\bKDH High-Roof Van\b/, /\b1[–-]5 guests\b/i, /\bup to 5 guests\b/i,
  /\bSedan & Compact SUV\b/i, /\bComfort Crossover\b/i, /High-Roof Tour Van \(Toyota KDH\)/,
];
/* Site pages only: "KDH" is local shorthand, so on the site it may appear only in
   brackets after the international name, "Toyota HiAce (KDH)". The kit is
   exempt because its search research quotes what people type ("KDH van hire"). */
const PAGE_RETIRED = [/(?<!\()\bKDH\b(?!\))/];

/* ── source of truth ──────────────────────────────────────────────────── */
const src = fs.readFileSync("lib/pricing.ts", "utf8");
const block = src.slice(src.indexOf("export const dayRates"), src.indexOf("];", src.indexOf("export const dayRates")));
const rates = [...block.matchAll(/label:\s*"([^"]+)"[\s\S]*?usdPerDay:\s*(\d+)/g)].map((m) => ({ label: m[1], day: +m[2], week: +m[2] * TOUR_DAYS }));
if (!rates.length) { console.error("Could not read dayRates from lib/pricing.ts"); process.exit(1); }
const allowedPrices = new Set(rates.flatMap((r) => [r.day, r.week]));
const usd = (n) => `US$${n.toLocaleString("en-US")}`;

let fails = 0, warns = 0;
const ok = (m) => console.log(`  ✓ ${m}`);
const bad = (m) => { fails++; console.log(`  ✗ ${m}`); };
const warn = (m) => { warns++; console.log(`  • ${m}`); };

console.log(`Source of truth (lib/pricing.ts): ${rates.map((r) => `${r.label} ${usd(r.day)}/day (${TOUR_DAYS}-day ${usd(r.week)})`).join(" · ")}`);
console.log(`Auditing ${BASE}\n`);

const text = (html) => html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/\s+/g, " ");
const year = new Date().getFullYear();

/* ── pages ────────────────────────────────────────────────────────────── */
for (const p of PAGES) {
  console.log(`■ ${p}`);
  let res, html;
  try { res = await fetch(BASE + p, { redirect: "follow" }); html = await res.text(); }
  catch (e) { bad(`fetch failed: ${e.message}`); continue; }
  if (res.status !== 200) { bad(`HTTP ${res.status}`); continue; }
  const body = text(html);

  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  h1 === 1 ? ok("one <h1>") : bad(`${h1} <h1> elements`);
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
  const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
  title ? ok(`title: ${title}`) : bad("no <title>");
  if (!desc) bad("no meta description");
  else if (desc.length > 160) warn(`meta description ${desc.length} chars (>160, may be cut)`);
  else if (/…$/.test(desc)) warn("meta description is truncated (ends in …)");
  else ok(`meta description (${desc.length} chars)`);

  const missing = rates.filter((r) => !body.includes(usd(r.day)) && !body.includes(usd(r.week)));
  missing.length ? bad(`rate not shown: ${missing.map((r) => r.label).join(", ")}`) : ok("all current rates shown");

  const stale = [...RETIRED, ...PAGE_RETIRED].map((rx) => body.match(rx)?.[0]).filter(Boolean);
  stale.length ? bad(`retired wording on page: ${[...new Set(stale)].join(", ")}`) : ok("no retired prices / vehicles");

  const oldYears = [...new Set((body.match(/\b20\d\d\b/g) || []).map(Number).filter((y) => y < year))];
  if (oldYears.length) warn(`mentions past year(s) ${oldYears.join(", ")}: check seasonal copy is current`);

  const blocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  let parsed = 0; const prices = [];
  for (const b of blocks) {
    try {
      const j = JSON.parse(b); parsed++;
      JSON.stringify(j, (k, v) => { if (/^(price|lowPrice|highPrice|minPrice|maxPrice)$/.test(k)) prices.push(Number(v)); return v; });
    } catch { bad("JSON-LD block does not parse"); }
  }
  parsed ? ok(`${parsed} JSON-LD block(s) parse`) : warn("no JSON-LD on page");
  const wrong = [...new Set(prices.filter((n) => !allowedPrices.has(n)))];
  if (prices.length) wrong.length ? bad(`schema prices not in pricing.ts: ${wrong.join(", ")}`) : ok(`schema prices match (${[...new Set(prices)].join(", ")})`);
  console.log();
}

/* ── sitemap ──────────────────────────────────────────────────────────── */
console.log("■ sitemap.xml");
try {
  const xml = await (await fetch(`${BASE}/sitemap.xml`)).text();
  const absent = PAGES.filter((p) => !new RegExp(`<loc>[^<]*${p.replace(/[/]/g, "\\/")}</loc>`).test(xml));
  absent.length ? bad(`missing from sitemap: ${absent.join(", ")}`) : ok("lists every landing page");
} catch (e) { bad(`fetch failed: ${e.message}`); }
console.log();

/* ── AI search: llms.txt, llms-full.txt, robots.txt ───────────────────── */
for (const p of ["/llms.txt", "/llms-full.txt"]) {
  console.log(`■ ${p}`);
  try {
    const res = await fetch(BASE + p);
    const body = await res.text();
    if (res.status !== 200) { bad(`HTTP ${res.status}`); continue; }
    /^text\/plain/.test(res.headers.get("content-type") || "") ? ok("served as text/plain") : warn(`content-type ${res.headers.get("content-type")}`);
    const missing = rates.filter((r) => !body.includes(usd(r.day)) || !body.includes(usd(r.week)));
    missing.length ? bad(`rate or 7-day total missing: ${missing.map((r) => r.label).join(", ")}`) : ok("every rate and 7-day total present");
    const stale = [...RETIRED, ...PAGE_RETIRED].map((rx) => body.match(rx)?.[0]).filter(Boolean);
    stale.length ? bad(`retired wording: ${[...new Set(stale)].join(", ")}`) : ok("no retired prices / vehicles");
  } catch (e) { bad(`fetch failed: ${e.message}`); }
}
console.log("■ robots.txt");
try {
  const robots = await (await fetch(`${BASE}/robots.txt`)).text();
  const AI_BOTS = ["OAI-SearchBot", "GPTBot", "ChatGPT-User", "PerplexityBot", "Google-Extended", "ClaudeBot", "Bingbot"];
  const unnamed = AI_BOTS.filter((b) => !new RegExp(`^User-Agent:\\s*${b}\\s*$`, "im").test(robots));
  unnamed.length ? bad(`AI crawlers not named: ${unnamed.join(", ")}`) : ok("names every AI crawler");
  /^Disallow:\s*\/admin\b/im.test(robots) && /^Disallow:\s*\/review/im.test(robots) ? ok("/admin and /review disallowed") : bad("/admin or /review not disallowed");
  /^Disallow:\s*\/\s*$/im.test(robots) ? bad("a group disallows the whole site") : ok("no group blocks the whole site");
} catch (e) { bad(`fetch failed: ${e.message}`); }
console.log();

/* ── marketing kit ────────────────────────────────────────────────────── */
console.log("■ MARKETING_KIT.md");
const kit = fs.readFileSync("MARKETING_KIT.md", "utf8");
const kitMissing = rates.flatMap((r) => [usd(r.day), usd(r.week)]).filter((s) => !kit.includes(s));
kitMissing.length ? bad(`not mentioned: ${kitMissing.join(", ")}`) : ok("every rate and 7-day total present");
const kitStale = kit.split(/\r?\n/).flatMap((line, i) => RETIRED.some((rx) => rx.test(line)) ? [`L${i + 1}: ${line.trim().slice(0, 70)}`] : []);
kitStale.length ? (bad(`${kitStale.length} line(s) with retired wording`), kitStale.slice(0, 8).forEach((l) => console.log(`      ${l}`))) : ok("no retired prices / vehicles");
const len = (s) => [...s].length;
const over = kit.split(/\r?\n/).flatMap((line, i) => {
  const h = line.match(/^- H: (.*)$/), d = line.match(/^- D: (.*)$/);
  if (h && len(h[1].trim()) > 30) return [`L${i + 1} headline ${len(h[1].trim())}/30: ${h[1].trim()}`];
  if (d && len(d[1].trim()) > 90) return [`L${i + 1} description ${len(d[1].trim())}/90`];
  return [];
});
over.length ? (bad(`${over.length} ad asset(s) over Google's limit`), over.forEach((l) => console.log(`      ${l}`))) : ok("RSA headlines ≤30, descriptions ≤90");

console.log(`\n${fails ? `✗ ${fails} failure(s)` : "✓ all checks passed"}${warns ? `, ${warns} warning(s)` : ""}`);
process.exit(fails ? 1 : 0);

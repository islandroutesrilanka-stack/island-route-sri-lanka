#!/usr/bin/env node
/**
 * Google Search Console helper for islandroutesrilanka.com.
 *
 *   npm run gsc                         sitemap + inspect + performance
 *   npm run gsc -- --only=inspect       just the indexing status of the key pages
 *   npm run gsc -- --only=performance --days=90
 *   npm run gsc -- --urls=/,/faq        inspect other paths instead of the defaults
 *   npm run gsc -- --notify             also ping the Indexing API (see warning below)
 *   npm run gsc -- --site=sc-domain:islandroutesrilanka.com   force a property
 *
 * What it does
 *   1. sitemap      Submits /sitemap.xml to the property, then reads back
 *                   Google's view of it (last downloaded, errors, URLs indexed).
 *   2. inspect      URL Inspection API for each key page: verdict, coverage
 *                   state, last crawl, and the canonical Google picked.
 *   3. performance  Clicks / impressions / CTR / position per key page over
 *                   the last N days (GSC data lags ~3 days, so the window ends
 *                   3 days ago).
 *   4. --notify     Opt-in. Sends URL_UPDATED to the Indexing API. Google
 *                   documents that API for JobPosting and livestream pages
 *                   only; for ordinary pages it may be ignored, and abuse can
 *                   get the key's access revoked. The sitemap + accurate
 *                   lastmod is the supported way to get pages recrawled, and
 *                   "Request indexing" in the GSC UI has no public API.
 *
 * Credentials
 *   A service-account JSON key at ./gsc-credentials.json (gitignored), or the
 *   path in GSC_CREDENTIALS. The service account's email must be added to the
 *   Search Console property as a Full user (Owner for --notify).
 *   Nothing from the key is ever printed except the service account's email.
 */
import fs from "node:fs";
import path from "node:path";
import { JWT } from "google-auth-library";

const ORIGIN = "https://islandroutesrilanka.com";
const SITEMAP = `${ORIGIN}/sitemap.xml`;
const KEY_PAGES = [
  "/",
  "/services",
  "/south-coast-airport-transfers",
  "/south-coast-day-trips",
  "/winter-sun-tour-7-days",
];

/* ── args ─────────────────────────────────────────────────────────────── */
const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, ...v] = a.replace(/^--/, "").split("=");
    return [k, v.length ? v.join("=") : true];
  }),
);
const only = typeof args.only === "string" ? args.only.split(",") : ["sitemap", "inspect", "performance"];
const days = Math.max(1, Number(args.days) || 28);
const paths = typeof args.urls === "string" ? args.urls.split(",").map((s) => s.trim()).filter(Boolean) : KEY_PAGES;
const urls = paths.map((p) => (p.startsWith("http") ? p : ORIGIN + (p.startsWith("/") ? p : `/${p}`)));

/* ── credentials ──────────────────────────────────────────────────────── */
const keyFile = path.resolve(process.env.GSC_CREDENTIALS || "gsc-credentials.json");
if (!fs.existsSync(keyFile)) {
  console.error(`No credentials at ${keyFile}.\nCreate a service-account JSON key, save it there (it is gitignored), and add its email to Search Console.`);
  process.exit(1);
}
let clientEmail, keyJson;
try {
  const k = (keyJson = JSON.parse(fs.readFileSync(keyFile, "utf8")));
  if (k.type !== "service_account" || !k.client_email || !k.private_key) throw new Error("not a service-account key");
  clientEmail = k.client_email;
} catch (e) {
  console.error(`${keyFile} is not a valid service-account JSON key (${e.message}).`);
  process.exit(1);
}

const scopes = ["https://www.googleapis.com/auth/webmasters"];
if (args.notify) scopes.push("https://www.googleapis.com/auth/indexing");
const client = new JWT({ email: keyJson.client_email, key: keyJson.private_key, scopes });

/** Request helper that never prints headers, tokens or the raw error object. */
async function call(method, url, data) {
  try {
    const res = await client.request({ method, url, data, retry: true });
    return res.data ?? {};
  } catch (e) {
    const status = e?.response?.status ?? e?.status;
    const msg = e?.response?.data?.error?.message || e?.message || "request failed";
    const err = new Error(`${status ?? ""} ${msg}`.trim());
    err.status = status;
    throw err;
  }
}
const hint403 = (e) =>
  e.status === 403
    ? `\n    → Add ${clientEmail} to the property in Search Console (Settings → Users and permissions) as a Full user${args.notify ? " / Owner" : ""}, and check the API is enabled in the Cloud project.`
    : "";

const enc = encodeURIComponent;
const WM = "https://www.googleapis.com/webmasters/v3";

/* ── property ─────────────────────────────────────────────────────────── */
console.log(`Service account: ${clientEmail}`);
let siteUrl = typeof args.site === "string" ? args.site : null;
if (!siteUrl) {
  const host = new URL(ORIGIN).hostname.replace(/^www\./, "");
  let entries = [];
  try {
    entries = (await call("GET", `${WM}/sites`)).siteEntry ?? [];
  } catch (e) {
    console.error(`Could not list Search Console properties: ${e.message}${hint403(e)}`);
    process.exit(1);
  }
  const usable = entries.filter((s) => s.permissionLevel !== "siteUnverifiedUser");
  const pick =
    usable.find((s) => s.siteUrl === `sc-domain:${host}`) ||
    usable.find((s) => s.siteUrl === `${ORIGIN}/`) ||
    usable.find((s) => s.siteUrl.includes(host));
  if (!pick) {
    console.error(
      `${clientEmail} cannot see any property for ${host}.` +
        (entries.length ? ` It can see: ${entries.map((s) => s.siteUrl).join(", ")}` : "") +
        `\n    → In Search Console open the ${host} property → Settings → Users and permissions → Add user → paste the email above → Full.`,
    );
    process.exit(1);
  }
  siteUrl = pick.siteUrl;
  console.log(`Property:        ${siteUrl} (${pick.permissionLevel})`);
} else {
  console.log(`Property:        ${siteUrl}`);
}
const SITE = `${WM}/sites/${enc(siteUrl)}`;
let failures = 0;

/* ── 1. sitemap ───────────────────────────────────────────────────────── */
if (only.includes("sitemap")) {
  console.log(`\n■ Sitemap`);
  try {
    await call("PUT", `${SITE}/sitemaps/${enc(SITEMAP)}`);
    console.log(`  submitted ${SITEMAP}`);
  } catch (e) {
    failures++;
    console.log(`  ✗ submit failed: ${e.message}${hint403(e)}`);
  }
  try {
    const s = await call("GET", `${SITE}/sitemaps/${enc(SITEMAP)}`);
    const c = (s.contents ?? []).find((x) => x.type === "web") ?? s.contents?.[0];
    console.log(`  last submitted:  ${s.lastSubmitted ?? "—"}`);
    console.log(`  last downloaded: ${s.lastDownloaded ?? "— (not fetched yet)"}${s.isPending ? "  (pending)" : ""}`);
    console.log(`  errors / warnings: ${s.errors ?? 0} / ${s.warnings ?? 0}`);
    if (c) console.log(`  URLs submitted: ${c.submitted ?? "—"}${c.indexed != null ? `, indexed: ${c.indexed}` : ""}`);
  } catch (e) {
    console.log(`  (could not read sitemap status: ${e.message})`);
  }
}

/* ── 2. URL inspection ────────────────────────────────────────────────── */
if (only.includes("inspect")) {
  console.log(`\n■ Index status (URL Inspection API)`);
  for (const url of urls) {
    try {
      const r = await call("POST", "https://searchconsole.googleapis.com/v1/urlInspection/index:inspect", {
        inspectionUrl: url,
        siteUrl,
        languageCode: "en-GB",
      });
      const x = r.inspectionResult?.indexStatusResult ?? {};
      const ok = x.verdict === "PASS";
      console.log(`  ${ok ? "✓" : x.verdict === "NEUTRAL" ? "•" : "✗"} ${url}`);
      console.log(`      ${x.coverageState ?? "unknown"} · verdict ${x.verdict ?? "—"} · last crawl ${x.lastCrawlTime ?? "never"}`);
      if (x.googleCanonical && x.googleCanonical !== url && x.googleCanonical !== x.userCanonical)
        console.log(`      ⚠ Google chose canonical ${x.googleCanonical} (page declares ${x.userCanonical ?? "none"})`);
      if (x.robotsTxtState && x.robotsTxtState !== "ALLOWED") console.log(`      ⚠ robots.txt: ${x.robotsTxtState}`);
      if (x.pageFetchState && x.pageFetchState !== "SUCCESSFUL") console.log(`      ⚠ fetch: ${x.pageFetchState}`);
      if (!ok) console.log(`      → once fixed/new, use "Request indexing" for this URL in the GSC UI (no public API exists for it).`);
    } catch (e) {
      failures++;
      console.log(`  ✗ ${url}: ${e.message}${hint403(e)}`);
    }
  }
}

/* ── 3. performance ───────────────────────────────────────────────────── */
if (only.includes("performance")) {
  const iso = (d) => d.toISOString().slice(0, 10);
  const end = new Date(Date.now() - 3 * 864e5);
  const start = new Date(end.getTime() - (days - 1) * 864e5);
  console.log(`\n■ Search performance ${iso(start)} → ${iso(end)} (${days} days)`);
  try {
    const q = (body) => call("POST", `${SITE}/searchAnalytics/query`, { startDate: iso(start), endDate: iso(end), ...body });
    const [total, pages, queries] = await Promise.all([
      q({ dimensions: [] }),
      q({ dimensions: ["page"], rowLimit: 1000 }),
      q({ dimensions: ["query"], rowLimit: 10 }),
    ]);
    const t = total.rows?.[0];
    const fmt = (r) =>
      `${String(r.clicks).padStart(5)} clicks ${String(r.impressions).padStart(7)} impr  ${(r.ctr * 100).toFixed(1).padStart(5)}% CTR  pos ${r.position.toFixed(1)}`;
    console.log(t ? `  site total  ${fmt(t)}` : "  no search data in this window yet");
    const byPage = new Map((pages.rows ?? []).map((r) => [r.keys[0], r]));
    console.log(`  key pages:`);
    for (const url of urls) {
      const r = byPage.get(url) ?? byPage.get(url.endsWith("/") ? url : `${url}/`);
      console.log(`    ${url.replace(ORIGIN, "") || "/"}`.padEnd(36) + (r ? fmt(r) : "  no impressions yet"));
    }
    if (queries.rows?.length) {
      console.log(`  top queries:`);
      for (const r of queries.rows) console.log(`    ${r.keys[0].slice(0, 40).padEnd(42)}${fmt(r)}`);
    }
  } catch (e) {
    failures++;
    console.log(`  ✗ ${e.message}${hint403(e)}`);
  }
}

/* ── 4. Indexing API (opt-in) ─────────────────────────────────────────── */
if (args.notify) {
  console.log(`\n■ Indexing API notifications (opt-in)`);
  console.log(`  Note: Google supports this API for JobPosting / livestream pages only; ordinary pages may be ignored.`);
  for (const url of urls) {
    try {
      const r = await call("POST", "https://indexing.googleapis.com/v3/urlNotifications:publish", { url, type: "URL_UPDATED" });
      console.log(`  ✓ ${url}  (notified ${r.urlNotificationMetadata?.latestUpdate?.notifyTime ?? "now"})`);
    } catch (e) {
      failures++;
      console.log(`  ✗ ${url}: ${e.message}${e.status === 403 ? `\n    → The Indexing API needs ${clientEmail} as an Owner of the property, and "Web Search Indexing API" enabled.` : ""}`);
    }
  }
}

console.log(failures ? `\nDone with ${failures} failure(s).` : `\nDone.`);
process.exit(failures ? 1 : 0);

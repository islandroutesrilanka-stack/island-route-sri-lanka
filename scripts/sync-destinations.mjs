#!/usr/bin/env node
/**
 * Make sure every place on /destinations has a row in the `destinations` table,
 * so admin (/admin/content/destinations) can edit its photo and copy.
 *
 *   node scripts/sync-destinations.mjs            dry run: lists what is missing
 *   node scripts/sync-destinations.mjs --write    inserts the missing rows
 *
 * Idempotent and additive only:
 *   - Rows are matched by slug. An existing row is never updated, so edits made
 *     in admin (photos, copy, published, sort) are never overwritten.
 *   - Missing rows are inserted from `placeDestinations` in lib/destinations.ts
 *     (copy from lib/region-places.ts, photo from lib/media/commons.ts) with a
 *     blank headline, published = true and sort from 100 up.
 *   - A blank headline keeps the place an explorer card: no guide page, no
 *     sitemap entry, until a Headline is filled in in admin. Deploy the code
 *     that understands that rule BEFORE running --write.
 *
 * Needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.
 * Prints slugs and counts only, never a key.
 */
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const envFile = path.join(ROOT, ".env.local");
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    const v = m[2].replace(/^["']|["']$/g, "");
    if (process.env[m[1]] === undefined) process.env[m[1]] = v;
  }
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required (.env.local).");
  process.exit(1);
}
const WRITE = process.argv.includes("--write");

/* Load the TypeScript seed directly, so the rows come from the one source. */
const require = createRequire(import.meta.url);
const jiti = require("jiti")(path.join(ROOT, "scripts", "sync-destinations.mjs"));
const { placeDestinations } = jiti(path.join(ROOT, "lib", "destinations.ts"));

const sb = createClient(url, key, { auth: { persistSession: false } });

const { data: existing, error } = await sb.from("destinations").select("slug, name, sort");
if (error) {
  console.error("Could not read destinations:", error.message);
  process.exit(1);
}
const have = new Set(existing.map((r) => r.slug));
const nameTaken = new Map(existing.map((r) => [r.name.trim().toLowerCase(), r.slug]));

const missing = [];
const clashes = [];
placeDestinations.forEach((d, i) => {
  if (have.has(d.slug)) return;
  const other = nameTaken.get(d.name.trim().toLowerCase());
  if (other) {
    clashes.push(`${d.name}: a row named this exists under slug "${other}", skipped`);
    return;
  }
  missing.push({
    slug: d.slug,
    name: d.name,
    region: d.region,
    headline: "",
    description: d.description,
    best_for: d.bestFor,
    best_time: d.bestTime,
    highlights: d.highlights,
    image: d.image,
    published: true,
    sort: 100 + i,
  });
});

console.log(`destinations table: ${existing.length} rows`);
console.log(`places in lib/destinations.ts: ${placeDestinations.length}`);
console.log(`already present: ${placeDestinations.length - missing.length - clashes.length}`);
for (const c of clashes) console.log(`  ! ${c}`);
console.log(`missing: ${missing.length}`);
for (const r of missing) {
  console.log(`  + ${r.slug.padEnd(16)} ${r.region.padEnd(18)} sort ${r.sort}  ${r.image || "(no photo)"}`);
}

if (!missing.length) {
  console.log("Nothing to do.");
} else if (!WRITE) {
  console.log("\nDry run. Re-run with --write to insert these rows.");
} else {
  const { data, error: insErr } = await sb.from("destinations").insert(missing).select("slug");
  if (insErr) {
    console.error("Insert failed:", insErr.message);
    process.exit(1);
  }
  console.log(`\nInserted ${data.length} rows.`);
}

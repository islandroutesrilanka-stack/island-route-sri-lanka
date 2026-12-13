#!/usr/bin/env node
/**
 * Point live content rows at the own photographs that replaced stock (Dec 2026).
 *
 *   node scripts/photo-db-sync.mjs           dry run: lists every row that would change
 *   node scripts/photo-db-sync.mjs --write   applies the changes
 *
 * Content tables only (tours, destinations, vehicles, gallery, site_settings);
 * never the customer tables. Old files stay in /public as a fallback. The
 * service role key is read from .env.local and never printed.
 */
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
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
const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});
const WRITE = process.argv.includes("--write");

/* old → new. Plain substring swaps, so both relative paths and absolute URLs match. */
const SWAPS = [
  ["/photography/sigiriya-rock.jpg", "/images/packages/sigiriya-summit-view.webp"],
  ["/photography/nine-arch-bridge-demodara.jpg", "/images/destinations/ella-nine-arch-bridge.webp"],
  ["/photography/kandy-tooth-relic-temple.jpg", "/images/destinations/kandy-temple-of-the-tooth-shrine.webp"],
  ["/photography/mirissa-coconut-tree-hill.jpg", "/images/packages/mirissa-coconut-tree-hill-palms.webp"],
  ["/photography/hill-country-train.jpg", "/images/packages/hill-country-train-mist-curve.webp"],
  ["/images/destinations/kandy-temple-of-the-tooth.webp", "/images/destinations/kandy-temple-of-the-tooth-shrine.webp"],
  ["/images/destinations/south-coast-mirissa.webp", "/images/packages/mirissa-coconut-tree-hill-palms.webp"],
];
/* The car, van and coach renders: these rows get an empty image (drawn panel). */
const RENDER = /\/images\/fleet\/(?!safari-jeep)/;

function swap(v) {
  let out = v;
  for (const [a, b] of SWAPS) out = out.split(a).join(b);
  return out;
}

const TABLES = ["tours", "destinations", "vehicles", "gallery", "site_settings"];
let changes = 0;
for (const t of TABLES) {
  const { data, error } = await sb.from(t).select("*");
  if (error) { console.log(`${t}: ${error.message}`); continue; }
  const key = data[0] && ("id" in data[0] ? "id" : "key" in data[0] ? "key" : null);
  for (const row of data) {
    const patch = {};
    for (const [col, val] of Object.entries(row)) {
      if (typeof val === "string") {
        if (t === "vehicles" && RENDER.test(val)) { patch[col] = ""; continue; }
        const n = swap(val);
        if (n !== val) patch[col] = n;
      } else if (Array.isArray(val) && val.every((x) => typeof x === "string")) {
        const n = val.map(swap);
        if (n.join("\u0000") !== val.join("\u0000")) patch[col] = n;
      }
    }
    if (!Object.keys(patch).length) continue;
    changes++;
    const label = row.slug ?? row.key ?? row.id;
    for (const [col, n] of Object.entries(patch)) {
      const show = (x) => (Array.isArray(x) ? x.join(" ; ") : x).toString().replace(/\s+/g, " ").slice(0, 160);
      console.log(`${t} [${label}] ${col}\n   - ${show(row[col])}\n   + ${show(n) || "(empty: drawn panel)"}`);
    }
    if (WRITE) {
      const { error: e } = await sb.from(t).update(patch).eq(key, row[key]);
      console.log(e ? `   ✗ ${e.message}` : "   ✓ updated");
    }
  }
}
console.log(`\n${changes} row(s) ${WRITE ? "updated" : "would change (dry run)"}`);

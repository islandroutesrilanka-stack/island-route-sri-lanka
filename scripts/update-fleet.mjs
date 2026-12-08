#!/usr/bin/env node
/**
 * Apply the fleet names, capacities and images to public.vehicles.
 *
 * Mirrors supabase/update-fleet-dec-2026.sql, for when the SQL editor isn't to
 * hand. Prices are NOT stored in the table: they live in lib/pricing.ts
 * (`dayRates`) and are joined on by slug, so this only touches the copy and
 * images the fleet cards on / and /about#fleet read.
 *
 *   node scripts/update-fleet.mjs --dry-run   show the plan, write nothing
 *   node scripts/update-fleet.mjs             apply it (needs the service role)
 *
 * The service role key is read from .env.local and never printed. Safe to re-run.
 */
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DRY = process.argv.includes("--dry-run");

function loadEnvLocal() {
  const f = path.join(ROOT, ".env.local");
  if (!existsSync(f)) return;
  for (const line of readFileSync(f, "utf8").split(/\r?\n/)) {
    const m = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(line);
    if (!m) continue;
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    if (process.env[m[1]] === undefined) process.env[m[1]] = v;
  }
}
loadEnvLocal();

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!URL_) throw new Error("NEXT_PUBLIC_SUPABASE_URL is not set in .env.local.");
if (!KEY && !DRY) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set in .env.local.");

/** Keep in step with lib/pricing.ts `dayRates` and the seed in lib/content.ts. */
const UPDATES = [
  {
    slug: "executive-sedan",
    name: "Compact SUV / Sedan",
    category: "Toyota Raize / Axio or similar · 1–3 guests",
    passengers: 3,
    image: "/images/fleet/compact-suv-toyota-raize.webp",
    sort: 0,
  },
  {
    slug: "premium-suv",
    name: "Mid-Size Crossover SUV / MPV",
    category: "Honda Vezel / mini van or similar · 1–4 guests",
    passengers: 4,
    image: "/images/fleet/crossover-mpv-honda.webp",
    sort: 1,
  },
  {
    slug: "high-roof-van",
    name: "High-Roof Tour Van",
    category: "Toyota HiAce (KDH) high-roof · up to 8 guests & surfboards",
    passengers: 8,
    image: "/images/fleet/high-roof-van-toyota-hiace.webp",
    sort: 3,
  },
  { slug: "mini-coach", image: "/images/fleet/mini-coach.webp", sort: 4 },
  { slug: "safari-jeep", image: "/images/fleet/safari-jeep.webp", sort: 5 },
];

const BYD = {
  slug: "byd-electric",
  name: "Modern Electric / Hybrid SUV",
  category: "BYD Atto 3 / Sealion or similar · 1–4 guests",
  passengers: 4,
  luggage: "3 large + 2 cabin",
  features: [
    "Near-silent electric or hybrid drive",
    "Lower emissions on every route",
    "Full climate control",
    "Smooth, modern cabin",
  ],
  ideal_for: "Couples and small families who want a quiet, modern, lower-emission ride.",
  // No photograph of the BYD yet: the card draws a panel instead of borrowing one.
  image: "",
  sort: 2,
};

const COLS = "slug,name,category,passengers,luggage,image,sort";

if (DRY) {
  console.log("Dry run. Would update:");
  for (const u of UPDATES) console.log(" ", JSON.stringify(u));
  console.log("Would upsert:", JSON.stringify({ ...BYD, features: `${BYD.features.length} items` }));
  process.exit(0);
}

const db = createClient(URL_, KEY, { auth: { persistSession: false } });

for (const { slug, ...fields } of UPDATES) {
  const { data, error } = await db.from("vehicles").update(fields).eq("slug", slug).select("slug");
  if (error) throw new Error(`${slug}: ${error.message}`);
  console.log(`updated ${slug} (${data.length} row)`);
}

const { error: bydErr } = await db.from("vehicles").upsert(BYD, { onConflict: "slug" });
if (bydErr) throw new Error(`byd-electric: ${bydErr.message}`);
console.log("upserted byd-electric");

const { data: rows, error: readErr } = await db.from("vehicles").select(COLS).order("sort");
if (readErr) throw new Error(readErr.message);
console.table(rows);

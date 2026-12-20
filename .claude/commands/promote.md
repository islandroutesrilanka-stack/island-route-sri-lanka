---
description: SEO + marketing check-up for Island Routes (GSC health, price/schema/season sync), or generate reels, ads and new route pages
argument-hint: "[reels | ads | season <name> | route <from> to <to> | gsc]"
---

# /promote: Island Routes marketing workflow

Arguments: `$ARGUMENTS`

Read the "Marketing & SEO workflow" section of `CLAUDE.md` before starting. Its safety rules apply to every step here.

## Mode

- **No arguments** → run steps 1, 2 and 3, then report.
- `gsc` → step 1 only.
- `reels`, `ads`, `season <name>` or `route <from> to <to>` → run step 2 first (silently, unless it fails), then do step 4 for that request.

## 1. Search Console health

- If `gsc-credentials.json` is **not** in the project root (and `GSC_CREDENTIALS` is not set), say so in one line. Point to the setup notes in `scripts/gsc-index.mjs`, then skip this step. Never ask for the key's contents.
- Otherwise run `npm run gsc` and summarize it:
  - **Sitemap:** last downloaded, any errors or warnings, submitted and indexed counts.
  - **Indexing:** each key page's verdict and coverage state. Flag anything that isn't PASS. Flag any case where Google picked a different canonical.
  - **Search performance:** clicks, impressions, CTR and position for the site and for each landing page, plus the top queries.
  - **Opportunities:**
    - queries with impressions but CTR under 2% → suggest a title or description test for the page that ranks
    - queries at position 8–20 → suggest content to add to that page
    - queries no page targets → candidate new route page
- Never run `npm run gsc -- --notify` unless the user asks for it by name.

## 2. Sync audit (prices, schema, seasonal copy)

1. Run `npm run promote:audit`. It audits the live site by default. To check unreleased changes, build first, then run `npx next start -p 3119` and pass `-- --base=http://localhost:3119`.
2. Read `MARKETING_KIT.md` and the four landing pages listed in CLAUDE.md. Check the things the script can't:
   - **Season.** Today's date decides which season is current:
     - December–April is South Coast peak.
     - May–September is the south-west monsoon, when the East Coast (Trincomalee, Pasikuda, Arugam Bay) and the Cultural Triangle are the pitch.
     - Copy that promises the wrong coast for the month, or names a past year, is drift.
   - **Fleet and prices.** Every price, passenger count and vehicle name must match `lib/pricing.ts`. The only sellable tiers are Compact SUV / Sedan, Mid-Size Crossover SUV / MPV, Modern Electric / Hybrid SUV and High-Roof Tour Van (Toyota HiAce). Never write a standalone "KDH" in site copy. The mini coach and safari jeep are quoted per route. Nothing retired may appear (see the `RETIRED` list in `scripts/promote-audit.mjs`).
   - **Ad length limits.** Google RSA headlines must be ≤30 characters and descriptions ≤90. Each Meta ad's primary text should lead with the hook in its first 125 characters.
3. Fix any drift at the source:
   - pricing → `lib/pricing.ts`
   - page copy → the page file
   - kit copy → `MARKETING_KIT.md`
   - **Never hard-code a rate** in a page, in JSON-LD or in a FAQ. Derive it from `dayRates` / `rateById`.
4. If a rate changed, add the old figure to `RETIRED` in the audit script.
5. Typecheck, build, re-run the audit until it shows 0 failures, then commit (and push only if the user asked).

## 3. Report (no-argument mode)

Keep it short. Include:
- GSC status, or why it was skipped.
- Audit result (failures and warnings).
- What you changed.
- The three highest-value next actions, e.g. "write /galle-fort-day-trip: 'galle fort tour' has 1.2k impressions at position 14".

## 4. Generate on request

Use the current rates from `lib/pricing.ts`, never figures from memory. The voice comes from §0 of `MARKETING_KIT.md` (per vehicle not per person, all-inclusive, book direct on WhatsApp, no hype words).

- **`reels`:** 7 fresh Instagram/TikTok reel ideas for this week. Each one needs:
  - a hook (on-screen text for the first 1.5 seconds, ≤8 words)
  - a 3–5 shot list
  - an end card naming a real rate
  - a caption with a WhatsApp call to action
  - 5–8 hashtags

  Base them on what's current: the season, any GSC queries that are rising, and the reels already in §3, which must not be repeated. Append them to `MARKETING_KIT.md` §3 under a dated sub-heading.
- **`ads`:** new variations, appended to §6.4 / §6.5 under a dated sub-heading:
  - Google RSA: 15 headlines (≤30 characters) and 4 descriptions (≤90), checked by character count
  - Meta: 3 primary-text variations, each with a headline and a call to action
- **`season <name>`** (e.g. `season monsoon`, `season east-coast`, `season christmas`):
  - a short season brief: when it runs, who travels then, the 3 routes to push
  - a keyword group and negative keywords
  - one Meta campaign
  - 5 reel hooks
  - WhatsApp quote templates for that season's routes

  Add it to `MARKETING_KIT.md` as a new numbered section. Propose 1–2 landing pages for the season; build them only if the user agrees (or asked for that up front).
- **`route <from> to <to>`:** build a new high-intent landing page, modelled on `app/south-coast-airport-transfers/page.tsx` (transfers) or `app/south-coast-day-trips/page.tsx` (day trips):
  - Name the path after the search phrase people use (e.g. `/colombo-to-trincomalee-taxi`).
  - `TITLE` ≤45 characters. `DESCRIPTION` ≤155 characters and passed through `clampDesc`.
  - Exactly one h1, via `PageHeader`.
  - Drive times stated as honest ranges.
  - Rates come from `RateCards` and `dayRates`. JSON-LD uses `TaxiService` or `TouristTrip`, plus `breadcrumb`.
  - FAQs, `WhyBookDirect` with a `source=` tag, and `RelatedLinks` to the sibling pages.
  - Then:
    - add the path to `app/sitemap.ts`
    - add it to `PAGES` in `scripts/promote-audit.mjs` and `KEY_PAGES` in `scripts/gsc-index.mjs`
    - link to it from at least one existing page
    - add matching ad copy and a WhatsApp template to the kit
    - typecheck, build, run the audit against `localhost:3119`, then commit

  After deploy, the user should use "Request indexing" for the new URL in the GSC UI. There is no API for this.

## Never

- Submit the booking or enquiry form, or send any non-GET request to the site. Production and dev both write to the live Supabase database. In Playwright, `route.abort()` every request that isn't a GET or HEAD.
- Write to Supabase unless the user asks for a specific change.
- Print, log or commit secrets:
  - `.env.local`
  - `SUPABASE_SERVICE_ROLE_KEY`
  - Telegram token
  - `gsc-credentials.json` (only its `client_email` may be shown)
- Publish ads, post to social media, or message customers. This command only drafts them.

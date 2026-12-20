# Island Routes Sri Lanka: project notes for Claude

islandroutesrilanka.com sells private chauffeur-driven travel in Sri Lanka: airport transfers, day trips and multi-day tours, booked direct on WhatsApp.

## Stack and commands

- Next.js 14 App Router, TypeScript and Tailwind. Pages use ISR (`revalidate = 60`). The site is deployed on Vercel from `main`.
- Content comes from Supabase. Each table has a seed fallback in `lib/*.ts`, which is used when the Supabase env vars are blank.

| Command | What it does |
|---|---|
| `npm run dev` / `npm run build` / `npm run typecheck` | develop, production build, `tsc --noEmit` |
| `npx next start -p 3119` | serve a build locally, used for audits |
| `npm run promote:audit [-- --base=http://localhost:3119]` | read-only sync audit of prices, schema, sitemap and the marketing kit; checks the live site by default |
| `npm run gsc [-- --only=inspect\|sitemap\|performance] [--days=90]` | Search Console: submit the sitemap, index status of key pages, clicks and queries. Needs `gsc-credentials.json` |
| `/promote [reels\|ads\|season X\|route A to B\|gsc]` | the full marketing workflow (`.claude/commands/promote.md`) |

## Pricing: one source of truth

`lib/pricing.ts` → `dayRates`, joined onto fleet vehicles by slug. Every rate is per vehicle, per day, all-inclusive (fuel or charging, tolls, parking, the driver's meals and lodging).

| Tier | Guests | Per day | 7 days |
|---|---|---|---|
| Compact SUV / Sedan (`executive-sedan`; Toyota Raize / Axio or similar) | 1–3 | US$85 | US$595 |
| Mid-Size Crossover SUV / MPV (`premium-suv`; Honda Vezel / mini van or similar) | 1–4 | US$95 | US$665 |
| Modern Electric / Hybrid SUV (`byd-electric`; BYD Atto 3 / Sealion or similar) | 1–4 | US$120 | US$840 |
| High-Roof Tour Van (`high-roof-van`; Toyota HiAce (KDH) high-roof) | 1–8 + surfboards | US$120 | US$840 |

- The mini coach and safari jeep are **quoted per route** and never show a price.
- **Retired, must not reappear:** US$80 / US$560, eco-luxury, the old labels "Sedan Car", "SUV / Mini Van", "KDH High-Roof Van", "Sedan & Compact SUV", "Comfort Crossover" and "High-Roof Tour Van (Toyota KDH)", and "1–5 guests" / "up to 5 guests". Names are written for international travellers: on site pages "KDH" may appear only in brackets after "Toyota HiAce" (`PAGE_RETIRED` in the audit). Each tier's model line is `model` in `dayRates`. The full list is `RETIRED` in `scripts/promote-audit.mjs`. (The BYD electric / hybrid tier was held in Dec 2026 and restored on 9 Dec 2026.)
- Never hard-code a rate in a page, a FAQ, JSON-LD or `MARKETING_KIT.md` prose without checking it against `dayRates`. Use `dayRates`, `rateById()`, `lowestDayRate` and `money()`.
- When a rate changes:
  1. Edit `dayRates`.
  2. Update the matching vehicle row in Supabase (the user approves that write).
  3. Update `MARKETING_KIT.md`.
  4. Add the old figure to `RETIRED`.
  5. Run `/promote`.

## Marketing & SEO workflow

**Money pages.** These are the ones the audit and GSC check:
- `/services`
- `/south-coast-airport-transfers`
- `/south-coast-day-trips`
- `/winter-sun-tour-7-days`

Each one has:
- one `<h1>` (from `PageHeader`)
- a `TITLE` of 45 characters or less (the layout appends " · Island Routes")
- a `DESCRIPTION` of 155 characters or less, passed through `clampDesc` from `lib/seo.ts`, which adds "…" when it truncates
- JSON-LD whose offers are built from `dayRates`
- a `WhyBookDirect` block and FAQs

**`MARKETING_KIT.md`** holds every ad, reel, WhatsApp template and keyword set:
- §0 ground rules and voice
- §1–2 Meta campaigns
- §3 reels
- §4 WhatsApp quick replies
- §6 search research and Google RSA

Google RSA lines are written as `- H:` (30 characters max) and `- D:` (90 characters max). The audit enforces both limits.

**Seasons:**
- December–April is South Coast peak (Galle, Mirissa, Weligama, Yala, Ella). This is the current campaign.
- May–September is the south-west monsoon: push the East Coast (Trincomalee, Pasikuda, Arugam Bay) and the Cultural Triangle.

Copy must match the season it's served in.

**New route page checklist:**
1. Path named after the search phrase.
2. Modelled on an existing landing page.
3. Added to `app/sitemap.ts`, the audit's `PAGES` and the GSC script's `KEY_PAGES`.
4. Linked from a sibling page.
5. Ad copy and a WhatsApp template added to the kit.
6. After deploy, "Request indexing" in the GSC UI.

**WhatsApp tracking.** `components/WhatsAppTracker.tsx` listens for clicks on every `wa.me` link and fires GA4 `whatsapp_click`, Meta `Contact` and a `dataLayer` push. To name where a click came from, put `data-wa-source="area:detail"` on the link or a parent element.

## Safety rules

- **The dev server and production both write to the live Supabase database.** Never submit the booking or enquiry form while testing. In Playwright, `route.abort()` every request that isn't a GET or HEAD.
- To check a content change without the database, blank `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` so pages render from the seed in `lib/*.ts`.
- **Secrets stay out of git, logs and chat:**
  - `.env.local`, which holds the Supabase service-role key and the Telegram bot token
  - `gsc-credentials.json`, a Search Console service-account key
  - `.env*` and `gsc-credentials*.json` are gitignored
  - scripts may print the service account's `client_email`, never the key
- The service-role key belongs only in `.env.local`, never in Vercel.
- Don't read the customer tables (`bookings`, `inquiries`, `profiles`) unless the task needs them. Don't write to Supabase without the user's go-ahead.
- Drafting ads and posts is fine. Publishing ads, posting to social media or messaging customers is the user's job.
- Many source files use CRLF line endings. Edit them with the Edit tool, or normalize and restore `\r\n` in scripts.
- Commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Push to `origin main` only when asked, then confirm with `git fetch && git status -sb`.

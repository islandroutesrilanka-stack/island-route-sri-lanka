# Photo & image audit, 13 Dec 2026 (local build, not committed)

Crawled 58 sitemap routes plus /about and /services, desktop and mobile. 75 unique images. Each one was checked against the media register in `lib/media/` and viewed on a contact sheet. `#` is the tile number on the contact sheet. `sb:` stands for the Supabase media bucket.

Legend:
- **OWN** = owner original in the register
- **STOCK** = Unsplash licence, not ours
- **COMMONS** = Wikimedia Commons (third party, credited)
- **ILLUSTRATIVE** = render, not our car
- ⚠ = text, face or crop issue
- **FIXED** = changed in this local build

| # | Image | Where | Source / status → recommendation |
|---|---|---|---|
| 1 | `sb:islandroute-hero-poster.jpg` | / | OWN (hero film poster) — OK |
| 2 | `sb:islandroute-hero-poster 1.jpg` | / | OWN (hero film poster) — OK |
| 3 | `/images/packages/mirissa-coconut-tree-hill-palms.webp` | /, /services, /winter-sun-tour-7-days | OWN — confirmed by you — OK |
| 4 | `/images/packages/hill-country-train-mist-curve.webp` | /, /services, /winter-sun-tour-7-days | OWN — OK |
| 5 | `/images/packages/sigiriya-summit-view.webp` | /, /services, /winter-sun-tour-7-days | OWN — OK |
| 6 | `/images/destinations/south-coast-mirissa.webp` | /, /services | FIXED (14 Dec): slot now our own packages/mirissa-coconut-tree-hill-palms.webp |
| 7 | `/images/destinations/galle-fort.webp` | / | KEPT: plate already blurred in this derived copy |
| 8 | `/images/destinations/sigiriya-summit-gardens.webp` | /, /services | OWN — OK |
| 9 | `/images/destinations/ella-nine-arch-bridge.webp` | /, /services | OWN — OK |
| 10 | `/images/destinations/safari-elephant-mother-calf.webp` | / | OWN — OK |
| 11 | `/photography/nine-arch-bridge-demodara.jpg` | 40 pages (e.g. /, /tours, /destinations) | FIXED (14 Dec): register entry now our own destinations/ella-nine-arch-bridge.webp (hero slideshow uses our landscape train curve, as the Nine Arch frame is portrait) |
| 12 | `/photography/sigiriya-rock.jpg` | 25 pages (e.g. /, /tours, /destinations) | FIXED (14 Dec): now our own packages/sigiriya-summit-view.webp |
| 13 | `/photography/mirissa-coconut-tree-hill.jpg` | 30 pages (e.g. /, /tours, /destinations) | FIXED (14 Dec): now our own packages/mirissa-coconut-tree-hill-palms.webp |
| 14 | `/photography/hill-country-train.jpg` | 14 pages (e.g. /, /tours, /book) | FIXED (14 Dec): now our own packages/hill-country-train-mist-curve.webp |
| 15 | `/photography/kandy-tooth-relic-temple.jpg` | 18 pages (e.g. /, /tours, /destinations) | FIXED (14 Dec): now our own destinations/kandy-temple-of-the-tooth-shrine.webp (OneDrive, inner shrine doorway; guest's head cropped off the bottom) |
| 16 | `/commons/nuwaraeliya-from-top.jpg` | 12 pages (e.g. /, /tours, /destinations) | COMMONS (third-party, CC licence, credited) — keep or swap if you want own-only |
| 17 | `sb:photography/journeys/nine-arch-bridge-train.jpg` | 56 pages (e.g. /, /tours, /destinations) | FIXED (14 Dec): cropped (right edge + bottom, two faces removed), served locally as images/journeys/nine-arch-bridge-train.webp, 1640x3200; Supabase original untouched |
| – | `/storage/v1/object/public/media/islandroute-hero-desktop 1.mp4 @weiwhqhvtdpcwzdwlazd.supabase.co` | / | OWN (hero film, Supabase) — OK |
| 18 | `/photography/whisky-point-lineup.jpg` | 8 pages (e.g. /tours, /experiences, /book) | OWN — distant surfers — OK |
| 19 | `/commons/nallur-kandasamy-front-entrance.jpg` | 6 pages (e.g. /tours, /book, /tours/palmyra-and-pearl-northern-passage) | COMMONS (third-party, CC licence, credited) — keep or swap if you want own-only |
| 20 | `/commons/unawatuna.jpg` | 10 pages (e.g. /tours, /tours/essential-sri-lanka-7-days, /destinations/sigiriya) | COMMONS (third-party, CC licence, credited) — keep or swap if you want own-only |
| 21 | `/commons/ruwanweli-maha-saaya.jpg` | 10 pages (e.g. /tours, /destinations, /tours/grand-island-circuit-14-days) | COMMONS (third-party, CC licence, credited) — keep or swap if you want own-only |
| 22 | `/commons/lipton-seat-sri-lanka.jpg` | 9 pages (e.g. /tours, /gallery, /tours/hill-country-tea-trails-5-days) | COMMONS (third-party, CC licence, credited) — keep or swap if you want own-only |
| 23 | `/commons/bundala-national-park.jpg` | 5 pages (e.g. /tours, /tours/wild-coast-safari-beaches-10-days, /experiences/wildlife) | COMMONS (third-party, CC licence, credited) — keep or swap if you want own-only |
| 24 | `/photography/arugam-bay.jpg` | 9 pages (e.g. /tours, /destinations, /tours/surf-soul-east-coast-8-days) | OWN — OK |
| 25 | `/commons/buddha-statues-in-dambulla-sri-lanka-01.jpg` | 7 pages (e.g. /tours, /destinations, /tours/sigiriya-dambulla-day-tour) | COMMONS (third-party, CC licence, credited) — keep or swap if you want own-only |
| 26 | `/photography/galle-fort-pedlar-street.jpg` | 18 pages (e.g. /tours, /destinations, /experiences) | FIXED (14 Dec): number plate blurred in place (unreadable) |
| 27 | `/photography/yala-leopard.jpg` | 21 pages (e.g. /tours, /destinations, /experiences) | KEPT (licensed): no own leopard photo in OneDrive |
| 28 | `/commons/safari-yala-np.jpg` | 6 pages (e.g. /tours, /tours/leopard-light-safari-journey, /tours/yala-leopard-safari) | COMMONS (third-party, CC licence, credited) — keep or swap if you want own-only |
| 29 | `/commons/elephas-maximus-maximus-hurulu-eco-park-sri-lanka-20260201-1018-7843.jpg` | 8 pages (e.g. /tours, /destinations, /gallery) | COMMONS (third-party, CC licence, credited) — keep or swap if you want own-only |
| 30 | `/commons/udawalawe-national-park-udawalawa-reservoir.jpg` | 6 pages (e.g. /tours, /tours/leopard-light-safari-journey, /tours/yala-leopard-safari) | COMMONS (third-party, CC licence, credited) — keep or swap if you want own-only |
| 31 | `sb:photography/heritage/dambulla-cave-temple-verandah.jpg` | /tours | OWN (Supabase originals) — OK |
| 32 | `/photography/colombo-lotus-tower.jpg` | 8 pages (e.g. /tours, /destinations, /services) | KEPT (licensed): no own Colombo photo in OneDrive |
| 33 | `/commons/polonnaruwa-01.jpg` | /destinations, /about, /experiences/culture-heritage | COMMONS (third-party, CC licence, credited) — keep or swap if you want own-only |
| 34 | `/photography/arugam-bay-beach-evening.jpg` | 8 pages (e.g. /experiences, /blog, /book) | OWN — OK |
| 35 | `sb:photography/heritage/gal-vihara-standing-buddha.jpg` | /experiences, /experiences/culture-heritage | OWN (Supabase originals) — OK |
| 36 | `sb:photography/table/rice-and-curry-clay-pots.jpg` | /experiences, /experiences/food | OWN (Supabase originals) — OK |
| 37 | `/commons/lunuganga-bentota-garden.jpg` | /experiences, /experiences/wellness | COMMONS (third-party, CC licence, credited) — keep or swap if you want own-only |
| 38 | `/commons/narangala-ridge-camp.jpg` | /experiences, /experiences/adventure | COMMONS (third-party, CC licence, credited) — keep or swap if you want own-only |
| 39 | `/commons/worlds-end-in-horton-plains-in-sri-lanka.jpg` | 6 pages (e.g. /experiences, /services, /experiences/wellness) | COMMONS (third-party, CC licence, credited) — keep or swap if you want own-only |
| 40 | `sb:photography/hill-country/tea-baskets-up-the-path.jpg` | /experiences, /experiences/tea-country | OWN — backs only — OK |
| 41 | `sb:photography/table/spice-tasting-table.jpg` | /experiences, /experiences/local-life | OWN — people cropped to hands/torsos, no faces — OK |
| 42 | `/commons/weligama-beach-in-sri-lanka.jpg` | /services, /south-coast-airport-transfers, /experiences/surf-ocean | COMMONS (third-party, CC licence, credited) — keep or swap if you want own-only |
| 43 | `/images/fleet/compact-suv-toyota-raize.webp` | /services, /about, /south-coast-airport-transfers, /south-coast-day-trips | FIXED (14 Dec): render removed; drawn panel "Photograph of our car coming soon" |
| 44 | `/images/fleet/crossover-mpv-honda.webp` | /services, /about, /south-coast-airport-transfers, /south-coast-day-trips | FIXED (14 Dec): render removed; drawn panel |
| 45 | `/images/fleet/high-roof-van-toyota-hiace.webp` | /services, /about, /south-coast-airport-transfers, /south-coast-day-trips | FIXED (14 Dec): render with posed driver removed; drawn panel |
| 46 | `/commons/negambo-lagoon-sri-lanka-where-boats-come-to-rest.jpg` | /services, /gallery, /experiences/food | COMMONS (third-party, CC licence, credited) — keep or swap if you want own-only |
| 47 | `/photography/surf-right-hander.jpg` | /services, /gallery, /experiences/surf-ocean | OWN — distant surfer — OK |
| 48 | `/commons/sri-lanka-bentota-beach-2.jpg` | /services, /experiences/wellness, /experiences/luxury | COMMONS (third-party, CC licence, credited) — keep or swap if you want own-only |
| 49 | `/commons/ponies-of-the-delft-island.jpg` | /services, /experiences/local-life, /experiences/slow-travel | COMMONS (third-party, CC licence, credited) — keep or swap if you want own-only |
| 50 | `/images/destinations/hill-country-mist-train.webp` | /services | OWN — OK |
| 51 | `/images/destinations/kandy-temple-of-the-tooth.webp` | /services | FIXED (14 Dec): slot now our own Kandy shrine photo |
| 52 | `/images/destinations/yala-leopard.webp` | /services | KEPT (licensed): no own leopard photo in OneDrive |
| 53 | `sb:photography/heritage/traditional-masks-wall.jpg` | /gallery | OWN — OK (masks, no people) |
| 54 | `/commons/goyambokka-beach-tangalle-sri-lanka.jpg` | /gallery, /experiences/beaches, /experiences/wellness, /experiences/slow-travel | COMMONS (third-party, CC licence, credited) — keep or swap if you want own-only |
| 55 | `/commons/hikkaduwa-under-water.jpg` | /gallery, /experiences/surf-ocean, /experiences/adventure | COMMONS (third-party, CC licence, credited) — keep or swap if you want own-only |
| 56 | `/commons/about-1.jpg` | /about | UNREGISTERED — ⚠ recognisable man captioned as 'our chauffeur' → FIXED: replaced by own hill-country-train-mist-curve |
| 57 | `/commons/about-2.jpg` | /about | UNREGISTERED → FIXED: replaced by own tea-baskets-up-the-path |
| 58 | `/images/fleet/mini-coach.webp` | /about | ILLUSTRATIVE render — ⚠ strangers' faces → FIXED: removed, drawn panel |
| 59 | `/images/fleet/safari-jeep.webp` | /about | COMMONS (Dan arndt, CC BY-SA 4.0, credited, plates blurred) — OK |
| 60 | `/photography/lagoon-elephant.jpg` | /experiences/wildlife | OWN — OK |
| 61 | `/photography/lagoon-crocodile.jpg` | /experiences/wildlife | OWN — OK |
| 62 | `/commons/wilpattunationalpark-april2014-3.jpg` | /experiences/wildlife, /experiences/nature | COMMONS (third-party, CC licence, credited) — keep or swap if you want own-only |
| 63 | `/photography/lagoon-heron-sunset.jpg` | /experiences/wildlife, /experiences/wellness, /experiences/nature | OWN — OK |
| 64 | `/photography/elephant-rock.jpg` | /experiences/surf-ocean, /experiences/adventure | OWN — OK |
| 65 | `/commons/pasikudah-beach.jpg` | /experiences/beaches, /experiences/luxury | COMMONS (third-party, CC licence, credited) — keep or swap if you want own-only |
| 66 | `/photography/elephant-rock-sandbar.jpg` | /experiences/beaches, /experiences/luxury | OWN — OK |
| 67 | `/commons/curd-and-kithul-treacle.jpg` | /experiences/food | COMMONS (third-party, CC licence, credited) — keep or swap if you want own-only |
| 68 | `/commons/kottu-roti-ella.jpg` | /experiences/food | COMMONS (third-party, CC licence, credited) — keep or swap if you want own-only |
| 69 | `/commons/sl-kalpitiya-asv2020-01-img4-fishery-harbour.jpg` | /experiences/food, /experiences/local-life | COMMONS (third-party, CC licence, credited) — keep or swap if you want own-only |
| 70 | `/photography/pottuvil-lagoon-paddleboards.jpg` | /experiences/adventure | OWN — OK |
| 71 | `/photography/lagoon-mangrove-boat.jpg` | /experiences/adventure, /experiences/slow-travel | OWN — two guests in boat, small/distant — OK (check you have consent) |
| 72 | `/photography/pottuvil-lagoon.jpg` | /experiences/nature | OWN — OK |
| 73 | `/commons/baobab-tree-in-mannar-2023-05-26-1.jpg` | /experiences/nature, /experiences/slow-travel | COMMONS (third-party, CC licence, credited) — keep or swap if you want own-only |
| 74 | `/commons/sea-fishing-batticaloa.jpg` | /experiences/local-life | COMMONS (third-party, CC licence, credited) — keep or swap if you want own-only |

## Update, 14 Dec 2026

- OneDrive `island route` folder surveyed (342 images). New own photo found: Temple of the Tooth inner shrine (`New Images/3021b4e0-…jpg`). No own Yala leopard, Galle Fort, Colombo or vehicle photos (the one BYD image there is AI-generated and was not used).
- Stock register keys (`sigiriyaRock`, `nineArchBridge`, `kandyTempleMoat`, `mirissaCoconutHill`, `highlandTrainDoor`) now point at our own frames, so every caller follows. Seed path strings in `lib/destinations.ts`, `lib/journeys.ts` and `lib/data.ts` updated to match.
- Old stock files are left in /public so the live Supabase rows that still name them keep rendering; update those rows (destinations, journeys, site settings hero slides) with your approval.
- Kept as-is: 27 Wikimedia Commons photos, the safari jeep (Commons), Yala and Colombo licensed stock.

## Update, 14 Dec 2026 (later): sharper credited Unsplash photographs

The owner chose to replace several lower-resolution own frames with sharper photographs from the `website image` folder. Each one is **stock**, credited in `lib/media/registry.ts` (`kind: "stock"`, photographer in `source`, Unsplash URL). Its location was confirmed on the Unsplash source page, not from the filename. All six were resized to 1800px on the long edge, saved as WebP at q80 with EXIF stripped, and given new blur placeholders.

| Slot (registry key) | New file | Photographer, Unsplash ID | Location evidence |
|---|---|---|---|
| `sigiriyaRock` (hero slide 1, Sigiriya, tours) | `/images/destinations/sigiriya-rock-pidurangala.webp` | Yves Alarie, `i-oW2qqE9fk` | Page title "Sigiriya, Sri Lanka", geotag Sigiriya |
| `nineArchBridge` (hero slide 2, Ella, tours) | `/images/destinations/nine-arch-bridge-blue-train.webp` | Yves Alarie, `3R50kTNBKiE` | Page title "Blue train to Ella, Nine Arch Bridge" |
| `kandyTempleMoat` (Kandy, tours) | `/images/destinations/kandy-temple-of-the-tooth-exterior.webp` | Chathura Anuradha Subasinghe, `40uQmE9Zq8g` | Page names Temple of the Sacred Tooth Relic, Kandy |
| `yalaLeopard` (hero slide 5, Yala, tours) | `/images/destinations/yala-leopard-track.webp` | Rohit Varma, `1abfbakHeno` | Geotag "Yala National Park Sri Lanka" |
| `galleFortStreet` (Galle, tours) | `/images/destinations/galle-fort-aerial.webp` (cropped to 3:2) | Sarmat Batagov, `j5X4k3SLMo8` | Page describes Galle Fort in the Bay of Galle |

Also checked but not used yet: `galle-lighthouse.webp` (Youhana Nassif, `CtZ5wzqo-ss`, Galle).

These stay as they were:
- **Mirissa**: no verified Mirissa photo in the folder.
- **Colombo**: no Colombo photo in the folder.
- **Vehicle cards**: still the drawn "Photograph of our car coming soon" panel, because the folder has no photos of our cars.

These files were excluded:
- `Kandy/01.jpg`, `02.jpg`, `images.jfif` and `images (1).jfif`: unknown source and small, and one is watermarked.
- The Pexels "Xposure News" file: news-agency copyright.
- The duplicate `mariana-proenca-5o3ODxRQCf.jpg`.
- Frames built around a person.

The own frames that were replaced stay in `/public` as a fallback. `scripts/photo-db-sync.mjs` chains the new swaps after the earlier ones, and refreshes gallery rows' alt, size, blur and place along with `src`.

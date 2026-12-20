# Moverii offers: Island Routes Sri Lanka

Ready-to-paste copy for **provider.moverii.de**, laid out in Moverii's offer sections: General / Travel dates → Accommodation → Prices & Extras → Host → Video & Images.

- **List now (December–April, South Coast peak):** Offer 1 Winter Sun, Offer 2 South Coast Surf, Safari & Ella, Offer 3 Hill Country. The Arugam Bay surf week is parked in the appendix at the end for **May–September**. Don't list it now.
- **Rates come from `lib/pricing.ts`.** If a rate changes there, update the tables here too. Run `npm run promote:audit` to check the site.
- **Field names are approximate.** Moverii's provider form isn't public, so the labels below follow the section names. To see the exact labels on your screen, run `node scripts/moverii-fill.mjs --scan` on each section (see the end of this file).
- **Check these against your Moverii provider agreement before publishing.** Nothing here confirms them:
  1. **Commission %.** This sets the gross-up in the price tables.
  2. **Price parity.** The website says "book direct, no markup". If Moverii requires the same price everywhere, that claim and the marked-up prices below can't both stand. Pick one.
  3. **Accommodation.** Does Moverii accept an offer with accommodation *not included*? Our tours are transport only. If accommodation is mandatory, use option B in the Accommodation section.
  4. **Contact details.** Most marketplaces forbid phone numbers, WhatsApp, email or website links in offer text. None are included below. Keep it that way.
  5. **Currency.** If Moverii sells in EUR, convert the USD prices at the day's rate and round up.

---

## Shared pricing logic (all offers)

Our rate is **per vehicle, per day, all-inclusive**: fuel, tolls, parking, and the driver's meals and lodging.

| Vehicle | Guests | Per day | Use for |
|---|---|---|---|
| Sedan | 1–3 | US$85 | couples, solo travellers, light luggage |
| SUV / Mini Van | 1–5 | US$95 | families, small groups |
| KDH High-Roof Van | 1–8 | US$120 | groups, surfboards, lots of luggage |

**Per-person price** = vehicle rate × days ÷ guests.

**Commission gross-up.** Moverii takes its commission from the price the guest pays. To receive our net rate:

```
Moverii list price = net price ÷ (1 − commission rate)
e.g. 15 % commission:  US$297.50 ÷ 0.85 = US$350
```

The tables show **example** gross-ups at 15% and 20%, rounded up to whole dollars. They are worked examples only, **not Moverii's actual rate**. Use the rate in your contract.

**Priced separately, never included:**
- hotels
- national-park entry and safari jeeps (Yala, Udawalawe, Minneriya)
- site tickets (Sigiriya, Dambulla, the Temple of the Tooth)
- train tickets
- meals
- tips

Put these under Extras as "on request" (see each offer) so guests aren't surprised.

---

## Offer 1: Winter Sun, 7 days with a private driver (South Coast peak season)

### General
- **Title:** `Sri Lanka in 7 Days: Private Driver Tour, Sigiriya to the South Coast`
- **Short title / tagline (if asked):** `Rock fortress, tea train, leopards and beach, in your own car`
- **Category / activity:** Round trip · Culture · Nature & wildlife · Beach (pick the nearest matches Moverii offers)
- **Duration:** 7 days / 6 nights
- **Group:** Private. 1–8 guests (your own group only, never shared)
- **Languages:** English (driver)
- **Fitness level:** Easy. The Sigiriya climb is about 1,200 steps, at your own pace.

**Description:**
> Your own air-conditioned car and English-speaking driver for a week, from the moment you land. This is the classic loop: the Sigiriya rock fortress at sunrise, Kandy's Temple of the Tooth, the famous tea-country train to Ella, a dawn leopard safari in Yala, and the beach on the South Coast. It runs in the dry, sunny months on the south and west of the island.
>
> One price per vehicle, not per person, with fuel, tolls, parking and the driver's food and lodging included. Your luggage stays in the car while you explore. Stop wherever you like, and change the plan as you go: an extra night in Ella or a second beach day is easy.

**Highlights (one per line):**
```
Sunrise climb of Sigiriya Rock Fortress
Painted cave temples of Dambulla
Temple of the Sacred Tooth Relic, Kandy
Kandy to Ella train while your driver takes the luggage ahead
Nine Arch Bridge and Little Adam's Peak, Ella
Dawn leopard safari in Yala National Park
Beach finale on the South Coast (Mirissa, Weligama or Galle)
```

**Itinerary:**

| Day | Title | Text |
|---|---|---|
| 1 | Arrival → Sigiriya | Your driver meets you at arrivals at Colombo Airport (CMB) and drives you north into the Cultural Triangle. Evening at leisure beneath the rock. |
| 2 | Sigiriya & Dambulla | A sunrise climb of Sigiriya before the heat, then the painted cave temples of Dambulla. Optional elephant safari at Minneriya in the late afternoon. |
| 3 | Kandy | South through the spice gardens to the hill capital: the Temple of the Sacred Tooth Relic and an evening walk around Kandy Lake. |
| 4 | Tea-country train → Ella | Ride the tea-country railway from Kandy to Ella. Your driver takes the luggage ahead by road and meets you at the station. Sunset from Little Adam's Peak. |
| 5 | Ella → Yala | The Nine Arch Bridge in morning light and Rawana Falls, then down through the dry zone to the edge of Yala National Park. |
| 6 | Yala safari → South Coast | A dawn game drive in leopard country, then west along the coast to Mirissa, Weligama or Galle. |
| 7 | Beach → Departure | A last swim, then the expressway back to the airport. Or stay on at the beach, and we collect you when you're ready. |

### Travel dates
- **Season:** **1 December – 30 April** (South Coast and hill country dry season). For a strict "Dec–Mar peak" listing, end it on 31 March.
- **Arrival day:** **Any day of the week.** It's a private tour, so it starts on the guest's arrival day.
- **Fixed departures:** none, so leave this off. If Moverii only supports fixed dates, add each week's start date for the season.
- **Booking lead time:** your decision. 7 days is a sensible minimum to confirm the right vehicle and driver.
- **Blackout dates:** none needed. Over Christmas and New Year, hotels fill faster than cars.

### Accommodation
See **Accommodation options (all offers)** below.

### Prices & Extras

**Price per person, 7 days:**

| Guests | Vehicle | Vehicle total (net) | Net / person | List @15% (example) | List @20% (example) |
|---|---|---|---|---|---|
| 1 | Sedan | US$595 | US$595.00 | US$700 | US$744 |
| 2 | Sedan | US$595 | US$297.50 | US$350 | US$372 |
| 3 | Sedan | US$595 | US$198.33 | US$234 | US$248 |
| 4 | SUV / Mini Van | US$665 | US$166.25 | US$196 | US$208 |
| 5 | SUV / Mini Van | US$665 | US$133.00 | US$157 | US$167 |
| 6 | KDH Van | US$840 | US$140.00 | US$165 | US$175 |
| 7 | KDH Van | US$840 | US$120.00 | US$142 | US$150 |
| 8 | KDH Van | US$840 | US$105.00 | US$124 | US$132 |

- **"From" price to display:** the **2-guest** price. Most bookings are couples, and it's an honest "from" figure. If Moverii supports price-by-group-size, enter the whole table.
- **Included (paste):**
  ```
  Private air-conditioned vehicle with English-speaking driver for 7 days
  Airport pickup and drop-off (Colombo, CMB)
  All fuel, highway tolls and parking
  Driver's meals and accommodation
  Bottled water in the car
  Flexible daily schedule, changeable on the road
  ```
- **Not included (paste):**
  ```
  Hotels (book your own, or ask us to arrange them)
  Entrance fees: Sigiriya, Dambulla, Temple of the Tooth
  Yala safari jeep and park entry
  Train tickets (Kandy to Ella)
  Meals and drinks
  Tips (optional)
  ```
- **Extras (on request, quoted per booking):**
  - Yala private safari jeep with park fees
  - Minneriya elephant safari
  - Hotel booking along the route
  - Extra days at the per-vehicle day rate (Sedan US$85 / SUV US$95 / KDH US$120, plus commission)
  - Upgrade to a bigger vehicle (the difference in day rate × days)

---

## Offer 2: South Coast Surf, Safari & Ella Explorer, 6 days (South Coast peak season)

### General
- **Title:** `South Coast Surf, Safari & Ella Explorer (6 Days)`
- **Tagline:** `Surf the south, track leopards in Yala, end in the tea hills of Ella`
- **Category / activity:** Surf · Nature & wildlife · Beach · Hiking (pick the nearest matches Moverii offers)
- **Duration:** 6 days / 5 nights
- **Group:** Private. 1–8 guests
- **Surf level:** All levels. We drive you between breaks; lessons and board hire are booked locally (see Extras).
- **Fitness level:** Easy to moderate. Little Adam's Peak is a gentle 45-minute walk.

**Description:**
> The South Coast in its season, with your own driver and a KDH high-roof van that carries surfboards inside, not strapped to the roof. Start with two days on the surf coast, at Weligama's beginner-friendly bay or the reef and point breaks around Ahangama, Mirissa and Hiriketiya. Your driver takes you to whichever spot suits the swell and your level.
>
> Then trade the beach for the wild: a jeep safari in Yala, leopard country, or in Udawalawe for elephants, before climbing into the cool tea hills of Ella for the Nine Arch Bridge and Little Adam's Peak. Your boards and bags stay locked in the van the whole way. One price per vehicle, not per person, with fuel, tolls, parking and the driver's food and lodging included.

**Highlights (one per line):**
```
KDH high-roof van with surfboards carried inside
Two surf days: Weligama, Ahangama, Mirissa or Hiriketiya
Your driver picks the break that suits the swell and your level
Galle Fort at sunset (optional)
Jeep safari in Yala (leopards) or Udawalawe (elephants)
Nine Arch Bridge and Little Adam's Peak, Ella
Airport pickup and drop-off included
```

**Itinerary:**

| Day | Title | Text |
|---|---|---|
| 1 | Airport → South Coast | Your driver meets you at arrivals at Colombo Airport (CMB) with the boards loaded inside the van. About 2½–3½ hours down the expressway to Weligama, Mirissa or Hiriketiya. Evening surf or a swim. |
| 2 | Surf day | Your driver takes you to the break that's working: Weligama Bay for beginners, the reefs around Ahangama, or Hiriketiya's sheltered bay. Afternoon session, or Galle Fort at sunset. |
| 3 | Last surf → safari country | A dawn session, then about 2–2½ hours east to Tissamaharama on the edge of Yala, or inland to Udawalawe. Afternoon game drive, or the evening at leisure. |
| 4 | Safari → Ella | A dawn jeep safari: leopards, sloth bears and elephants in Yala, or the big elephant herds of Udawalawe. Then about 2–3 hours up into the hills, past Rawana Falls, to Ella. |
| 5 | Ella | The Nine Arch Bridge in morning light, the walk up Little Adam's Peak, and the tea country. Ride the train for a stop or two if you like; your driver meets you at the next station. |
| 6 | Ella → Airport | About 5½–7 hours back to Colombo Airport, so an evening flight works best. Or add a night on the coast or near the airport on the way. |

### Travel dates
- **Season:** **1 December – 30 April.** This is the South Coast surf and dry season, and Yala is open.
- **Arrival day:** any day of the week.
- **Lead time:** your decision (7 days suggested). Yala jeeps fill fast over Christmas and New Year.

### Prices & Extras

The **KDH High-Roof Van** is the vehicle for this offer: it carries boards inside for the whole trip, so they never ride on the roof or in a tuk-tuk. Guests travelling without boards can use the standard tiers.

| Guests | Vehicle | Vehicle total (net, 6 days) | Net / person | List @15% (example) | List @20% (example) |
|---|---|---|---|---|---|
| 1 | KDH Van (boards) | US$720 | US$720.00 | US$848 | US$900 |
| 2 | KDH Van (boards) | US$720 | US$360.00 | US$424 | US$450 |
| 2 | Sedan (no boards) | US$510 | US$255.00 | US$300 | US$319 |
| 3 | KDH Van (boards) | US$720 | US$240.00 | US$283 | US$300 |
| 4 | KDH Van (boards) | US$720 | US$180.00 | US$212 | US$225 |
| 4 | SUV / Mini Van (no boards) | US$570 | US$142.50 | US$168 | US$179 |
| 6 | KDH Van | US$720 | US$120.00 | US$142 | US$150 |
| 8 | KDH Van | US$720 | US$90.00 | US$106 | US$113 |

**"From" price:** 2 guests in the KDH van. Carrying boards is the reason guests book this offer.

- **Included (paste):**
  ```
  Private KDH high-roof van with English-speaking driver for 6 days
  Surfboards carried inside the van for the whole trip
  Airport pickup and drop-off (Colombo, CMB)
  Transfers between surf breaks on the South Coast
  All fuel, highway tolls and parking
  Driver's meals and accommodation
  Flexible daily schedule, built around the swell
  ```
- **Not included (paste):**
  ```
  Hotels or surf camp (book your own, or ask us to arrange them)
  Surf lessons and board hire
  Safari jeep and park entry (Yala or Udawalawe)
  Train tickets (optional)
  Meals and drinks
  Tips (optional)
  ```
- **Extras (on request, quoted per booking):**
  - Private safari jeep with park fees, Yala or Udawalawe
  - Surf lessons or board hire, booked with a local school
  - Surf camp, guesthouse or hotel booking along the route
  - Extra surf days at the per-vehicle day rate (KDH US$120, plus commission)
  - A last night near the airport before an early flight

---

## Offer 3: Hill Country & Tea Trails, 5 days (multi-season)

### General
- **Title:** `Sri Lanka Hill Country Hiking: 5 Days with a Private Driver`
- **Tagline:** `Tea estates, Horton Plains, the Ella train and Little Adam's Peak`
- **Category / activity:** Hiking · Nature · Culture
- **Duration:** 5 days / 4 nights
- **Group:** Private. 1–8 guests
- **Fitness:** Moderate. Horton Plains is a 9 km loop, and Little Adam's Peak takes about 45 minutes up.

**Description:**
> Five cool, green days in Sri Lanka's highlands with your own driver. Leave Colombo for Kandy, climb through tea country to Nuwara Eliya, and walk the Horton Plains plateau to the World's End cliff. Then take the scenic train to Ella while your driver brings the luggage, and catch the sunset from Little Adam's Peak.
>
> One price per vehicle, not per person, with fuel, tolls and the driver's food and lodging included. You walk; we handle the roads.

**Highlights:**
```
Temple of the Sacred Tooth Relic and Kandy Lake
Ramboda Falls and a working tea factory
Horton Plains and World's End at sunrise
The scenic railway to Ella
Little Adam's Peak and the Nine Arch Bridge
```

**Itinerary:**

| Day | Title | Text |
|---|---|---|
| 1 | Colombo → Kandy | Pickup in Colombo or at the airport. Lunch by the river on the way, a spice-garden stop, and an evening walk around Kandy Lake. |
| 2 | Kandy → Nuwara Eliya | Ramboda Falls and a working tea factory, arriving in "Little England" for a fireside evening. |
| 3 | Horton Plains | An early start across the misty plateau to World's End's kilometre-high cliff. Afternoon at leisure. |
| 4 | Railway → Ella | The most scenic stretch of track on the island while your driver takes the luggage, then sunset from Little Adam's Peak. |
| 5 | Ella → Onward | The Nine Arch Bridge at dawn, then we take you to the coast, the airport or your next stop. |

### Travel dates (multi-season)
Moverii may let you add several date ranges to one offer. If so, add these two:
- **Main season:** **5 January – 30 April.** The driest and clearest months in the hills.
- **Shoulder season:** **1 July – 30 September.** Cooler, with some showers; good with an East Coast week.
- If one year-round range is easier, use **1 January – 31 December** and add to the description: "Best January to April; some rain from May and in October–November."
- **Arrival day:** any day of the week.

### Prices & Extras

| Guests | Vehicle | Vehicle total (net, 5 days) | Net / person | List @15% (example) | List @20% (example) |
|---|---|---|---|---|---|
| 1 | Sedan | US$425 | US$425.00 | US$500 | US$532 |
| 2 | Sedan | US$425 | US$212.50 | US$250 | US$266 |
| 3 | Sedan | US$425 | US$141.67 | US$167 | US$178 |
| 4 | SUV / Mini Van | US$475 | US$118.75 | US$140 | US$149 |
| 5 | SUV / Mini Van | US$475 | US$95.00 | US$112 | US$119 |
| 6 | KDH Van | US$600 | US$100.00 | US$118 | US$125 |
| 7 | KDH Van | US$600 | US$85.71 | US$101 | US$108 |
| 8 | KDH Van | US$600 | US$75.00 | US$89 | US$94 |

- **Included:** private vehicle and driver for 5 days, pickup in Colombo or at the airport, all fuel, tolls and parking, the driver's meals and lodging.
- **Not included:** hotels, Horton Plains entry, the Temple of the Tooth ticket, train tickets, meals, tips.
- **Extras (on request):** hotel booking (tea-estate bungalows are popular), the airport drop-off on day 5 if it isn't on the way, extra days at the day rate.

---

## Accommodation options (all offers)

**Option A: transport only.** Use this if Moverii allows "accommodation not included".
- **Accommodation type:** None / not included / guest's own choice. Pick whichever option the form offers.
- **Paste:**
  > Accommodation is not included, so you can choose your own stays and keep your loyalty points and cancellation terms with the hotel. We are happy to suggest and book places along the route, from family-run guesthouses to boutique hotels, priced on request.

**Option B: package with hotels.** Use this if accommodation is required.
- You need contracted hotel rates for each night first. **Don't list estimated hotel prices.**
- Price per person = (vehicle total ÷ guests) + (hotel nights per person, at the twin-share rate), then gross up for commission.
- **Room types to set up:** Double/twin (per person, sharing) and Single (with single supplement).
- Per night, enter the town and the hotel category, e.g. "Sigiriya: boutique hotel or similar". Name a hotel only once it is contracted.
- This is a bigger operational commitment: you hold the hotel risk. Consider option A first.

---

## Host (paste once, shared by every offer)

- **Host / company name:** Island Routes Sri Lanka
- **Type:** Local tour operator, private chauffeur-driven travel
- **Based in:** Sri Lanka
- **Languages:** English (all drivers)

**About the host:**
> Island Routes Sri Lanka began with one driver, one well-loved car, and a belief that Sri Lanka deserved better than rushed bus tours. We are a locally owned team of professional, English-speaking drivers with a late-model, insured, air-conditioned fleet: sedans for couples, SUVs for families, and high-roof vans for groups and surfboards.
>
> We price per vehicle, not per person, and the price we agree is the price you pay: fuel, tolls, parking and the driver's food and lodging are all included. Plans bend around you. Tired kids, a good swell or a festival spotted from the window all change the day, never the price. We work with family-run guesthouses, local guides and ethical wildlife operators, so your trip gives back to the island that hosts it.

**Short version (if there's a character limit):**
> Locally owned private-driver company in Sri Lanka. English-speaking drivers, insured A/C fleet, one all-inclusive price per vehicle, not per person.

- **Host photo:** a real photo of the owner or a driver with the vehicle. Moverii guests book people. Use your own photo, not stock.
- **No contact details** (phone, WhatsApp, email, website) anywhere in the host text.

---

## Video & Images

**Use only photographs you own.** The site's own frames are in `public/photography/`, and the full 87-frame owner collection is in the gallery.
- Don't upload Unsplash or Wikimedia Commons images (`public/commons/`). Commons images need attribution and some carry share-alike terms. Unsplash images are free to use, but marketplaces often require your own photos, and others can post the same picture.
- Wherever possible, show the **real vehicle and driver**. It's the product.

**Not yours, so don't upload:** these files in `public/photography/` are **Unsplash** images, according to `lib/media/registry.ts`:
- `sigiriya-rock.jpg`
- `hill-country-train.jpg`
- `nine-arch-bridge-demodara.jpg`
- `kandy-tooth-relic-temple.jpg`
- `yala-leopard.jpg`
- `galle-fort-pedlar-street.jpg`
- `mirissa-coconut-tree-hill.jpg`
- `colombo-lotus-tower.jpg`

**Your own photos.** These are the East Coast frames in `public/photography/`, plus the owner frames in Supabase storage under `photography/…` (listed in `lib/media/photography.ts`):

| Offer | Suggested images, in order (the cover first) |
|---|---|
| Winter Sun 7 days | `journeys/nine-arch-bridge-train` (cover) · `heritage/dambulla-cave-temple-verandah` · `heritage/gal-vihara-standing-buddha` · `hill-country/tea-baskets-up-the-path` · `table/spice-tasting-table` · `table/rice-and-curry-clay-pots` · your own Sigiriya / Yala / beach frames from the gallery · vehicle + driver |
| South Coast Surf, Safari & Ella 6 days | the KDH van with boards loaded inside (cover, shoot this) · your own Weligama / Ahangama / Hiriketiya surf frames from the gallery · your own Yala or Udawalawe frames · `journeys/nine-arch-bridge-train` · `hill-country/tea-baskets-up-the-path` · driver with the van |
| Hill Country 5 days | `journeys/nine-arch-bridge-train` (cover) · `hill-country/tea-baskets-up-the-path` · `table/spice-tasting-table` · your own Horton Plains / Ella frames from the gallery · vehicle + driver |

- The Winter Sun offer has no photos of your own yet for Sigiriya, Kandy, Yala or the South Coast beaches in the placed set. Pick them from the gallery, or shoot them this season.
- The South Coast Surf offer has no placed photos of your own for the surf coast or the parks either. Don't use the East Coast surf frames (`whisky-point-lineup.jpg`, `surf-right-hander.jpg`) for it: they show Arugam Bay, not the south. A photo of the van with boards inside is the strongest cover for this offer.
- **Video:** the homepage hero films (`islandroute-hero-*.mp4` in Supabase storage, see `lib/media/hero.ts`) can be used if they are your own footage. If Moverii wants a YouTube or Vimeo link, upload one there first. Keep it 30–90 seconds: road, driver, a stop or two, the van loading boards.

---

## Using the fill helper (`scripts/moverii-fill.mjs`)

The helper types the text above into Moverii's form fields. It never logs in, never touches password fields, and **never clicks Save, Submit or Publish**. You review each section and click those yourself.

1. **First run: log in yourself.**
   ```
   node scripts/moverii-fill.mjs --scan
   ```
   - A Chrome window opens on provider.moverii.de, using its own profile in `.moverii-profile/` (gitignored).
   - Log in by hand and open the offer section you want, e.g. General.
   - Press Enter in the terminal. The script lists every visible field's label, name and type, and saves the list to `.moverii-scan.json`. It changes nothing.
2. **Map the labels.**
   - Copy `scripts/moverii-offer.example.json` to `moverii-offer.json` (gitignored).
   - Set each field's `label` to the label the scan reported.
   - Paste the values from this file.
3. **Fill one section at a time.**
   ```
   node scripts/moverii-fill.mjs --config=moverii-offer.json --section=general
   ```
   - Open that section in the browser, then press Enter. The script fills every field it can match, outlines the filled ones in green, and reports any fields it couldn't find.
   - Review the section, fix anything, and click Save yourself.
   - To move on, open the next section in Moverii and type its name at the prompt. The example has `general`, `itinerary`, `dates`, `accommodation`, `prices` and `host` for Offer 1, plus `surf-general`, `surf-itinerary`, `surf-dates` and `surf-prices` for Offer 2. Accommodation and host are the same for both. Type `q` to finish. The script asks before it closes the browser.
   - Add `--dry-run` to outline what would be filled (dashed orange) without typing anything.
   - **Prices aren't in the config.** Type them by hand once you've confirmed the commission and currency.
   - If a label matches several fields (e.g. one "Day title" per day), add `"nth": 0`, `1`, … or use the `selector` from the scan.
4. **To use your own Chrome** (already logged in) instead of the separate profile:
   - Start Chrome with `--remote-debugging-port=9222` and a separate `--user-data-dir`.
   - Pass `--cdp=http://127.0.0.1:9222` to the script.

---

## Appendix: Save for May–September (East Coast Season)

> **Don't list this now.** From December to April the East Coast is off-season and the demand is on the South & West Coast (Offer 2 covers it). Publish this offer in late April for the May–September season, and pause or end-date Offer 2 then: the south-west is in monsoon from May.

### Surf & Soul, East Coast, 8 days (Arugam Bay season)


#### General
- **Title:** `Arugam Bay Surf Week: Private Driver & Board-Friendly Van, Sri Lanka`
- **Tagline:** `Dawn patrol to the best break each day, safari on the flat days`
- **Category / activity:** Surf · Nature & wildlife · Beach
- **Duration:** 8 days / 7 nights
- **Group:** Private. 1–8 guests
- **Surf level:** All levels. We drive you; lessons and board hire are booked locally (see Extras).

**Description:**
> Arugam Bay's season, done properly. Your own driver and a board-friendly vehicle for the whole week, so every morning you surf the break that's working: Main Point, Whisky Point, Peanut Farm or Elephant Rock. No tuk-tuk haggling, no boards on the roof in the rain.
>
> On flat or rest days: a safari in Kumana National Park, or a mangrove boat on Pottuvil Lagoon. Airport transfers on day one and day eight are included. One price per vehicle, not per person, with fuel, parking and the driver's food and lodging included.

**Highlights:**
```
Board-friendly vehicle and driver all week
Dawn transfers to the day's best break
Main Point, Whisky Point, Peanut Farm and Elephant Rock
Kumana National Park safari on a rest day
Pottuvil Lagoon mangrove boat trip
Airport pickup and drop-off included
```

**Itinerary:**

| Day | Title | Text |
|---|---|---|
| 1 | Airport → Arugam Bay | Met at arrivals at Colombo Airport and driven across the island to the east coast, with stops for food and a stretch on the way. |
| 2–6 | Surf days | Each morning your driver takes you to the break that suits the swell and your level, and brings you back for breakfast. Afternoons are free, or a second session. |
| 4 or 5 | Rest day: Kumana or the lagoon | Swap one surf day for a safari in Kumana National Park or a mangrove boat on Pottuvil Lagoon (jeep and boat fees not included). |
| 7 | Last surf, slow evening | One last dawn session, then the day at your own pace. |
| 8 | Arugam Bay → Airport | Back across the island to the airport, or on to the hill country if you're travelling further. |

#### Travel dates
- **Season:** **1 May – 30 September** (East Coast surf season; the south-west is in monsoon then).
- **Arrival day:** any day of the week.
- **Lead time:** your decision (7 days suggested).

#### Prices & Extras

Guests with boards need the **KDH Van**, whatever the group size. It carries boards inside. Without boards, use the standard tiers.

| Guests | Vehicle | Vehicle total (net, 8 days) | Net / person | List @15% (example) | List @20% (example) |
|---|---|---|---|---|---|
| 1 | KDH Van (boards) | US$960 | US$960.00 | US$1,130 | US$1,200 |
| 2 | KDH Van (boards) | US$960 | US$480.00 | US$565 | US$600 |
| 2 | Sedan (no boards) | US$680 | US$340.00 | US$400 | US$425 |
| 4 | KDH Van (boards) | US$960 | US$240.00 | US$283 | US$300 |
| 4 | SUV / Mini Van (no boards) | US$760 | US$190.00 | US$224 | US$238 |
| 6 | KDH Van | US$960 | US$160.00 | US$189 | US$200 |
| 8 | KDH Van | US$960 | US$120.00 | US$142 | US$150 |

**"From" price:** 2 guests in the KDH van. Board-carrying is the reason guests book this offer.

- **Included:** private vehicle and driver for 8 days, airport transfers both ways, all fuel and parking, the driver's meals and lodging, daily surf-spot transfers, and a flexible schedule built around the swell.
- **Not included:** hotels or surf camp, surf lessons, board hire, the Kumana jeep and park entry, the lagoon boat, meals, tips.
- **Extras (on request):** surf-camp or guesthouse booking, a Kumana safari jeep, a lagoon boat trip, extra days at the day rate.

#### Video & Images

| Offer | Suggested images, in order (the cover first) |
|---|---|
| Surf & Soul 8 days | `whisky-point-lineup.jpg` (cover) · `surf-right-hander.jpg` · `arugam-bay.jpg` · `elephant-rock.jpg` · `pottuvil-lagoon-paddleboards.jpg` · `lagoon-elephant.jpg` · `lagoon-mangrove-boat.jpg` · `arugam-bay-beach-evening.jpg` · van with boards inside |

#### Fill-helper config

Not in `scripts/moverii-offer.example.json`. When you list it, add `east-*` sections to your `moverii-offer.json`, following the pattern of the `surf-*` ones.

# GetYourGuide products: South Coast peak season (December–April)

Three private day tours for the GetYourGuide Supplier Portal (`supplier.getyourguide.com`). Each is built as a sightseeing experience with stops, not a car-and-driver hire, because GetYourGuide doesn't accept point-to-point taxi listings as activities.

The paste-ready text in this file is the same text as `scripts/gyg-product.example.json`, so you can paste it by hand or fill it with `scripts/gyg-fill.mjs` (see [Fill helper](#fill-helper)).

> **Check these before you publish**
> - **Field names and categories are best guesses.** I couldn't see inside the Supplier Portal. Run `node scripts/gyg-fill.mjs --scan` on each step and match the labels, and pick the nearest category the portal actually offers.
> - **Photos are the gap.** No photo in `public/photography/` (or `photo-candidates/`) is your own photo of these places. See [Photos](#photos): you need to shoot or find 4–6 of your own per product before you list.
> - **Fees aren't in your day rate.** Jeeps, park and site tickets, the boat and the hatchery are listed as exclusions, paid on the day. To sell an all-in price instead (it converts better), add your own current costs; see [Pricing](#pricing). I haven't put fee amounts here because I can't confirm them.
> - **Long days.** Product 1 is about 13–14 hours from Mirissa. Product 3 is about 13–14 hours from Colombo and isn't sold from the South Coast (16–17 hours). Your day rate assumes an ordinary day, so decide whether these need a long-day supplement.
> - **Driver, not guide.** The listings say "English-speaking driver". Only call them a guide if they hold an SLTDA chauffeur-guide licence.
> - **No contact details** anywhere in a listing: no phone, WhatsApp, email or website. Talk to guests through GetYourGuide messages.
> - **Price parity.** GetYourGuide prices include the commission, so they sit above the per-vehicle rates on islandroutesrilanka.com. Check your supplier agreement for a parity clause before you go live.
> - **Animal welfare.** Use a conservation-led turtle hatchery: no handling, no hatchlings or adult turtles kept in tanks for display. Check GetYourGuide's animal welfare policy, and change the hatchery wording if your partner works differently.

**For every product**
- **Language:** English (driver)
- **Cancellation:** free cancellation up to 24 hours before (GetYourGuide's standard, and it converts best)
- **Group:** private, your party only
- **Season:** December–April. The South Coast is dry and Udawalawe is open. Sigiriya works year-round.
- **Booking cut-off:** 24 hours ahead (48 hours over Christmas and New Year, when jeeps fill up)

---

## Product 1: Udawalawe Safari & Ella, from Galle / Weligama / Mirissa

- **Category to pick:** Tour → Day trip (or "Multi-activity / Nature & wildlife" if that's offered). Tags: Safari, Wildlife, Nature, Private tour.
- **Options:** "Return to your beach hotel" and "One-way, drop-off in Ella". Same price; see [Pricing](#pricing).
- **Duration:** 13–14 hours return from Mirissa (Galle and Unawatuna add about an hour each way). About 10 hours on the one-way option to Ella.
- **Title** (56 characters):
  ```
  From Galle/Mirissa: Udawalawe Safari & Ella Private Tour
  ```
- **Short description:**
  ```
  Leave the beach before dawn for a private jeep safari among Udawalawe's wild elephants, then climb into Ella's tea hills for the Nine Arch Bridge. Hotel pickup included.
  ```
- **Full description:**
  ```
  Swap the beach for the wild and the hills in one big day, with your own air-conditioned car and English-speaking driver. We collect you from your hotel on the South Coast before dawn and head inland to Udawalawe National Park, where open grassland beneath the hills makes it one of the best places in Sri Lanka to watch wild elephants: family herds, bathing calves and lone bulls, plus water buffalo, crocodiles, peacocks and eagles.

  After a three-hour morning game drive in a private safari jeep, stop at the Elephant Transit Home if the timing suits. This government-run centre raises orphaned calves for release back into the wild, and you watch feeding time from a viewing platform, with no contact with the animals.

  Then the road climbs past Rawana Falls into the cool tea country of Ella. Walk through the tea to the Nine Arch Bridge, the colonial-era stone viaduct where trains cross the jungle valley, with time for lunch in the village before the drive back to the coast. It is a long day, about 13 to 14 hours from Mirissa, so it suits travellers who want both the safari and the hills without changing hotels. Prefer to stay in the hills? Choose the one-way option and end the day at your hotel in Ella.
  ```
- **Highlights:**
  ```
  Spot wild elephant herds on a private jeep safari in Udawalawe
  Watch orphaned calves at feeding time at the Elephant Transit Home
  Walk through tea country to Ella's Nine Arch Bridge
  Stop at Rawana Falls on the winding road into the hills
  Travel in your own air-conditioned car with an English-speaking driver
  ```
- **Included:**
  ```
  Hotel pickup and drop-off on the South Coast (Galle to Hiriketiya)
  Private air-conditioned vehicle with English-speaking driver
  Fuel, highway tolls and parking
  Bottled water
  ```
- **Not included:**
  ```
  Private safari jeep and Udawalawe National Park entry fees (arranged by your driver, paid on the day)
  Elephant Transit Home entry fee
  Breakfast, lunch and drinks
  Tips (optional)
  ```
- **Meeting / pickup:** Pickup included. Mark the area from Galle to Hiriketiya on the pickup map.
  ```
  Pickup from your hotel or villa on the South Coast: Galle, Unawatuna, Habaraduwa, Ahangama, Midigama, Weligama, Mirissa or Hiriketiya. Pickup is about 4:30 to 5:00 am from Mirissa; Galle and Unawatuna are about an hour earlier, Hiriketiya about half an hour later. Your driver confirms the exact time through GetYourGuide messages the day before. On the one-way option, you are dropped at your hotel in Ella.
  ```
- **Not suitable for:** pregnant women, people with back problems (bumpy jeep tracks), babies under 1 year
- **Important information:** bring sun protection, a hat and binoculars if you have them. The safari jeep is open-sided, so it's dusty. Trains on the Nine Arch Bridge often run late, so your driver times the visit to a scheduled crossing where possible but can't promise one. The Elephant Transit Home stop depends on feeding times on the day.
- **Keywords** (15): Udawalawe safari, Udawalawe National Park, elephant safari Sri Lanka, Ella day trip, Nine Arch Bridge, Mirissa day trip, Galle day trip, Weligama, private jeep safari, Elephant Transit Home, Sri Lanka private driver, Ella tour from Mirissa, wildlife safari, tea country, Rawana Falls

**Itinerary** (drive times from Mirissa):

| # | Stop | Type | Duration | Admission | Description |
|---|---|---|---|---|---|
| 0 | Pickup at your hotel → drive about 2–2½ h | Pickup | — | — | — |
| 1 | Udawalawe National Park | Guided tour (safari) | 3 h | Not included | A three-hour morning game drive in a private safari jeep with a tracker-driver: elephant herds, water buffalo, crocodiles and birds of prey. |
| 2 | Elephant Transit Home | Sightseeing (optional) | 30 min | Not included | Watch orphaned elephant calves at feeding time from the viewing platform, if your timing matches a feeding session. Optional. |
| 3 | drive about 2–2½ h → Rawana Falls | Photo stop | 15 min | Free | A short photo stop at the roadside waterfall on the climb into Ella. |
| 4 | Ella | Free time (lunch) | 1 h | — | Free time for lunch in the village, at a café with views over Ella Gap. |
| 5 | Nine Arch Bridge | Sightseeing (walk) | 1 h | Free | Walk through the tea to the stone viaduct and wait for a train to cross, if one is due. |
| 6 | drive about 3–3½ h → drop-off at your hotel (one-way: your Ella hotel) | Drop-off | — | — | — |

---

## Product 2: Galle Fort, Sea Turtle Hatchery & Madu River

- **Category to pick:** Tour → Day trip (or "Sightseeing tour"). Tags: Culture, History, Boat tour, Nature, Private tour.
- **Duration:** 9–10 hours from Mirissa, about 8 hours from Galle or Unawatuna.
- **Title** (57 characters):
  ```
  Galle Fort, Turtle Hatchery & Madu River Private Day Tour
  ```
- **Short description:**
  ```
  The South Coast's best in one easy day: Galle Fort's ramparts, a turtle conservation hatchery and a boat ride through the Madu River mangroves, with your own driver.
  ```
- **Full description:**
  ```
  An easy, varied day along the south-west coast, with your own air-conditioned car and English-speaking driver, starting at your hotel between Galle and Mirissa.

  Stop first for the stilt fishermen at Koggala, then walk the 17th-century ramparts of Galle Fort, a UNESCO World Heritage Site: whitewashed churches, the lighthouse, Dutch-era streets of cafés and craft shops, and the Indian Ocean breaking below the walls. Your driver drops you at the gate and you explore at your own pace.

  After lunch, head up the coast to a turtle conservation hatchery near Kosgoda, where eggs from nearby beaches are reburied in a protected sand nursery and the hatchlings are released to the sea. Then take a boat onto the Madu River, a wetland of mangrove tunnels and small islands. Look out for monitor lizards, kingfishers and water birds, and stop on Cinnamon Island to see the spice peeled by hand. Add a traditional mask workshop in Ambalangoda on the way if you like. You are back at your hotel in the early evening.
  ```
- **Highlights:**
  ```
  Walk the ramparts of Galle Fort, a UNESCO World Heritage Site
  Visit a turtle conservation hatchery near Kosgoda
  Cruise the mangrove tunnels of the Madu River by boat
  Watch cinnamon being peeled by hand on a river island
  Stop for photos of the stilt fishermen at Koggala
  ```
- **Included:**
  ```
  Hotel pickup and drop-off on the South Coast (Galle to Mirissa)
  Private air-conditioned vehicle with English-speaking driver
  Fuel, highway tolls and parking
  Bottled water
  ```
- **Not included:**
  ```
  Madu River boat ride (arranged by your driver, paid on the day)
  Turtle hatchery entry fee or donation
  Lunch and drinks
  Tips, including for the stilt fishermen (optional)
  ```
- **Meeting / pickup:** Pickup included. Mark the area from Galle to Mirissa on the pickup map.
  ```
  Pickup from your hotel or villa between Galle and Mirissa: Galle, Unawatuna, Habaraduwa, Koggala, Ahangama, Midigama, Weligama or Mirissa. Pickup is about 8:00 am from Mirissa and later the closer you are to Galle. Your driver confirms the exact time through GetYourGuide messages the day before.
  ```
- **Not suitable for:** wheelchair users (boat boarding and fort ramparts)
- **Important information:** wear light clothes and bring sun protection. Cover your shoulders and knees if you go into the churches or temples in the fort. Wear the life jacket on the boat.
- **Keywords** (14): Galle Fort tour, Galle day trip, Madu River boat safari, Madu Ganga, turtle hatchery Sri Lanka, Kosgoda turtles, Mirissa day trip, Unawatuna, Weligama, stilt fishermen, Ambalangoda masks, South Coast tour Sri Lanka, private driver Sri Lanka, Hikkaduwa

**Itinerary** (drive times from Mirissa):

| # | Stop | Type | Duration | Admission | Description |
|---|---|---|---|---|---|
| 0 | Pickup at your hotel → drive about 30 min | Pickup | — | — | — |
| 1 | Koggala stilt fishermen | Photo stop | 15 min | Free (tip for photos) | A photo stop at the fishermen's poles in the surf. They ask a small tip if you photograph them up close. |
| 2 | drive about 20 min → Galle Fort | Sightseeing (self-guided walk) | 2 h | Free | Explore the ramparts, the lighthouse and the Dutch-era streets at your own pace. |
| 3 | Lunch | Free time | 1 h | — | Free time for lunch in Galle Fort or on the coast road. |
| 4 | drive about 45 min → Ambalangoda mask workshop | Sightseeing (optional) | 30 min | Free | See traditional masks carved and painted by hand. Optional. |
| 5 | drive about 15 min → Madu River | Boat tour | 1½ h | Not included | A boat ride through mangrove tunnels and past river islands, with a stop on Cinnamon Island. |
| 6 | drive about 15 min → Kosgoda turtle hatchery | Sightseeing | 45 min | Not included | Learn how a conservation hatchery protects sea turtle eggs and releases the hatchlings. |
| 7 | drive about 1½–2 h → drop-off at your hotel | Drop-off | — | — | — |

**Pick the hatchery before you list.** The description assumes a conservation hatchery that reburies eggs and releases the hatchlings. If yours keeps turtles in tanks or lets guests handle them, choose another one: it's an animal-welfare problem on GetYourGuide and with guests.

---

## Product 3: Sigiriya Lion Rock & Dambulla Cave Temple, from Colombo

- **Category to pick:** Tour → Day trip (or "Cultural tour"). Tags: Culture, History, UNESCO, Hiking, Private tour.
- **Duration:** 13–14 hours from Colombo, a little less from Negombo.
- **Why not "from the South Coast" too?** From Galle or Mirissa it's 5–6 hours each way, a 16–17 hour day. That earns bad reviews, so it's left out of the title and the pickup area. Sell South Coast guests a 2-day trip with a night in Sigiriya instead, quoted on request. If you list it anyway, make it a separate option priced at about 1½–2 day rates.
- **Title** (55 characters):
  ```
  From Colombo: Sigiriya Rock & Dambulla Private Day Trip
  ```
- **Short description:**
  ```
  Climb Sigiriya, the 5th-century Lion Rock fortress, and explore the painted cave temples of Dambulla on a private day trip from Colombo or Negombo.
  ```
- **Full description:**
  ```
  See the two great sights of Sri Lanka's Cultural Triangle in one day, with your own air-conditioned car and English-speaking driver. We collect you early from your hotel in Colombo or Negombo and drive north on the expressway, with a stop for breakfast on the way.

  Climb Sigiriya, the 5th-century rock fortress of King Kashyapa, rising nearly 200 metres out of the jungle. Pass the water gardens, the mirror wall and the cloud-maiden frescoes, then step between the giant lion's paws for the final climb to the palace ruins on the summit, with views across the plains to the hills. Allow two and a half to three hours, at your own pace.

  After lunch, visit the Dambulla Cave Temple, a UNESCO World Heritage Site where five caves beneath a granite outcrop hold more than 150 Buddha statues, with paintings covering the walls and ceilings. Then sit back for the drive home. It is a long day, about 13 to 14 hours, and the early start beats the midday heat and the crowds at the rock.
  ```
- **Highlights:**
  ```
  Climb Sigiriya Lion Rock, a 5th-century fortress and UNESCO site
  See the cloud-maiden frescoes and the giant lion's paws
  Explore the painted cave temples of Dambulla
  Take in views over the jungle from the summit palace ruins
  Beat the heat and the crowds with an early start and your own driver
  ```
- **Included:**
  ```
  Hotel pickup and drop-off in Colombo or Negombo
  Private air-conditioned vehicle with English-speaking driver
  Fuel, highway tolls and parking
  Bottled water
  ```
- **Not included:**
  ```
  Sigiriya Rock Fortress entrance ticket
  Dambulla Cave Temple entrance ticket
  Local site guide (optional, hired at the entrance)
  Breakfast, lunch and drinks
  Tips (optional)
  ```
- **Meeting / pickup:** Pickup included. Mark Colombo, Negombo and the airport area on the pickup map.
  ```
  Pickup from your hotel in Colombo, Negombo or near Colombo Airport (CMB). Departure is about 5:00 am, so you reach Sigiriya before the midday heat. Your driver confirms the exact time through GetYourGuide messages the day before.
  ```
- **Not suitable for:** people with mobility problems, a fear of heights or heart problems (Sigiriya is about 1,200 steps, some on exposed metal stairs); wheelchair users
- **Important information:** cover your shoulders and knees at Dambulla, and take off your shoes and hat in the caves. Bring water, sun protection and good shoes for the climb. Wasps sometimes close the upper stairs at Sigiriya for a short time.
- **Keywords** (15): Sigiriya day trip, Sigiriya from Colombo, Lion Rock, Sigiriya Rock Fortress, Dambulla Cave Temple, Cultural Triangle tour, Sigiriya and Dambulla, Negombo day trip, Colombo day trip, private driver Sri Lanka, UNESCO Sri Lanka, Sigiriya private tour, ancient city Sri Lanka, Dambulla, day trip from Colombo

**Itinerary** (drive times from Colombo):

| # | Stop | Type | Duration | Admission | Description |
|---|---|---|---|---|---|
| 0 | Pickup at your hotel → drive about 2 h | Pickup | — | — | — |
| 1 | Breakfast stop | Free time | 30 min | — | A short stop for breakfast and coffee on the drive north. |
| 2 | drive about 2–2½ h → Sigiriya Rock Fortress | Sightseeing (self-guided climb) | 2½–3 h | Not included | Climb past the water gardens, the frescoes and the lion's paws to the palace ruins on the summit, at your own pace. |
| 3 | Lunch | Free time | 1 h | — | Free time for lunch near Sigiriya or Dambulla. |
| 4 | drive about 30 min → Dambulla Cave Temple | Sightseeing | 1½ h | Not included | Five painted cave shrines beneath a granite outcrop, with more than 150 Buddha statues. |
| 5 | drive about 3½–4 h → drop-off at your hotel | Drop-off | — | — | — |

---

## Pricing

Your net is the per-vehicle day rate from `lib/pricing.ts` (fuel, tolls, parking and the driver's costs included). The list price grosses it up for GetYourGuide's commission: **list = net ÷ (1 − commission)**, rounded up to the dollar. GetYourGuide commission is usually 25–30%; use the rate in your supplier agreement.

The same three options work for all three products. Set each as **price per group** (private) if the portal offers it:

| Option | Guests | Net (your day rate) | List @ 25% | List @ 30% | Per person, full vehicle @ 30% |
|---|---|---|---|---|---|
| Private tour, Sedan Car | 1–3 guests | US$85 | US$114 | US$122 | US$40.67 (3 guests) |
| Private tour, SUV / Mini Van | 1–5 guests | US$95 | US$127 | US$136 | US$27.20 (5 guests) |
| Private tour, KDH High-Roof Van | 1–8 guests | US$120 | US$160 | US$172 | US$21.50 (8 guests) |

**If the portal only offers per-person pricing**, use tiered prices per person at 30% commission:

| Option | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| Sedan Car | US$122 | US$61 | US$41 | – | – | – | – | – |
| SUV / Mini Van | US$136 | US$68 | US$46 | US$34 | US$28 | – | – | – |
| KDH High-Roof Van | US$172 | US$86 | US$58 | US$43 | US$35 | US$29 | US$25 | US$22 |

Columns are the number of guests; each cell is the price per person. Rounding up means the total can be a dollar or two above the group price.

**All-in option (recommended once you know your costs).** Guests on GetYourGuide prefer one price with nothing to pay on the day. For an all-in option, add your current per-group costs to the net, then gross up:

- Product 1: day rate + safari jeep + Udawalawe park entry for the group
- Product 2: day rate + Madu River boat + hatchery fee or donation
- Product 3: day rate + Sigiriya and Dambulla tickets per person (these are per person, so price this option per person)

Example at 30%: (US$120 + your jeep and park costs) ÷ 0.70. Move the matching lines from "Not included" to "Included" for that option.

**Long days.** Product 1 return and Product 3 run 13–14 hours. The table uses one ordinary day rate. If your drivers' long days cost more, add a supplement to the net before grossing up.

---

## Photos

GetYourGuide wants **landscape photos at least 1280 × 960 px (2048 × 1536 is better), ideally 4:3, in colour, with no watermarks, logos or text**. The first photo matters most. You also need to own the rights, so stock photos can't be used.

**What I found in your local folders: none of them qualify for these three products.**

- **`public/photography/`** has 20 photos, all big enough, but:
  - The 8 that show these places are Unsplash stock. Don't upload them: `galle-fort-pedlar-street.jpg`, `sigiriya-rock.jpg`, `nine-arch-bridge-demodara.jpg`, `yala-leopard.jpg`, `mirissa-coconut-tree-hill.jpg`, `hill-country-train.jpg`, `kandy-tooth-relic-temple.jpg`, `colombo-lotus-tower.jpg`.
  - The other 12 are your own, but they're East Coast frames (Arugam Bay, Elephant Rock, Whisky Point, Pottuvil Lagoon). Don't relabel the lagoon, elephant or mangrove-boat frames as Udawalawe or the Madu River: GetYourGuide checks, and guests notice.
- **`photo-candidates/`** has stock and East Coast originals only.

**Your own photos that do fit** are in your Supabase storage, not the local folder (`lib/media/photography.ts`):

| Product | Photo | Size | Note |
|---|---|---|---|
| 3 | `heritage/dambulla-cave-temple-verandah` | 4160 × 3120 (4:3) | Good to use as is | — |
| 2 | `heritage/traditional-masks-wall` | 4032 × 2268 | Only for the optional Ambalangoda stop; the workshop isn't identified. Crop to 4:3 | — |

**What to shoot this season** (landscape, 4:3, people enjoying it in the frame where you can):

| Product | Cover (first photo) | Then |
|---|---|---|
| 1 | Elephant herd from the jeep at Udawalawe | guests in the open jeep · calves at the Transit Home (from the platform) · Nine Arch Bridge with a train · Ella tea country · your car on the road | — |
| 2 | Galle Fort ramparts and lighthouse | Madu River mangrove tunnel from the boat · Cinnamon Island peeling · hatchery release or the sand nursery (no handling) · Koggala stilt fishermen · Pedlar Street | — |
| 3 | Sigiriya rock from the water gardens | the lion's paws · the spiral stairs up to the frescoes (photos of the frescoes themselves are usually not allowed) · summit view · Dambulla caves · the Dambulla verandah photo above | — |

Until you have them, the GetYourGuide AI Content Creator in the portal can help with copy, but it can't solve photos. Hold the listing until each product has at least 4.

---

## Fill helper

`scripts/gyg-fill.mjs` types the copy above into the GetYourGuide product form and stops. You log in, add rows, set pickers and prices, review, and click Save or Submit yourself.

1. Copy the config: `cp scripts/gyg-product.example.json gyg-product.json` (gitignored).
2. Start the browser and log in by hand:
   - **Your own Chrome:** close Chrome, start it with `chrome.exe --remote-debugging-port=9222`, log in to the Supplier Portal, then add `--cdp=http://127.0.0.1:9222` to the commands below.
   - **Or a separate window:** run the command without `--cdp`. A Chrome window opens with its own profile (`.gyg-profile/`, gitignored); log in there once and it remembers you.
3. Open a step of the product form and scan it: `node scripts/gyg-fill.mjs --scan`. It lists every field's label and selector and saves them to `.gyg-scan.json`. Fix the labels in `gyg-product.json` to match.
4. Fill a section: `node scripts/gyg-fill.mjs --config=gyg-product.json --section=p1-basics`. Add `--dry-run` first to see which fields it finds, outlined in orange. Then type the next section's name at the prompt (`p1-highlights`, `p1-inclusions`, `p1-pickup`, `p1-itinerary` …).
5. For list sections, click "Add" until there are enough empty rows first; the script never clicks.

**It never** logs in, touches password, bank, card, tax or ID fields, clicks any button, presses Enter, or acts on any site except `supplier.getyourguide.com`. It never saves or submits.

Sources for the GetYourGuide guidelines used here:
- https://www.getyourguide.supply/articles/10-steps-to-optimize-your-product-listings-on-getyourguide
- https://getyourguide.supply/articles/your-first-photo-can-make-or-break-your-bookings
- https://getyourguide.supply/articles/the-essential-guide-to-activity-standards-and-approval-on-getyourguide
- https://getyourguide.supply/articles/create-quality-listings-in-less-time-with-the-ai-content-creator

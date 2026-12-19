/**
 * The practical half of every destination guide: how you get there, how long
 * the drives take, and what sits close by. Keyed by destination slug.
 *
 * This lives in code, not in Supabase, on purpose. The `destinations` table
 * holds the editorial copy (headline, description, highlights), which the
 * owner edits in admin. The figures here are operational: they have to agree
 * with the itineraries we actually sell, so each one names the file it comes
 * from in `source`. When a drive time changes in lib/itineraries.ts or
 * lib/transfer-routes.ts, change it here too.
 *
 * HONESTY RULES
 *  · No figure appears here that is not already stated elsewhere in the repo.
 *    A place with no sourced drive time gets no drive-time row. It does not
 *    get an estimate.
 *  · `nearby[].slug` is a candidate link. The page links it only when that
 *    slug is a published guide (headline filled in the live table), so a
 *    place that is still "in progress" renders as plain text, not a 404.
 *  · No coordinates. The map's pins are drawing positions, not latitude and
 *    longitude, and inventing geo for JSON-LD would be worse than leaving it
 *    out.
 *  · `unconfirmed` records anything the owner should check. It is never
 *    rendered.
 */

import { siteUrl } from "./site";

export type DriveTime = {
  /** "Airport → Galle". Written the way a guest would ask it. */
  route: string;
  /** "About 2 – 2½ hours". Copied, not rounded, from the source. */
  time: string;
  /** Where the figure comes from in the repo. Not rendered. */
  source: string;
};

export type NearbyPlace = {
  name: string;
  /** Linked only if this slug is a published guide. */
  slug?: string;
  note: string;
};

export type DestinationGuide = {
  gettingThere: string;
  driveTimes: DriveTime[];
  nearby: NearbyPlace[];
  /** Items for the owner to confirm. Never rendered. */
  unconfirmed?: string[];
};

/* Shared rows, so one itinerary figure is typed once. */
const AIRPORT_SIGIRIYA: DriveTime = {
  route: "Airport → Sigiriya",
  time: "About 3½ – 4 hours",
  source: "lib/itineraries.ts winterSunItinerary day 1",
};
const SIGIRIYA_DAMBULLA: DriveTime = {
  route: "Sigiriya ↔ Dambulla",
  time: "A short hop",
  source: "lib/itineraries.ts winterSunItinerary day 2 (\"Short hops\")",
};
const SIGIRIYA_POLONNARUWA: DriveTime = {
  route: "Sigiriya base → Polonnaruwa",
  time: "About 1 hour each way",
  source: "lib/itineraries.ts grand explorer, Polonnaruwa day",
};
const SIGIRIYA_KANDY: DriveTime = {
  route: "Sigiriya → Kandy",
  time: "About 2½ – 3 hours",
  source: "lib/itineraries.ts grand explorer, Sigiriya → Kandy",
};
const KANDY_NUWARA_ELIYA: DriveTime = {
  route: "Kandy → Nuwara Eliya",
  time: "About 3 hours",
  source: "lib/itineraries.ts grand explorer, Kandy → Nuwara Eliya",
};
const NUWARA_ELIYA_ELLA: DriveTime = {
  route: "Nuwara Eliya → Ella",
  time: "The hill-country train, or about 2½ hours by road",
  source: "lib/itineraries.ts grand explorer, hill-country train day",
};
const ELLA_YALA: DriveTime = {
  route: "Ella → Yala",
  time: "About 2½ – 3 hours",
  source: "lib/itineraries.ts winterSunItinerary day 5",
};
const MIRISSA_YALA: DriveTime = {
  route: "Mirissa → Yala",
  time: "About 2½ – 3 hours",
  source: "lib/itineraries.ts south coast & safari, Mirissa → Yala",
};
const YALA_UDAWALAWE: DriveTime = {
  route: "Yala → Udawalawe",
  time: "About 2 hours",
  source: "lib/itineraries.ts south coast & safari, Yala → Udawalawe",
};
const UDAWALAWE_AIRPORT: DriveTime = {
  route: "Udawalawe → Airport",
  time: "About 4 – 4½ hours",
  source: "lib/itineraries.ts south coast & safari; lib/faqs.ts driveTimes",
};
const YALA_WELIGAMA: DriveTime = {
  route: "Yala → Weligama",
  time: "About 2½ – 3 hours after the morning game drive",
  source: "lib/itineraries.ts grand explorer, Yala safari → Weligama",
};
const GALLE_MIRISSA: DriveTime = {
  route: "Galle → Mirissa",
  time: "About 1 hour, with stops",
  source: "lib/itineraries.ts south coast & safari, Galle → Mirissa",
};
const GALLE_UNAWATUNA: DriveTime = {
  route: "Galle ↔ Unawatuna",
  time: "About 10 minutes",
  source: "lib/transfer-routes.ts Unawatuna note (\"Ten minutes past Galle\")",
};
const AIRPORT_NEGOMBO: DriveTime = {
  route: "Airport → Negombo",
  time: "About 20 minutes",
  source: "lib/journeys.ts Arrival → Negombo (×2); lib/region-places.ts Negombo note",
};
const NEGOMBO_TRINCOMALEE: DriveTime = {
  route: "Negombo → Trincomalee",
  time: "Roughly 5 hours, with a stop",
  source: "lib/journeys.ts salt-and-season-east-coast, day 2 (via Habarana)",
};
const TRINCOMALEE_PASIKUDA: DriveTime = {
  route: "Trincomalee → Pasikuda",
  time: "About 2 hours",
  source: "lib/journeys.ts salt-and-season-east-coast, → Pasikuda (\"Two hours south\")",
};
const HABARANA_POLONNARUWA: DriveTime = {
  route: "Habarana base → Polonnaruwa",
  time: "About 1 hour each way",
  source: "lib/destinations.ts polonnaruwa (\"from a Sigiriya or Habarana base, about an hour each way\")",
};
const ANURADHAPURA_AIRPORT: DriveTime = {
  route: "Anuradhapura → Airport",
  time: "About 4 hours",
  source: "lib/journeys.ts palmyra-and-pearl-northern-passage, last day (\"Four hours south-west\")",
};
const JAFFNA_ANURADHAPURA: DriveTime = {
  route: "Jaffna → Anuradhapura",
  time: "About 3½ hours, down the A9",
  source: "lib/journeys.ts palmyra-and-pearl-northern-passage (\"three and a half hours\")",
};
const TANGALLE_AIRPORT: DriveTime = {
  route: "Tangalle → Airport",
  time: "Roughly 4 hours, door to terminal",
  source: "lib/journeys.ts sun-kissed-horizons-southern-escape, last day",
};
const TISSA_YALA: DriveTime = {
  route: "Tissamaharama → Yala gate",
  time: "About 10 minutes",
  source: "lib/region-places.ts Tissamaharama note; lib/journeys.ts leopard-light (\"ten minutes from the Yala gate\")",
};
const TISSA_AIRPORT: DriveTime = {
  route: "Tissamaharama → Airport",
  time: "Around 5 hours",
  source: "lib/journeys.ts leopard-light-safari-journey, last day",
};
const AIRPORT_WILPATTU: DriveTime = {
  route: "Airport → Wilpattu",
  time: "Under 3 hours",
  source: "lib/journeys.ts leopard-light-safari-journey, day 1 (\"under three hours\")",
};
const DELFT_FERRY: DriveTime = {
  route: "Kurikadduwan jetty → Delft, by ferry",
  time: "About an hour",
  source: "lib/journeys.ts palmyra-and-pearl, Delft day; lib/region-places.ts Delft note",
};

/* Transfer table rows: door to door from arrivals, Katunayake + Southern expressways. */
const tr = (place: string, time: string): DriveTime => ({
  route: `Airport → ${place}`,
  time,
  source: "lib/transfer-routes.ts southCoastTransferRoutes",
});

export const destinationGuides: Record<string, DestinationGuide> = {
  /* ---------------------------- Cultural Triangle ------------------------- */
  sigiriya: {
    gettingThere:
      "Driven north from the airport into the Cultural Triangle. From one hotel here, Dambulla is a short hop, Polonnaruwa about an hour, and the Minneriya elephants an easy late-afternoon outing.",
    driveTimes: [AIRPORT_SIGIRIYA, SIGIRIYA_DAMBULLA, SIGIRIYA_POLONNARUWA, SIGIRIYA_KANDY],
    nearby: [
      { name: "Dambulla", slug: "dambulla", note: "Five painted cave temples, a short hop away." },
      { name: "Polonnaruwa", slug: "polonnaruwa", note: "The medieval capital, by bicycle." },
      { name: "Habarana", slug: "habarana", note: "A comfortable base, with the elephant parks inside an hour." },
    ],
  },
  dambulla: {
    gettingThere:
      "Dambulla is a short hop from Sigiriya, so most guests see both on the same day: the rock at opening, before the heat, and the caves later, when the light comes in low. From the airport, allow the drive north to the Sigiriya area.",
    driveTimes: [AIRPORT_SIGIRIYA, SIGIRIYA_DAMBULLA, SIGIRIYA_KANDY],
    nearby: [
      { name: "Sigiriya", slug: "sigiriya", note: "The fifth-century sky palace on its granite rock." },
      { name: "Polonnaruwa", slug: "polonnaruwa", note: "Audience halls, a man-made sea and Gal Vihara." },
      { name: "Habarana", slug: "habarana", note: "A crossroads village that makes a comfortable base." },
    ],
  },
  polonnaruwa: {
    gettingThere:
      "A day trip from a Sigiriya or Habarana base, about an hour each way, with an optional elephant safari at Minneriya or Kaudulla on the drive back. The ruins are compact enough to see by bicycle or on foot.",
    driveTimes: [SIGIRIYA_POLONNARUWA, AIRPORT_SIGIRIYA],
    nearby: [
      { name: "Sigiriya", slug: "sigiriya", note: "Climb it at opening, before the crowds." },
      { name: "Dambulla", slug: "dambulla", note: "The island's finest surviving temple murals." },
      { name: "Habarana", slug: "habarana", note: "Sigiriya, Polonnaruwa and the elephant parks inside an hour." },
    ],
  },

  /* ------------------------------ Hill Country ---------------------------- */
  kandy: {
    gettingThere:
      "Kandy sits between the Cultural Triangle and the tea country, so most routes pass through it: down from Sigiriya, then up into the hills toward Nuwara Eliya and the train to Ella.",
    driveTimes: [SIGIRIYA_KANDY, KANDY_NUWARA_ELIYA],
    nearby: [
      { name: "Sigiriya", slug: "sigiriya", note: "The Lion Rock, to the north." },
      { name: "Dambulla", slug: "dambulla", note: "Cave temples on the road north." },
      { name: "Nuwara Eliya", slug: "nuwara-eliya", note: "Ceylon tea's cool capital, up in the hills." },
    ],
  },
  "nuwara-eliya": {
    gettingThere:
      "Up from Kandy by road through the tea estates. Onward to Ella, take the hill-country train while your driver goes ahead by road with the luggage, or ride the whole way by car.",
    driveTimes: [KANDY_NUWARA_ELIYA, NUWARA_ELIYA_ELLA],
    nearby: [
      { name: "Horton Plains", slug: "horton-plains", note: "The walk to World's End. Be there before nine." },
      { name: "Haputale", slug: "haputale", note: "A ridge town above the southern plains." },
      { name: "Ella", slug: "ella", note: "The mountain village at the end of the train ride." },
    ],
    unconfirmed: [
      "\"your driver goes ahead by road with the luggage\": implied by the train-plus-car itineraries but not stated in the repo. Confirm, or I will cut the clause.",
    ],
  },
  ella: {
    gettingThere:
      "Most routes reach Ella on the hill-country train from the Nuwara Eliya side. Onward, the road drops through Ella Gap toward Yala or Udawalawe.",
    driveTimes: [NUWARA_ELIYA_ELLA, ELLA_YALA],
    nearby: [
      { name: "Haputale", slug: "haputale", note: "Lipton's Seat and the escarpment view." },
      { name: "Nuwara Eliya", slug: "nuwara-eliya", note: "Working tea estates at just under 1,900 metres." },
      { name: "Udawalawe", slug: "udawalawe", note: "Elephants in numbers, in any month." },
    ],
  },

  /* ------------------------------- South Coast ---------------------------- */
  galle: {
    gettingThere:
      "Expressway almost all the way from the airport. It is the shortest of the south-coast runs, and the one most often booked for a late-night landing.",
    driveTimes: [tr("Galle", "About 2 – 2½ hours"), GALLE_UNAWATUNA, GALLE_MIRISSA],
    nearby: [
      { name: "Unawatuna", slug: "unawatuna", note: "A sheltered bay ten minutes past the Fort." },
      { name: "Weligama", slug: "weligama", note: "The bay where most first surf lessons happen." },
      { name: "Mirissa", slug: "mirissa", note: "Blue whales within an hour of the harbour." },
    ],
    unconfirmed: [
      "Airport → Galle: the transfer table says 2–2½ h, the south-coast itinerary's first day says 2½–3 h. I used the transfer table (door to door).",
    ],
  },
  unawatuna: {
    gettingThere:
      "Ten minutes past Galle. Beachfront guesthouses sit down narrow lanes, so we confirm the drop-off point with your host before you land.",
    driveTimes: [tr("Unawatuna", "About 2¼ – 2½ hours"), GALLE_UNAWATUNA],
    nearby: [
      { name: "Galle", slug: "galle", note: "Ramparts to walk at sunset." },
      { name: "Weligama", slug: "weligama", note: "A long, shallow bay for learning to surf." },
      { name: "Mirissa", slug: "mirissa", note: "Whale-watching season and beach-bar evenings." },
    ],
  },
  weligama: {
    gettingThere:
      "Expressway most of the way from the airport. For surf trips, the high-roof tour van takes up to 8 guests with boards inside, and the breaks at Midigama and Hiriketiya are short hops along the coast.",
    driveTimes: [tr("Weligama", "About 2¾ – 3 hours"), YALA_WELIGAMA],
    nearby: [
      { name: "Mirissa", slug: "mirissa", note: "The next bay east, for the whale boats." },
      { name: "Unawatuna", slug: "unawatuna", note: "Calm enough to swim all season." },
      { name: "Tangalle", slug: "tangalle", note: "Where the south coast empties out." },
    ],
  },
  mirissa: {
    gettingThere:
      "Expressway most of the way from the airport, then the coast road for the last stretch.",
    driveTimes: [tr("Mirissa", "About 3 – 3¼ hours"), GALLE_MIRISSA, MIRISSA_YALA],
    nearby: [
      { name: "Weligama", slug: "weligama", note: "The surf bay just west." },
      { name: "Galle", slug: "galle", note: "The Dutch-walled Fort." },
      { name: "Tangalle", slug: "tangalle", note: "Coves, a wild beach and turtles at Rekawa." },
    ],
  },

  /* ------------------------------ The Wild South -------------------------- */
  yala: {
    gettingThere:
      "Reached from the hills by way of Ella, or along the coast from Mirissa, with Tissamaharama as the base for the park gate. The game drive is in a 4×4 jeep, which we can arrange, quoted per route.",
    driveTimes: [ELLA_YALA, MIRISSA_YALA, YALA_UDAWALAWE, YALA_WELIGAMA],
    nearby: [
      { name: "Tissamaharama", slug: "tissamaharama", note: "The safari town, ten minutes from the gate." },
      { name: "Bundala", slug: "bundala", note: "A RAMSAR wetland of lagoons and salt pans." },
      { name: "Udawalawe", slug: "udawalawe", note: "Elephants close to certain." },
    ],
  },
  udawalawe: {
    gettingThere:
      "A natural last stop before a flight: two hours from Yala, an afternoon game drive and the Elephant Transit Home feeding, then on to the airport or a Colombo or Negombo hotel. From Ella, the road comes down through Ella Gap and Wellawaya. We can arrange the 4×4 jeep for the park, quoted per route.",
    driveTimes: [YALA_UDAWALAWE, UDAWALAWE_AIRPORT],
    nearby: [
      { name: "Yala", slug: "yala", note: "Leopard country, two hours east." },
      { name: "Ella", slug: "ella", note: "The hill country, up through Ella Gap." },
      { name: "Tissamaharama", slug: "tissamaharama", note: "The Yala base, with a tank full of birds at dawn." },
    ],
  },

  /* ------------------------------- East Coast ----------------------------- */
  "arugam-bay": {
    gettingThere:
      "A long way from the airport, and worth it in season: inland through Wellawaya and onto the expressway, so most guests break the drive at Ella or Udawalawe. On our east-coast route it comes last, after Trincomalee, Pasikuda and Batticaloa.",
    driveTimes: [
      {
        route: "Arugam Bay → Airport",
        time: "About 6 – 7 hours",
        source: "lib/journeys.ts salt-and-season-east-coast, Arugam Bay → Airport",
      },
    ],
    nearby: [
      { name: "Batticaloa", slug: "batticaloa", note: "A lagoon city of bridges and Dutch fort walls." },
      { name: "Pasikuda", slug: "pasikuda", note: "A shallow, glass-flat bay for easy swimming." },
      { name: "Trincomalee", slug: "trincomalee", note: "A deep-water harbour and Pigeon Island's reef." },
    ],
  },

  /* -------------------------- West Coast & Colombo ------------------------ */
  colombo: {
    gettingThere:
      "Most journeys begin or end here. The airport is at Katunayake, north of the city, and Negombo is the quieter first-night alternative, about twenty minutes from the terminal.",
    driveTimes: [],
    nearby: [
      { name: "Negombo", slug: "negombo", note: "A Dutch canal and a beach of fishing boats." },
      { name: "Bentota", slug: "bentota", note: "Where the river meets the sea, and Bawa's Lunuganga." },
    ],
    unconfirmed: [
      "No airport → Colombo drive time exists anywhere in the repo, so none is shown. Send me the figure you quote and I will add it.",
    ],
  },
  negombo: {
    gettingThere:
      "The closest coast to the airport. You are met in the arrivals hall and driven about twenty minutes to the coast rather than two hours to a city, so a late landing costs you almost nothing in road time. It works as the first or last night of a longer route.",
    driveTimes: [
      AIRPORT_NEGOMBO,
      NEGOMBO_TRINCOMALEE,
    ],
    nearby: [
      { name: "Colombo", slug: "colombo", note: "Bazaars, temples and the island's best dining." },
      { name: "Kalpitiya", slug: "kalpitiya", note: "Kitesurfing and spinner dolphins up the coast." },
    ],
    unconfirmed: [
      "\"About 20 minutes\" from the airport is stated three times in our copy but is not in the measured transfer table. Confirm it is the figure you quote.",
      "\"rather than two hours to a city\" is from lib/journeys.ts. It reads as airport → Colombo at rush hour. Confirm, or I will cut the comparison.",
    ],
  },
  /* ----------------- Batches 2 and 3: the remaining sixteen ---------------- */

  /* Cultural Triangle */
  anuradhapura: {
    gettingThere:
      "Driven north from Negombo through coconut country, arriving for the great stupas in the afternoon and the Sri Maha Bodhi at dusk. Mihintale is an early climb the next morning before the road east to Habarana. On a northern route it is the last stop before the airport, coming south from Jaffna.",
    driveTimes: [JAFFNA_ANURADHAPURA, ANURADHAPURA_AIRPORT],
    nearby: [
      { name: "Mihintale", note: "Where Buddhism arrived in 247 BC. Climb it early." },
      { name: "Habarana", slug: "habarana", note: "The comfortable base for the rest of the Triangle." },
      { name: "Wilpattu", slug: "wilpattu", note: "The oldest and largest national park, to the west." },
    ],
    unconfirmed: [
      "bestTime \"Year-round · driest Jan–Sep\" is borrowed from the Sigiriya guide. The repo has no Anuradhapura-specific season.",
      "No airport → Anuradhapura or Negombo → Anuradhapura drive time is stated anywhere in the repo, so neither is shown.",
    ],
  },
  habarana: {
    gettingThere:
      "A crossroads village in the middle of the Triangle. Sigiriya, Polonnaruwa and the elephant parks all sit inside an hour, so a stay here turns each of them into an easy half-day, with an evening drive at Minneriya or Kaudulla when the herds gather.",
    driveTimes: [HABARANA_POLONNARUWA],
    nearby: [
      { name: "Sigiriya", slug: "sigiriya", note: "The Lion Rock, inside an hour." },
      { name: "Polonnaruwa", slug: "polonnaruwa", note: "The medieval capital, about an hour away." },
      { name: "Minneriya & Kaudulla", note: "The elephant parks, for an evening game drive." },
      { name: "Hurulu Eco Park", note: "Dry-zone elephant country on Habarana's doorstep." },
    ],
    unconfirmed: [
      "When the Minneriya herds gather: lib/journeys.ts (leopard-light) says July–September; lib/tours.ts minneriya-elephant-gathering says Aug–Oct. The guide copy names no months until you pick one.",
      "bestTime \"Year-round · driest Jan–Sep\" is borrowed from the Sigiriya guide.",
      "\"Inside an hour\" for Sigiriya and the parks is from the region-places note. Only Habarana → Polonnaruwa has its own sourced figure, so only that row is shown.",
    ],
  },

  /* Hill Country */
  "horton-plains": {
    gettingThere:
      "An early start from the Nuwara Eliya side, away before dawn to be at the gate when it opens. The loop past Baker's Falls to World's End takes about three unhurried hours on foot. Reach the edge before nine, before the mist closes in.",
    driveTimes: [],
    nearby: [
      { name: "Nuwara Eliya", slug: "nuwara-eliya", note: "The hill station most Horton Plains mornings start from." },
      { name: "Haputale", slug: "haputale", note: "Lipton's Seat and the escarpment view." },
      { name: "Ella", slug: "ella", note: "Further along the hills by train or road." },
    ],
    unconfirmed: [
      "World's End drop: lib/region-places.ts and lib/journeys.ts say \"some nine hundred metres\"; lib/tours.ts hill-country-tea-trails-5-days says \"kilometre-high cliff\". The guide uses nine hundred metres. Fix the tour line or confirm.",
      "Park gate opening time and entry fees are not in the repo, so neither is stated. Confirm the gate time if you want it on the page.",
      "No drive time from Nuwara Eliya (or anywhere) to the Horton Plains gate is in the repo, so no drive-time row is shown.",
    ],
  },
  haputale: {
    gettingThere:
      "West along the ridge from Nuwara Eliya after a tea-factory morning. From Haputale the train runs on to Ella along the escarpment while your driver takes the luggage by road and meets you at the station.",
    driveTimes: [],
    nearby: [
      { name: "Lipton's Seat", note: "The bench the tea baron surveyed his estates from." },
      { name: "Horton Plains", slug: "horton-plains", note: "The walk to World's End. Be there before nine." },
      { name: "Ella", slug: "ella", note: "The next stop down the line." },
      { name: "Nuwara Eliya", slug: "nuwara-eliya", note: "The hill station, back along the ridge." },
    ],
    unconfirmed: [
      "No Haputale drive time (from Nuwara Eliya, to Ella, or to the airport) is stated in the repo, so no drive-time row is shown.",
      "The live Haputale photo is AI-generated (gemini-generated-image-…webp). Consider replacing it with a real photograph; the seed uses the Commons image.",
    ],
  },

  /* South Coast */
  tangalle: {
    gettingThere:
      "East along the coast road past Mirissa, where the south coast finally empties out. It makes an unhurried last stop on a southern route: the airport is roughly four hours away, door to terminal.",
    driveTimes: [TANGALLE_AIRPORT],
    nearby: [
      { name: "Rekawa", note: "Green turtles coming ashore after dark, watched with the project's ranger." },
      { name: "Mulkirigala", note: "A rock temple inland, worth a morning." },
      { name: "Mirissa", slug: "mirissa", note: "Whales offshore in season, back along the coast." },
      { name: "Tissamaharama", slug: "tissamaharama", note: "The safari town for Yala, further east." },
    ],
  },

  /* West Coast & Colombo */
  bentota: {
    gettingThere:
      "Straight onto the southern expressway from the airport and out of the traffic within the hour, which makes Bentota an easy first night south. Galle is next, down the coast road.",
    driveTimes: [],
    nearby: [
      { name: "Lunuganga", note: "Geoffrey Bawa's country estate, a few minutes inland." },
      { name: "Madu Ganga", note: "A boat through the mangroves." },
      { name: "Galle", slug: "galle", note: "The Dutch fort, next along the coast road." },
      { name: "Colombo", slug: "colombo", note: "The capital, back up the coast." },
    ],
    unconfirmed: [
      "No airport → Bentota drive time is in the repo (it is not in the transfer table). \"Out of the traffic within the hour\" is about the expressway, not the whole drive, so no row is shown.",
      "Lunuganga \"a few minutes inland\" is from the region-places note. Opening hours and tour times for Lunuganga are not in the repo.",
    ],
  },
  kalpitiya: {
    gettingThere:
      "Up the north-west coast beyond Negombo, on a sand spit between the lagoon and the open ocean. Kite and dolphin days are planned around the wind and the sea, so your driver sets the timing on the day.",
    driveTimes: [],
    nearby: [
      { name: "Negombo", slug: "negombo", note: "The airport coast, back down the road south." },
      { name: "Wilpattu", slug: "wilpattu", note: "The oldest and largest national park." },
    ],
    unconfirmed: [
      "No drive time to Kalpitiya (from the airport, Negombo or Wilpattu) is stated in the repo, so no row is shown.",
      "No tour or journey currently visits Kalpitiya, so no tours are linked.",
      "Dolphin-boat and kite-school operators, seasons by month and prices are not in the repo; only the region-places note and season are used.",
    ],
  },

  /* The Wild South */
  tissamaharama: {
    gettingThere:
      "East along the coast from Mirissa to the safari town, ten minutes from the Yala gate. Stay here for the early game drives in Yala and an afternoon in Bundala's wetland. Heading home, the airport is around five hours.",
    driveTimes: [TISSA_YALA, MIRISSA_YALA, TISSA_AIRPORT],
    nearby: [
      { name: "Yala", slug: "yala", note: "Leopards in Block One, ten minutes from your bed." },
      { name: "Bundala", slug: "bundala", note: "A RAMSAR wetland of lagoons and salt pans." },
      { name: "Tangalle", slug: "tangalle", note: "Coves, a wild beach and turtles at Rekawa." },
      { name: "Udawalawe", slug: "udawalawe", note: "The elephant park, inland." },
    ],
    unconfirmed: [
      "bestTime \"Year-round · Yala best Feb–Jul\" leans on the Yala guide's \"Feb–Jul · park may close Sep–Oct\". The town itself has no season in the repo.",
      "The Mirissa → Yala row is the Yala figure; lib/itineraries.ts routes it through Tissamaharama.",
    ],
  },
  bundala: {
    gettingThere:
      "An afternoon from a Tissamaharama base, after a morning in Yala. It reads as quiet after Yala, until you start counting the birds.",
    driveTimes: [],
    nearby: [
      { name: "Tissamaharama", slug: "tissamaharama", note: "The safari town most Bundala afternoons start from." },
      { name: "Yala", slug: "yala", note: "The leopard park, for the morning drive." },
      { name: "Tangalle", slug: "tangalle", note: "The quiet end of the south coast." },
    ],
    unconfirmed: [
      "No drive time to Bundala is stated in the repo, so no row is shown.",
      "Park opening hours and entry fees are not in the repo.",
    ],
  },

  /* East Coast */
  trincomalee: {
    gettingThere:
      "Across the dry zone from Negombo via Habarana, roughly five hours with a stop. It is the east coast's season from May to September, when the south-west is under the monsoon. Pasikuda is about two hours south.",
    driveTimes: [AIRPORT_NEGOMBO, NEGOMBO_TRINCOMALEE, TRINCOMALEE_PASIKUDA],
    nearby: [
      { name: "Pigeon Island", note: "A reef a short boat ride off Nilaveli." },
      { name: "Koneswaram", note: "The temple on the cliff at Swami Rock." },
      { name: "Pasikuda", slug: "pasikuda", note: "A shallow, glass-flat bay for easy swimming." },
      { name: "Habarana", slug: "habarana", note: "The Triangle base, on the road from the west." },
    ],
    unconfirmed: [
      "Pigeon Island boat times, permits and fees are not in the repo.",
      "\"Blue whales pass offshore between May and August\" is from lib/journeys.ts salt-and-season. No whale-boat operator or success rate is stated.",
    ],
  },
  pasikuda: {
    gettingThere:
      "About two hours south of Trincomalee, down the east coast. Batticaloa's lagoon makes an easy day out from here.",
    driveTimes: [TRINCOMALEE_PASIKUDA],
    nearby: [
      { name: "Batticaloa", slug: "batticaloa", note: "A lagoon city of bridges and Dutch fort walls." },
      { name: "Trincomalee", slug: "trincomalee", note: "A deep-water harbour and Pigeon Island's reef." },
      { name: "Arugam Bay", slug: "arugam-bay", note: "The east coast's surf town, further south." },
    ],
  },
  batticaloa: {
    gettingThere:
      "An easy day out from the Pasikuda beaches. If you want to hear the singing fish under Kallady bridge, plan for a still full-moon night and a boat with the engine off.",
    driveTimes: [],
    nearby: [
      { name: "Pasikuda", slug: "pasikuda", note: "The shallow bay most Batticaloa days start from." },
      { name: "Arugam Bay", slug: "arugam-bay", note: "Surf, further south down the coast." },
      { name: "Trincomalee", slug: "trincomalee", note: "The harbour city, to the north." },
    ],
    unconfirmed: [
      "No drive time to Batticaloa is stated in the repo, so no row is shown.",
      "bestTime \"May–Sep\" is borrowed from the other east-coast guides; the repo gives Batticaloa no season of its own.",
      "The singing fish are \"said to\" hum, which is how the repo puts it. The copy keeps that hedge.",
    ],
  },

  /* The North */
  wilpattu: {
    gettingThere:
      "North-west from the airport along the Puttalam road, under three hours, so it can be the first night of a trip. Go in at opening with a packed breakfast for a full day among the villus.",
    driveTimes: [AIRPORT_WILPATTU],
    nearby: [
      { name: "Mannar", slug: "mannar", note: "Baobabs, a sea fort and flamingos in winter, further north." },
      { name: "Anuradhapura", slug: "anuradhapura", note: "The first great capital, to the east." },
      { name: "Kalpitiya", slug: "kalpitiya", note: "Kitesurfing and spinner dolphins on the coast." },
      { name: "Habarana", slug: "habarana", note: "East to the Triangle and the elephant parks." },
    ],
    unconfirmed: [
      "Park opening and closing times and entry fees are not in the repo, so the copy says only \"in at opening\".",
      "Leopard sighting odds are not stated anywhere; the copy makes no claim beyond the region-places note.",
    ],
  },
  mannar: {
    gettingThere:
      "Onto the island by causeway after Wilpattu. Talaimannar and the view toward Adam's Bridge come first on the morning you head on to Jaffna.",
    driveTimes: [],
    nearby: [
      { name: "Talaimannar & Adam's Bridge", note: "The sandbank chain reaching toward India." },
      { name: "Wilpattu", slug: "wilpattu", note: "The oldest and largest park, back south." },
      { name: "Jaffna", slug: "jaffna", note: "The peninsula, next on the road north." },
    ],
    unconfirmed: [
      "No drive time for Wilpattu → Mannar or Mannar → Jaffna is in the repo, so no row is shown.",
      "Flamingo months: the region-places season says \"Birds Nov–Mar\" and lib/journeys.ts says flamingos Nov–Mar. The copy uses Nov–Mar.",
    ],
  },
  jaffna: {
    gettingThere:
      "North from Mannar by way of Talaimannar, or up the A9 from Anuradhapura through the Vanni, about three and a half hours. Delft, Kayts and Karainagar lie off the peninsula, by ferry and causeway.",
    driveTimes: [JAFFNA_ANURADHAPURA],
    nearby: [
      { name: "Delft", slug: "delft", note: "Coral walls and wild ponies, an hour out by ferry." },
      { name: "Nagadeepa & the islands", note: "Kayts and Karainagar by causeway, and Casuarina Beach." },
      { name: "Point Pedro", note: "The island's northern tip." },
      { name: "Mannar", slug: "mannar", note: "Baobabs and Adam's Bridge, to the south-west." },
    ],
    unconfirmed: [
      "bestTime \"May–Sep · Nallur festival Jul/Aug\" rests on lib/seasons.ts (\"the North is dry\" while the south-west has the monsoon; \"the Nallur festival falls in July or August\"). Confirm the season, and the festival dates each year.",
      "Temple opening hours and dress rules are not in the repo.",
    ],
  },
  delft: {
    gettingThere:
      "A day trip from Jaffna: the ferry from the Kurikadduwan jetty takes about an hour, and you are back by late afternoon. Your driver takes you to the jetty and meets the ferry back.",
    driveTimes: [DELFT_FERRY],
    nearby: [
      { name: "Jaffna", slug: "jaffna", note: "The peninsula Delft days start from." },
      { name: "Nagadeepa & the islands", note: "Kayts and Karainagar by causeway." },
    ],
    unconfirmed: [
      "Ferry timetable: \"about an hour\" from Kurikadduwan and \"back by late afternoon\" are from lib/journeys.ts. Departure times, frequency, weather cancellations and fares are not in the repo. Confirm before quoting.",
      "The jetty transfer (Jaffna → Kurikadduwan) has no drive time in the repo.",
      "bestTime \"May–Sep\" follows the Jaffna reasoning in lib/seasons.ts. It is not stated for Delft itself.",
    ],
  },
};

export const guideFor = (slug: string): DestinationGuide | undefined =>
  destinationGuides[slug];

/** JSON-escape for a <script> body: stops a stray "</script>" in CMS copy closing the tag. */
export const jsonLdString = (data: unknown) =>
  JSON.stringify(data).replace(/</g, "\\u003c");

/**
 * schema.org markup for a guide page: a TouristDestination with its named
 * attractions, plus the breadcrumb. `image` is passed in already verified (the
 * page uses the same gate as its OG image) and is left out when there is none.
 */
export function destinationJsonLd(d: {
  slug: string;
  name: string;
  region: string;
  headline: string;
  description: string;
  bestFor: string[];
  highlights: string[];
  image?: string;
}) {
  const url = `${siteUrl}/destinations/${d.slug}`;
  const image = d.image
    ? d.image.startsWith("http")
      ? d.image
      : `${siteUrl}${d.image}`
    : undefined;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TouristDestination",
        "@id": `${url}#destination`,
        name: d.name,
        description: `${d.headline}. ${d.description}`,
        url,
        ...(image ? { image } : {}),
        ...(d.bestFor.length ? { touristType: d.bestFor } : {}),
        containedInPlace: {
          "@type": "Place",
          name: `${d.region}, Sri Lanka`,
          containedInPlace: { "@type": "Country", name: "Sri Lanka" },
        },
        ...(d.highlights.length
          ? {
              includesAttraction: d.highlights.map((h) => ({
                "@type": "TouristAttraction",
                name: h,
              })),
            }
          : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Destinations", item: `${siteUrl}/destinations` },
          { "@type": "ListItem", position: 3, name: d.name, item: url },
        ],
      },
    ],
  };
}

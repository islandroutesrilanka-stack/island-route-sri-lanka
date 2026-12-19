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
      {
        route: "Negombo → Trincomalee",
        time: "Roughly 5 hours, with a stop",
        source: "lib/journeys.ts salt-and-season-east-coast, day 2 (via Habarana)",
      },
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

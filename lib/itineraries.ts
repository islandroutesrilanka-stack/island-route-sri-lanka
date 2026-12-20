/**
 * Sample itineraries, shared by the tour page that sells them and the
 * highlights that point to it from the homepage and /services.
 *
 * Drive times are honest ranges for a private vehicle, not timetable promises.
 */

import { dayRates, lowestDayRate, money } from "@/lib/pricing";

export type ItineraryDay = {
  day: number;
  place: string;
  drive: string;
  detail: string;
};

/** The 7-day Winter Sun loop, sold on /winter-sun-tour-7-days. */
export const winterSunItinerary: ItineraryDay[] = [
  {
    day: 1,
    place: "Airport → Sigiriya",
    drive: "About 3½ – 4 hours",
    detail: "Met at arrivals at Bandaranaike International and driven north into the Cultural Triangle. Evening at leisure beneath the rock.",
  },
  {
    day: 2,
    place: "Sigiriya & Dambulla",
    drive: "Short hops",
    detail: "A sunrise climb of Sigiriya before the heat, then the painted cave temples of Dambulla. Optional elephant safari at Minneriya in the late afternoon.",
  },
  {
    day: 3,
    place: "Kandy",
    drive: "About 2½ hours",
    detail: "South through spice gardens to the hill capital — the Temple of the Sacred Tooth Relic and an evening walk around Kandy Lake.",
  },
  {
    day: 4,
    place: "Kandy → Nuwara Eliya → Ella",
    drive: "About 3 hours by road, then the train",
    detail: "Up through the tea estates to Nuwara Eliya: a working tea factory, Gregory Lake and the red-brick post office. Then board the hill-country train at Nanu Oya for the most scenic stretch of the line to Ella, while your driver takes the luggage by road and meets you at the station.",
  },
  {
    day: 5,
    place: "Ella → Yala",
    drive: "About 2½ – 3 hours",
    detail: "Little Adam's Peak or the Nine Arch Bridge in morning light, Rawana Falls on the way down, then through the dry zone to the edge of Yala National Park.",
  },
  {
    day: 6,
    place: "Yala safari → South Coast",
    drive: "About 2½ – 3 hours after the drive",
    detail: "A dawn game drive in leopard country in a private jeep, then west along the coast to Mirissa, Weligama or Galle.",
  },
  {
    day: 7,
    place: "Beach morning → Airport",
    drive: "About 2½ – 3 hours",
    detail: "A last swim, then the expressway back to the airport — or stay on at the beach and we'll collect you when you're ready.",
  },
];

/* ----------------------------- Tour packages ------------------------------ */

/**
 * The three seasonal private tours sold as package cards on the homepage and
 * /services (December – April, the South Coast's dry season).
 *
 * "All-inclusive" here means exactly what the day rate covers: the vehicle,
 * the chauffeur guide, fuel or charging, tolls, parking, and the driver's own
 * meals and lodging. Guests' hotels, meals, entry tickets, safari jeeps and
 * surf lessons are not in the price, and the cards say so. Prices are never
 * written here: each one is `days × dayRates`, via `packagePrices`.
 */
export type TourPackage = {
  slug: string;
  title: string;
  days: number;
  /** One line under the title. */
  pitch: string;
  /** The route as a short chain of stops. */
  route: string[];
  itinerary: ItineraryDay[];
  /** Set when a fuller page already sells the same route. */
  href?: string;
  /** Honest seasonal caveat, shown on the card when present. */
  seasonNote?: string;
};

const southCoastSafari: ItineraryDay[] = [
  {
    day: 1,
    place: "Airport → Galle",
    drive: "About 2½ – 3 hours",
    detail: "Met at arrivals and driven down the Southern Expressway. Sunset on the ramparts of Galle Fort.",
  },
  {
    day: 2,
    place: "Galle → Mirissa",
    drive: "About 1 hour, with stops",
    detail: "Unawatuna, the stilt fishermen of Koggala, then the palms of Coconut Tree Hill. Whale-watching season runs December to April (boat extra).",
  },
  {
    day: 3,
    place: "Mirissa → Yala",
    drive: "About 2½ – 3 hours",
    detail: "East along the coast to Tissamaharama, then an afternoon game drive in leopard country.",
  },
  {
    day: 4,
    place: "Yala → Udawalawe",
    drive: "About 2 hours",
    detail: "Across the dry zone to Udawalawe, where elephant herds are close to certain. Afternoon safari and the Elephant Transit Home feeding.",
  },
  {
    day: 5,
    place: "Udawalawe → Airport",
    drive: "About 4 – 4½ hours",
    detail: "Back by the expressway to the airport, or to a Colombo or Negombo hotel.",
  },
];

const grandSurfCoast: ItineraryDay[] = [
  {
    day: 1,
    place: "Airport → Sigiriya",
    drive: "About 3½ – 4 hours",
    detail: "Met at arrivals and driven north into the Cultural Triangle. Evening at leisure beneath the rock.",
  },
  {
    day: 2,
    place: "Sigiriya & Dambulla",
    drive: "Short hops",
    detail: "A sunrise climb of the rock fortress, then the painted cave temples of Dambulla.",
  },
  {
    day: 3,
    place: "Polonnaruwa",
    drive: "About 1 hour each way",
    detail: "The ruined medieval capital by bicycle or on foot, with an optional elephant safari at Minneriya or Kaudulla on the way back.",
  },
  {
    day: 4,
    place: "Sigiriya → Kandy",
    drive: "About 2½ – 3 hours",
    detail: "South through spice gardens to the Temple of the Sacred Tooth Relic and an evening around Kandy Lake.",
  },
  {
    day: 5,
    place: "Kandy → Nuwara Eliya",
    drive: "About 3 hours",
    detail: "Up through the tea estates, with a factory visit and a cup at the source.",
  },
  {
    day: 6,
    place: "The hill-country train to Ella",
    drive: "Train, or about 2½ hours by road",
    detail: "Nanu Oya to Ella on the tea-country railway while your driver takes the luggage ahead and meets you at the station.",
  },
  {
    day: 7,
    place: "Ella → Yala",
    drive: "About 2½ – 3 hours",
    detail: "The Nine Arch Bridge and Little Adam's Peak in the morning light, then down to the edge of Yala National Park.",
  },
  {
    day: 8,
    place: "Yala safari → Weligama",
    drive: "About 2½ – 3 hours after the drive",
    detail: "A dawn game drive in a private jeep, then west to the surf coast.",
  },
  {
    day: 9,
    place: "Surf day: Weligama, Midigama, Hiriketiya",
    drive: "Short hops",
    detail: "The south coast's surf season: beginner waves in Weligama Bay, reef breaks at Midigama, the cove at Hiriketiya. Your driver moves you between them.",
  },
  {
    day: 10,
    place: "Galle Fort → Airport",
    drive: "About 3 – 3½ hours, with Galle",
    detail: "A last walk through Galle Fort, then the expressway to the airport.",
  },
];

export const tourPackages: TourPackage[] = [
  {
    slug: "south-coast-safari-5-days",
    title: "5-Day South Coast & Safari Highlights",
    days: 5,
    pitch: "Galle Fort, Mirissa's palms and two safaris: leopards at Yala, elephants at Udawalawe.",
    route: ["Galle", "Mirissa", "Yala", "Udawalawe"],
    itinerary: southCoastSafari,
  },
  {
    slug: "classic-island-loop-7-days",
    title: "7-Day Classic Island Loop: Culture, Hills & Beach",
    days: 7,
    pitch: "Sigiriya, Kandy, tea country and the Ella train, a Yala safari and the southern beaches in one week.",
    route: ["Sigiriya", "Kandy", "Nuwara Eliya", "Ella", "Yala", "South Coast"],
    itinerary: winterSunItinerary,
    href: "/winter-sun-tour-7-days",
  },
  {
    slug: "grand-sri-lanka-surf-10-days",
    title: "10-Day Grand Sri Lanka & Surf Coast Explorer",
    days: 10,
    pitch: "The ancient cities, the tea country and leopard country, finishing on the south coast's surf breaks.",
    route: ["Sigiriya", "Polonnaruwa", "Kandy", "Nuwara Eliya", "Ella", "Yala", "Weligama"],
    itinerary: grandSurfCoast,
    seasonNote: "Travelling May to October? We swap the south coast for Arugam Bay, when the east coast's surf is on.",
  },
];

/** A package's price in each vehicle tier: days × the tier's day rate. */
export const packagePrices = (p: TourPackage) =>
  dayRates.map((r) => ({ rate: r, total: r.usdPerDay * p.days }));

/** The prefilled WhatsApp message for a package. */
export const packageWaMessage = (p: TourPackage): string =>
  `Hi Island Routes! I'm interested in the ${p.title} (private car and driver, from ${money(lowestDayRate * p.days)} per vehicle).\n\nDates:\nGuests:\nPickup (airport / hotel):\nVehicle preference:`;

/* ------------------------ Classic Loop: what's extra ----------------------- */

/**
 * The costs a guest pays on the road for the 7-day Classic Island Loop, per
 * adult, in US dollars. These are not ours to set: gate prices are fixed by
 * the Department of Wildlife Conservation, the Central Cultural Fund and Sri
 * Lanka Railways, and they change. Every figure is an approximation, which is
 * why the UI says "approx." and the total is rounded. Keep this in step with
 * the Viator listing's exclusion note (US$140 per person).
 */
export type LoopExtra = { item: string; usd: string; note?: string };

export const classicLoopExtras: LoopExtra[] = [
  { item: "Sigiriya Rock Fortress entry", usd: "35" },
  { item: "Temple of the Sacred Tooth Relic, Kandy", usd: "7.50" },
  { item: "Hill-country train ticket", usd: "10–15", note: "Reserved seats, booked separately" },
  { item: "Yala National Park entry", usd: "48", note: "Or Udawalawe, at a similar cost" },
  { item: "Safari jeep, per person", usd: "30", note: "Shared by two; about US$60 for a whole jeep" },
  { item: "Dambulla cave temples (optional)", usd: "7" },
];

/** The rounded total of `classicLoopExtras`, as written on the Viator listing. */
export const classicLoopExtrasTotal = 140;

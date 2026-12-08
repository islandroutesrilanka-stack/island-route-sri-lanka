/**
 * Sample itineraries, shared by the tour page that sells them and the
 * highlights that point to it from the homepage and /services.
 *
 * Drive times are honest ranges for a private vehicle, not timetable promises.
 */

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
    place: "The Kandy to Ella train",
    drive: "Train, or about 5 hours by road",
    detail: "Ride the famous tea-country railway from Kandy to Ella while your driver takes the luggage ahead by road and meets you at the station. Sunset from Little Adam's Peak.",
  },
  {
    day: 5,
    place: "Ella → Yala",
    drive: "About 2½ – 3 hours",
    detail: "The Nine Arch Bridge in morning light and Rawana Falls, then down through the dry zone to the edge of Yala National Park.",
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

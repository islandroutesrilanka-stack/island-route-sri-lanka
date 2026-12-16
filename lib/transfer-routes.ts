/*
  The Colombo Airport to South Coast route table. Lives here rather than in the
  page so /south-coast-airport-transfers and /llms.txt read the same figures.
*/
import type { RouteRow } from "@/components/patterns/Landing";

/*
  Times are door to door from the arrivals hall in ordinary traffic, using the
  Katunayake and Southern expressways. They are stated as ranges because the
  honest answer depends on the hour you land — a 2am arrival runs the low end,
  a Friday-evening one the high end.
*/
export const southCoastTransferRoutes: RouteRow[] = [
  {
    to: "Galle",
    time: "About 2 – 2½ hours",
    note: "Into the Fort or out to the villas in the hills behind it. The shortest of the south-coast runs, and the one most often booked for a late-night landing.",
  },
  {
    to: "Unawatuna",
    time: "About 2¼ – 2½ hours",
    note: "Ten minutes past Galle. Beachfront guesthouses sit down narrow lanes, so we confirm the drop-off point with your host before you land.",
  },
  {
    to: "Ahangama",
    time: "About 2½ – 3 hours",
    note: "Surf-camp and boutique-villa country. Boards ride inside the van with the luggage — tell us how many and how long.",
  },
  {
    to: "Weligama",
    time: "About 2¾ – 3 hours",
    note: "The bay where most first surf lessons happen. The van is the usual call for groups with boards or long-stay luggage.",
  },
  {
    to: "Mirissa",
    time: "About 3 – 3¼ hours",
    note: "Whale-watching season and beach-bar evenings. Expressway most of the way, then the coast road for the last stretch.",
  },
  {
    to: "Hiriketiya",
    time: "About 3¼ – 3½ hours",
    note: "The horseshoe bay past Dikwella, at the far end of the run. Worth a coffee stop on the way; your driver knows the good ones.",
  },
];

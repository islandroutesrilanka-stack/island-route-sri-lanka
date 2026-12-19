/**
 * The six interests on the /destinations map, and which places answer to each.
 *
 * Every entry is read straight from the place's own copy in
 * lib/region-places.ts. Nothing is tagged that its note does not support (a
 * whale run, a surf break, a fort, a crab curry). A place that answers to
 * nothing in particular is left out of a category rather than padded into it.
 * No interest has a page of its own: they filter the 31 places and link only
 * to the guides that already exist.
 *
 * Keys are placeSlug(name), the same ids the map pins and explorer cards use.
 */
import { regions } from "./regions";
import { placeSlug } from "./region-places";

export type InterestSlug =
  | "coastal"
  | "wildlife"
  | "adventure"
  | "heritage"
  | "offbeat"
  | "food";

export type Interest = {
  slug: InterestSlug;
  name: string;
  /** One line under the name, written from the places it holds. */
  line: string;
};

/* Order matters: the first three sit left of the map, the last three right. */
export const INTERESTS: Interest[] = [
  {
    slug: "coastal",
    name: "Coastal & Surf",
    line: "Swimming bays, point breaks and old harbour towns",
  },
  {
    slug: "wildlife",
    name: "Wildlife & Nature",
    line: "Leopard, elephant, whale and wetland birds",
  },
  {
    slug: "adventure",
    name: "Adventure",
    line: "Ridge walks, surf and kite water, early climbs",
  },
  {
    slug: "heritage",
    name: "Heritage & Culture",
    line: "Ancient capitals, cave temples, forts and kovils",
  },
  {
    slug: "offbeat",
    name: "Lesser Travelled",
    line: "The north, the islands and the quieter coasts",
  },
  {
    slug: "food",
    name: "Gastronomy",
    line: "Crab curry, the fish auction, tea and Colombo tables",
  },
];

const BY_NAME: Record<string, InterestSlug[]> = {
  /* Cultural Triangle */
  Sigiriya: ["heritage", "adventure"],
  Dambulla: ["heritage"],
  Polonnaruwa: ["heritage"],
  Anuradhapura: ["heritage"],
  Habarana: ["wildlife"],
  /* Hill Country */
  Kandy: ["heritage"],
  Ella: ["adventure", "wildlife", "food"],
  "Nuwara Eliya": ["food", "heritage"],
  Haputale: ["adventure", "offbeat"],
  "Horton Plains": ["wildlife", "adventure"],
  /* South Coast */
  Galle: ["heritage", "coastal", "food"],
  Mirissa: ["coastal", "wildlife"],
  Unawatuna: ["coastal"],
  Weligama: ["coastal", "adventure"],
  Tangalle: ["coastal", "wildlife", "offbeat"],
  /* The Wild South */
  Yala: ["wildlife"],
  Udawalawe: ["wildlife"],
  Tissamaharama: ["wildlife", "heritage"],
  Bundala: ["wildlife", "offbeat"],
  /* East Coast */
  "Arugam Bay": ["coastal", "adventure"],
  Trincomalee: ["coastal", "heritage", "wildlife"],
  Pasikuda: ["coastal"],
  Batticaloa: ["heritage", "offbeat"],
  /* West Coast & Colombo */
  Colombo: ["food", "heritage"],
  Negombo: ["coastal", "food"],
  Bentota: ["coastal", "heritage"],
  Kalpitiya: ["adventure", "wildlife", "offbeat"],
  /* The North */
  Jaffna: ["heritage", "food", "offbeat"],
  Mannar: ["offbeat", "wildlife", "heritage"],
  Delft: ["offbeat", "heritage"],
  Wilpattu: ["wildlife", "offbeat"],
};

const BY_SLUG = new Map<string, InterestSlug[]>(
  Object.entries(BY_NAME).map(([name, tags]) => [placeSlug(name), tags]),
);

export const isInterest = (s: string | null | undefined): s is InterestSlug =>
  !!s && INTERESTS.some((i) => i.slug === s);

export const getInterest = (s: string | null | undefined) =>
  INTERESTS.find((i) => i.slug === s) ?? null;

/** Whether a place (by placeSlug) answers to an interest. */
export const placeHas = (slug: string, interest: string) =>
  BY_SLUG.get(slug)?.includes(interest as InterestSlug) ?? false;

/** How many of a region's places answer to an interest. */
export function regionMatches(regionSlug: string, interest: string): number {
  const r = regions.find((x) => x.slug === regionSlug);
  if (!r) return 0;
  return r.places.filter((name) => placeHas(placeSlug(name), interest)).length;
}

/**
 * The region to show for an interest: the current one if it holds any match,
 * otherwise the region holding the most (the first of equals, in regions.ts
 * order). The map and the explorer both call this, so they always agree.
 */
export function regionForInterest(interest: string, current: string | null): string {
  if (current && regionMatches(current, interest) > 0) return current;
  let best = regions[0].slug;
  let bestN = -1;
  for (const r of regions) {
    const n = regionMatches(r.slug, interest);
    if (n > bestN) {
      best = r.slug;
      bestN = n;
    }
  }
  return best;
}

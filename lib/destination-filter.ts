/**
 * The /destinations filter: `?region=<slug>&place=<slug>&interest=<slug>`.
 *
 * Two components on that page answer to it, DestinationMap and RegionExplorer.
 * Each one writes it when the visitor chooses something and listens for the
 * other's change, so a pin on the map and a tab in the explorer always agree.
 *
 * `interest` is optional and independent of the other two: an older link with
 * only `?region=` or `?region=&place=` reads exactly as it always did, and a
 * link with only `?interest=` opens the region holding the most matches
 * (lib/place-interests.ts).
 *
 * The URL is changed with history.replaceState and never with router.push.
 * The page is ISR and reads the query only on the client (the reason is
 * written on app/destinations/(index)/page.tsx), so a router navigation would
 * re-request a page that has nothing new to send. replaceState also keeps the
 * back button for leaving the page rather than for undoing every pin tap.
 * Next 14.1+ syncs its router with a native history call.
 */
import { regions } from "./regions";
import { isInterest, type InterestSlug } from "./place-interests";

export const FILTER_EVENT = "ir:destination-filter";

export type FilterSource = "map" | "explorer";

export type DestinationFilter = {
  region: string;
  /** placeSlug() of a place in that region, or null for the whole region. */
  place: string | null;
  /** One of the six interests, or null for no interest filter. */
  interest: InterestSlug | null;
  source: FilterSource;
};

/** The filter in the current URL. Unknown values read as absent. */
export function readFilter(): {
  region: string | null;
  place: string | null;
  interest: InterestSlug | null;
} {
  const q = new URLSearchParams(window.location.search);
  const region = q.get("region");
  const place = q.get("place");
  const i = q.get("interest");
  const interest = isInterest(i) ? i : null;
  if (!region || !regions.some((r) => r.slug === region)) {
    return { region: null, place: null, interest };
  }
  return {
    region,
    place: place && /^[a-z0-9-]+$/.test(place) ? place : null,
    interest,
  };
}

/** Write the filter to the URL and tell the other component. */
export function writeFilter(f: DestinationFilter) {
  const q = new URLSearchParams(window.location.search);
  q.set("region", f.region);
  if (f.place) q.set("place", f.place);
  else q.delete("place");
  if (f.interest) q.set("interest", f.interest);
  else q.delete("interest");
  /* The fragment is dropped: a #place-… or #regions left over from the
     arrival would point at something other than what is now selected. */
  window.history.replaceState(
    window.history.state,
    "",
    `${window.location.pathname}?${q.toString()}`,
  );
  window.dispatchEvent(new CustomEvent<DestinationFilter>(FILTER_EVENT, { detail: f }));
}

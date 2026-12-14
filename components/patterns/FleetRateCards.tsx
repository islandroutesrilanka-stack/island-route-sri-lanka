import type { ComponentProps } from "react";
import { RateCards } from "@/components/patterns/TransportRates";
import { getFleet } from "@/lib/data";

/**
 * RateCards with each tier's photograph taken from the vehicles table, so a
 * photo uploaded in Admin → Image manager → Fleet replaces the "coming soon"
 * panel on every page that shows the rate cards.
 *
 * A separate server file because TransportRates is also imported by the
 * client-side booking form and must not pull in a database read.
 */
export default async function FleetRateCards(
  props: Omit<ComponentProps<typeof RateCards>, "vehiclePhotos">,
) {
  const fleet = await getFleet();
  const vehiclePhotos = Object.fromEntries(
    fleet.filter((v) => v.image).map((v) => [v.slug, v.image]),
  );
  return <RateCards {...props} vehiclePhotos={vehiclePhotos} />;
}

/**
 * The all-inclusive promise, as one quiet line of furniture.
 *
 * Most first questions on WhatsApp are some version of "is fuel extra?". This
 * answers it before it is asked, everywhere a price or a route is in view:
 * under the homepage film, beneath the page header on the money pages, and on
 * /book and /faq. The wording follows `transportInclusions` in lib/pricing.ts.
 *
 * Two tones: `dark` continues the hero's ground on the homepage; `light` sits
 * on sand under a PageHeader.
 */
import { BedDouble, Fuel, Milestone, ParkingCircle } from "lucide-react";

const ITEMS = [
  { Icon: Fuel, label: "Fuel or charging" },
  { Icon: Milestone, label: "Highway tolls" },
  { Icon: ParkingCircle, label: "Parking" },
  { Icon: BedDouble, label: "Driver's meals & lodging" },
] as const;

export default function InclusionsStrip({
  tone = "light",
  className = "",
}: {
  tone?: "light" | "dark";
  className?: string;
}) {
  const dark = tone === "dark";
  return (
    <div
      className={`${
        dark ? "border-t border-sand/10 bg-deep text-sand" : "border-y border-ink/10 bg-dune/70 text-ink"
      } ${className}`}
    >
      {/* On the homepage (dark) the strip continues the hero, so from lg up it
          shares the hero/header grid; light pages keep their own wrap width. */}
      <div
        className={`mx-auto flex max-w-wrap flex-col gap-4 px-5 py-5 md:flex-row md:items-center md:justify-between md:gap-8 md:px-8 ${
          dark ? "lg:max-w-[1600px] lg:px-6 xl:px-10 min-[1440px]:px-12 min-[1600px]:px-14" : ""
        }`}
      >
        <p className="shrink-0 text-[15px] leading-snug">
          <strong className="font-semibold">All-inclusive</strong>
          <span className={dark ? "text-sand/75" : "text-ink/70"}>
            {" "}· one price per vehicle, per day
          </span>
        </p>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-x-7">
          {ITEMS.map(({ Icon, label }) => (
            <li
              key={label}
              className={`inline-flex items-center gap-2 text-[13.5px] ${dark ? "text-sand/85" : "text-ink/80"}`}
            >
              <Icon
                size={17}
                strokeWidth={1.75}
                aria-hidden
                className={dark ? "shrink-0 text-mango" : "shrink-0 text-copper-deep"}
              />
              {label}
              <span className="sr-only">included</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

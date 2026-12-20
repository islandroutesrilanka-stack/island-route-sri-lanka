/**
 * Vehicle & price comparison: one card per published tier, priced for a
 * given trip length straight from `dayRates`, each with a "Select this
 * vehicle" button that opens WhatsApp with the vehicle and trip written in.
 *
 * No photographs: the fleet pictures are illustrative renders, and this
 * section is built from own material only. The cards carry the facts a
 * traveller compares — seats, the model they can picture, the day rate and
 * the trip total.
 */
import Price from "@/components/Price";
import { Users, Zap } from "lucide-react";
import { SectionHeading } from "@/components/ui";
import { WhatsAppMark } from "@/components/icons";
import { waLink } from "@/lib/site";
import { dayRates, money, rateBasis, type DayRate } from "@/lib/pricing";

const selectMessage = (r: DayRate, days: number, trip: string) =>
  `Hi Island Routes! I'd like to book the ${r.label} (${r.model}, ${r.pax}) for the ${trip}: ${money(r.usdPerDay * days)} for ${days} days, ${money(r.usdPerDay)}/day all-inclusive.\n\nArrival date:\nGuests:\nPickup (airport / hotel):`;

export default function FleetCompare({
  source,
  days = 7,
  trip = "7-Day Classic Island Loop",
  className = "bg-dune",
  heading = true,
}: {
  source: string;
  days?: number;
  trip?: string;
  className?: string;
  heading?: boolean;
}) {
  return (
    <section id="vehicles" className={`section scroll-mt-20 ${className}`} aria-label="Vehicles and prices">
      <div className="mx-auto max-w-wrap px-5 md:px-8">
        {heading && (
          <SectionHeading
            eyebrow="Choose your vehicle"
            title="One price per vehicle, not per person"
            intro={`Every rate covers the car, your English-speaking chauffeur-guide, fuel or charging, tolls, parking and the driver's own meals and lodging. Prices shown for ${days} days.`}
          />
        )}

        <ul className={`${heading ? "section-body" : ""} grid gap-5 sm:grid-cols-2 xl:grid-cols-4`}>
          {dayRates.map((r) => (
            <li
              key={r.id}
              className={`flex flex-col border bg-sand p-6 ${
                r.highlight ? "border-copper-deep/45 ring-1 ring-copper-deep/20" : "border-ink/12"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-[12px] uppercase tracking-[0.12em] text-ink/65">
                  <Users size={14} aria-hidden /> {r.pax}
                </span>
                {r.highlight && (
                  <span className="inline-flex items-center gap-1 bg-copper-light px-2 py-0.5 text-[11px] uppercase tracking-[0.12em] text-ink">
                    <Zap size={12} aria-hidden /> {r.highlight}
                  </span>
                )}
              </div>
              <h3 className="mt-4 font-display text-[1.4rem] leading-tight text-ink">{r.label}</h3>
              <p className="mt-1.5 text-[13.5px] italic text-ink/60">{r.model}</p>
              <p className="mt-3 text-[14px] leading-relaxed text-ink/70">{r.suits}</p>

              <div className="mt-auto pt-6">
                <p className="flex items-baseline justify-between gap-2 border-t border-ink/12 pt-4">
                  <span className="text-[12px] uppercase tracking-[0.14em] text-ink/55">{days} days</span>
                  <span className="h-display whitespace-nowrap text-4xl text-ink"><Price usd={r.usdPerDay * days} /></span>
                </p>
                <p className="mt-1 text-right text-[13px] text-ink/60"><Price usd={r.usdPerDay} /> per day</p>
                <a
                  href={waLink(selectMessage(r, days, trip))}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-wa-source={`${source}:${r.id}`}
                  className="mt-5 flex min-h-[48px] items-center justify-center gap-2 bg-deep px-4 text-center text-[12.5px] font-semibold uppercase tracking-[0.1em] text-sand transition-colors hover:bg-wa"
                >
                  <WhatsAppMark size={17} /> Select this vehicle
                </a>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-[13px] leading-relaxed text-ink/60">
          Rates are {rateBasis}. Groups of nine or more travel in our mini coach, and safari jeeps are
          booked at the park; both are quoted per route.
        </p>
      </div>
    </section>
  );
}

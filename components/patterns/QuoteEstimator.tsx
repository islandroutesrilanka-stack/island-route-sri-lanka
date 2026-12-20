"use client";

/**
 * Instant trip quote estimator.
 *
 * Entirely client-side: it computes days × the published day rate and hands
 * the result to WhatsApp (wa.me) or the visitor's own mail app (mailto:). It
 * never posts to the site's API or Supabase, so using it cannot create an
 * enquiry row; the visitor sends the message themselves.
 */
import Price from "@/components/Price";
import { useMemo, useState } from "react";
import { Mail, Minus, Plus } from "lucide-react";
import { WhatsAppMark } from "@/components/icons";
import { site, waLink } from "@/lib/site";
import { dayRates, money, type RateId } from "@/lib/pricing";
import { tourPackages } from "@/lib/itineraries";

const seatsOf = (pax: string) => Number(pax.match(/(\d+)\D*$/)?.[1] ?? 0);

type TripOption = { id: string; label: string; days: number | null };
const TRIPS: TripOption[] = [
  ...tourPackages
    .slice()
    .sort((a, b) => (a.days === 7 ? -1 : b.days === 7 ? 1 : a.days - b.days))
    .map((p) => ({ id: p.slug, label: p.title, days: p.days })),
  { id: "custom", label: "My own route (choose the days)", days: null },
];

const MAX_GUESTS = 15;

export default function QuoteEstimator({ source = "estimator" }: { source?: string }) {
  const [date, setDate] = useState("");
  const [guests, setGuests] = useState(2);
  const [tripId, setTripId] = useState(TRIPS[0].id);
  const [customDays, setCustomDays] = useState(7);
  const [rateId, setRateId] = useState<RateId>(dayRates[0].id);

  const trip = TRIPS.find((t) => t.id === tripId)!;
  const days = trip.days ?? customDays;
  const fits = (pax: string) => seatsOf(pax) >= guests;
  const anyFits = dayRates.some((r) => fits(r.pax));

  // Keep the chosen vehicle valid as the party grows: step up to the
  // smallest tier with enough seats rather than quoting a car that can't
  // carry everyone.
  const rate = useMemo(() => {
    const chosen = dayRates.find((r) => r.id === rateId)!;
    if (fits(chosen.pax) || !anyFits) return chosen;
    return dayRates.find((r) => fits(r.pax))!;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rateId, guests]);

  const total = rate.usdPerDay * days;
  const today = new Date().toISOString().slice(0, 10);
  const prettyDate = date
    ? new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    : "not fixed yet";

  const message = anyFits
    ? `Hi Island Routes! Here is my trip estimate from your website:\n\n• Trip: ${trip.days ? trip.label : `Custom route, ${days} days`}\n• Arrival: ${prettyDate}\n• Guests: ${guests}\n• Vehicle: ${rate.label} (${rate.model})\n• Estimate: ${money(total)} for ${days} days (${money(rate.usdPerDay)}/day, all-inclusive transport)\n\nCould you confirm availability?`
    : `Hi Island Routes! We are a group of ${guests} arriving ${prettyDate} for about ${days} days (${trip.days ? trip.label : "custom route"}). Could you quote the mini coach?`;

  const mailto = `mailto:${site.email}?subject=${encodeURIComponent(
    `Trip quote: ${days} days, ${guests} guests`,
  )}&body=${encodeURIComponent(message)}`;

  const label = "block text-[12px] font-semibold uppercase tracking-[0.14em] text-sand/75";
  const field =
    "mt-2 h-12 w-full border border-sand/25 bg-deep px-3 text-[16px] text-sand outline-none transition-colors focus:border-mango [color-scheme:dark]";

  return (
    <section id="estimate" className="grain relative scroll-mt-20 overflow-hidden bg-palm section" aria-labelledby="estimate-title">
      <div className="relative z-10 mx-auto grid max-w-wrap gap-12 px-5 md:px-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="eyebrow text-mango">Instant estimate</p>
          <h2 id="estimate-title" className="h-display mt-3 text-4xl text-sand md:text-5xl">
            Price your trip in four taps
          </h2>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-sand/75">
            Pick your dates, party size, route and vehicle. You get the transport price straight
            away, then send it to us on WhatsApp or by email and we confirm the driver and the dates,
            usually within a few hours.
          </p>
          <dl className="mt-8 space-y-2 text-[14px] text-sand/70">
            <div className="flex gap-2">
              <dt className="text-sand/55">WhatsApp</dt>
              <dd className="text-sand">{site.whatsappDisplay}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="text-sand/55">Email</dt>
              <dd className="text-sand">{site.email}</dd>
            </div>
          </dl>
        </div>

        <form
          className="border border-sand/15 bg-deep/60 p-5 sm:p-7 lg:col-span-7"
          onSubmit={(e) => e.preventDefault()}
          aria-describedby="estimate-total"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="est-date" className={label}>Arrival date</label>
              <input id="est-date" type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} className={field} />
            </div>
            <div>
              <span id="est-guests-label" className={label}>Guests</span>
              <div className="mt-2 flex h-12 items-stretch border border-sand/25" role="group" aria-labelledby="est-guests-label">
                <button type="button" aria-label="One fewer guest" onClick={() => setGuests((g) => Math.max(1, g - 1))} className="flex w-12 items-center justify-center text-sand hover:bg-sand/10 disabled:opacity-40" disabled={guests <= 1}>
                  <Minus size={16} aria-hidden />
                </button>
                <output aria-live="polite" className="flex flex-1 items-center justify-center text-[16px] tabular-nums text-sand">
                  {guests} {guests === 1 ? "guest" : "guests"}
                </output>
                <button type="button" aria-label="One more guest" onClick={() => setGuests((g) => Math.min(MAX_GUESTS, g + 1))} className="flex w-12 items-center justify-center text-sand hover:bg-sand/10 disabled:opacity-40" disabled={guests >= MAX_GUESTS}>
                  <Plus size={16} aria-hidden />
                </button>
              </div>
            </div>
            <div className={trip.days ? "sm:col-span-2" : ""}>
              <label htmlFor="est-trip" className={label}>Route</label>
              <select id="est-trip" value={tripId} onChange={(e) => setTripId(e.target.value)} className={field}>
                {TRIPS.map((t) => (
                  <option key={t.id} value={t.id}>{t.label}</option>
                ))}
              </select>
            </div>
            {!trip.days && (
              <div>
                <label htmlFor="est-days" className={label}>Days</label>
                <input
                  id="est-days"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={30}
                  value={customDays}
                  onChange={(e) => setCustomDays(Math.min(30, Math.max(1, Number(e.target.value) || 1)))}
                  className={field}
                />
              </div>
            )}
          </div>

          <fieldset className="mt-6">
            <legend className={label}>Vehicle</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {dayRates.map((r) => {
                const ok = fits(r.pax);
                const on = anyFits && rate.id === r.id;
                return (
                  <label
                    key={r.id}
                    className={`flex min-h-[64px] cursor-pointer items-center gap-3 border px-4 py-3 transition-colors ${
                      on ? "border-mango bg-mango/10" : "border-sand/20 hover:border-sand/45"
                    } ${ok ? "" : "cursor-not-allowed opacity-45"}`}
                  >
                    <input
                      type="radio"
                      name="est-vehicle"
                      value={r.id}
                      checked={on}
                      disabled={!ok}
                      onChange={() => setRateId(r.id)}
                      className="h-4 w-4 accent-[#F5A623]"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14px] leading-snug text-sand">{r.label}</span>
                      <span className="block text-[12px] text-sand/60">{r.pax} · <Price usd={r.usdPerDay} />/day</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div id="estimate-total" aria-live="polite" className="mt-7 border-t border-sand/15 pt-6">
            {anyFits ? (
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-[12px] uppercase tracking-[0.14em] text-sand/60">
                    Estimated transport, {days} {days === 1 ? "day" : "days"}
                  </p>
                  <p className="h-display mt-1 text-5xl text-sand tabular-nums"><Price usd={total} /></p>
                </div>
                <p className="text-right text-[13px] leading-snug text-sand/65">
                  <Price usd={rate.usdPerDay} /> × {days} days, per vehicle
                  <br />
                  about <Price usd={Math.round(total / guests)} /> per guest
                </p>
              </div>
            ) : (
              <p className="text-[15px] leading-relaxed text-sand/80">
                For {guests} guests we use our mini coach, which is quoted per route. Send us your
                dates and we&apos;ll price it the same day.
              </p>
            )}
            <p className="mt-3 text-[12.5px] leading-relaxed text-sand/55">
              Covers the vehicle, chauffeur-guide, fuel, tolls, parking and the driver&apos;s meals and
              lodging. Hotels, entry tickets and safari jeeps are extra.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <a
                href={waLink(message)}
                target="_blank"
                rel="noopener noreferrer"
                data-wa-source={`${source}:whatsapp`}
                className="flex min-h-[52px] items-center justify-center gap-2.5 bg-[#25D366] px-5 text-[13px] font-semibold uppercase tracking-[0.1em] text-[#05301C] transition-colors hover:bg-[#3ee07c]"
              >
                <WhatsAppMark size={20} /> Send on WhatsApp
              </a>
              <a
                href={mailto}
                className="flex min-h-[52px] items-center justify-center gap-2.5 border border-sand/35 px-5 text-[13px] font-semibold uppercase tracking-[0.1em] text-sand transition-colors hover:border-sand hover:bg-sand/10"
              >
                <Mail size={18} aria-hidden /> Send by email
              </a>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}

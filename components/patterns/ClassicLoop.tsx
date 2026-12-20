/**
 * The flagship 7-Day Classic Island Loop, in three reusable parts:
 *
 *   LoopTimeline           the day-by-day plan, one <details> per day
 *   LoopIncludedExcluded   what the vehicle rate covers vs. what is paid on the road
 *   ClassicLoopFeature     the homepage section that composes both
 *
 * Server components with no JavaScript: the expanding days are native
 * <details>, so they work before hydration, with the keyboard, and with
 * find-in-page. Every price is derived from `dayRates`; the extras are the
 * approximate gate prices in `classicLoopExtras`, never a rate of ours.
 */
import Price from "@/components/Price";
import Link from "next/link";
import { ArrowRight, Check, ChevronDown, Minus } from "lucide-react";
import { SectionHeading } from "@/components/ui";
import { WhatsAppMark } from "@/components/icons";
import { waLink } from "@/lib/site";
import { dayRates, lowestDayRate, transportInclusions } from "@/lib/pricing";
import {
  winterSunItinerary,
  tourPackages,
  classicLoopExtras,
  classicLoopExtrasTotal,
} from "@/lib/itineraries";

const DAYS = 7;
export const LOOP_PATH = "/winter-sun-tour-7-days";
const loop = tourPackages.find((p) => p.slug === "classic-island-loop-7-days")!;

export const loopWaMessage = `Hi Island Routes! I'm interested in the 7-Day Classic Island Loop (${loop.route.join(" → ")}).\n\nArrival date:\nGuests:\nVehicle:\nHelp with hotels (yes / no):`;

/* ------------------------------- Timeline -------------------------------- */

export function LoopTimeline({ dark = false, openFirst = true }: { dark?: boolean; openFirst?: boolean }) {
  const line = dark ? "border-sand/15" : "border-ink/12";
  return (
    <ol className={`border-t ${line}`}>
      {winterSunItinerary.map((d, i) => (
        <li key={d.day} className={`border-b ${line}`}>
          <details className="disclose group" open={openFirst && i === 0}>
            <summary
              className={`flex min-h-[64px] cursor-pointer list-none items-center gap-4 py-4 pr-1 [&::-webkit-details-marker]:hidden ${
                dark ? "hover:bg-sand/[0.04]" : "hover:bg-ink/[0.03]"
              }`}
            >
              <span
                className={`w-10 shrink-0 font-display text-2xl leading-none ${dark ? "text-mango" : "text-copper-deep"}`}
                aria-hidden
              >
                {String(d.day).padStart(2, "0")}
              </span>
              <span className="min-w-0 flex-1">
                <span className="sr-only">Day {d.day}: </span>
                <span className={`block font-display text-lg leading-snug md:text-xl ${dark ? "text-sand" : "text-ink"}`}>
                  {d.place}
                </span>
                <span className={`mt-0.5 block text-[12px] uppercase tracking-[0.14em] ${dark ? "text-sand/60" : "text-ink/55"}`}>
                  {d.drive}
                </span>
              </span>
              <ChevronDown
                size={18}
                aria-hidden
                className={`shrink-0 transition-transform duration-slow group-open:rotate-180 motion-reduce:transition-none ${
                  dark ? "text-sand/60" : "text-ink/50"
                }`}
              />
            </summary>
            <p className={`pb-5 pl-14 pr-6 text-[15px] leading-relaxed ${dark ? "text-sand/75" : "text-ink/70"}`}>
              {d.detail}
            </p>
          </details>
        </li>
      ))}
    </ol>
  );
}

/* -------------------------- Included vs excluded -------------------------- */

export function LoopIncludedExcluded({ dark = false }: { dark?: boolean }) {
  const panel = dark ? "border-sand/15 bg-sand/[0.04]" : "border-ink/12 bg-white/50";
  const head = dark ? "text-sand" : "text-ink";
  const body = dark ? "text-sand/75" : "text-ink/70";
  const muted = dark ? "text-sand/60" : "text-ink/55";
  return (
    <div className="grid gap-px md:grid-cols-2">
      <div className={`border p-6 md:p-7 ${panel}`}>
        <h3 className={`eyebrow ${dark ? "text-frond" : "text-moss"}`}>Included in the vehicle rate</h3>
        <ul className="mt-5 space-y-3">
          {[...transportInclusions.slice(0, 4), "Meet-and-greet at Bandaranaike International (BIA), Katunayake", "Flexible stops, photo breaks and route changes on the day"].map((x) => (
            <li key={x} className={`flex gap-3 text-[15px] leading-snug ${body}`}>
              <Check size={17} aria-hidden className={`mt-0.5 shrink-0 ${dark ? "text-frond" : "text-moss"}`} />
              {x}
            </li>
          ))}
        </ul>
      </div>

      <div className={`border p-6 md:p-7 ${panel}`}>
        <h3 className={`eyebrow ${dark ? "text-mango" : "text-copper-deep"}`}>Paid on the road</h3>
        <ul className="mt-5 space-y-3">
          {["Hotels (we can shortlist and book them for you)", "Your own meals and drinks"].map((x) => (
            <li key={x} className={`flex gap-3 text-[15px] leading-snug ${body}`}>
              <Minus size={17} aria-hidden className={`mt-0.5 shrink-0 ${muted}`} />
              {x}
            </li>
          ))}
        </ul>

        <table className="mt-6 w-full text-left text-[14px]">
          <caption className={`mb-2 text-left text-[12px] uppercase tracking-[0.14em] ${muted}`}>
            Entry tickets &amp; safari, approx. per adult
          </caption>
          <tbody>
            {classicLoopExtras.map((x) => (
              <tr key={x.item} className={`border-t ${dark ? "border-sand/10" : "border-ink/10"}`}>
                <th scope="row" className={`py-2 pr-3 font-normal ${body}`}>
                  {x.item}
                  {x.note && <span className={`block text-[12px] ${muted}`}>{x.note}</span>}
                </th>
                <td className={`whitespace-nowrap py-2 text-right tabular-nums ${head}`}>US${x.usd}</td>
              </tr>
            ))}
            <tr className={`border-t-2 ${dark ? "border-sand/25" : "border-ink/25"}`}>
              <th scope="row" className={`py-2.5 pr-3 font-semibold ${head}`}>Typical total</th>
              <td className={`whitespace-nowrap py-2.5 text-right font-semibold tabular-nums ${head}`}>
                ~<Price usd={classicLoopExtrasTotal} />
              </td>
            </tr>
          </tbody>
        </table>
        <p className={`mt-3 text-[12.5px] leading-relaxed ${muted}`}>
          Gate prices are set by the parks and heritage sites and change from time to time; you pay them
          on the day. Children usually pay less. A solo traveller pays for the whole safari jeep.
        </p>
      </div>
    </div>
  );
}

/* --------------------------- Homepage section ---------------------------- */

export function ClassicLoopFeature({ source }: { source: string }) {
  return (
    <section id="classic-loop" className="section scroll-mt-20 bg-sand" data-wa-source={source}>
      <div className="mx-auto max-w-wrap px-5 md:px-8">
        <SectionHeading
          eyebrow="Flagship journey · 7 days"
          title="The Classic Island Loop"
          intro="Rock fortress, sacred city, tea country, the hill-country train, leopards, then the beach: the whole island in the right order, with one car and one driver from arrival to departure."
        />

        {/* The route as a ribbon: wraps on phones, one line on desktop. */}
        <ol className="mt-8 flex flex-wrap items-center gap-x-2 gap-y-2 text-[13px] uppercase tracking-[0.12em] text-ink/70" aria-label="Route">
          {["Airport", ...loop.route, "Airport"].map((s, i, a) => (
            <li key={`${s}-${i}`} className="flex items-center gap-2">
              <span className={i === 0 || i === a.length - 1 ? "text-ink/50" : "text-ink"}>{s}</span>
              {i < a.length - 1 && <ArrowRight size={13} aria-hidden className="text-copper-deep" />}
            </li>
          ))}
        </ol>

        <div className="section-body grid gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <LoopTimeline />
          </div>

          <aside className="lg:col-span-5">
            <div className="border border-ink/12 bg-white/60 p-6 md:p-7 lg:sticky lg:top-28">
              <p className="eyebrow text-copper-deep">7 days, private, per vehicle</p>
              <p className="h-display mt-3 text-5xl text-ink">
                <Price usd={lowestDayRate * DAYS} />
              </p>
              <p className="mt-2 text-[14px] text-ink/65">
                From <Price usd={lowestDayRate} /> a day, all-inclusive transport. Not per person.
              </p>
              <ul className="mt-5 divide-y divide-ink/10 border-y border-ink/10 text-[14px]">
                {dayRates.map((r) => (
                  <li key={r.id} className="flex items-baseline justify-between gap-3 py-2.5">
                    <span className="text-ink/75">
                      {r.label} <span className="text-ink/50">· {r.pax}</span>
                    </span>
                    <span className="whitespace-nowrap font-semibold tabular-nums text-ink">
                      <Price usd={r.usdPerDay * DAYS} />
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[13px] text-ink/60">
                Plus entry tickets and safari on the road, about <Price usd={classicLoopExtrasTotal} /> per adult.
              </p>
              <a
                href={waLink(loopWaMessage)}
                target="_blank"
                rel="noopener noreferrer"
                data-wa-source={`${source}:quote`}
                className="mt-6 flex min-h-[52px] items-center justify-center gap-2.5 bg-wa px-6 text-[13px] font-semibold uppercase tracking-[0.12em] text-sand transition-colors hover:bg-wa-dark"
              >
                <WhatsAppMark size={20} /> Quote this loop on WhatsApp
              </a>
              <Link
                href={LOOP_PATH}
                className="link-line mt-4 inline-flex min-h-[44px] items-center gap-2 text-[12px] uppercase tracking-[0.16em] text-copper-deep"
              >
                Full itinerary &amp; inclusions <ArrowRight size={14} aria-hidden />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

/**
 * A week on the island, at a glance: the 7-day Winter Sun loop as a route
 * line, pointing to the page that sells it.
 *
 * It answers "what would a trip with you actually look like?" with a real
 * itinerary (the same data /winter-sun-tour-7-days renders, from
 * lib/itineraries.ts) rather than a paragraph of adjectives, and shows the
 * drive time on each day so the pace is visible before anyone asks.
 *
 * Desktop: the ask on the left beside one tall photograph, the seven days on
 * the right. Phones: the same, stacked, with the photograph cropped wide.
 */
import Price from "@/components/Price";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { Reveal } from "@/components/motion";
import Img from "@/components/media/Img";
import { slotAsset } from "@/lib/media/slots";
import { getSettings } from "@/lib/data";
import { winterSunItinerary } from "@/lib/itineraries";
import { lowestDayRate } from "@/lib/pricing";
import { waLink } from "@/lib/site";

const DAYS = winterSunItinerary.length;

/* The photos are admin slots (Admin → Photos → Services): one tall frame and a
   small one on each headline day. Days without a slot are short hops or
   travel days and get no picture. */
export default async function ItineraryHighlights({
  source,
  className = "bg-dune",
}: {
  /** `data-wa-source` area for the WhatsApp link, e.g. "itinerary:home". */
  source: string;
  className?: string;
}) {
  const { images } = await getSettings();
  return (
    <section className={`section ${className}`} aria-labelledby={`${source}-title`}>
      <div className="mx-auto grid max-w-wrap gap-12 px-5 md:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          <h2 id={`${source}-title`} className="h-display text-4xl text-ink md:text-5xl">
            Seven days, one driver, the whole island
          </h2>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink/70">
            Our Winter Sun loop runs from the rock fortress at Sigiriya through
            the tea hills to leopard country and the southern beaches. It is a
            starting point: stretch it, shorten it, swap a day.
          </p>
          <p className="mt-6 text-ink">
            <span className="h-display whitespace-nowrap text-3xl">
              <Price usd={lowestDayRate * DAYS} />
            </span>
            <span className="ml-2 text-[14px] text-ink/70">
              per vehicle for {DAYS} days, fuel, tolls and the driver included
            </span>
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
            <Link
              href="/winter-sun-tour-7-days"
              className="tap-target inline-flex items-center gap-2 bg-deep px-5 py-3 text-[13px] font-semibold uppercase tracking-[0.14em] text-sand transition-colors hover:bg-palm"
            >
              See the full itinerary <ArrowRight size={16} aria-hidden />
            </Link>
            <a
              href={waLink(
                `Hello Island Routes! I'm interested in the ${DAYS}-day Winter Sun tour. Dates: … Guests: …`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              data-wa-source={source}
              className="link-line inline-flex min-h-[44px] items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.14em] text-copper-deep"
            >
              <MessageCircle size={16} aria-hidden /> Ask about dates
            </a>
          </div>
          <div className="img-frame relative mt-10 hidden aspect-[4/5] overflow-hidden lg:block">
            <Img asset={slotAsset(images, "itinerary-feature")} requireVerifiedLocation sizes="34vw" />
          </div>
        </Reveal>

        <ol className="relative border-l border-ink/15 pl-0">
          {winterSunItinerary.map((d, i) => {
            const photo = slotAsset(images, `itinerary-day-${d.day}`);
            return (
              <li key={d.day} className="relative">
                <Reveal index={i} className="flex items-center gap-5 py-5 pl-8 md:gap-7 md:py-6 md:pl-10">
                  {/* The stop marker sits on the line. */}
                  <span
                    aria-hidden
                    className={`absolute -left-[5px] top-1/2 h-[9px] w-[9px] -translate-y-1/2 rounded-full ${
                      photo ? "bg-copper-deep" : "border border-ink/30 bg-dune"
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] uppercase tracking-[0.16em] text-copper-deep">
                      Day {d.day}
                    </p>
                    <h3 className="h-display mt-1 text-xl text-ink md:text-2xl">{d.place}</h3>
                    <p className="mt-1 text-[14px] text-ink/70">{d.drive}</p>
                  </div>
                  {photo && (
                    <div className="relative h-16 w-20 shrink-0 overflow-hidden md:h-20 md:w-28">
                      <Img asset={photo} requireVerifiedLocation sizes="112px" />
                    </div>
                  )}
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

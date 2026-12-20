/**
 * The five journeys people ask about most, each one tap from a quote.
 *
 * A route selector without a form: every card is a WhatsApp link with the
 * route already written into the message, so "how much is the airport to
 * Mirissa?" arrives as a message we can answer, not a blank chat. The cards
 * name the drive time because that is the second question every time.
 *
 * The routes follow the season. December to April is South Coast peak, so the
 * lead is the airport run to Mirissa and Weligama and the East Coast stays off
 * this list until May (see the seasons note in CLAUDE.md).
 *
 * Layout: a mosaic on desktop (the lead spans two rows of a three-column grid)
 * and a snap rail on phones, where five stacked photographs would be a long
 * scroll before anything else on the page.
 */
import Price from "@/components/Price";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/motion";
import Img from "@/components/media/Img";
import { slotAsset } from "@/lib/media/slots";
import { getSettings } from "@/lib/data";
import { lowestDayRate } from "@/lib/pricing";
import { waLink } from "@/lib/site";

type Route = {
  slug: string;
  from: string;
  to: string;
  drive: string;
  message: string;
};

const ask = (trip: string) =>
  `Hello Island Routes! Could I have a quote for ${trip}? Dates: … Guests: …`;

const ROUTES: Route[] = [
  {
    slug: "airport-mirissa",
    from: "Airport",
    to: "Mirissa & Weligama",
    drive: "About 3 hours on the expressway",
    message: ask("a private transfer from the airport to Mirissa / Weligama"),
  },
  {
    slug: "airport-galle",
    from: "Airport",
    to: "Galle",
    drive: "About 2 – 2½ hours",
    message: ask("a private transfer from the airport to Galle"),
  },
  {
    slug: "airport-sigiriya",
    from: "Airport",
    to: "Sigiriya",
    drive: "About 3½ – 4 hours",
    message: ask("a private transfer from the airport to Sigiriya"),
  },
  {
    slug: "kandy-ella",
    from: "Kandy",
    to: "Ella",
    drive: "About 5 hours by road, through the tea country",
    message: ask("a private driver from Kandy to Ella"),
  },
  {
    slug: "yala-day",
    from: "South Coast",
    to: "Yala safari day",
    drive: "About 2½ – 3 hours each way",
    message: ask("a Yala safari day trip from the South Coast"),
  },
];

/* Each tile's photo is the image slot `route-<slug>` (lib/media/slots.ts),
   editable from /admin/images → Page banners. */
export default async function QuickRoutes({ className = "" }: { className?: string }) {
  const settings = await getSettings();
  return (
    <section className={`section ${className}`} aria-labelledby="quick-routes-title">
      <div className="mx-auto max-w-wrap px-5 md:px-8">
        <Reveal className="max-w-2xl">
          <h2 id="quick-routes-title" className="h-display text-4xl text-ink md:text-5xl">
            Where are you heading?
          </h2>
          <p className="mt-5 text-[15px] leading-relaxed text-ink/70">
            Tap a route and the message is written for you: add your dates and
            how many of you there are. Every quote is per vehicle, from{" "}
            <Price usd={lowestDayRate} /> a day, with nothing added at the end.
          </p>
        </Reveal>

        <ul
          className="section-body -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:snap-none md:grid-cols-3 md:grid-rows-2 md:gap-5 md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden"
        >
          {ROUTES.map((r, i) => {
            const lead = i === 0;
            return (
              <li
                key={r.slug}
                className={`w-[78%] shrink-0 snap-start sm:w-[46%] md:w-auto ${
                  lead ? "md:row-span-2" : ""
                }`}
              >
                <Reveal index={i} className="h-full">
                  <a
                    href={waLink(r.message)}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-wa-source={`quick-route:${r.slug}`}
                    className={`group relative flex h-full flex-col justify-end overflow-hidden bg-deep text-sand outline-offset-4 ${
                      lead ? "aspect-[4/5] md:aspect-auto md:min-h-[34rem]" : "aspect-[4/5] md:aspect-auto md:min-h-[16rem]"
                    }`}
                  >
                    <Img
                      asset={slotAsset(settings.images, `route-${r.slug}`)!}
                      requireVerifiedLocation
                      sizes="(min-width: 768px) 33vw, 78vw"
                      className="transition-transform duration-drift ease-luxury group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                    {/* A scrim under the words only, so the photograph keeps its top. */}
                    <div
                      aria-hidden
                      className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-deep via-deep/70 to-transparent"
                    />
                    <div className={`relative p-5 ${lead ? "md:p-8" : "md:p-6"}`}>
                      <p className="text-[12.5px] uppercase tracking-[0.16em] text-sand/80">
                        {r.from} <span aria-hidden>→</span>
                        <span className="sr-only">to</span>
                      </p>
                      <h3
                        className={`h-display mt-1.5 text-sand ${
                          lead ? "text-3xl md:text-5xl" : "text-2xl md:text-[1.7rem]"
                        }`}
                      >
                        {r.to}
                      </h3>
                      <p className="mt-2 text-[14px] leading-snug text-sand/85">{r.drive}</p>
                      <span className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 text-[12.5px] font-semibold uppercase tracking-[0.14em] text-mango">
                        Get a quote
                        <ArrowUpRight
                          size={16}
                          aria-hidden
                          className="transition-transform duration-base group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none"
                        />
                      </span>
                    </div>
                  </a>
                </Reveal>
              </li>
            );
          })}
        </ul>

        <p className="mt-6 text-[15px] text-ink/70">
          Somewhere else?{" "}
          <a
            href={waLink(ask("a private driver in Sri Lanka"))}
            target="_blank"
            rel="noopener noreferrer"
            data-wa-source="quick-route:other"
            className="link-line font-semibold text-copper-deep"
          >
            Tell us the route on WhatsApp
          </a>
          , and we will reply with a price.
        </p>
      </div>
    </section>
  );
}

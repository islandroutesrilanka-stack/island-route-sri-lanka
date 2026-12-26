/**
 * The three seasonal private tours, as cards: photograph, route, the price in
 * every vehicle tier, the days folded away, and two ways to book.
 *
 * Every figure is `days × dayRates` (lib/itineraries.ts → packagePrices), so a
 * rate change in lib/pricing.ts reprices all three cards with no edit here.
 *
 * "Check dates & price" opens /book with the package title in `?tour=` and its
 * length in `?days=`, so the estimator starts at the tour's own length. The form
 * shows an unmatched title as a custom journey and files it as a Custom
 * Itinerary, so no catalogue row is needed for a package to be bookable.
 *
 * The day-by-day sits in a native <details>: readable without JavaScript,
 * searchable by the browser, and out of the way until someone asks for it.
 */
import Price from "@/components/Price";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { SectionHeading } from "@/components/ui";
import { Reveal } from "@/components/motion";
import Img from "@/components/media/Img";
import { slotAsset } from "@/lib/media/slots";
import { getSettings } from "@/lib/data";
import { packagePrices, packageWaMessage, tourPackages } from "@/lib/itineraries";
import { inclusionsLine, lowestDayRate } from "@/lib/pricing";
import { waLink } from "@/lib/site";

/* Each card's photo is the image slot `package-<slug>` (lib/media/slots.ts):
   the admin's upload from /admin/images → Tours if there is one, otherwise
   the photo the card shipped with. */
export default async function PackageCards({
  source,
  className = "bg-deep",
}: {
  /** `data-wa-source` area for the WhatsApp links, e.g. "packages:home". */
  source: string;
  className?: string;
}) {
  const settings = await getSettings();
  return (
    <section
      id="packages"
      className={`section scroll-mt-20 ${className}`}
      aria-label="Private tour packages"
    >
      <div className="mx-auto max-w-wrap px-5 md:px-8">
        <div>
          <SectionHeading
            dark
            eyebrow="Winter sun · December to April"
            title="Three private tours for the dry season"
            intro={`Your own car and chauffeur-guide for the whole trip, at one all-inclusive price per vehicle: ${inclusionsLine} are covered. Hotels stay yours to choose.`}
          />
        </div>

        <div className="section-body grid gap-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {tourPackages.map((p, i) => {
            const prices = packagePrices(p);
            const bookHref = `/book?tour=${encodeURIComponent(p.title)}&days=${p.days}`;
            return (
              <Reveal key={p.slug} index={i} className="h-full">
                <article
                  className="flex h-full flex-col bg-sand text-ink"
                  data-wa-source={`${source}:${p.slug}`}
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Img
                      asset={slotAsset(settings.images, `package-${p.slug}`)!}
                      requireVerifiedLocation
                      sizes="(min-width: 1024px) 31vw, (min-width: 768px) 46vw, 92vw"
                    />
                    <span className="absolute left-4 top-4 bg-deep px-3 py-1.5 text-[12px] font-semibold uppercase tracking-[0.16em] text-sand">
                      {p.days} days
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-6 md:p-7">
                    <h3 className="h-display text-2xl leading-tight">{p.title}</h3>
                    <p className="mt-3 text-[15px] leading-relaxed text-ink/75">{p.pitch}</p>
                    <p className="mt-4 text-[12px] uppercase tracking-[0.14em] text-copper-deep">
                      {p.route.join(" · ")}
                    </p>

                    <p className="mt-6 text-ink">
                      <span className="text-[13px] text-ink/70">From </span>
                      <span className="h-display text-3xl"><Price usd={lowestDayRate * p.days} /></span>
                      <span className="ml-1 text-[13px] text-ink/70">per vehicle</span>
                    </p>
                    <dl className="mt-3 divide-y divide-ink/10 border-y border-ink/10 text-[14px]">
                      {prices.map(({ rate, total }) => (
                        <div key={rate.id} className="flex items-baseline justify-between gap-4 py-2">
                          <dt className="text-ink/75">
                            {rate.label} <span className="whitespace-nowrap text-ink/55">({rate.pax})</span>
                          </dt>
                          <dd className="whitespace-nowrap font-semibold"><Price usd={total} /></dd>
                        </div>
                      ))}
                    </dl>
                    <p className="mt-2 text-[12px] leading-relaxed text-ink/60">
                      Total for the vehicle and driver, not per person. Hotels,
                      meals, entry tickets and safari jeeps are paid as you go.
                    </p>
                    {p.seasonNote && (
                      <p className="mt-3 text-[13px] leading-relaxed text-ink/75">{p.seasonNote}</p>
                    )}

                    <details className="disclose group mt-5">
                      <summary className="tap-target flex cursor-pointer list-none items-center justify-between text-[13px] font-semibold uppercase tracking-[0.14em] text-copper-deep">
                        Day by day
                        <span aria-hidden className="transition-transform duration-slow group-open:rotate-45">+</span>
                      </summary>
                      <ol className="mt-3 space-y-3 border-l border-ink/15 pl-4">
                        {p.itinerary.map((d) => (
                          <li key={d.day}>
                            <p className="text-[14px] font-semibold">
                              Day {d.day}: {d.place}
                            </p>
                            <p className="text-[13px] text-ink/60">{d.drive}</p>
                            <p className="mt-1 text-[14px] leading-relaxed text-ink/75">{d.detail}</p>
                          </li>
                        ))}
                      </ol>
                      {p.href && (
                        <Link href={p.href} className="link-line mt-4 inline-block text-[13px] text-copper-deep">
                          See the full itinerary →
                        </Link>
                      )}
                    </details>

                    <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 pt-7">
                      <Link
                        href={bookHref}
                        className="tap-target inline-flex items-center gap-2 bg-deep px-5 py-3 text-[13px] font-semibold uppercase tracking-[0.14em] text-sand transition-colors hover:bg-palm"
                      >
                        Check dates &amp; price <ArrowRight size={16} aria-hidden />
                      </Link>
                      <a
                        href={waLink(packageWaMessage(p))}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-line inline-flex min-h-[44px] items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.14em] text-copper-deep"
                      >
                        <MessageCircle size={16} aria-hidden /> Get a free quote on WhatsApp
                      </a>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

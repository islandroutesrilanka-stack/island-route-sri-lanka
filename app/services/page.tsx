import type { Metadata } from "next";
import Link from "next/link";
import {
  Plane,
  Navigation,
  Car,
  Waves,
  Hotel,
  Route,
  Sun,
  Map,
  Binoculars,
  ShieldCheck,
  BadgeCheck,
  Clock,
  Languages,
  ArrowRight,
} from "lucide-react";
import Img from "@/components/media/Img";
import { fromCmsUrl } from "@/lib/media/registry";
import { PageHeader, CTABand, SectionHeading } from "@/components/ui";
import EmptyState from "@/components/patterns/EmptyState";

import { InclusionList, ScopeNote } from "@/components/patterns/TransportRates";
import FleetRateCards from "@/components/patterns/FleetRateCards";
import { Reveal } from "@/components/motion";
import { getServices } from "@/lib/data";
import type { Service } from "@/lib/content";
import { waLink } from "@/lib/site";
import { lowestDayRate } from "@/lib/pricing";
import { clampDesc } from "@/lib/seo";
import WhyBookDirect from "@/components/patterns/WhyBookDirect";
import InclusionsStrip from "@/components/patterns/InclusionsStrip";
import ItineraryHighlights from "@/components/patterns/ItineraryHighlights";
import FaqPreview from "@/components/patterns/FaqPreview";
import { SERVICES_FAQS } from "@/lib/faqs";
import PackageCards from "@/components/patterns/PackageCards";

export const revalidate = 60;

/*
  Phase 3 scope: this page is now about transport and driver hire only.

  Day Tours, Multi-Day Tours and Safari Tours were removed — they restated the
  journey catalogue in different words and competed with /tours for the same
  searches. The removal is enforced in getServices (lib/data.ts), not here, so
  the page renders whatever the CMS legitimately holds.

  Because those three were a real entry point, the page now signposts /tours
  and /experiences explicitly rather than leaving that traffic with nowhere to
  go — see the "Looking for the journeys themselves?" band below.
*/
export const metadata: Metadata = {
  title: "Sri Lanka Private Driver & Airport Taxi",
  description: clampDesc(
    `Private driver in Sri Lanka from US$${lowestDayRate} a day: compact SUV, crossover, electric SUV or tour van, priced per vehicle. Fuel, tolls and driver costs included.`,
  ),
  alternates: { canonical: "/services" },
};

/** CMS `icon` values → lucide components. Exhaustive over the union so a new
 *  icon option in the admin select cannot silently fall through to a default. */
const icons: Record<Service["icon"], typeof Plane> = {
  plane: Plane,
  steering: Navigation,
  car: Car,
  sun: Sun,
  map: Map,
  binoculars: Binoculars,
  waves: Waves,
  hotel: Hotel,
  route: Route,
};

/* Every claim here is already made elsewhere on the site — the fixed-price
   promise on /about, the chauffeur and vehicle standards on /about#fleet, the
   24/7 hours on /book. Nothing new is asserted. */
const standards = [
  [
    BadgeCheck,
    "One fixed price",
    "Agreed before you travel, and all-inclusive — see the day rates below.",
  ],
  [
    Languages,
    "English-speaking chauffeur",
    "A professional host at the wheel, not just a driver.",
  ],
  [
    ShieldCheck,
    "Insured, air-conditioned vehicle",
    "Late-model and maintained, matched to your group and luggage.",
  ],
  [Clock, "Any hour, any day", "Flights land at all hours. So do we."],
] as const;

export default async function ServicesPage() {
  const services = await getServices();

  return (
    <>
      <PageHeader
        eyebrow="What we do"
        title="However you need to move, we drive it"
        intro="A private compact SUV or sedan, mid-size crossover or MPV, electric / hybrid SUV or high-roof Toyota HiAce van with an English-speaking driver, anywhere in Sri Lanka — from a midnight Colombo Airport pickup to a fortnight with your own chauffeur. Priced per vehicle, per day, with tolls and the driver's own costs included."
        slot="header-services"
      />

      <InclusionsStrip />

      {services.length === 0 ? (
        <section className="py-16 md:py-24">
          <div className="mx-auto max-w-wrap px-5 md:px-8">
            <EmptyState
              eyebrow="What we do"
              title="Service details are being updated"
              body="Nothing is listed here just now. Whatever you need moving or arranging on the island, ask us directly."
              action={{ label: "Talk to us", href: "/book#contact" }}
            />
          </div>
        </section>
      ) : (
        <>
          {/* Jump index — the page is a short list now, so make it scannable
              before anyone scrolls past the thing they came for.

              Tablet and up only: on a phone these six labels stack into four
              rows of chrome ahead of the content, and a plain scroll down the
              six sections is faster than an index that tall. */}
          <nav
            aria-label="Services on this page"
            className="hidden border-b border-ink/10 bg-sand/80 backdrop-blur md:block"
          >
            <div className="mx-auto flex max-w-wrap flex-wrap gap-x-7 gap-y-2 px-5 py-4 md:px-8">
              {/* Rates lead the index: it is the question this page is most
                  often opened to answer. */}
              <a
                href="#rates"
                className="shrink-0 text-[12px] uppercase tracking-[0.14em] text-copper-deep transition-colors hover:text-ink"
              >
                Day rates
              </a>
              {services.map((s) => (
                <a
                  key={s.slug}
                  href={`#${s.slug}`}
                  className="shrink-0 text-[12px] uppercase tracking-[0.14em] text-ink/65 transition-colors hover:text-copper-deep"
                >
                  {s.name}
                </a>
              ))}
            </div>
          </nav>

          {/* Standards strip — what is true of every service, said once here
              instead of repeated inside all six descriptions. */}
          <section className="bg-dune/60 py-12 md:py-16">
            <div className="mx-auto max-w-wrap px-5 md:px-8">
              <p className="eyebrow text-copper-deep">Included as standard</p>
              <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                {standards.map(([Icon, title, body], i) => (
                  <Reveal key={title} index={i}>
                    <div className="flex h-full gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-copper/10 text-copper-deep">
                        <Icon size={18} strokeWidth={1.8} />
                      </div>
                      <div>
                        <p className="font-semibold text-ink">{title}</p>
                        <p className="mt-1.5 text-sm leading-relaxed text-ink/70">
                          {body}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          <WhyBookDirect source="why-direct:services" tone="sand" />

          {/* ══════════════ Day rates, inclusions and scope ══════════════

              The commercial model in one place, ahead of the individual
              services: what a day costs, what that covers, and what we
              deliberately leave to the guest. Everything here reads from
              lib/pricing.ts — see the note there on why a published rate is
              not CMS content. */}
          <section id="rates" className="scroll-mt-28 py-16 md:py-24">
            <div className="mx-auto max-w-wrap px-5 md:px-8">
              <SectionHeading
                eyebrow="Transparent pricing"
                title="One daily rate. Everything in it."
                intro="Hire a vehicle and chauffeur by the day and the number you are quoted is the number you pay — fuel, tolls, parking and your driver's own costs are already inside it."
              />

              <Reveal className="mt-12">
                <FleetRateCards />
              </Reveal>

              <div className="mt-14 grid gap-12 md:grid-cols-12 md:gap-16">
                <Reveal className="md:col-span-6">
                  <p className="eyebrow text-copper-deep">
                    What&apos;s included
                  </p>
                  <InclusionList className="mt-6" />
                </Reveal>

                <Reveal index={1} className="md:col-span-6">
                  <p className="eyebrow text-copper-deep">
                    What we do — and what we leave to you
                  </p>
                  <div className="mt-6 space-y-6">
                    {/* The three scope statements stack here rather than sitting
                        three-across: in this column they are read in order, and
                        the hotels note only makes sense after the core one. */}
                    <ScopeNote className="!grid-cols-1 !gap-6" />
                    <Link
                      href="/book"
                      className="link-line inline-block text-[13px] uppercase tracking-[0.16em] text-copper-deep"
                    >
                      Ask for hotel assistance when you enquire
                    </Link>
                  </div>
                </Reveal>
              </div>
            </div>
          </section>

          {/* The three dry-season packages, priced from the rates above. */}
          <PackageCards source="packages:services" />

          <section className="py-16 md:py-24">
            <div className="mx-auto max-w-wrap px-5 md:px-8 space-y-16 md:space-y-24">
              {services.map((s, i) => {
                const Icon = icons[s.icon] ?? Car;
                return (
                  <div
                    key={s.slug}
                    id={s.slug}
                    className="grid scroll-mt-28 gap-8 md:grid-cols-12 md:items-center"
                  >
                    <Reveal
                      className={`md:col-span-6 ${i % 2 ? "md:order-2" : ""}`}
                    >
                      <div className="img-frame aspect-[16/11]">
                        {/* Via <Img> so a retired or absent image degrades to the
                            gradient treatment instead of throwing on an empty src.
                            No verification gate: a service makes no place claim. */}
                        <Img
                          asset={fromCmsUrl(s.image, s.name)}
                          sizes="(max-width:768px) 100vw, 50vw"
                          fallbackTone="moss"
                        />
                      </div>
                    </Reveal>
                    <Reveal index={1} className="md:col-span-6">
                      <div className={i % 2 ? "md:pr-10" : "md:pl-10"}>
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-copper/10 text-copper-deep">
                            <Icon size={18} strokeWidth={1.8} aria-hidden />
                          </span>
                          <p className="eyebrow text-copper-deep">
                            {String(i + 1).padStart(2, "0")} — Service
                          </p>
                        </div>
                        <h2 className="h-display mt-4 text-3xl md:text-4xl text-ink">
                          {s.name}
                        </h2>
                        <p className="mt-2 font-display-italic text-lg text-copper-deep">
                          {s.tagline}
                        </p>
                        <p className="mt-5 text-[15px] leading-relaxed text-ink/65">
                          {s.description}
                        </p>
                        <div className="mt-7 flex flex-wrap gap-4">
                          <Link
                            href={`/book?service=${encodeURIComponent(s.name)}`}
                            className="bg-ink px-7 py-3.5 text-[12px] uppercase tracking-[0.16em] text-sand transition-colors hover:bg-copper-deep"
                          >
                            Get a quote
                          </Link>
                          <a
                            href={waLink(
                              `Hello Island Routes! I'd like to ask about: ${s.name}`,
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="border border-ink/20 px-7 py-3.5 text-[12px] uppercase tracking-[0.16em] text-ink transition-colors hover:border-copper hover:text-copper-deep"
                          >
                            Ask on WhatsApp
                          </a>
                        </div>
                      </div>
                    </Reveal>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Where the retired tour "services" now point. */}
          <section className="grain relative overflow-hidden bg-deep py-16 md:py-24">
            <div className="relative z-10 mx-auto max-w-wrap px-5 md:px-8">
              <SectionHeading
                dark
                eyebrow="Not what you were after?"
                title="Looking for the journeys themselves?"
                intro="Safaris, day trips and multi-day circuits are journeys, not transfers — they live in the catalogue, with real routes, prices and itineraries attached."
              />
              <div className="mt-10 grid gap-5 sm:grid-cols-2">
                {[
                  [
                    "Browse all journeys",
                    "Set routes from one day to a fortnight, each with its itinerary and price.",
                    "/tours",
                  ],
                  [
                    "Travel by experience",
                    "Start from what moves you — wildlife, surf, tea country — and we build the route.",
                    "/experiences",
                  ],
                  [
                    "Airport to the South Coast",
                    "Colombo Airport to Galle, Weligama, Mirissa or Hiriketiya — drive times, vans for boards, and a quote in one tap.",
                    "/south-coast-airport-transfers",
                  ],
                  [
                    "Day trips from the beach",
                    "Yala leopards, Udawalawe elephants or Ella's Nine Arch Bridge, with pickup from your South Coast hotel.",
                    "/south-coast-day-trips",
                  ],
                ].map(([title, body, href], i) => (
                  <Reveal key={href} index={i}>
                    <Link
                      href={href}
                      className="group flex h-full flex-col justify-between gap-6 border border-sand/15 p-7 transition-colors hover:border-copper-light md:p-8"
                    >
                      <div>
                        <h3 className="h-display text-2xl text-sand md:text-3xl">
                          {title}
                        </h3>
                        <p className="mt-3 text-[15px] leading-relaxed text-sand/70">
                          {body}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.16em] text-copper-light">
                        Explore
                        <ArrowRight
                          size={14}
                          aria-hidden
                          className="transition-transform group-hover:translate-x-1"
                        />
                      </span>
                    </Link>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      <ItineraryHighlights source="itinerary:services" />

      {/* Visible Q&A plus FAQPage schema: the cost and inclusion questions
          travellers put to search and AI assistants. */}
      <FaqPreview faqs={SERVICES_FAQS} />

      <CTABand />
    </>
  );
}

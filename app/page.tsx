import Price from "@/components/Price";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { HeroLine, Reveal } from "@/components/motion";
import { WhatsAppMark } from "@/components/icons";
import { waLink, defaultWaMessage } from "@/lib/site";
import { lowestDayRate, noDepositLine } from "@/lib/pricing";
import { ClassicLoopFeature } from "@/components/patterns/ClassicLoop";
import FleetCompare from "@/components/patterns/FleetCompare";
import QuoteEstimator from "@/components/patterns/QuoteEstimator";
import WhyTravelWithUs from "@/components/patterns/WhyTravelWithUs";
import {
  SectionHeading,
  TourCard,
  DestinationCard,
  CTABand,
} from "@/components/ui";
import VideoHero from "@/components/media/VideoHero";
import ReviewRail from "@/components/patterns/ReviewRail";
import { fetchGoogleReviews } from "@/lib/google-reviews";
import { sortReviews } from "@/lib/reviews";
import InclusionsStrip from "@/components/patterns/InclusionsStrip";
import QuickRoutes from "@/components/patterns/QuickRoutes";
import PackageCards from "@/components/patterns/PackageCards";
import { resolveHero } from "@/lib/media/hero";
import {
  getSettings,
  getFeaturedTours,
  getDestinations,
  getReviews,
} from "@/lib/data";

export const revalidate = 60;

/**
 * The homepage.
 *
 * Five sections: the film, the argument, the journeys, the places, the ask —
 * plus a sixth, the reviews, which renders only once there are reviews.
 *
 * It carried ten before — an island map, an experience rail, a fleet strip, a
 * guide profile, a long-form featured journey, three blog posts, a two-column
 * planner and an FAQ preview. None of it was badly made and all of it is still
 * in the codebase; the problem was that a visitor deciding whether to trust a
 * stranger with two weeks of their holiday had to scroll past eight arguments
 * to reach the four journeys that are the actual product. Everything cut here
 * has a page of its own already reachable from the nav, which is where someone
 * who wants that depth is going anyway.
 *
 * The grounds alternate dark, light, dark, light, dark. With ten sections that
 * rhythm was inaudible; with five it does the work of separating them, which is
 * why none of these sections needs a divider or a container edge to be legible.
 *
 * ── What came back, and why it does not undo the above ─────────────────────
 *
 * The fleet strip returned, but not as a section: it is mounted inside the
 * journeys section as a hairline footnote to the four cards, costing the page
 * no new argument ahead of the product. That was always its designed shape.
 *
 * The reviews rail is a genuine sixth section, and the one exception worth
 * making: the cut above was about moving *arguments we make about ourselves*
 * off the page, and a review is not that. It also obeys the rule that governed
 * the cut — it renders nothing while there is nothing to show, so the page
 * stays exactly five sections until real proof exists to put in it.
 */
export default async function HomePage() {
  const [settings, featuredTours, destinations, ownReviews, google] =
    await Promise.all([
      getSettings(),
      getFeaturedTours(),
      getDestinations(),
      getReviews(),
      fetchGoogleReviews(),
    ]);
  /* Our own reviews plus Google's live five (never stored; see
     lib/google-reviews.ts), in the same order /about uses. */
  const reviews = sortReviews([...ownReviews, ...google.reviews]);

  const hero = resolveHero(settings);

  return (
    <>
      {/* ══════════════════ 01 — CINEMATIC HERO ══════════════════
          Full height on phones, where a tall frame is the natural shape. On
          large screens it settles to roughly 21:9 — a film aspect — while never
          collapsing below 42rem or exceeding the viewport. */}
      <section data-hero className="relative flex min-h-[100svh] items-end overflow-hidden bg-deep lg:min-h-0 lg:h-[max(42rem,min(94svh,calc(100vw*9/21)))]">
        <VideoHero
          video={hero.video}
          variants={hero.variants}
          slides={hero.slides}
          slideshow={hero.slideshow}
        />

        {/*
          From lg up the copy shares the header's grid (Navbar: max-w-[1600px],
          lg:px-6 xl:px-10 1440:px-12 1600:px-14), so the eyebrow rule, h1 and
          CTAs start on the brand mark's left edge instead of 96–170px inside
          it. Bottom padding scales with the viewport height (80px at 800–900,
          ~97px at 1080) so the CTAs sit in proportion above the strip.
        */}
        <div className="relative z-20 mx-auto w-full max-w-wrap px-5 pb-14 pt-32 sm:pb-16 sm:pt-40 md:px-8 md:pb-20 lg:max-w-[1600px] lg:px-6 lg:pb-[max(5rem,min(9svh,7rem))] xl:px-10 min-[1440px]:px-12 min-[1600px]:px-14">
          <HeroLine delay={0.1}>
            {/* Editorial index rule — a quiet piece of magazine furniture that
                anchors the type block without adding UI decoration.

                The label is sand, not copper. Copper-light is a mid-tone
                (relative luminance 0.32), so over a mid-tone frame it cannot
                reach 4.5:1 at any scrim short of blacking the image out — it
                measured 1.19:1 against the poster's misty band. Sand clears the
                threshold under a scrim gentle enough to leave the film intact.
                The rule keeps the copper, because a 1px decorative line carries
                no text contrast requirement. */}
            <p className="flex items-center gap-4 text-sand">
              <span aria-hidden className="h-px w-10 bg-copper-light/70" />
              <span className="eyebrow">Private journeys · Sri Lanka</span>
            </p>
          </HeroLine>

          <HeroLine delay={0.25}>
            {/* The value proposition, fixed in code rather than read from the
                admin's hero_headline: it is the promise every campaign points
                at, so it should not drift with an edit in the CMS. */}
            {/* The lines are set, not left to text-wrap: balance. Balance
                breaks at a hard hyphen to even out lengths (a phone got
                "Private chauffeur-" over "driven journeys"), and once the
                compounds were held whole it stopped balancing at all.

                Line one is always "Private chauffeur-driven". In Fraunces Light
                at phone sizes it measures about 10.35em (the optical-size axis
                widens the letters as the size drops), so below sm the size
                tracks the column: 31px at 375, 32px at 390, 36px at 430. "Sri
                Lanka" takes its own short third line there, a wide, medium,
                short taper. From sm one fluid scale (49px at 640, 66px at 1024,
                84px from 1440) sets two lines of near-equal length. On a 320px
                phone line one wraps at the space after "Private", never inside
                the compound. */}
            <h1 className="h-display mt-4 max-w-5xl text-[clamp(1.625rem,calc(9.5vw-0.3rem),2.5rem)] leading-[1.06] text-sand [text-wrap:wrap] sm:text-[clamp(2.5rem,1.36rem+4.32vw,5.25rem)] sm:leading-[1.03]">
              <span className="block">
                Private <span className="whitespace-nowrap">chauffeur-driven</span>{" "}
              </span>
              journeys{" "}
              <span className="text-copper-light">
                across <span className="block whitespace-nowrap sm:inline">Sri Lanka</span>
              </span>
            </h1>
          </HeroLine>

          <HeroLine delay={0.4}>
            <p className="mt-5 max-w-[44ch] text-[16px] leading-[1.6] text-sand/80 text-pretty md:mt-7 md:max-w-[46ch] md:text-[17.5px] md:leading-[1.65]">
              Your own car and English-speaking <span className="whitespace-nowrap">chauffeur-guide,</span> from airport
              arrivals to your last beach day. One all-inclusive price per
              vehicle, from <Price usd={lowestDayRate} /> a day.
            </p>
            {/* Reassurance directly under the offer: enquiring costs nothing. */}
            <p className="mt-3 max-w-[44ch] text-[14px] leading-[1.55] text-sand/70 text-pretty md:max-w-[46ch] md:text-[15px]">
              {noDepositLine}
            </p>
          </HeroLine>

          <HeroLine delay={0.5}>
            <ul className="mt-6 flex flex-col gap-2.5 text-[14px] leading-snug text-sand/90 sm:flex-row sm:flex-wrap sm:gap-x-7 sm:gap-y-2 md:mt-7">
              {[
                "100% tailor-made itineraries",
                "English-speaking chauffeur-guides",
                "Transparent all-inclusive vehicle rates",
              ].map((b) => (
                <li key={b} className="flex items-center gap-2">
                  <Check size={16} aria-hidden className="shrink-0 text-mango" /> {b}
                </li>
              ))}
            </ul>
          </HeroLine>

          <HeroLine delay={0.6}>
            {/* Below md the fixed contact stack (WhatsAppFloat: 52px discs,
                12px from the right edge) sits beside these buttons, so they
                stop 3.5rem short of the column: at 375 and 390 the stack sits
                12px clear. From md the stack is hidden and the lane closes. */}
            <div className="mt-8 flex flex-col gap-3 pr-14 sm:flex-row sm:items-center sm:gap-4 md:mt-10 md:pr-0">
              <a
                href={waLink(`${defaultWaMessage} Could you send me a custom quote?\n\nArrival date:\nGuests:\nPlaces to visit:`)}
                target="_blank"
                rel="noopener noreferrer"
                data-wa-source="hero:quote"
                className="flex min-h-[56px] items-center justify-center gap-2 whitespace-nowrap bg-[#25D366] px-3.5 text-[13.5px] font-semibold text-[#05301C] transition-colors hover:bg-[#3ee07c] sm:gap-2.5 sm:px-7 sm:text-[14px]"
              >
                <WhatsAppMark size={22} /> Get a free quote on WhatsApp
              </a>
              <Link
                href="/winter-sun-tour-7-days"
                className="flex min-h-[56px] items-center justify-center gap-2 whitespace-nowrap border border-sand/60 px-3.5 text-[13.5px] font-semibold text-sand transition-colors hover:border-sand hover:bg-sand/10 sm:px-7 sm:text-[14px]"
              >
                See the full 7-day itinerary <ArrowRight size={16} aria-hidden />
              </Link>
            </div>
          </HeroLine>
        </div>
      </section>

      {/* The all-inclusive promise, on the hero's own ground, so "is fuel
          extra?" is answered before the first scroll. */}
      <InclusionsStrip tone="dark" />

      {/* ══════════════════ 02 — THE FLAGSHIP, PRICED ══════════════════
          Dec 2026 redesign: the product first. The flagship loop with its
          day-by-day plan and real inclusions, the 5/7/10-day alternatives, the
          four vehicles priced for a week, then an estimator that turns all of
          it into a WhatsApp message. Grounds: sand, deep, dune, palm. */}
      <ClassicLoopFeature source="classic-loop:home" />

      <PackageCards source="packages:home" />

      <FleetCompare source="fleet-compare:home" />

      <QuoteEstimator source="estimator:home" />

      {/* Routes people ask about most, each a prefilled WhatsApp quote. */}
      <QuickRoutes />

      <WhyTravelWithUs />

      {/* ══════════════════ 03 — SIGNATURE JOURNEYS ══════════════════
          The product, and the reason the two sections above are kept short. */}
      <section
        id="journeys"
        className="grain relative scroll-mt-20 overflow-hidden bg-deep section"
      >
        <div className="relative z-10 mx-auto max-w-wrap px-5 md:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              dark
              eyebrow="Signature journeys"
              title="Routes we have refined over years"
              intro="Starting points, not fixed departures — every one is reshaped around you."
            />
            <Reveal>
              <Link
                href="/tours"
                className="link-line text-[13px] uppercase tracking-[0.16em] text-copper-light"
              >
                All journeys →
              </Link>
            </Reveal>
          </div>

          {/* Hierarchy, not four identical tiles: one lead journey at editorial
              scale on its own row, three supporting beneath. Kept as separate
              rows rather than a feature-plus-side-column, because a 16:11
              feature beside three stacked 4:5 cards is a three-to-one height
              mismatch at desktop width. */}
          {featuredTours.length > 0 && (
            <>
              <div className="section-body">
                <TourCard
                  tour={featuredTours[0]}
                  index={0}
                  variant="feature"
                  dark
                />
              </div>
              {featuredTours.length > 1 && (
                <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10">
                  {featuredTours.slice(1, 4).map((t, i) => (
                    <TourCard key={t.slug} tour={t} index={i + 1} dark />
                  ))}
                </div>
              )}
            </>
          )}

          {/*
            The fleet, as a footnote to the journeys rather than a section of
            its own — which is the relationship the component was written for
            and the one it states in its own header: this is what you travel
            in. It belongs *inside* this element, not after it. Its cards are
            `bg-deep` with `text-sand`, so on the light ground of the section
            below they would be invisible, and its heading is an `h3` that
            needs this section's SectionHeading as the `h2` above it.

            So it costs no new section and no new argument before the product:
            a 140px hairline strip under the four journeys, which is the one
            place on the page where "what do we actually drive?" is the next
            question a reader has.
          */}
        </div>
      </section>

      {/* ══════════════════ 04 — DESTINATIONS ══════════════════
          Four in one row, where there were eight over two rows above a
          seven-region editorial index. The homepage's job here is to establish
          that there is range and then hand the question to /destinations, which
          is built to answer it. Four also matches what DestinationCard's own
          `sizes` attribute is written for. */}
      <section className="section">
        <div className="mx-auto max-w-wrap px-5 md:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              eyebrow="Destinations"
              title="Places worth the drive"
              intro="Ancient capitals, tea terraces, leopard country, the long southern coast — often in a single week."
            />
            {/* "Explore the map" goes to the island map on /destinations, the
                site's only map. A text link rather than a map on this page: the
                homepage stays five sections and carries no map script. */}
            <Reveal className="flex flex-wrap gap-x-7 gap-y-3">
              <Link
                href="/destinations"
                className="link-line text-[13px] uppercase tracking-[0.16em] text-copper-deep"
              >
                All destinations →
              </Link>
              <Link
                href="/destinations#island-map"
                className="link-line text-[13px] uppercase tracking-[0.16em] text-copper-deep"
              >
                Explore the map →
              </Link>
            </Reveal>
          </div>

          <div className="section-body grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {destinations.slice(0, 4).map((d, i) => (
              <DestinationCard key={d.slug} d={d} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════ 05 — IN THEIR WORDS ══════════════════
          Proof, immediately before the ask — the only point on the homepage
          where a visitor has seen the product and not yet been asked for
          anything.

          This renders nothing at all while `reviews` is empty, which is the
          state the site ships in today, so the five-section rhythm described
          above is unchanged until the first review is published through the
          admin. At that moment this appears by itself, with no deploy. That is
          the whole reason it is mounted now rather than later. */}
      <ReviewRail
        reviews={reviews}
        intro="Unedited, and written by people who have already done the drive."
      />

      {/* ══════════════════ 06 — BEGIN THE JOURNEY ══════════════════
          The same closing band as every other page on the site. The homepage
          used to end on a bespoke two-column planner instead, which meant the
          one page most likely to be a visitor's first had the one ending they
          would never see again. */}
      <CTABand />
    </>
  );
}

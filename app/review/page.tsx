import type { Metadata } from "next";
import { ExternalLink, Star } from "lucide-react";
import { PageHeader } from "@/components/ui";
import ReviewForm from "@/components/ReviewForm";
import { getSettings, getTours } from "@/lib/data";
import { safeUrl } from "@/lib/reviews";

export const revalidate = 60;

/*
  The short link guests are sent after a trip: islandroutesrilanka.com/review.

  Two ways to leave a review, and only two for now: Google (the one that helps
  search and Maps most) and a direct review written here, which lands as a
  pending draft in /admin/content/reviews. Tripadvisor, GetYourGuide and the
  rest are deliberately not offered yet.

  Not indexed: the page is for guests holding the link, not for search, and
  keeping it out of results keeps the form away from drive-by spam.
*/
export const metadata: Metadata = {
  title: "Leave a Review",
  description:
    "Travelled with Island Routes Sri Lanka? Tell us how it went. Leave a review on Google or write one here in a minute. We read every one.",
  alternates: { canonical: "/review" },
  robots: { index: false, follow: true },
};

/** Common journeys offered as suggestions under "Route or tour". */
const STANDARD_TRIPS = [
  "Airport transfer",
  "Day trip",
  "Multi-day tour",
  "Winter Sun · 7 days",
];

export default async function ReviewPage() {
  const [settings, tours] = await Promise.all([getSettings(), getTours()]);
  const googleUrl =
    safeUrl(settings.reviewUrlGoogle) ||
    safeUrl(process.env.GOOGLE_REVIEW_URL);
  const trips = Array.from(
    new Set([...STANDARD_TRIPS, ...tours.map((t) => t.title)]),
  );

  return (
    <>
      <PageHeader
        eyebrow="Guest reviews"
        title="How was your journey?"
        intro="Thank you for travelling with us. A few honest words help other travellers find a driver they can trust, and help us get better."
        slot="header-about"
      />

      <section className="bg-sand py-12 md:py-20">
        <div
          className={`mx-auto px-5 md:px-8 ${
            googleUrl ? "grid max-w-wrap gap-10 lg:grid-cols-12 lg:gap-14" : "max-w-3xl"
          }`}
        >
          {googleUrl && (
            <aside className="min-w-0 lg:col-span-5">
              <div className="border border-ink/10 bg-white/70 p-6 sm:p-8 lg:sticky lg:top-28">
                <p className="eyebrow text-copper-deep">Option 1 · Quickest</p>
                <h2 className="mt-3 font-display text-[28px] leading-tight text-ink">
                  Leave a Google review
                </h2>
                <div className="mt-3 flex gap-0.5 text-copper-deep" aria-hidden>
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star key={i} size={18} className="fill-current" />
                  ))}
                </div>
                <p className="mt-4 text-[15px] leading-relaxed text-ink/75">
                  Google reviews are what most travellers read before they
                  book. It takes a minute and opens in Google Maps.
                </p>
                <a
                  href={googleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 flex w-full items-center justify-center gap-2.5 bg-copper-deep px-6 py-4 text-[13px] uppercase tracking-[0.16em] text-sand transition-colors hover:bg-ink"
                >
                  Review us on Google <ExternalLink size={15} />
                </a>
                <p className="mt-3 text-[13px] text-ink/65">
                  You’ll need a Google account.
                </p>
              </div>
            </aside>
          )}

          <div className={googleUrl ? "min-w-0 lg:col-span-7" : ""}>
            {googleUrl && <p className="eyebrow text-copper-deep">Option 2</p>}
            <h2 className={`font-display text-[28px] leading-tight text-ink ${googleUrl ? "mt-3" : ""}`}>
              {googleUrl ? "Or write your review here" : "Write your review"}
            </h2>
            <p className="mb-8 mt-3 text-[15px] leading-relaxed text-ink/75">
              No account needed. We check every review before it appears on
              our website.
            </p>
            <ReviewForm trips={trips} />
          </div>
        </div>
      </section>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui";
import { getSettings } from "@/lib/data";
import { site } from "@/lib/site";
import {
  includedInPrice,
  paidOnTheDay,
  rateBasis,
  replyTime,
} from "@/lib/pricing";
import { changesLine, noDepositBookLine, sameDriverLine } from "@/lib/terms";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Booking Terms",
  description:
    "How booking with Island Routes Sri Lanka works: no deposit to enquire or book, nothing paid online, the same chauffeur-guide for the whole tour.",
  alternates: { canonical: "/terms" },
};

/**
 * Booking terms.
 *
 * Short on purpose. It states only what the owner has confirmed (lib/terms.ts)
 * and what the rest of the site already says about prices (lib/pricing.ts).
 * No cancellation window, refund rule, flight-delay allowance, licence number
 * or vehicle age appears here, because none has been confirmed. Add them only
 * with the real fact behind them, and bump LAST_UPDATED when you do.
 */
const LAST_UPDATED = "26 December 2026";

function Section({
  heading,
  children,
}: {
  heading: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-ink/10 py-10">
      <h2 className="h-display text-2xl text-ink md:text-3xl">{heading}</h2>
      <div className="mt-5 space-y-4 text-[16px] leading-relaxed text-ink/75">
        {children}
      </div>
    </section>
  );
}

export default async function TermsPage() {
  const s = await getSettings();

  return (
    <>
      <PageHeader
        eyebrow="Legal"
        title="Booking terms"
        intro="How booking a private driver or tour with us works, in plain words."
        note={`Last updated ${LAST_UPDATED}`}
      />

      <div className="bg-sand py-14 md:py-20">
        <div className="mx-auto max-w-3xl px-5 md:px-8">
          <Section heading="Enquiring and booking">
            <p>{noDepositBookLine}</p>
            <p>
              You tell us your dates and what you have in mind, and a planner
              replies personally, {replyTime}, with a route, the vehicle and an
              itemised price. Nothing is committed until you have that in front
              of you and say yes.
            </p>
          </Section>

          <Section heading="What the price covers">
            <p>
              Transport is priced {rateBasis}. Included in the price:
            </p>
            <ul className="list-disc space-y-1.5 pl-5">
              {includedInPrice.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
            <p>Not included, and paid on the day:</p>
            <ul className="list-disc space-y-1.5 pl-5">
              {paidOnTheDay.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          </Section>

          <Section heading="Your chauffeur-guide">
            <p>{sameDriverLine}</p>
          </Section>

          <Section heading="Changing or cancelling">
            <p>{changesLine}</p>
          </Section>

          <Section heading="Getting in touch">
            <p>
              WhatsApp us on {site.whatsappDisplay}, call {s.phoneDisplay}, or email{" "}
              <a href={`mailto:${s.email}`} className="link-line text-copper-deep">
                {s.email}
              </a>
              . How we handle the details you send is set out in our{" "}
              <Link href="/privacy" className="link-line text-copper-deep">
                privacy notice
              </Link>
              .
            </p>
          </Section>
        </div>
      </div>
    </>
  );
}

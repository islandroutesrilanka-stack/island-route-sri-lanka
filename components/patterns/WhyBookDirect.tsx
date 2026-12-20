/**
 * "Why book direct" — the argument against booking the same car through a
 * marketplace, made in three claims and one button.
 *
 * Placed on the home page, /services and the three seasonal landing pages,
 * which is where paid and organic traffic lands. Server component, no motion:
 * it can sit near the first viewport, and an entrance from opacity 0 is what
 * cost the home page its LCP before.
 *
 * The OTA figure is phrased as what platforms typically add, not as a claim
 * about any named competitor — commission rates vary by platform and listing,
 * and "typically 20–30%" is the defensible version of that statement.
 */
import Price from "@/components/Price";
import { BadgePercent, Route, MessageCircle } from "lucide-react";
import { lowestDayRate } from "@/lib/pricing";
import { waLink } from "@/lib/site";

const POINTS = [
  {
    Icon: BadgePercent,
    title: "Direct local rates",
    body: "No booking-platform commission. Online travel agencies typically add 20–30% to the same car and driver; booking with us directly, you pay the local rate.",
  },
  {
    Icon: Route,
    title: "All-inclusive daily pricing",
    body: (
      <>
        From <Price usd={lowestDayRate} /> a day per vehicle, with fuel, highway tolls, parking and your driver&rsquo;s meals and accommodation covered. Nothing to settle on the road.
      </>
    ),
  },
  {
    Icon: MessageCircle,
    title: "24/7 direct WhatsApp support",
    body: "Talk to the people who plan and drive your trip, before you book and at any hour on the road. No call centre, no ticket number.",
  },
] as const;

const MESSAGE =
  "Hi Island Routes! I'd like a direct quote for a private driver in Sri Lanka.\n\nDates:\nGuests:\nVehicle (compact SUV / crossover / electric SUV / high-roof van):\nRoute or places to visit:";

export default function WhyBookDirect({
  source = "why-book-direct",
  tone = "dune",
  className = "",
}: {
  /** Names the CTA in the WhatsApp click event. */
  source?: string;
  className?: string;
  /** Background, so it never sits dune-on-dune beside another section. */
  tone?: "dune" | "sand";
}) {
  return (
    <section className={`border-y border-ink/10 ${tone === "dune" ? "bg-dune" : "bg-sand"} py-14 md:py-20 ${className}`}>
      <div className="mx-auto max-w-wrap px-5 md:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-4">
            <p className="eyebrow text-copper-deep">Why book direct</p>
            <h2 className="h-display mt-4 text-3xl text-ink md:text-4xl">
              Why book direct on Island Routes
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-ink/70">
              Same island, same driver, no middleman. Message us and you&apos;re
              talking to the business itself.
            </p>
            <a
              href={waLink(MESSAGE)}
              target="_blank"
              rel="noopener noreferrer"
              data-wa-source={source}
              className="mt-7 inline-flex min-h-[48px] items-center gap-2.5 bg-ink px-7 py-3.5 text-[12px] uppercase tracking-[0.16em] text-sand transition-colors hover:bg-copper-deep"
            >
              <MessageCircle size={16} aria-hidden />
              Get a direct quote
            </a>
          </div>
          <ul className="grid gap-8 sm:grid-cols-3 lg:col-span-8 lg:gap-10">
            {POINTS.map(({ Icon, title, body }) => (
              <li key={title} className="border-t border-ink/15 pt-6">
                <Icon size={22} aria-hidden className="text-copper-deep" />
                <h3 className="mt-4 font-display text-xl text-ink">{title}</h3>
                <p className="mt-2.5 text-[15px] leading-relaxed text-ink/70">{body}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

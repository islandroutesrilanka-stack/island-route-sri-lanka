/**
 * Why travel with us: four promises, each one something we actually do,
 * plus a review-badge row that renders only once a real profile exists.
 *
 * `reviewProfiles` is intentionally empty. Add a Tripadvisor or Viator entry
 * here once the listing is public and has reviews; until then nothing shows,
 * so there is never a placeholder badge or an invented testimonial.
 */
import { MessageCircle, Route, PlaneLanding, Languages, ExternalLink } from "lucide-react";
import { SectionHeading } from "@/components/ui";
import { site } from "@/lib/site";

export const reviewProfiles: { name: string; href: string; summary: string }[] = [];

const POINTS = [
  {
    Icon: MessageCircle,
    title: "24/7 on WhatsApp",
    body: `One number before, during and after the trip: ${site.whatsappDisplay}. Questions answered by the people who plan your route, not a call centre.`,
  },
  {
    Icon: PlaneLanding,
    title: "Met at BIA Katunayake",
    body: "Your driver waits in arrivals with a name board, whatever time your flight lands, and the bags go straight into the car.",
  },
  {
    Icon: Route,
    title: "Stop wherever you like",
    body: "A roadside fruit stall, a tea estate, a second swim. It is your car and your day, so the plan bends around you.",
  },
  {
    Icon: Languages,
    title: "English-speaking chauffeur-guides",
    body: "Local drivers who know the roads and the stories, and who travel with you from the first day to the last.",
  },
];

export default function WhyTravelWithUs() {
  return (
    <section className="section bg-dune" aria-label="Why travel with us">
      <div className="mx-auto max-w-wrap px-5 md:px-8">
        <div>
          <SectionHeading eyebrow="Why travel with us" title="A small team that answers its own phone" />
        </div>
        <ul className="section-body grid gap-px border border-ink/10 bg-ink/10 sm:grid-cols-2 lg:grid-cols-4">
          {POINTS.map(({ Icon, title, body }) => (
            <li key={title} className="bg-dune p-6 md:p-7">
              <Icon size={26} strokeWidth={1.5} aria-hidden className="text-copper-deep" />
              <h3 className="mt-5 font-display text-xl text-ink">{title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink/70">{body}</p>
            </li>
          ))}
        </ul>

        {reviewProfiles.length > 0 && (
          <ul className="mt-10 flex flex-wrap gap-3" aria-label="Independent reviews">
            {reviewProfiles.map((p) => (
              <li key={p.name}>
                <a
                  href={p.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center gap-2 border border-ink/15 bg-white/60 px-4 text-[14px] text-ink hover:border-ink/40"
                >
                  <span className="font-semibold">{p.name}</span> {p.summary}
                  <ExternalLink size={14} aria-hidden className="text-ink/50" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

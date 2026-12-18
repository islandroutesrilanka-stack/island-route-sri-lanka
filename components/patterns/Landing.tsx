/**
 * Shared pieces for the seasonal landing pages (/south-coast-airport-transfers,
 * /south-coast-day-trips, /winter-sun-tour-7-days).
 *
 * Server Components only. Nothing here ships JavaScript: every CTA is a plain
 * link, and the WhatsApp ones are `wa.me` deep links with the message already
 * written, so a visitor on a phone is one tap from a conversation with the
 * route and the season named in it — which is the whole conversion path for
 * this business.
 *
 * None of these blocks animate in. They sit in or near the first viewport,
 * and an entrance that starts at opacity 0 is what cost the home page its LCP.
 */
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { site, waLink } from "@/lib/site";
import { ORG_ID } from "@/lib/business-schema";

/** One JSON-LD graph per page — schema.org reads @graph as sibling nodes. */
export function JsonLd({ graph }: { graph: Record<string, unknown>[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }),
      }}
    />
  );
}

/** The primary action on every landing page. */
export function WaButton({
  message,
  label = "Get a fixed quote on WhatsApp",
  dark = false,
  source,
}: {
  message: string;
  label?: string;
  dark?: boolean;
  /** Names the CTA in the WhatsApp click event (see components/WhatsAppTracker). */
  source?: string;
}) {
  return (
    <a
      href={waLink(message)}
      data-wa-source={source}
      target="_blank"
      rel="noopener noreferrer"
      className={
        dark
          ? "inline-flex min-h-[48px] items-center gap-2.5 bg-copper-light px-7 py-3.5 text-[12px] uppercase tracking-[0.16em] text-ink transition-colors hover:bg-sand"
          : "inline-flex min-h-[48px] items-center gap-2.5 bg-ink px-7 py-3.5 text-[12px] uppercase tracking-[0.16em] text-sand transition-colors hover:bg-copper-deep"
      }
    >
      <MessageCircle size={16} aria-hidden />
      {label}
    </a>
  );
}

export function SecondaryLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-[48px] items-center border border-ink/20 px-7 py-3.5 text-[12px] uppercase tracking-[0.16em] text-ink transition-colors hover:border-copper hover:text-copper-deep"
    >
      {children}
    </Link>
  );
}

export type RouteRow = {
  /** The place, as a guest would type it into a search box. */
  to: string;
  /** Typical door-to-door time from BIA in normal traffic, via the expressway. */
  time: string;
  note: string;
};

/**
 * A route table rendered as a definition list, not a <table>: on a phone the
 * three columns collapse into one card per destination without a horizontal
 * scroll, and each row's WhatsApp link names the town it was tapped from.
 */
export function RouteList({
  rows,
  messageFor,
}: {
  rows: RouteRow[];
  messageFor: (to: string) => string;
}) {
  return (
    <ul className="divide-y divide-ink/10 border-y border-ink/12">
      {rows.map((r) => (
        <li key={r.to} className="grid gap-3 py-6 md:grid-cols-12 md:items-center">
          <div className="md:col-span-3">
            <p className="font-display text-xl text-ink">{r.to}</p>
            <p className="mt-1 text-[13px] uppercase tracking-[0.14em] text-copper-deep">
              {r.time}
            </p>
          </div>
          <p className="text-[15px] leading-relaxed text-ink/70 md:col-span-6">{r.note}</p>
          <div className="md:col-span-3 md:text-right">
            <a
              href={waLink(messageFor(r.to))}
              data-wa-source={`route:${r.to}`}
              target="_blank"
              rel="noopener noreferrer"
              className="link-line inline-flex min-h-[44px] items-center gap-2 text-[13px] uppercase tracking-[0.16em] text-copper-deep"
            >
              Quote this route <ArrowRight size={14} aria-hidden />
            </a>
          </div>
        </li>
      ))}
    </ul>
  );
}

export type Related = { href: string; eyebrow: string; title: string; body: string };

/** Internal links, set as cards on the dark ground the services page uses. */
export function RelatedLinks({
  eyebrow = "Keep planning",
  title,
  items,
}: {
  eyebrow?: string;
  title: string;
  items: Related[];
}) {
  return (
    <section className="grain relative overflow-hidden bg-deep py-16 md:py-24">
      <div className="relative mx-auto max-w-wrap px-5 md:px-8">
        <p className="eyebrow text-copper-light">{eyebrow}</p>
        <h2 className="h-display mt-3 text-3xl text-sand md:text-4xl">{title}</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((i) => (
            <Link
              key={i.href}
              href={i.href}
              className="group flex flex-col border border-sand/15 p-7 transition-colors hover:border-copper-light"
            >
              <span className="eyebrow text-copper-light">{i.eyebrow}</span>
              <span className="mt-3 font-display text-xl text-sand">{i.title}</span>
              <span className="mt-3 flex-1 text-[15px] leading-relaxed text-sand/65">{i.body}</span>
              <span className="mt-5 inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.16em] text-copper-light">
                Read more
                <ArrowRight size={14} aria-hidden className="transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/** BreadcrumbList node for a top-level landing page. */
export function breadcrumb(siteUrl: string, name: string, path: string) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      { "@type": "ListItem", position: 2, name, item: `${siteUrl}${path}` },
    ],
  };
}

/** The operator as a schema node — the same TravelAgency the root layout describes. */
export function provider(siteUrl: string) {
  return {
    "@type": "TravelAgency",
    "@id": ORG_ID,
    name: site.name,
    url: siteUrl,
    logo: `${siteUrl}/logo.png?v=2`,
    telephone: `+${site.whatsappNumber}`,
    email: site.email,
  };
}

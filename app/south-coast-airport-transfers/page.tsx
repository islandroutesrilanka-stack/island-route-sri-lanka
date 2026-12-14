import type { Metadata } from "next";
import Link from "next/link";
import { Plane, Waves, Snowflake, Clock, Luggage, ShieldCheck } from "lucide-react";
import { PageHeader, CTABand } from "@/components/ui";
import { ScopeNote } from "@/components/patterns/TransportRates";
import FleetRateCards from "@/components/patterns/FleetRateCards";
import FaqPreview from "@/components/patterns/FaqPreview";
import WhyBookDirect from "@/components/patterns/WhyBookDirect";
import {
  JsonLd,
  WaButton,
  SecondaryLink,
  RouteList,
  RelatedLinks,
  breadcrumb,
  provider,
  type RouteRow,
} from "@/components/patterns/Landing";
import { siteUrl } from "@/lib/site";
import { dayRates } from "@/lib/pricing";
import { ogDefault } from "@/lib/media/registry";
import { clampDesc } from "@/lib/seo";
import InclusionsStrip from "@/components/patterns/InclusionsStrip";

export const revalidate = 60;

const PATH = "/south-coast-airport-transfers";
const TITLE = "Colombo Airport to South Coast Private Taxi";
const DESCRIPTION = clampDesc(
  "Private taxi from Colombo Airport (CMB) to Galle, Unawatuna, Ahangama, Weligama, Mirissa and Hiriketiya. Car or surfboard van, tolls included, fixed price.",
);

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: {
    type: "website",
    title: TITLE,
    description: DESCRIPTION,
    url: PATH,
    locale: "en_GB",
    images: [ogDefault],
  },
};

/*
  Times are door to door from the arrivals hall in ordinary traffic, using the
  Katunayake and Southern expressways. They are stated as ranges because the
  honest answer depends on the hour you land — a 2am arrival runs the low end,
  a Friday-evening one the high end.
*/
const routes: RouteRow[] = [
  {
    to: "Galle",
    time: "About 2 – 2½ hours",
    note: "Into the Fort or out to the villas in the hills behind it. The shortest of the south-coast runs, and the one most often booked for a late-night landing.",
  },
  {
    to: "Unawatuna",
    time: "About 2¼ – 2½ hours",
    note: "Ten minutes past Galle. Beachfront guesthouses sit down narrow lanes, so we confirm the drop-off point with your host before you land.",
  },
  {
    to: "Ahangama",
    time: "About 2½ – 3 hours",
    note: "Surf-camp and boutique-villa country. Boards ride inside the van with the luggage — tell us how many and how long.",
  },
  {
    to: "Weligama",
    time: "About 2¾ – 3 hours",
    note: "The bay where most first surf lessons happen. The van is the usual call for groups with boards or long-stay luggage.",
  },
  {
    to: "Mirissa",
    time: "About 3 – 3¼ hours",
    note: "Whale-watching season and beach-bar evenings. Expressway most of the way, then the coast road for the last stretch.",
  },
  {
    to: "Hiriketiya",
    time: "About 3¼ – 3½ hours",
    note: "The horseshoe bay past Dikwella, at the far end of the run. Worth a coffee stop on the way; your driver knows the good ones.",
  },
];

const routeMessage = (to: string) =>
  `Hi Island Route! I'd like a quote for a private transfer from Colombo Airport (BIA) to ${to}.\n\nFlight number:\nArrival date & time:\nGuests:\nSurfboards (how many / length):\nHotel or villa name:`;

const GENERAL_MESSAGE =
  "Hi Island Route! I'd like a quote for a private airport transfer between Colombo Airport (BIA) and the South Coast.\n\nDirection (arriving / departing):\nTown (Galle / Unawatuna / Ahangama / Weligama / Mirissa / Hiriketiya):\nFlight number & date:\nGuests:\nSurfboards:";

const promises = [
  [Plane, "Met at arrivals", "Your driver is in the arrivals hall with your name, and tracks the flight — a delay moves the pickup, not the price."],
  [Snowflake, "Air-conditioned, insured", "Late-model cars and vans, maintained and matched to your group and luggage."],
  [Waves, "Room for boards", "The high-roof Toyota HiAce van carries up to 8 guests with surfboards inside, out of the sun and the rain."],
  [Clock, "Any hour, any day", "Flights land at all hours, and so do we. Late-night and early-morning flights are routine."],
  [Luggage, "Fixed price, per vehicle", "One price per vehicle, not per person, with expressway tolls and parking inside it. Agreed on WhatsApp before you fly, with nothing added on the day."],
  [ShieldCheck, "English-speaking driver", "A professional host at the wheel, who can stop for SIM cards, cash or a first kottu on the way."],
] as const;

const faqs = [
  {
    q: "How much is a taxi from Colombo Airport to Weligama, Mirissa or Galle?",
    a: `Airport transfers are a fixed price per vehicle, not per person, and depend on the town and on which vehicle you need — a compact SUV or sedan for up to 3, a crossover SUV or MPV for up to 4, an electric or hybrid SUV for up to 4, or the high-roof tour van for up to 8 with boards. Expressway tolls and parking are included, so the figure we confirm on WhatsApp — usually within hours — is the figure you pay. If you keep the driver for the days that follow, our all-inclusive daily rates are ${dayRates.map((r) => `US$${r.usdPerDay} for the ${r.label}, ${r.pax}`).join(", ")}.`,
  },
  {
    q: "How long does it take from Colombo Airport to the South Coast?",
    a: "From the arrivals hall it is about 2 to 2½ hours to Galle, around 3 hours to Weligama or Mirissa, and 3¼ to 3½ hours to Hiriketiya, almost all of it on the Katunayake and Southern expressways. The slow part is getting round Colombo: on weekday rush hours or a Friday evening, allow up to an extra hour. Night landings usually run at the quick end.",
  },
  {
    q: "Do we pay for tolls, or the driver's meals? And should we tip?",
    a: "Tolls, parking and fuel are already in the price, and on longer trips so are the driver's meals and accommodation — there is nothing to settle with the driver on the day. Tipping is never added to the bill and is entirely up to you; if your driver looked after you well, a tip at the end is appreciated.",
  },
  {
    q: "Can you carry surfboards?",
    a: "Yes. The high-roof Toyota HiAce van takes boards inside alongside the luggage — tell us how many boards and their length when you book so we send the right vehicle.",
  },
  {
    q: "What happens if my flight is delayed?",
    a: "Send us your flight number rather than just the time. We track the arrival, and the driver adjusts to the real landing time at no extra cost.",
  },
  {
    q: "Can you take us from the South Coast back to the airport?",
    a: "Yes — departures run the same routes in reverse. We work back from your flight time with a sensible buffer for check-in, and will suggest an earlier start on Friday and public-holiday evenings.",
  },
  {
    q: "Can we stop on the way?",
    a: "Of course. A coffee, an ATM, a SIM card or a sunset stop at Galle Fort are all easy to fit in — just tell your driver.",
  },
];

export default function SouthCoastAirportTransfersPage() {
  const url = `${siteUrl}${PATH}`;
  const graph = [
    {
      "@type": "TaxiService",
      "@id": `${url}#service`,
      name: "Colombo Airport (BIA) to South Coast private transfers",
      description: DESCRIPTION,
      url,
      serviceType: "Private airport transfer",
      provider: provider(siteUrl),
      areaServed: ["Galle", "Unawatuna", "Ahangama", "Weligama", "Mirissa", "Hiriketiya"].map(
        (name) => ({ "@type": "Place", name, address: { "@type": "PostalAddress", addressCountry: "LK" } }),
      ),
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Vehicles",
        itemListElement: dayRates.map((r) => ({
          "@type": "Offer",
          name: r.label,
          description: r.suits,
          price: r.usdPerDay,
          priceSpecification: { "@type": "UnitPriceSpecification", price: r.usdPerDay, priceCurrency: "USD", unitText: "DAY" },
          priceCurrency: "USD",
          availability: "https://schema.org/InStock",
          url,
        })),
      },
    },
    breadcrumb(siteUrl, "South Coast airport transfers", PATH),
  ];

  return (
    <>
      <JsonLd graph={graph} />

      <PageHeader
        eyebrow="Colombo Airport · South Coast · Dec – Apr"
        title="From the arrivals hall to the beach, in one ride"
        intro="A private car with driver from Colombo Airport (CMB / Bandaranaike International) to Galle, Unawatuna, Ahangama, Weligama, Mirissa and Hiriketiya. Air-conditioned cars, surfboard-friendly vans, and one fixed price — tolls included — agreed before you fly."
        slot="header-services"
      />


      <InclusionsStrip />

      <section className="py-14 md:py-20">
        <div className="mx-auto max-w-wrap px-5 md:px-8">
          <div className="flex flex-wrap items-center gap-4">
            <WaButton message={GENERAL_MESSAGE} />
            <SecondaryLink href="/book">Plan a longer trip</SecondaryLink>
          </div>
          <p className="mt-4 text-[13px] text-ink/60">
            Peak season runs December to April and the best drivers book up — send your flight number and we hold the car.
          </p>

          <ul className="mt-14 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {promises.map(([Icon, title, body]) => (
              <li key={title} className="flex gap-4">
                <Icon size={22} aria-hidden className="mt-0.5 shrink-0 text-copper-deep" />
                <div>
                  <h2 className="font-display text-lg text-ink">{title}</h2>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-ink/65">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-ink/10 bg-dune py-16 md:py-24">
        <div className="mx-auto max-w-wrap px-5 md:px-8">
          <p className="eyebrow text-copper-deep">Routes &amp; drive times</p>
          <h2 className="h-display mt-4 text-3xl text-ink md:text-4xl">
            Where we drive, and how long it takes
          </h2>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-ink/65">
            Every run uses the expressway from the airport to the coast. Tap a town and the WhatsApp message is already written — add your flight and send.
          </p>
          <div className="mt-10">
            <RouteList rows={routes} messageFor={routeMessage} />
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="mx-auto grid max-w-wrap gap-12 px-5 md:grid-cols-12 md:px-8">
          <div className="md:col-span-5">
            <p className="eyebrow text-copper-deep">Choose your vehicle</p>
            <h2 className="h-display mt-4 text-3xl text-ink md:text-4xl">Car for two, van for the boards</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-ink/65">
              The airport fare is fixed per transfer. If you keep the driver for the days that follow — a{" "}
              <Link href="/south-coast-day-trips" className="link-line text-copper-deep">Yala safari or the drive up to Ella</Link>
              {" "}— these are the daily rates, and the airport run becomes day one.
            </p>
          </div>
          <div className="md:col-span-7">
            <FleetRateCards />
          </div>
        </div>
        <div className="mx-auto mt-14 max-w-wrap px-5 md:px-8">
          <ScopeNote />
        </div>
      </section>

      <WhyBookDirect source="why-direct:airport-transfers" />

      <FaqPreview faqs={faqs} />

      <RelatedLinks
        title="Staying on the South Coast? Go further."
        items={[
          {
            href: "/south-coast-day-trips",
            eyebrow: "From the coast",
            title: "Yala, Udawalawe & Ella day trips",
            body: "Leopards at dawn, elephants by the reservoir, or the Nine Arch Bridge — with pickup from your beach hotel.",
          },
          {
            href: "/winter-sun-tour-7-days",
            eyebrow: "7 days",
            title: "The Winter Sun tour",
            body: "Airport to Sigiriya, Kandy, Ella and Yala, ending on the South Coast. One driver, one fixed price.",
          },
          {
            href: "/destinations",
            eyebrow: "Where to stay",
            title: "Destinations",
            body: "Galle, Mirissa, Weligama and the rest of the island, region by region.",
          },
        ]}
      />

      <CTABand
        title="Landing soon?"
        body="Send your flight number and the town you're heading to. We'll reply with a fixed price for the right vehicle — no forms, no pressure."
      />
    </>
  );
}

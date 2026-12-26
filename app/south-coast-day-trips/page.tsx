import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, MapPin } from "lucide-react";
import { PageHeader, CTABand } from "@/components/ui";
import FleetRateCards from "@/components/patterns/FleetRateCards";
import FaqPreview from "@/components/patterns/FaqPreview";
import WhyBookDirect from "@/components/patterns/WhyBookDirect";
import { JsonLd, WaButton, SecondaryLink, RelatedLinks, breadcrumb, provider } from "@/components/patterns/Landing";
import { siteUrl, waLink } from "@/lib/site";
import { dayRates, rateById } from "@/lib/pricing";
import { ogDefault } from "@/lib/media/registry";
import { clampDesc } from "@/lib/seo";
import InclusionsStrip from "@/components/patterns/InclusionsStrip";

export const revalidate = 60;

const PATH = "/south-coast-day-trips";
const TITLE = "Yala Safari Day Trip from Mirissa & Galle";
const DESCRIPTION = clampDesc(
  "Private Yala safari day trips from Mirissa, Weligama and Galle, plus Udawalawe elephants and Ella. Hotel pickup, priced per vehicle, quoted on WhatsApp.",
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

type Trip = {
  slug: string;
  name: string;
  eyebrow: string;
  /** Typical one-way drive from Mirissa; Galle adds about an hour, Hiriketiya saves about half of one. */
  drive: string;
  leave: string;
  body: string;
  bullets: string[];
  tour: string;
  message: string;
};

const ask = (trip: string) =>
  `Hi Island Routes! I'm staying on the South Coast and would like a quote for a private ${trip}.\n\nStaying at (hotel / town):\nDate:\nGuests:\nVehicle (compact SUV / crossover / electric SUV / high-roof van):`;

const trips: Trip[] = [
  {
    slug: "yala",
    name: "Yala leopard safari",
    eyebrow: "Wildlife · dawn or dusk",
    drive: "About 2½ – 3 hours each way from Mirissa",
    leave: "Leave around 3:30am for the dawn gate, or after lunch for the dusk drive",
    body: "One of the highest leopard densities anywhere, with elephants, sloth bears and crocodile-lined lagoons — tracked from a private 4×4, never a shared one.",
    bullets: ["Private jeep with an experienced tracker-driver", "Park permits arranged for you", "Pickup and drop-off at your beach hotel"],
    tour: "/tours/yala-leopard-safari",
    message: ask("Yala safari day trip"),
  },
  {
    slug: "udawalawe",
    name: "Udawalawe elephant safari",
    eyebrow: "Wildlife · half day",
    drive: "About 2 – 2½ hours each way from Mirissa",
    leave: "An easier start than Yala — dawn or afternoon game drives both work",
    body: "Almost guaranteed elephant herds on open grassland beneath the escarpment, plus feeding time at the Elephant Transit Home for orphaned calves.",
    bullets: ["Reliable herds all year", "Elephant Transit Home visit", "Good pick for families with younger children"],
    tour: "/tours/udawalawe-elephant-safari",
    message: ask("Udawalawe elephant safari day trip"),
  },
  {
    slug: "ella",
    name: "Ella & the Nine Arch Bridge",
    eyebrow: "Hill country · full day",
    drive: "About 3 – 3½ hours each way from Mirissa",
    leave: "Early start, home after dark — or stay a night and make it two easy days",
    body: "The blue train crossing the Nine Arch Bridge, the short climb up Little Adam's Peak, and Rawana Falls on the road back down. Cool air after a week of beach.",
    bullets: ["Timed for a train crossing at the bridge", "Little Adam's Peak and Rawana Falls", "Tea-country views the whole way up"],
    tour: "/tours/ella-nine-arch-day-tour",
    message: ask("Ella & Nine Arch Bridge day trip"),
  },
];

const faqs = [
  {
    q: "Can I do Yala as a day trip from Mirissa or Weligama?",
    a: "Yes, and it is the most popular trip we run from the coast. For the dawn drive we leave around 3:30am to reach the park gate as it opens, and have you back by early afternoon. The dusk drive leaves after lunch and returns after dark.",
  },
  {
    q: "Half-day or full-day Yala safari?",
    a: "For most people, half a day. Animals are most active in the first and last hours of light, and in the midday heat full-day jeeps spend a long break parked at a rest point, so a dawn or afternoon half-day sees most of what a full day does with far less time in the jeep. A full day suits keen photographers and birders.",
  },
  {
    q: "Can we do a safari on the way to Ella instead of coming back?",
    a: "Yes — it is one of the most-asked-for routes. We collect you from your beach hotel, you do a Yala or Udawalawe game drive on the way, and we drop you at your Ella guesthouse that evening. It is a one-way day at the normal daily rate, with the jeep and park tickets quoted on top. It also works in reverse, Ella to the beach.",
  },
  {
    q: "Is Ella too far for one day from the South Coast?",
    a: "It is a long day — roughly three hours each way from Mirissa, more from Galle. It works, but many guests prefer to stay one night in Ella and come back the next afternoon, or continue on to Yala and loop back to the coast. We can price either.",
  },
  {
    q: "How is a day trip priced?",
    a: `The vehicle and driver are a fixed daily rate — ${dayRates.map((r) => `US$${r.usdPerDay} for the ${r.label}, ${r.pax}`).join(", ")}, per vehicle, not per person, with fuel, tolls, parking and the driver's costs included. Safari jeeps and park entrance tickets are not part of the vehicle rate: we quote them alongside it at the current park price, so you get one total on WhatsApp before you confirm.`,
  },
  {
    q: "Yala or Udawalawe?",
    a: "Yala for leopards and the wider mix of wildlife; Udawalawe for close, near-certain elephant sightings and a gentler day. Yala's main block usually closes for about a month in the dry season (roughly mid-September to mid-October), so in the December to April peak both are open.",
  },
  {
    q: "Do you pick up from our hotel?",
    a: "Yes — from anywhere between Galle and Tangalle, including Unawatuna, Ahangama, Weligama, Mirissa and Hiriketiya, and you are dropped back at the door.",
  },
];

export default function SouthCoastDayTripsPage() {
  const url = `${siteUrl}${PATH}`;
  const graph = [
    {
      "@type": "ItemList",
      "@id": `${url}#trips`,
      name: "Day trips from Sri Lanka's South Coast",
      itemListElement: trips.map((t, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "TouristTrip",
          name: t.name,
          description: t.body,
          url: `${siteUrl}${t.tour}`,
          touristType: ["Wildlife", "Nature", "Sightseeing"],
          provider: provider(siteUrl),
          offers: {
            "@type": "Offer",
            priceCurrency: "USD",
            price: rateById("car").usdPerDay,
            availability: "https://schema.org/InStock",
            url,
            priceSpecification: {
              "@type": "UnitPriceSpecification",
              price: rateById("car").usdPerDay,
              priceCurrency: "USD",
              unitCode: "DAY",
              description:
                "Private vehicle with English-speaking driver, per vehicle per day, from. Safari jeep and park tickets quoted separately.",
            },
          },
        },
      })),
    },
    breadcrumb(siteUrl, "South Coast day trips", PATH),
  ];

  return (
    <>
      <JsonLd graph={graph} />

      <PageHeader
        eyebrow="From Galle, Weligama, Mirissa & Hiriketiya"
        title="Leopards, elephants and the Nine Arch Bridge — back by dinner"
        intro="Staying in Mirissa, Weligama, Galle or Hiriketiya this season? Your own driver picks you up at the hotel for a Yala safari, an Udawalawe elephant drive or the road up to Ella, and brings you back to the beach — or drops you in Ella if you are moving on."
        slot="header-experiences"
      />


      <InclusionsStrip />

      <section className="py-14 md:py-20">
        <div className="mx-auto max-w-wrap px-5 md:px-8">
          <div className="flex flex-wrap items-center gap-4">
            <WaButton message={ask("day trip from the South Coast (Yala / Udawalawe / Ella)")} />
            <SecondaryLink href="/south-coast-airport-transfers">Airport transfers</SecondaryLink>
          </div>

          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {trips.map((t) => (
              <article key={t.slug} id={t.slug} className="flex scroll-mt-28 flex-col border border-ink/12 bg-white/40 p-7">
                <p className="eyebrow text-copper-deep">{t.eyebrow}</p>
                <h2 className="h-display mt-3 text-2xl text-ink">{t.name}</h2>
                <p className="mt-4 text-[15px] leading-relaxed text-ink/70">{t.body}</p>
                <ul className="mt-5 space-y-2 text-[14px] text-ink/70">
                  {t.bullets.map((b) => (
                    <li key={b} className="flex gap-2.5">
                      <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-copper-deep" />
                      {b}
                    </li>
                  ))}
                </ul>
                <dl className="mt-6 space-y-2 border-t border-ink/10 pt-5 text-[13px] text-ink/65">
                  <div className="flex gap-2.5">
                    <dt><Clock size={15} aria-label="Drive time" className="mt-0.5 text-copper-deep" /></dt>
                    <dd>{t.drive}</dd>
                  </div>
                  <div className="flex gap-2.5">
                    <dt><MapPin size={15} aria-label="Timing" className="mt-0.5 text-copper-deep" /></dt>
                    <dd>{t.leave}</dd>
                  </div>
                </dl>
                <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 pt-7">
                  <a
                    href={waLink(t.message)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center bg-ink px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-sand transition-colors hover:bg-copper-deep"
                  >
                    Get a free quote on WhatsApp
                  </a>
                  <Link
                    href={t.tour}
                    className="link-line inline-flex min-h-[44px] items-center gap-2 text-[12px] uppercase tracking-[0.16em] text-copper-deep"
                  >
                    See the full itinerary <ArrowRight size={14} aria-hidden />
                  </Link>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-6 text-[13px] text-ink/60">
            Drive times are from Mirissa in ordinary traffic. Galle and Unawatuna add roughly an hour; Hiriketiya saves about half of one.
          </p>
        </div>
      </section>

      <section className="border-t border-ink/10 bg-dune py-16 md:py-24">
        <div className="mx-auto grid max-w-wrap gap-12 px-5 md:grid-cols-12 md:px-8">
          <div className="md:col-span-5">
            <p className="eyebrow text-copper-deep">Make it two days — or one way</p>
            <h2 className="h-display mt-4 text-3xl text-ink md:text-4xl">Ella and Yala, one loop</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-ink/65">
              The classic from the coast: up to Ella on day one, a night in the hills, then down through the dry zone for an afternoon safari at Yala and back to the beach — or stay near the park for the dawn drive. Same driver, same daily rate, no backtracking.
            </p>
            <p className="mt-4 text-[15px] leading-relaxed text-ink/65">
              Moving on rather than coming back? Take the one-way version: beach hotel to a Yala or Udawalawe safari, then on to Ella the same evening, all in a single day of driving.
            </p>
            <div className="mt-7">
              <WaButton
                message={"Hi Island Routes! I'm on the South Coast and interested in a 2-day Ella + Yala loop.\n\nStaying at:\nDates:\nGuests:\nVehicle (compact SUV / crossover / electric SUV / high-roof van):"}
                label="Quote the 2-day loop"
              />
            </div>
          </div>
          <div className="md:col-span-7">
            <FleetRateCards />
          </div>
        </div>
      </section>

      <WhyBookDirect source="why-direct:day-trips" tone="sand" />

      <FaqPreview faqs={faqs} />

      <RelatedLinks
        title="More from the South Coast"
        items={[
          {
            href: "/tours/galle-south-coast-day-tour",
            eyebrow: "Day tour",
            title: "Galle Fort & the South Coast",
            body: "Ramparts, lighthouse and the stilt fishermen — an easy day closer to home.",
          },
          {
            href: "/winter-sun-tour-7-days",
            eyebrow: "7 days",
            title: "The Winter Sun tour",
            body: "Sigiriya, Kandy, Ella and Yala before the beach — the whole island in one week.",
          },
          {
            href: "/experiences/wildlife",
            eyebrow: "Experiences",
            title: "Wildlife in Sri Lanka",
            body: "Leopards, elephants, whales and birds — where and when to see each.",
          },
        ]}
      />

      <CTABand
        title="Pick a day, we'll pick you up"
        body="Tell us where you're staying and which trip you fancy. You'll get one total — driver, vehicle, and jeep where needed — on WhatsApp before you commit."
      />
    </>
  );
}

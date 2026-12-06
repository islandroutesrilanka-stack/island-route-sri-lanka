import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader, CTABand } from "@/components/ui";
import { TripCost, InclusionList } from "@/components/patterns/TransportRates";
import FaqPreview from "@/components/patterns/FaqPreview";
import WhyBookDirect from "@/components/patterns/WhyBookDirect";
import { JsonLd, WaButton, SecondaryLink, RelatedLinks, breadcrumb, provider } from "@/components/patterns/Landing";
import { siteUrl } from "@/lib/site";
import { dayRates, rateById, lowestDayRate } from "@/lib/pricing";
import { ogDefault } from "@/lib/media/registry";
import { clampDesc } from "@/lib/seo";

export const revalidate = 60;

const PATH = "/winter-sun-tour-7-days";
const DAYS = 7;
const TITLE = "7-Day Sri Lanka Itinerary with Private Driver";
const DESCRIPTION = clampDesc(
  `A 7-day Sri Lanka itinerary with your own driver for December to April: Sigiriya, Kandy, the Kandy to Ella train, a Yala safari and the South Coast. From US$${rateById("car").usdPerDay * DAYS} per vehicle for the week, tolls and fuel included.`,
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
  The same route as the "Essential Sri Lanka" journey (/tours/essential-sri-lanka-7-days),
  written for the winter-sun traveller: the cultural triangle and hill country
  are dry and bright from January, Yala's main block is open, and the south-west
  coast is in its calm-sea season — which is the reason to end there.
*/
const itinerary = [
  {
    day: 1,
    place: "Airport → Sigiriya",
    drive: "About 3½ – 4 hours",
    detail: "Met at arrivals at Bandaranaike International and driven north into the Cultural Triangle. Evening at leisure beneath the rock.",
  },
  {
    day: 2,
    place: "Sigiriya & Dambulla",
    drive: "Short hops",
    detail: "A sunrise climb of Sigiriya before the heat, then the painted cave temples of Dambulla. Optional elephant safari at Minneriya in the late afternoon.",
  },
  {
    day: 3,
    place: "Kandy",
    drive: "About 2½ hours",
    detail: "South through spice gardens to the hill capital — the Temple of the Sacred Tooth Relic and an evening walk around Kandy Lake.",
  },
  {
    day: 4,
    place: "The Kandy to Ella train",
    drive: "Train, or about 5 hours by road",
    detail: "Ride the famous tea-country railway from Kandy to Ella while your driver takes the luggage ahead by road and meets you at the station. Sunset from Little Adam's Peak.",
  },
  {
    day: 5,
    place: "Ella → Yala",
    drive: "About 2½ – 3 hours",
    detail: "The Nine Arch Bridge in morning light and Rawana Falls, then down through the dry zone to the edge of Yala National Park.",
  },
  {
    day: 6,
    place: "Yala safari → South Coast",
    drive: "About 2½ – 3 hours after the drive",
    detail: "A dawn game drive in leopard country in a private jeep, then west along the coast to Mirissa, Weligama or Galle.",
  },
  {
    day: 7,
    place: "Beach morning → Airport",
    drive: "About 2½ – 3 hours",
    detail: "A last swim, then the expressway back to the airport — or stay on at the beach and we'll collect you when you're ready.",
  },
];

const MESSAGE = `Hi Island Route! I'm interested in the 7-Day Winter Sun Tour (Airport → Sigiriya → Kandy → Ella → Yala → South Coast).\n\nArrival date:\nGuests:\nVehicle (sedan / SUV / KDH van / BYD electric):\nHelp with hotels (yes / no):`;

const faqs = [
  {
    q: "How much does the 7-day Winter Sun tour cost?",
    a: `Private transport for the full seven days is ${dayRates.map((r) => `US$${r.usdPerDay * DAYS} in the ${r.label} (US$${r.usdPerDay} a day, ${r.pax})`).join(", ")} — per vehicle, not per person, with fuel, tolls, parking and the driver's accommodation and meals included. Hotels, entrance tickets, the train fare and the safari jeep are separate, and we can quote any of them alongside.`,
  },
  {
    q: "Is 7 days enough for Sri Lanka?",
    a: "It is enough for the classic loop — the Cultural Triangle, Kandy, the hill country, a safari and the beach — because having your own driver means no waiting for buses or connections, and the drives are timed around the sights. It is a full week rather than a slow one. If you can add days, an extra night in Ella or two more on the beach is the best use of them.",
  },
  {
    q: "Why hire a private driver rather than take trains and buses?",
    a: "You can do this route by public transport, but it costs you most of a day each time you change towns. With a driver the luggage stays in the car, you stop where you like, and the airport pickup and the long run from Yala to the coast are door to door. The price is per vehicle, not per person, so a family or group shares one daily rate.",
  },
  {
    q: "Is December to April a good time for this route?",
    a: "It is the best time. The south and west coasts are in their dry, calm-sea season, the Cultural Triangle and hill country are at their brightest from January, and Yala is open. December can still bring some rain inland, usually in short afternoon bursts.",
  },
  {
    q: "Can we change the route or add days?",
    a: "Yes — it is your car and your driver, so the itinerary is a starting point. The most common changes are an extra night in Ella, a second beach day, or swapping Yala for Udawalawe for a gentler elephant safari.",
  },
  {
    q: "Do we have to take the train to Ella?",
    a: "No, but most people want to. Your driver carries the luggage by road and meets you at the station. Reserved seats sell out early in peak season, so tell us your dates soon if the train matters to you.",
  },
  {
    q: "Do you book the hotels?",
    a: "The rate covers transport only, so you are free to book your own stays. If you would rather not, tick the hotel option when you ask and a planner will shortlist and reserve places along the route for you.",
  },
];

export default function WinterSunTourPage() {
  const url = `${siteUrl}${PATH}`;
  const graph = [
    {
      "@type": "TouristTrip",
      "@id": `${url}#trip`,
      name: "7-Day Sri Lanka Winter Sun Tour",
      description: DESCRIPTION,
      url,
      touristType: ["Culture", "Wildlife", "Beach"],
      provider: provider(siteUrl),
      itinerary: {
        "@type": "ItemList",
        numberOfItems: itinerary.length,
        itemListElement: itinerary.map((d) => ({
          "@type": "ListItem",
          position: d.day,
          item: { "@type": "TouristDestination", name: d.place, description: d.detail },
        })),
      },
      offers: dayRates.map((r) => ({
        "@type": "Offer",
        name: `${r.label} — ${DAYS} days`,
        price: r.usdPerDay * DAYS,
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
        url,
        description: `Private ${r.label.toLowerCase()} with English-speaking driver for ${DAYS} days, per vehicle. Accommodation, entrance fees and safari jeep not included.`,
      })),
    },
    breadcrumb(siteUrl, "7-Day Winter Sun Tour", PATH),
  ];

  return (
    <>
      <JsonLd graph={graph} />

      <PageHeader
        eyebrow="7-day itinerary · private driver · December to April"
        title="The Winter Sun tour: rock, rails, leopards, then the beach"
        intro="A 7-day Sri Lanka itinerary with one private driver, the whole island in the right order — up to Sigiriya, through Kandy and the tea hills on the train to Ella, down to Yala for leopards, and out onto the South Coast for the last of it."
        note={`From US$${lowestDayRate} a day per vehicle, all transport costs included. Hotels not included.`}
        slot="header-tours"
      />

      <section className="py-14 md:py-20">
        <div className="mx-auto max-w-wrap px-5 md:px-8">
          <div className="flex flex-wrap items-center gap-4">
            <WaButton message={MESSAGE} label="Check my dates on WhatsApp" />
            <SecondaryLink href="/book">Plan it in detail</SecondaryLink>
          </div>

          <div className="mt-14 grid gap-14 lg:grid-cols-12">
            <ol className="lg:col-span-7">
              {itinerary.map((d) => (
                <li key={d.day} className="grid grid-cols-[3.5rem_1fr] gap-4 border-t border-ink/12 py-6 first:border-t-0 first:pt-0">
                  <span className="font-display text-3xl leading-none text-copper-deep">
                    {String(d.day).padStart(2, "0")}
                  </span>
                  <div>
                    <h2 className="font-display text-xl text-ink">{d.place}</h2>
                    <p className="mt-1 text-[12px] uppercase tracking-[0.14em] text-ink/55">{d.drive}</p>
                    <p className="mt-3 text-[15px] leading-relaxed text-ink/70">{d.detail}</p>
                  </div>
                </li>
              ))}
            </ol>

            <aside className="lg:col-span-5">
              <div className="border border-ink/12 bg-white/40 p-7 lg:sticky lg:top-28">
                <p className="eyebrow text-copper-deep">What it costs</p>
                <TripCost duration={`${DAYS} days`} className="mt-4" />
                <div className="mt-7">
                  <WaButton message={MESSAGE} label="Hold these dates" />
                </div>
                <Link
                  href="/tours/essential-sri-lanka-7-days"
                  className="link-line mt-5 inline-flex min-h-[44px] items-center gap-2 text-[12px] uppercase tracking-[0.16em] text-copper-deep"
                >
                  See the full journey page <ArrowRight size={14} aria-hidden />
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="border-t border-ink/10 bg-dune py-16 md:py-24">
        <div className="mx-auto max-w-wrap px-5 md:px-8">
          <p className="eyebrow text-copper-deep">Included in the daily rate</p>
          <h2 className="h-display mt-4 text-3xl text-ink md:text-4xl">Everything on the road, nothing hidden</h2>
          <InclusionList className="mt-10" columns={2} />
        </div>
      </section>

      <WhyBookDirect source="why-direct:winter-sun" tone="sand" />

      <FaqPreview faqs={faqs} />

      <RelatedLinks
        title="Shorter, longer, or just the beach"
        items={[
          {
            href: "/south-coast-airport-transfers",
            eyebrow: "Beach only",
            title: "Airport to South Coast transfers",
            body: "Straight from arrivals to Galle, Weligama, Mirissa or Hiriketiya, surfboards welcome.",
          },
          {
            href: "/south-coast-day-trips",
            eyebrow: "From the coast",
            title: "Yala, Udawalawe & Ella day trips",
            body: "Already on the beach? See the highlights in a day and sleep in your own bed.",
          },
          {
            href: "/tours/wild-coast-safari-beaches-10-days",
            eyebrow: "10 days",
            title: "Wild Coast: safari & beaches",
            body: "More time on the sand and in the parks, at a slower pace.",
          },
        ]}
      />

      <CTABand
        title="Winter sun, sorted"
        body="Send your arrival date and how many of you there are. We'll confirm the driver, the vehicle and the total on WhatsApp — usually within hours."
      />
    </>
  );
}

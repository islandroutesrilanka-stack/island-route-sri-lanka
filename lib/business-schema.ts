/**
 * The business as structured data: one TravelAgency node, described once.
 *
 * The root layout emits it on every page, and the landing pages' `provider()`
 * points back at it by `@id`, so search engines and AI assistants see a single
 * entity rather than several partial copies that might disagree.
 *
 * Prices come from `dayRates` (lib/pricing.ts) and nowhere else. The mini coach
 * and safari jeep appear without a price, because they are quoted per route.
 *
 * Nothing here is a review, a rating or a statistic. Google review content
 * can't be stored or restated under the Maps Platform terms, and an
 * `aggregateRating` we can't back up on the page would be a structured-data
 * violation.
 */
import { siteUrl, site } from "@/lib/site";
import { dayRates, money, rateBasis, transportInclusions } from "@/lib/pricing";

/** The Google Business Profile, as a stable `sameAs` URL (not the review form). */
export const googleBusinessProfile = "https://g.page/r/CXpgmlWuY9rtEBM";

/** Stable node id, so other JSON-LD blocks can reference the business. */
export const ORG_ID = `${siteUrl}/#organization`;
export const WEBSITE_ID = `${siteUrl}/#website`;

/**
 * Where we drive. The country first, then the places travellers search for by
 * name. Every one is a destination, landing page or route the site already
 * covers; none is added for keyword reach alone.
 */
const serviceAreas = [
  "Bandaranaike International Airport (CMB)",
  "Colombo",
  "Negombo",
  "Galle",
  "Weligama",
  "Mirissa",
  "Hiriketiya",
  "Yala",
  "Udawalawe",
  "Ella",
  "Nuwara Eliya",
  "Kandy",
  "Sigiriya",
  "Trincomalee",
  "Pasikudah",
  "Arugam Bay",
];

/** The kinds of trip we run, each pointing at the page that sells it. */
const tripServices: { name: string; description: string; path: string }[] = [
  {
    name: "Airport transfers",
    description:
      "Private pick-up and drop-off at Colombo Bandaranaike International Airport (CMB), to anywhere on the island, day or night.",
    path: "/south-coast-airport-transfers",
  },
  {
    name: "Private driver hire by the day",
    description: `A private vehicle and English-speaking chauffeur-guide, ${rateBasis}, all-inclusive.`,
    path: "/services",
  },
  {
    name: "Day trips",
    description:
      "Yala and Udawalawe safaris, Ella and the hill country, Galle Fort and the South Coast, with hotel pick-up.",
    path: "/south-coast-day-trips",
  },
  {
    name: "Tailor-made multi-day tours",
    description:
      "Private chauffeur-driven circuits of Sri Lanka, built around the places you want to see, priced from the same day rate.",
    path: "/tours",
  },
  {
    name: "Safari transfers",
    description:
      "Transfers to Yala, Udawalawe and Minneriya, with a 4×4 safari jeep for the game drive quoted per route.",
    path: "/experiences",
  },
  {
    name: "Surf trips and surfboard transfers",
    description:
      "Surf-coast transfers in a high-roof van that carries up to 8 guests with surfboards inside: Weligama, Hiriketiya, Arugam Bay.",
    path: "/experiences",
  },
];

/** The vehicle catalogue: one offer per published day rate, then the quoted-only vehicles. */
export function vehicleOfferCatalog() {
  return {
    "@type": "OfferCatalog",
    name: "Private chauffeur-driven vehicle hire in Sri Lanka",
    description: `Every rate is ${rateBasis}, and includes ${transportInclusions
      .slice(0, 4)
      .map((s) => s.charAt(0).toLowerCase() + s.slice(1))
      .join("; ")}.`,
    itemListElement: [
      ...dayRates.map((r) => ({
        "@type": "Offer",
        name: `${r.label} with chauffeur`,
        description: `${r.model}, ${r.pax}. ${r.suits} ${money(r.usdPerDay)} ${rateBasis}, all-inclusive.`,
        url: `${siteUrl}/services`,
        price: r.usdPerDay,
        priceCurrency: "USD",
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price: r.usdPerDay,
          priceCurrency: "USD",
          unitCode: "DAY",
          unitText: "per vehicle, per day",
        },
        itemOffered: {
          "@type": "Service",
          name: `${r.label} with English-speaking chauffeur-guide`,
          serviceType: "Private chauffeur-driven car hire",
          areaServed: { "@type": "Country", name: "Sri Lanka" },
          provider: { "@id": ORG_ID },
        },
      })),
      ...[
        ["Mini Coach with chauffeur", "For larger groups. Quoted per route."],
        ["Safari Jeep 4×4", "For game drives in Yala, Udawalawe and Minneriya. Quoted per route."],
      ].map(([name, description]) => ({
        "@type": "Offer",
        name,
        description,
        url: `${siteUrl}/book`,
        itemOffered: {
          "@type": "Service",
          name,
          serviceType: "Private chauffeur-driven vehicle hire",
          provider: { "@id": ORG_ID },
        },
      })),
    ],
  };
}

function tripCatalog() {
  return {
    "@type": "OfferCatalog",
    name: "Private travel services in Sri Lanka",
    itemListElement: tripServices.map((s) => ({
      "@type": "Offer",
      url: `${siteUrl}${s.path}`,
      itemOffered: {
        "@type": "Service",
        name: s.name,
        description: s.description,
        areaServed: { "@type": "Country", name: "Sri Lanka" },
        provider: { "@id": ORG_ID },
      },
    })),
  };
}

/** What the root layout needs from the admin-editable Site & SEO settings. */
export type BusinessSettings = {
  siteName: string;
  seoDescription: string;
  phoneE164: string;
  email: string;
  address: string;
  whatsappNumber?: string;
};

/** The site-wide graph: the business and the website it publishes. */
export function businessJsonLd(s: BusinessSettings) {
  const everyDay = {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ],
    opens: "00:00",
    closes: "23:59",
  };

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TravelAgency",
        "@id": ORG_ID,
        name: s.siteName,
        alternateName: site.shortName,
        description: s.seoDescription,
        slogan: site.tagline,
        url: siteUrl,
        logo: `${siteUrl}/logo.png?v=2`,
        image: `${siteUrl}/og-image.png?v=2`,
        telephone: s.phoneE164,
        email: s.email,
        address: {
          "@type": "PostalAddress",
          addressLocality: s.address.replace(/,\s*Sri Lanka$/i, ""),
          addressCountry: "LK",
        },
        areaServed: [
          { "@type": "Country", name: "Sri Lanka" },
          ...serviceAreas.map((name) => ({ "@type": "Place", name })),
        ],
        knowsLanguage: ["en"],
        currenciesAccepted: "USD",
        priceRange: `${money(Math.min(...dayRates.map((r) => r.usdPerDay)))}–${money(
          Math.max(...dayRates.map((r) => r.usdPerDay)),
        )} per vehicle per day`,
        openingHoursSpecification: everyDay,
        contactPoint: [
          {
            "@type": "ContactPoint",
            contactType: "reservations",
            telephone: s.phoneE164,
            email: s.email,
            url: `https://wa.me/${s.whatsappNumber || site.whatsappNumber}`,
            availableLanguage: ["English"],
            areaServed: "Worldwide",
            hoursAvailable: everyDay,
          },
        ],
        sameAs: [site.instagram, site.facebook, googleBusinessProfile],
        hasOfferCatalog: [vehicleOfferCatalog(), tripCatalog()],
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: siteUrl,
        name: s.siteName,
        inLanguage: "en",
        publisher: { "@id": ORG_ID },
      },
    ],
  };
}

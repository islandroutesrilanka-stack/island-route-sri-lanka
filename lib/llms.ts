/*
  /llms.txt and /llms-full.txt: plain-text briefs for AI assistants and
  answer engines (llmstxt.org format).

  Built from the same data the pages render, never typed out by hand. A static
  file in public/ would be quickest to write and the first thing to go stale:
  the next rate change would leave ChatGPT quoting last season's price. Rates
  come from lib/pricing.ts, contact details from the admin settings, and tours,
  destinations, services and FAQs from the same getters the pages use.
*/
import { getDestinations, getPosts, getServices, getSettings, getTours } from "@/lib/data";
import { publishedExperiences } from "@/lib/experiences";
import { ALL_FAQS, SERVICES_FAQS, type Faq } from "@/lib/faqs";
import { dayRates, money, rateBasis, replyTime, transportInclusions, serviceScope } from "@/lib/pricing";
import { changesLine, noDepositBookLine, sameDriverLine } from "@/lib/terms";
import { site, siteUrl } from "@/lib/site";
import { googleBusinessProfile } from "@/lib/business-schema";
import { southCoastTransferRoutes } from "@/lib/transfer-routes";

const u = (path: string) => `${siteUrl}${path}`;
const link = (title: string, path: string, note?: string) =>
  `- [${title}](${u(path)})${note ? `: ${note}` : ""}`;

/** The money pages, described for a reader deciding which to open. */
const MONEY_PAGES: [string, string, string][] = [
  ["Private driver & airport taxi: services and day rates", "/services", "every service, the fleet and the all-inclusive day rate for each vehicle"],
  ["Colombo Airport (CMB) to the South Coast", "/south-coast-airport-transfers", "private transfers to Galle, Unawatuna, Ahangama, Weligama, Mirissa and Hiriketiya, with drive times"],
  ["South Coast day trips", "/south-coast-day-trips", "Yala safari, Galle Fort, Udawalawe and more from Mirissa, Weligama and Galle"],
  ["7-day Sri Lanka itinerary with a private driver", "/winter-sun-tour-7-days", "a winter-sun route with the transport priced from the day rate"],
];

async function facts() {
  const s = await getSettings();
  const wa = s.whatsappNumber || site.whatsappNumber;
  const phone = s.phoneE164 || site.phoneE164;
  const email = s.email || site.email;
  return { s, wa, phone, email, waUrl: `https://wa.me/${wa}`, phoneDisplay: s.phoneDisplay || site.whatsappDisplay };
}

function rateLines(): string[] {
  return dayRates.map(
    (r) =>
      `- ${r.label}: ${money(r.usdPerDay)} per day (${money(r.usdPerDay * 7)} for 7 days). ${r.model}. ${r.pax}. ${r.suits}`,
  );
}

function header(name: string, tagline: string): string[] {
  return [
    `# ${name}`,
    "",
    `> ${name} is a Sri Lanka travel company offering private chauffeur-driven transport: airport transfers, private driver hire by the day, day trips and tailor-made multi-day tours, with an English-speaking chauffeur guide. Prices are all-inclusive day rates charged per vehicle, not per person, and trips are booked direct on WhatsApp. ${tagline}`.trim(),
    "",
  ];
}

function keyFacts(f: Awaited<ReturnType<typeof facts>>): string[] {
  return [
    "## Key facts",
    "",
    `- Based in ${f.s.address || site.address}. Operates island-wide, with most guests on the South Coast (Galle, Weligama, Mirissa, Hiriketiya, Yala) from December to April and the East Coast (Trincomalee, Pasikuda, Arugam Bay) and the Cultural Triangle from May to September.`,
    `- Prices are in US dollars, ${rateBasis}. Lowest rate: ${money(Math.min(...dayRates.map((r) => r.usdPerDay)))} per day.`,
    `- Every day rate includes: ${transportInclusions.slice(0, 4).map((x) => x[0].toLowerCase() + x.slice(1)).join("; ")}. No hidden charges.`,
    "- Not included: your hotels, your own meals and entrance tickets. Hotel booking help is available on request, as an option.",
    "- The mini coach (larger groups) and the 4×4 safari jeep are quoted per route.",
    `- Booking: message on WhatsApp with dates, number of guests, pickup point and the places you want to see. A planner replies, ${replyTime}, with a route and a fixed price. ${noDepositBookLine}`,
    `- Changes: ${changesLine}`,
    `- Driver: ${sameDriverLine}`,
    "- WhatsApp support 24/7, including for late-night and early-morning flights.",
    "",
    "## Day rates (per vehicle, per day, all-inclusive)",
    "",
    ...rateLines(),
    "",
    "## Contact and booking",
    "",
    `- WhatsApp: ${f.phoneDisplay} (${f.waUrl})`,
    `- Phone: ${f.phone}`,
    `- Email: ${f.email}`,
    `- Booking enquiry form: ${u("/book")}`,
    `- Google Business Profile: ${googleBusinessProfile}`,
    `- Instagram: ${site.instagram}`,
    `- Facebook: ${site.facebook}`,
    "",
  ];
}

/** /llms.txt: the concise index. */
export async function buildLlmsTxt(): Promise<string> {
  const f = await facts();
  const [tours, destinations] = await Promise.all([getTours(), getDestinations()]);
  const experiences = publishedExperiences(tours);

  return [
    ...header(f.s.siteName || site.name, ""),
    ...keyFacts(f),
    "## Services",
    "",
    ...MONEY_PAGES.map(([t, p, n]) => link(t, p, n)),
    link("Curated journeys", "/tours", "drivable itineraries to take as written or adapt, priced from the day rate"),
    link("Experiences", "/experiences", "trips by interest: wildlife, surf, beaches, culture, tea country and more"),
    "",
    "## Journeys",
    "",
    ...tours.map((t) => link(t.title, `/tours/${t.slug}`, `${t.duration}. ${t.excerpt}`)),
    "",
    "## Destinations",
    "",
    ...destinations.map((d) => link(d.name, `/destinations/${d.slug}`, `${d.region}. Best time: ${d.bestTime}.`)),
    "",
    ...(experiences.length
      ? ["## Experiences", "", ...experiences.map((e) => link(e.category.name, `/experiences/${e.category.slug}`, e.category.blurb)), ""]
      : []),
    "## About and help",
    "",
    link("About Island Routes", "/about", "who we are, how we work and guest reviews"),
    link("FAQ", "/faq", "pricing, what's included, booking, airport pickups and drivers"),
    link("Book or ask for a quote", "/book"),
    "",
    "## Optional",
    "",
    link("Full detail for AI assistants", "/llms-full.txt", "every service, vehicle, journey itinerary, destination and FAQ in one file"),
    link("Travel journal", "/blog"),
    link("Gallery", "/gallery"),
    "",
  ].join("\n");
}

const faqBlock = (faqs: Faq[]) => faqs.flatMap((q) => [`### ${q.q}`, "", q.a, ""]);

/** /llms-full.txt: the same facts plus everything a planner would tell you. */
export async function buildLlmsFullTxt(): Promise<string> {
  const f = await facts();
  const [tours, destinations, services, posts] = await Promise.all([
    getTours(),
    getDestinations(),
    getServices(),
    getPosts(),
  ]);
  const experiences = publishedExperiences(tours);

  // SERVICES_FAQS repeats some of ALL_FAQS; show each question once.
  const seen = new Set<string>();
  const faqs = [...SERVICES_FAQS, ...ALL_FAQS].filter((q) => !seen.has(q.q) && seen.add(q.q));

  return [
    ...header(f.s.siteName || site.name, f.s.seoDescription || site.description),
    `Summary index: ${u("/llms.txt")}. Website: ${siteUrl}`,
    "",
    ...keyFacts(f),
    "## How the service works",
    "",
    serviceScope.core.body,
    "",
    serviceScope.hotels.body,
    "",
    serviceScope.addOn.body,
    "",
    "## Services",
    "",
    ...services.flatMap((sv) => [`### ${sv.name}`, "", `${sv.tagline} ${sv.description}`.trim(), ""]),
    "Main pages:",
    "",
    ...MONEY_PAGES.map(([t, p, n]) => link(t, p, n)),
    "",
    "## Colombo Airport (CMB) to the South Coast: drive times",
    "",
    "Door to door from the arrivals hall in ordinary traffic, by the Katunayake and Southern expressways. Weekday rush hour or a Friday evening can add up to an hour. Priced per vehicle; the transfer price is confirmed on WhatsApp before you travel.",
    "",
    ...southCoastTransferRoutes.map((r) => `- ${r.to}: ${r.time.replace(/^About /, "about ")}. ${r.note}`),
    "",
    "## Seasons",
    "",
    "- December to April: the South and West coasts are at their best (Galle, Unawatuna, Weligama, Mirissa, Hiriketiya), with whale watching off Mirissa and Yala safaris. Ella and the hill country are good too.",
    "- May to September: the south-west monsoon. The East Coast is in season (Trincomalee, Pasikuda, Arugam Bay surf), and the Cultural Triangle (Sigiriya, Dambulla, Polonnaruwa) is dry.",
    "- The hill country (Kandy, Nuwara Eliya, Ella) can be visited all year.",
    "",
    "## Curated journeys",
    "",
    "Each journey is a real, drivable route. Take it as written or change it. Journeys are not sold as fixed packages: the transport is priced from the day rate above and hotels stay your choice.",
    "",
    ...tours.flatMap((t) => [
      `### ${t.title}`,
      "",
      `${t.category}, ${t.duration}. ${u(`/tours/${t.slug}`)}`,
      "",
      t.excerpt,
      "",
      ...(t.highlights.length ? ["Highlights:", ...t.highlights.map((h) => `- ${h}`), ""] : []),
      ...(t.itinerary?.length
        ? ["Itinerary:", ...t.itinerary.map((d) => `- ${d.day}: ${d.title}. ${d.detail}`), ""]
        : []),
    ]),
    "## Destinations",
    "",
    ...destinations.flatMap((d) => [
      `### ${d.name} (${d.region})`,
      "",
      `${d.headline} ${u(`/destinations/${d.slug}`)}`,
      "",
      d.description,
      "",
      `- Best time: ${d.bestTime}`,
      ...(d.bestFor.length ? [`- Best for: ${d.bestFor.join(", ")}`] : []),
      ...(d.highlights.length ? [`- Highlights: ${d.highlights.join("; ")}`] : []),
      "",
    ]),
    ...(experiences.length
      ? [
          "## Experiences by interest",
          "",
          ...experiences.map(
            (e) =>
              `- ${e.category.name} (${u(`/experiences/${e.category.slug}`)}): ${e.category.blurb}${
                e.tours.length ? ` Journeys: ${e.tours.map((t) => t.title).join(", ")}.` : ""
              }`,
          ),
          "",
        ]
      : []),
    "## Frequently asked questions",
    "",
    ...faqBlock(faqs),
    ...(posts.length
      ? ["## Travel journal", "", ...posts.map((p) => link(p.title, `/blog/${p.slug}`, p.excerpt)), ""]
      : []),
  ].join("\n");
}

export const llmsHeaders = {
  "Content-Type": "text/plain; charset=utf-8",
  "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
};

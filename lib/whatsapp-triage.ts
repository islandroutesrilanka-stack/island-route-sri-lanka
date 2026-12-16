/**
 * WhatsApp enquiry triage: read a guest's first message, pull out what they
 * already told us, and draft a reply that asks only for what is missing.
 *
 * Pure functions, no network, no database. Used by:
 *   - /admin/whatsapp (paste a message, copy or open the draft in WhatsApp)
 *   - the booking detail page ("Draft WhatsApp reply" for a form enquiry)
 *   - app/api/whatsapp/webhook (optional, off unless configured), which
 *     forwards the draft to the owner on Telegram and never to the guest.
 *
 * Ground rules, enforced here rather than left to whoever edits the copy:
 *   1. No prices. A draft quotes nothing; the planner sends the fixed price
 *      from the rate sheet once the route and days are known. The only money
 *      fact stated is the basis (per vehicle, per day, all-inclusive), which is
 *      true of every published rate.
 *   2. Nothing is confirmed. Every draft says nothing is booked until the
 *      guest confirms the quote.
 *   3. At most three questions, most important first. A guest who sent four
 *      facts should not get a form back.
 *   4. A guess is said as a guess ("did you mean…"), never stated as a fact,
 *      and anything ambiguous is left out rather than echoed back wrong.
 */
import { rateById, type RateId } from "./pricing";

/* ─────────────────────────── Parsing ─────────────────────────── */

export type TripKind = "transfer" | "day-trip" | "tour" | "unknown";

export type ParsedEnquiry = {
  /** First name if the guest signed off or introduced themselves. */
  name?: string;
  /** As written by the guest ("12 Jan", "2027-01-12"), normalised to "12 Jan [2027]". */
  arrival?: string;
  flight?: string;
  adults?: number;
  children?: number;
  /** Total heads, when given only as a total ("we are 4", "family of 5"). */
  guests?: number;
  /** A month without a day ("in March"), when no exact date was given. */
  month?: string;
  /** Trip length in days, from "7 days", "6 nights" (+1), "a week", "2 weeks". */
  days?: number;
  places: string[];
  surfboards: boolean;
  vehicle?: RateId | "coach";
  pace?: "relaxed" | "packed";
  kind: TripKind;
};

/** Total heads, from adults + children or the stated total. */
export const headCount = (p: ParsedEnquiry): number | undefined =>
  p.adults !== undefined || p.children !== undefined
    ? (p.adults ?? 0) + (p.children ?? 0) || undefined
    : p.guests;

const MONTHS = [
  "jan", "feb", "mar", "apr", "may", "jun",
  "jul", "aug", "sep", "oct", "nov", "dec",
];
const MONTH_RE =
  "(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
const MONTHS_FULL = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const monthFull = (m: string) => {
  const i = MONTHS.indexOf(m.slice(0, 3).toLowerCase());
  return i < 0 ? undefined : MONTHS_FULL[i];
};
const monthLabel = (m: string) => {
  const i = MONTHS.indexOf(m.slice(0, 3).toLowerCase());
  return i < 0 ? null : m.slice(0, 1).toUpperCase() + MONTHS[i].slice(1);
};

const WORD_NUM: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8,
  nine: 9, ten: 10, eleven: 11, twelve: 12, fourteen: 14, a: 1, an: 1,
};
const NUM = "(\\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fourteen)";
const num = (s: string) => (/^\d+$/.test(s) ? Number(s) : WORD_NUM[s.toLowerCase()]);

/**
 * Places a guest is likely to name, with the spellings they use. Order matters
 * only for display; the reply lists them in the order the guest wrote them.
 */
const PLACES: [string, RegExp][] = [
  ["Colombo Airport", /\b(airport|bia|cmb|katunayake|bandaranaike)\b/i],
  ["Colombo", /\bcolombo\b(?!\s*airport)/i],
  ["Negombo", /\bnegombo\b/i],
  ["Bentota", /\bbentota\b/i],
  ["Hikkaduwa", /\bhikkaduwa\b/i],
  ["Galle", /\bgalle\b/i],
  ["Unawatuna", /\bunawatuna\b/i],
  ["Ahangama", /\bahangama\b/i],
  ["Weligama", /\bweligama\b/i],
  ["Mirissa", /\bmirissa\b/i],
  ["Hiriketiya", /\bhiriketiya\b/i],
  ["Tangalle", /\btangalle?\b/i],
  ["Yala", /\byala\b/i],
  ["Udawalawe", /\buda\s?walawe\b/i],
  ["Ella", /\bella\b/i],
  ["Haputale", /\bhaputale\b/i],
  ["Nuwara Eliya", /\bnuwara\s?eliya\b/i],
  ["Horton Plains", /\bhorton\b/i],
  ["Kandy", /\bkandy\b/i],
  ["Sigiriya", /\bsigiriya\b/i],
  ["Dambulla", /\bdambulla\b/i],
  ["Polonnaruwa", /\bpolonnaruwa\b/i],
  ["Anuradhapura", /\banuradhapura\b/i],
  ["Trincomalee", /\b(trincomalee|trinco)\b/i],
  ["Pasikudah", /\bpasikuda[h]?\b/i],
  ["Arugam Bay", /\barugam\b/i],
  ["Jaffna", /\bjaffna\b/i],
];

function parseArrival(t: string): string | undefined {
  // 2027-01-12
  let m = t.match(/\b(20\d\d)-(\d{1,2})-(\d{1,2})\b/);
  if (m) {
    const mo = MONTHS[Number(m[2]) - 1];
    if (mo) return `${Number(m[3])} ${monthLabel(mo)} ${m[1]}`;
  }
  // 12 Jan, 12th of January 2027
  m = t.match(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?(?:\\s+of)?\\s+${MONTH_RE}\\.?(?:,?\\s+(20\\d\\d))?\\b`, "i"));
  if (m) return [Number(m[1]), monthLabel(m[2]), m[3]].filter(Boolean).join(" ");
  // Jan 12, January 12th 2027
  m = t.match(new RegExp(`\\b${MONTH_RE}\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?:,?\\s+(20\\d\\d))?`, "i"));
  if (m) return [Number(m[2]), monthLabel(m[1]), m[3]].filter(Boolean).join(" ");
  /* 12/01/2027 and 12.01.27 are left alone on purpose: a European guest means
     12 January and an American one 1 December, and echoing the wrong one back
     is worse than asking. */
  return undefined;
}

function parseGuests(t: string): Pick<ParsedEnquiry, "adults" | "children" | "guests"> {
  const out: Pick<ParsedEnquiry, "adults" | "children" | "guests"> = {};
  const a = t.match(new RegExp(`\\b${NUM}\\s+(adults?|grown[- ]?ups?)\\b`, "i"));
  const c = t.match(new RegExp(`\\b${NUM}\\s+(kids?|children|child|teens?|infants?|babies|baby)\\b`, "i"));
  if (a) out.adults = num(a[1]);
  if (c) out.children = num(c[1]);
  if (a || c) return out;

  const total =
    t.match(new RegExp(`\\b(?:family|group|party)\\s+of\\s+${NUM}\\b`, "i")) ||
    t.match(new RegExp(`\\bwe(?:'re| are)\\s+${NUM}\\b`, "i")) ||
    t.match(new RegExp(`\\b${NUM}\\s+(?:pax|people|persons?|guests?|travell?ers?|of us|passengers?)\\b`, "i"));
  if (total) out.guests = num(total[1]);
  else if (/\b(my (wife|husband|partner|girlfriend|boyfriend) and i|couple|honeymoon|the two of us|both of us)\b/i.test(t)) out.guests = 2;
  else if (/\b(solo|just me|alone|travell?ing by myself|on my own)\b/i.test(t)) out.guests = 1;
  return out;
}

function parseDays(t: string): number | undefined {
  let m = t.match(new RegExp(`\\b${NUM}\\s*(?:-|\\s)?(days?|nights?)\\b`, "i"));
  if (m) {
    const n = num(m[1]);
    if (n) return /night/i.test(m[2]) ? n + 1 : n;
  }
  m = t.match(new RegExp(`\\b${NUM}\\s+weeks?\\b`, "i"));
  if (m && num(m[1])) return num(m[1]) * 7;
  if (/\b(a|one) week\b/i.test(t)) return 7;
  if (/\bfortnight\b/i.test(t)) return 14;
  return undefined;
}

function parseVehicle(t: string): ParsedEnquiry["vehicle"] {
  if (/\b(coach|bus|minibus)\b/i.test(t)) return "coach";
  if (/\b(electric|ev|byd|hybrid)\b/i.test(t)) return "byd";
  if (/\b(van|hiace|kdh)\b/i.test(t)) return "van";
  if (/\b(suv|crossover|mpv|vezel)\b/i.test(t)) return "suv";
  /* Not plain "car": "a car and driver" is how nearly everyone asks, and it
     says nothing about which car. */
  if (/\b(sedan|saloon|small car|compact car)\b/i.test(t)) return "car";
  return undefined;
}

export function parseEnquiry(raw: string): ParsedEnquiry {
  const t = raw.replace(/\s+/g, " ").trim();

  const places = PLACES
    .map(([name, re]) => ({ name, at: t.search(re) }))
    .filter((p) => p.at >= 0)
    .sort((a, b) => a.at - b.at)
    .map((p) => p.name);

  const flightCtx = /\b(flight|landing|land|arriv\w*)\b/i.test(t);
  const flight = flightCtx
    ? t.match(/\b(UL|EK|QR|EY|TK|SQ|AI|6E|UK|FZ|G9|WY|SV|MH|CX|BA|LH|AF|KL|8D)\s?(\d{2,4})\b/)
    : null;

  const name =
    t.match(/\b(?:[Mm]y name is|I am|I'm|[Tt]his is)\s+([A-Z][a-z]{1,20})\b/)?.[1] ??
    t.match(/(?:thanks|thank you|cheers|regards|best)[,!.]?\s+([A-Z][a-z]{1,20})\s*$/i)?.[1];

  const arrival = parseArrival(t);
  const days = parseDays(t);
  const vehicle = parseVehicle(t);
  const pace = /\b(relax\w*|slow|easy pace|no rush|chill)\b/i.test(t)
    ? "relaxed"
    : /\b(packed|see as much|as much as possible|fast pace|busy)\b/i.test(t)
      ? "packed"
      : undefined;

  let kind: TripKind = "unknown";
  if (/\b(tour|round trip|itinerary|road trip|whole island|around the island)\b/i.test(t) || (days ?? 0) >= 2) kind = "tour";
  else if (/\b(day trip|day tour|safari|excursion)\b/i.test(t)) kind = "day-trip";
  else if (/\b(transfer|pick ?up|drop ?off|taxi|from the airport|to the airport)\b/i.test(t) || places.length === 2) kind = "transfer";

  return {
    name: name && !/^(interested|looking|planning|travelling|traveling|coming|going)$/i.test(name) ? name : undefined,
    arrival,
    month: arrival
      ? undefined
      : monthFull(t.match(new RegExp(`\\b(?:in|during|for|early|mid|late|end of)\\s+${MONTH_RE}\\b`, "i"))?.[1] ?? ""),
    flight: flight ? `${flight[1]}${flight[2]}` : undefined,
    ...parseGuests(t),
    days,
    places,
    surfboards: /\b(surf ?boards?|boards|surfing)\b/i.test(t),
    vehicle,
    pace,
    kind,
  };
}

/* ─────────────────────────── Drafting ─────────────────────────── */

/** The tier that fits a party, by the published guest ranges in dayRates. */
export function suggestedTier(guests: number | undefined, surfboards: boolean): RateId | "coach" | undefined {
  if (!guests) return surfboards ? "van" : undefined;
  if (guests > 8) return "coach";
  if (surfboards || guests > 4) return "van";
  if (guests === 4) return "suv";
  return "car";
}

const tierText = (id: RateId | "coach") =>
  id === "coach"
    ? "a mini coach (quoted per route)"
    : `the ${rateById(id).label} (${rateById(id).pax})`;

export type Draft = {
  text: string;
  /** What was understood, for the admin screen. */
  known: { label: string; value: string }[];
  /** What the draft asks for, in order. */
  asks: string[];
};

export type DraftOptions = {
  name?: string;
  /** Where the enquiry came from; a website form gets "your enquiry", not "messaging". */
  via?: "whatsapp" | "form";
};

export function draftReply(p: ParsedEnquiry, opts: DraftOptions = {}): Draft {
  const name = opts.name?.trim().split(/\s+/)[0] || p.name;
  const heads = headCount(p);
  const known: Draft["known"] = [];
  const lines: string[] = [];

  const transfer = p.kind === "transfer";
  const fromAirport = p.places[0] === "Colombo Airport";
  if (p.arrival) {
    const v = p.arrival + (p.flight ? `, flight ${p.flight}` : "");
    known.push({ label: transfer && !fromAirport ? "Date" : "Arrival", value: v });
    lines.push(`📅 ${transfer && !fromAirport ? "" : "Arriving "}${v}`);
  } else if (p.month) {
    known.push({ label: "Month", value: p.month });
    lines.push(`📅 Travelling in ${p.month}`);
  }
  if (heads) {
    const parts =
      p.adults !== undefined || p.children !== undefined
        ? [p.adults && `${p.adults} adult${p.adults > 1 ? "s" : ""}`, p.children && `${p.children} child${p.children > 1 ? "ren" : ""}`]
            .filter(Boolean)
            .join(" + ")
        : `${heads} guest${heads > 1 ? "s" : ""}`;
    const v = parts + (p.surfboards ? " + surfboards" : "");
    known.push({ label: "Guests", value: v });
    lines.push(`👥 ${v}`);
  } else if (p.surfboards) {
    known.push({ label: "Luggage", value: "surfboards" });
  }
  if (p.places.length) {
    const v = p.places.join(" → ");
    known.push({ label: "Route", value: v });
    lines.push(`📍 ${v}`);
  }
  if (p.days) {
    const v = `${p.days} day${p.days > 1 ? "s" : ""}`;
    known.push({ label: "Length", value: v });
    lines.push(`🗓️ About ${v} with the car and driver`);
  }
  if (p.vehicle) {
    const v = tierText(p.vehicle);
    known.push({ label: "Vehicle", value: v });
    lines.push(`🚗 ${v.charAt(0).toUpperCase()}${v.slice(1)}`);
  }
  if (p.pace) {
    known.push({ label: "Pace", value: p.pace });
    lines.push(p.pace === "relaxed" ? "🌿 A relaxed pace" : "⚡ A full schedule, seeing as much as possible");
  }

  /* The questions, most important first; the first three missing are asked. */
  const asks: string[] = [];
  if (!p.arrival)
    asks.push(
      transfer
        ? "Your date and pickup time (and flight number if it's an airport run)"
        : p.month
          ? `Your arrival date in ${p.month} (and flight number, if you have it)`
          : "Your arrival date in Sri Lanka (and flight number, if you have it)",
    );
  else if (transfer && !p.flight)
    asks.push(fromAirport ? "Your flight number and landing time, so the driver can track it" : "Your pickup time");
  if (!heads) asks.push("How many guests, including any children (and any surfboards or big luggage)");
  if (transfer) {
    if (p.places.length < 2) asks.push("Exact pickup and drop-off (hotel name or town)");
  } else {
    if (!p.days) asks.push("How many days or nights you'd like the car and driver for");
    if (p.places.length === 0) asks.push("The places you'd like to see, or the kind of trip (beaches, safari, tea country, culture)");
  }
  if (!p.vehicle && !transfer) {
    const fit = suggestedTier(heads, p.surfboards);
    asks.push(
      fit
        ? `Vehicle and pace: for your group I'd suggest ${tierText(fit)}. Is that OK, and do you prefer a relaxed pace or seeing as much as possible?`
        : "Any vehicle preference (car, SUV, electric, or van for bigger groups) and whether you like a relaxed pace or a full schedule",
    );
  }
  const chosen = asks.slice(0, 3);

  const emoji = ["1️⃣", "2️⃣", "3️⃣"];
  const text = [
    `Hi${name ? ` ${name}` : ""}! 👋 ${opts.via === "form" ? "Thanks for your enquiry on the Island Route Sri Lanka website." : "Thanks for messaging Island Route Sri Lanka."}`,
    ...(lines.length ? ["", "Here's what I have so far:", ...lines] : []),
    ...(chosen.length
      ? [
          "",
          chosen.length === 1
            ? "To send you an exact price, could you just confirm:"
            : "To send you an exact price, could you share:",
          ...chosen.map((q, i) => `${emoji[i]} ${q}`),
        ]
      : ["", "That's everything I need. I'll check availability and send your fixed price shortly."]),
    "",
    transfer
      ? "The price is fixed for the whole vehicle (not per person) and includes fuel, highway tolls and parking. Nothing is booked until you confirm the quote. 🙏"
      : "Our rates are per vehicle (not per person), per day, and include fuel, tolls, parking and the driver's meals and lodging. Nothing is booked until you confirm the quote. 🙏",
  ].join("\n");

  return { text, known, asks: chosen };
}

/** Parse and draft in one step. */
export const triage = (message: string, opts: DraftOptions = {}) => {
  const parsed = parseEnquiry(message);
  return { parsed, draft: draftReply(parsed, opts) };
};

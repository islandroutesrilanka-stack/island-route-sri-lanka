/**
 * ✏️  THE WORDING OF THE QUOTE-ENQUIRY REPLY: edit it here.
 *
 * When someone asks for a trip or a quote, the reply helper builds a first
 * reply from these lines. The same text is used by:
 *   • Admin → WhatsApp replies (/admin/whatsapp)
 *   • the "Draft reply" button on a website enquiry (Admin → Bookings)
 *   • the optional WhatsApp webhook alert sent to Telegram
 *
 * How to edit:
 *   • Change the words between the quotes. Emoji are fine.
 *   • Keep the {placeholders} you see; they are filled in for each guest:
 *       {name}    the guest's first name; left out when we don't know it
 *       {date}    e.g. "12 Jan, flight UL504"
 *       {month}   e.g. "March"
 *       {guests}  e.g. "2 adults + 2 children"
 *       {route}   e.g. "Kandy → Ella → Yala"
 *       {days}    e.g. "10 days"
 *       {vehicle} e.g. "the Mid-Size Crossover SUV / MPV (1–4 guests)",
 *                 always taken from lib/pricing.ts, so it stays correct
 *   • Never type a price here. Rates live in lib/pricing.ts and change there;
 *     you add the fixed price yourself when you send the quote.
 *   • Never promise a booking. The draft is a first reply, not a confirmation.
 *
 * After editing, run `npm run typecheck`. The admin page shows the new
 * wording straight away.
 */
export const REPLY_TEXT = {
  /* ── 1. Greeting, first line of every reply ───────────────────────────── */
  greetingWhatsApp: "Hi {name}! 👋 Thanks for messaging Island Routes Sri Lanka.",
  greetingWebsite: "Hi {name}! 👋 Thanks for your enquiry on the Island Routes Sri Lanka website.",

  /* ── 2. What the guest already told us (each line only if they said it) ─ */
  summaryIntro: "Here's what I have so far:",
  arriving: "📅 Arriving {date}",
  /** A transfer that doesn't start at the airport: just the date. */
  transferDate: "📅 {date}",
  travelMonth: "📅 Travelling in {month}",
  guests: "👥 {guests}",
  route: "📍 {route}",
  days: "🗓️ About {days} with the car and driver",
  vehicle: "🚗 {vehicle}",
  paceRelaxed: "🌿 A relaxed pace",
  pacePacked: "⚡ A full schedule, seeing as much as possible",

  /* ── 3. Questions for what's still missing ────────────────────────────── */
  /** Above the questions when there is one question / several. */
  questionsIntroOne: "To send you an exact price, could you just confirm:",
  questionsIntroMany: "To send you an exact price, could you share:",
  /** Number markers, one per question. The number of markers is the most
      questions a reply will ask (3 now); the most important come first. */
  questionNumbers: ["1️⃣", "2️⃣", "3️⃣"],

  /** The questions, in the order they're asked when missing. */
  askArrival: "Your arrival date in Sri Lanka (and flight number, if you have it)",
  askArrivalInMonth: "Your arrival date in {month} (and flight number, if you have it)",
  askTransferDate: "Your date and pickup time (and flight number if it's an airport run)",
  askFlight: "Your flight number and landing time, so the driver can track it",
  askPickupTime: "Your pickup time",
  askGuests: "How many guests, including any children (and any surfboards or big luggage)",
  askPickupDropoff: "Exact pickup and drop-off (hotel name or town)",
  askDays: "How many days or nights you'd like the car and driver for",
  askPlaces: "The places you'd like to see, or the kind of trip (beaches, safari, tea country, culture)",
  /** When we know the group size and can suggest a vehicle. */
  askVehicleSuggested:
    "Vehicle and pace: for your group I'd suggest {vehicle}. Is that OK, and do you prefer a relaxed pace or seeing as much as possible?",
  /** When we can't suggest one yet. */
  askVehicleOpen:
    "Any vehicle preference (car, SUV, electric, or van for bigger groups) and whether you like a relaxed pace or a full schedule",

  /** How {vehicle} reads for groups over 8 (the coach has no day rate). */
  vehicleCoach: "a mini coach (quoted per route)",

  /* ── 4. When nothing is missing ───────────────────────────────────────── */
  allSet: "That's everything I need. I'll check availability and send your fixed price shortly.",

  /* ── 5. Closing line ──────────────────────────────────────────────────── */
  closingTour:
    "Our rates are per vehicle (not per person), per day, and include fuel, tolls, parking and the driver's meals and lodging. Nothing is booked until you confirm the quote. 🙏",
  closingTransfer:
    "The price is fixed for the whole vehicle (not per person) and includes fuel, highway tolls and parking. Nothing is booked until you confirm the quote. 🙏",
} as const;

/**
 * Fill a line's {placeholders}. An empty or unknown value is dropped along
 * with the space before it, so "Hi {name}!" reads "Hi!" when there's no name.
 */
export function fillReply(line: string, values: Record<string, string | undefined> = {}): string {
  return line.replace(/(\s?)\{(\w+)\}/g, (_, space: string, key: string) => {
    const v = values[key]?.trim();
    return v ? space + v : "";
  });
}

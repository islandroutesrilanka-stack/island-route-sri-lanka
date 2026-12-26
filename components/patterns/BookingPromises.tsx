/**
 * Three confirmed booking facts, as a compact trust block: the same driver
 * throughout, no deposit, and what to do if plans change. Used on /book and
 * on every tour page. Wording lives in lib/terms.ts.
 */
import Link from "next/link";
import { CalendarClock, ShieldCheck, UserRound } from "lucide-react";
import { changesLine, noDepositBookLine, sameDriverLine } from "@/lib/terms";

const items = [
  { icon: UserRound, title: "One chauffeur-guide, start to finish", body: sameDriverLine },
  { icon: ShieldCheck, title: "No deposit", body: noDepositBookLine },
  { icon: CalendarClock, title: "Plans change?", body: changesLine },
];

export default function BookingPromises({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <ul className="space-y-4">
        {items.map((it) => (
          <li key={it.title} className="flex gap-3">
            <it.icon size={17} strokeWidth={1.8} className="mt-0.5 shrink-0 text-copper-deep" aria-hidden />
            <div>
              <p className="text-sm font-semibold text-ink">{it.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-ink/70">{it.body}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-ink/65">
        <Link href="/terms" className="link-line text-ink">
          Read the booking terms
        </Link>
      </p>
    </div>
  );
}

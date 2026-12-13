"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { WhatsAppMark } from "@/components/icons";
import { waLink, defaultWaMessage } from "@/lib/site";

const LOOP_PATH = "/winter-sun-tour-7-days";

/**
 * Sticky bottom bar on phones: the two things a thumb wants most, always in
 * reach. Hidden from `md` up, where the header and the floating WhatsApp
 * button cover the same ground (the floating button is hidden on phones, so
 * this bar is the only WhatsApp shortcut there). Its height is `--mobile-bar`
 * (globals.css), which pads the page so the footer is never hidden.
 *
 * On the 7-day page itself "View 7-Day Tour" would go nowhere, so the second
 * button becomes an in-page jump to the vehicle cards (#vehicles, FleetCompare).
 */
export default function MobileQuoteBar() {
  const onLoopPage = usePathname() === LOOP_PATH;
  const secondary =
    "flex h-12 items-center justify-center border border-sand/35 px-2 text-[13px] font-semibold text-sand";

  return (
    <div
      data-mobile-bar
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2 border-t border-sand/15 bg-deep/95 px-3 pt-2 backdrop-blur md:hidden"
      style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
    >
      <a
        href={waLink(`${defaultWaMessage} Could you send me a quote?\n\nArrival date:\nGuests:\nPlaces to visit:`)}
        target="_blank"
        rel="noopener noreferrer"
        data-wa-source={onLoopPage ? "mobile-bar:quote-7day" : "mobile-bar:quote"}
        className="flex h-12 items-center justify-center gap-2 bg-[#25D366] px-2 text-[13px] font-semibold text-[#05301C]"
      >
        <WhatsAppMark size={19} /> WhatsApp Instant Quote
      </a>
      {onLoopPage ? (
        <a href="#vehicles" className={secondary}>
          Compare Vehicles
        </a>
      ) : (
        <Link href={LOOP_PATH} className={secondary}>
          View 7-Day Tour
        </Link>
      )}
    </div>
  );
}

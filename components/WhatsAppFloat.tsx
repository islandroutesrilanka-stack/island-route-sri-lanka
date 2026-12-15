import { WhatsAppMark } from "@/components/icons";
import { waLink, defaultWaMessage, site } from "@/lib/site";

/**
 * Floating WhatsApp button.
 *
 * Was a framer-motion `motion.a` for what amounts to one entrance and two
 * hover states. It sat in the root layout, so every route on the site paid to
 * mount an animation component for it before anything else could hydrate —
 * and, being a client component, it forced its own hydration boundary too.
 * It is now plain CSS and a server component: no JavaScript at all.
 *
 * It is deliberately still once it has arrived: no ping or pulse ring, so it
 * never competes with the editorial pages while a visitor scrolls. The only
 * motion is the one-off entrance on the positioning wrapper.
 *
 * From `md` up it opens into a pill that shows the number, so a desktop
 * visitor who would rather type it into their phone than click can read it.
 * Below `md` the disc gives way to an edge tab (MobileWhatsAppTab below).
 */
export default function WhatsAppFloat() {
  return (
    <>
      <MobileWhatsAppTab />
      <DesktopWhatsAppButton />
    </>
  );
}

/**
 * Phones: a slim vertical tab on the right edge, a little below centre.
 *
 * It replaced a sticky two-button bar along the bottom of the screen, which
 * cost every page 64px of height and sat over the content's own bottom CTAs.
 * Clear of the header at the top and of the cookie banner and page CTAs at
 * the bottom, it takes 40px of width at the edge of the gutter instead.
 *
 * - The tab is flush with the screen edge, so it adds nothing to the page's
 *   scroll width. In landscape on a notched phone it moves inside the
 *   safe area.
 * - The tap target is 40 x 136px, so it clears the 44px minimum on one axis
 *   with room to spare.
 * - It stays under the header (z-50), the cookie banner (z-50) and the
 *   gallery lightbox (z-60). It hides while the mobile menu is open
 *   (`[data-nav-open]` in globals.css), because the menu has its own
 *   WhatsApp button.
 *
 * The entrance slides the wrapper in from the edge and the anchor owns the
 * fade, for the same reason as the desktop button: an animation holding
 * `opacity` on an element outranks the nav-open rule.
 */
function MobileWhatsAppTab() {
  return (
    <div
      style={{ right: "env(safe-area-inset-right, 0px)" }}
      className="edge-tab-in fixed top-[56%] z-40 -translate-y-1/2 md:hidden"
    >
      <a
        href={waLink(`${defaultWaMessage} Could you send me a quote?\n\nArrival date:\nGuests:\nPlaces to visit:`)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Chat with us on WhatsApp, ${site.whatsappDisplay}`}
        data-wa-source="mobile-tab"
        data-wa-float
        className="flex w-10 flex-col items-center gap-2 rounded-l-xl bg-[#25D366] pb-3.5 pt-3 text-[#05301C] shadow-[-4px_6px_18px_rgba(5,48,28,0.28)] ring-1 ring-[#05301C]/15 transition-[opacity,visibility,background-color] duration-200 ease-out active:bg-[#1fbd5a]"
      >
        {/*
          A still badge, not a ping: a deep-green disc carries the mark in
          WhatsApp green, framed by a hairline cream ring. 30px plus the 1.5px
          ring stays well inside the 40px tab, and nothing here animates.
        */}
        <span
          aria-hidden
          className="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-[#05301C] text-[#25D366] shadow-[0_1px_3px_rgba(5,48,28,0.35)] ring-[1.5px] ring-[#F7F2E8]/90"
        >
          <WhatsAppMark size={19} />
        </span>
        <span
          aria-hidden
          className="rotate-180 text-[12.5px] font-semibold uppercase leading-none tracking-[0.14em] [writing-mode:vertical-rl]"
        >
          WhatsApp
        </span>
      </a>
    </div>
  );
}

/** md and up: unchanged. */
function DesktopWhatsAppButton() {
  return (
    <div
      style={{
        bottom: "max(1rem, env(safe-area-inset-bottom))",
        right: "max(1.25rem, env(safe-area-inset-right))",
        animationDelay: "1.2s",
      }}
      className="settle-in fixed z-50 hidden md:block"
    >
      <a
        href={waLink(defaultWaMessage)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Chat with us on WhatsApp, ${site.whatsappDisplay}`}
        title="Chat with us on WhatsApp"
        data-wa-source="float"
        /*
          The mobile menu hides this while it is open — see the rule in
          globals.css. It is set here rather than on the wrapper because the
          wrapper's `settle-in` entrance holds opacity at 1 with `both`, and a
          CSS animation outranks an ordinary declaration. This element has no
          animation of its own, so opacity is free to transition.
        */
        data-wa-float
        className="flex h-14 w-14 items-center justify-center gap-2.5 rounded-full bg-[#25D366] text-[#05301C] shadow-xl ring-1 ring-deep/20 transition-[transform,opacity,visibility] duration-200 ease-out hover:scale-[1.08] active:scale-[0.94] md:w-auto md:pl-4 md:pr-5 md:hover:scale-[1.04]"
      >
        <WhatsAppMark size={28} />
        <span aria-hidden className="hidden whitespace-nowrap text-[14px] font-semibold leading-none md:inline">
          WhatsApp <span className="font-normal">{site.whatsappDisplay}</span>
        </span>
      </a>
    </div>
  );
}

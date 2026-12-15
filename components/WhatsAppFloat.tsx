import { Instagram, Phone } from "lucide-react";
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
 * Below `md` it gives way to a stack of contact buttons (MobileContactStack).
 */
export default function WhatsAppFloat() {
  return (
    <>
      <MobileContactStack />
      <DesktopWhatsAppButton />
    </>
  );
}

/**
 * Phones: a stack of three round contact buttons, bottom right — Instagram,
 * call, WhatsApp — each a solid disc with a white rim and a soft halo in its
 * own colour. WhatsApp sits at the bottom, under the thumb.
 *
 * Motion: the discs pop in one after another once the page has settled, then
 * each keeps sending out a soft glow ring in its own colour, staggered so the
 * three never flash together. Each disc lifts on hover and dips on press.
 * Reduced-motion users get still buttons (the global rule in globals.css).
 *
 * - 52px discs clear the 44px tap-target minimum. The stack is 12px from the
 *   edge and inside the safe area, so it adds nothing to the scroll width.
 * - The cookie banner already stops 92px short of the right edge on phones,
 *   so the two never overlap.
 * - It stays under the header (z-50) and the gallery lightbox (z-60), and
 *   hides while the mobile menu is open (`[data-nav-open]`), which has its
 *   own WhatsApp button.
 *
 * Each pop-in lives on a wrapper and each anchor owns its fade, because an
 * animation holding `opacity` on an element outranks the nav-open rule.
 */
const contactButtons = [
  {
    key: "instagram",
    href: site.instagram,
    label: `Island Route on Instagram, @${site.instagramHandle}`,
    external: true,
    disc: "bg-[radial-gradient(circle_at_30%_107%,#fdf497_0%,#fd5949_45%,#d6249f_60%,#285AEB_90%)] text-white",
    ping: "rgba(214,36,159,0.5)",
    halo: "shadow-[0_0_0_5px_rgba(214,36,159,0.22),0_8px_18px_rgba(214,36,159,0.30)]",
    icon: <Instagram size={24} strokeWidth={2.1} aria-hidden />,
  },
  {
    key: "call",
    href: `tel:${site.phoneE164}`,
    label: `Call us, ${site.phoneDisplay}`,
    external: false,
    disc: "bg-[#0F4C5C] text-white",
    ping: "rgba(15,76,92,0.5)",
    halo: "shadow-[0_0_0_5px_rgba(15,76,92,0.24),0_8px_18px_rgba(15,76,92,0.32)]",
    icon: <Phone size={22} strokeWidth={2.1} aria-hidden />,
  },
  {
    key: "whatsapp",
    href: waLink(`${defaultWaMessage} Could you send me a quote?\n\nArrival date:\nGuests:\nPlaces to visit:`),
    label: `Chat with us on WhatsApp, ${site.whatsappDisplay}`,
    external: true,
    disc: "bg-[#25D366] text-[#05301C]",
    ping: "rgba(37,211,102,0.55)",
    halo: "shadow-[0_0_0_5px_rgba(37,211,102,0.26),0_8px_18px_rgba(37,211,102,0.35)]",
    icon: <WhatsAppMark size={28} />,
  },
] as const;

function MobileContactStack() {
  return (
    <div
      style={{
        right: "max(0.75rem, env(safe-area-inset-right))",
        bottom: "max(1rem, env(safe-area-inset-bottom))",
      }}
      className="fixed z-40 flex flex-col items-center gap-3.5 md:hidden"
      data-wa-source="mobile-stack"
    >
      {contactButtons.map((b, i) => (
        <div
          key={b.key}
          className="contact-pop relative"
          style={{ animationDelay: `${1.1 + i * 0.12}s` }}
        >
          <span
            aria-hidden
            className="contact-ping"
            style={{ background: b.ping, animationDelay: `${2 + i * 0.8}s` }}
          />
          <a
            href={b.href}
            {...(b.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            aria-label={b.label}
            data-wa-source={b.key === "whatsapp" ? "mobile-stack:whatsapp" : undefined}
            data-wa-float
            className={`relative flex h-[52px] w-[52px] items-center justify-center rounded-full border-[2.5px] border-white ${b.disc} ${b.halo} transition-[transform,opacity,visibility,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.06] active:scale-[0.92]`}
          >
            {b.icon}
          </a>
        </div>
      ))}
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

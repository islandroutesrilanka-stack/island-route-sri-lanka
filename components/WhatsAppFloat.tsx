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
 * The entrance lives on the positioning wrapper rather than the anchor because
 * the anchor already owns `animate-pulse-soft`, and a second `animation`
 * declaration on the same element replaces it rather than joining it.
 *
 * From `md` up it opens into a pill that shows the number, so a desktop
 * visitor who would rather type it into their phone than click can read it.
 * On a phone it stays a 56px disc: the thumb target matters more than the
 * digits, and the number is one tap away anyway.
 */
export default function WhatsAppFloat() {
  return (
    <div
      style={{
        // Phones get WhatsApp from the sticky MobileQuoteBar instead, so this
        // button is md-and-up only (where --mobile-bar is 0).
        bottom: "calc(var(--mobile-bar, 0px) + max(1rem, env(safe-area-inset-bottom)))",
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
          CSS animation outranks an ordinary declaration. `pulse-soft` on this
          element only animates box-shadow, so opacity is free to transition.
        */
        data-wa-float
        className="animate-pulse-soft flex h-14 w-14 items-center justify-center gap-2.5 rounded-full bg-[#25D366] text-[#05301C] shadow-xl ring-1 ring-deep/20 transition-[transform,opacity,visibility] duration-200 ease-out hover:scale-[1.08] active:scale-[0.94] md:w-auto md:pl-4 md:pr-5 md:hover:scale-[1.04]"
      >
        <WhatsAppMark size={28} />
        <span aria-hidden className="hidden whitespace-nowrap text-[14px] font-semibold leading-none md:inline">
          WhatsApp <span className="font-normal">{site.whatsappDisplay}</span>
        </span>
      </a>
    </div>
  );
}

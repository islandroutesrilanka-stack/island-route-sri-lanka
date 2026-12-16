"use client";

import { useEffect } from "react";
import { trackWhatsAppClick } from "@/lib/track";

/**
 * One delegated click listener for every WhatsApp link on the site.
 *
 * Most WhatsApp CTAs live in server components, which cannot take an onClick.
 * Rather than turning each into a client component, this listens once on the
 * document and reports any click on a wa.me / api.whatsapp.com link. A link can
 * name itself with `data-wa-source="rate-card:van"`; otherwise its visible text
 * is used. It renders nothing, so it costs no layout and no CLS.
 */
export default function WhatsAppTracker() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      const a = target?.closest?.('a[href*="wa.me/"], a[href*="api.whatsapp.com/"]') as HTMLAnchorElement | null;
      if (!a) return;
      /* The planner replying to a guest from /admin is not a guest contacting
         us: counting it would book a GA4 conversion and a Meta Contact event
         for every reply sent from the booking page or the reply helper. */
      if (window.location.pathname.startsWith("/admin")) return;
      const source =
        a.dataset.waSource ||
        a.closest<HTMLElement>("[data-wa-source]")?.dataset.waSource ||
        (a.getAttribute("aria-label") || a.textContent || "whatsapp").trim().slice(0, 60);
      trackWhatsAppClick(source, window.location.pathname);
    };
    // Capture phase, so a link that stops propagation is still counted.
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return null;
}

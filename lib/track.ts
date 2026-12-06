/**
 * Conversion events, sent to whichever ad pixels happen to be installed.
 *
 * No pixel ships with the site today (see /privacy), so every call here must be
 * a safe no-op until one is added. `window.gtag` and `window.fbq` are looked up
 * at call time rather than imported, which means installing Google Ads / GA4 or
 * the Meta pixel later starts recording these events with no code change.
 *
 * Nothing personal is sent: only where on the site the click happened.
 */

type Gtag = (command: "event", name: string, params?: Record<string, unknown>) => void;
type Fbq = (command: "track" | "trackCustom", name: string, params?: Record<string, unknown>) => void;

declare global {
  interface Window {
    gtag?: Gtag;
    fbq?: Fbq;
    dataLayer?: unknown[];
  }
}

export function trackWhatsAppClick(source: string, page: string): void {
  if (typeof window === "undefined") return;
  const params = { source, page, channel: "whatsapp" };
  try {
    // GA4 / Google Ads. Mark `whatsapp_click` as a key event (or import it as
    // a conversion) in the Google Ads account once gtag is installed.
    window.gtag?.("event", "whatsapp_click", params);
    // Meta's standard "Contact" event, which Meta ad sets can optimise for.
    window.fbq?.("track", "Contact", params);
    // Google Tag Manager, if that is how the tags are installed instead.
    window.dataLayer?.push({ event: "whatsapp_click", ...params });
  } catch {
    // A broken third-party tag must never stop the guest reaching WhatsApp.
  }
}

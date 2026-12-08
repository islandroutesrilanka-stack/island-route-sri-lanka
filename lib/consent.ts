/**
 * Cookie consent for the advertising pixel.
 *
 * The one non-essential tracker on the site is the Meta pixel, and it loads
 * only after the visitor presses "Accept". The choice itself is kept in
 * localStorage (not a cookie), which is strictly necessary storage: without it
 * the banner would reappear on every page.
 *
 * `null` means "not asked yet". Anything other than an explicit "granted" is
 * treated as a refusal, so a corrupted or missing value never loads a tracker.
 */

export type Consent = "granted" | "denied";

const KEY = "ir-consent-v1";
/** Fired on window whenever the choice changes, or the banner is reopened. */
export const CONSENT_EVENT = "ir-consent-change";
export const OPEN_CONSENT_EVENT = "ir-consent-open";

/** Public by design: the pixel ID appears in the page source of every site that runs one. */
export const metaPixelId = (process.env.NEXT_PUBLIC_META_PIXEL_ID || "").trim();

export function readConsent(): Consent | null {
  if (typeof window === "undefined") return null;
  try {
    const v = window.localStorage.getItem(KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    // Storage blocked (private mode, strict settings): never assume consent.
    return null;
  }
}

export function writeConsent(value: Consent): void {
  try {
    window.localStorage.setItem(KEY, value);
  } catch {
    /* The choice still applies for this page view via the event below. */
  }
  window.dispatchEvent(new CustomEvent<Consent>(CONSENT_EVENT, { detail: value }));
}

export function openConsentBanner(): void {
  window.dispatchEvent(new Event(OPEN_CONSENT_EVENT));
}

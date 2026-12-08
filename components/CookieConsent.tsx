"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  OPEN_CONSENT_EVENT,
  metaPixelId,
  openConsentBanner,
  readConsent,
  writeConsent,
} from "@/lib/consent";

/**
 * Cookie banner.
 *
 * Shown only when there is something to consent to: with no pixel ID
 * configured the site sets no advertising cookies, and a banner would be noise.
 *
 * "Decline" is the same size and weight as "Accept", and closing the banner
 * any other way records nothing (so nothing loads). Both are deliberate: a
 * buried or styled-down refusal is exactly what EU regulators fine for.
 *
 * It sits bottom-left and stops short of the floating WhatsApp button on the
 * right, so the site's main call to action is never covered.
 */
export default function CookieConsent() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!metaPixelId) return;
    if (readConsent() === null) setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
  }, []);

  if (!open) return null;

  const choose = (value: "granted" | "denied") => {
    writeConsent(value);
    setOpen(false);
  };

  return (
    <div
      role="region"
      aria-label="Cookie choices"
      style={{
        bottom: "max(1.25rem, env(safe-area-inset-bottom))",
        left: "max(1.25rem, env(safe-area-inset-left))",
      }}
      className="settle-in fixed right-[5.75rem] z-50 max-w-md rounded-2xl bg-deep p-5 text-sand shadow-2xl ring-1 ring-sand/10 sm:right-auto"
    >
      <p className="text-[14px] leading-relaxed text-sand/85">
        May we use a Meta advertising cookie? It tells us which of our ads
        bring people here, so we can stop paying for the ones that don&rsquo;t. It
        never sees what you type into our forms.{" "}
        <Link href="/privacy#cookies" className="link-line text-copper-light">
          Privacy notice
        </Link>
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => choose("denied")}
          className="min-h-11 rounded-full px-4 text-[14px] font-medium text-sand ring-1 ring-sand/40 transition-colors hover:bg-sand/10"
        >
          Decline
        </button>
        <button
          type="button"
          onClick={() => choose("granted")}
          className="min-h-11 rounded-full bg-copper px-4 text-[14px] font-medium text-white transition-colors hover:bg-copper-deep"
        >
          Accept
        </button>
      </div>
    </div>
  );
}

/** For the privacy notice: lets a visitor change their mind at any time. */
export function CookieSettingsButton() {
  return (
    <button
      type="button"
      onClick={openConsentBanner}
      className="link-line text-copper-deep"
    >
      change your cookie choice
    </button>
  );
}

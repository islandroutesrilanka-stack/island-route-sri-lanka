"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { CONSENT_EVENT, metaPixelId, readConsent, type Consent } from "@/lib/consent";

/**
 * The Meta pixel, loaded only after consent.
 *
 * Nothing is requested from Meta until the visitor accepts on the cookie
 * banner: no script tag, no fbq stub, no cookie. Once loaded, the existing
 * WhatsApp tracker (lib/track.ts) finds `window.fbq` and starts sending the
 * standard `Contact` event on every WhatsApp click with no further change.
 *
 * Next's App Router changes pages without a full reload, so the base snippet's
 * single PageView would only ever count the landing page. Later navigations
 * send their own PageView from the pathname effect below.
 *
 * Withdrawing consent calls `fbq('consent', 'revoke')`, which stops all
 * further sends from the already-loaded script on this page; the script is
 * not loaded at all on the next visit.
 */

type FbqFn = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[];
  push?: unknown;
  loaded?: boolean;
  version?: string;
};

function loadPixel(id: string) {
  const w = window as unknown as { fbq?: FbqFn; _fbq?: FbqFn };
  if (w.fbq) return;
  const fbq: FbqFn = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue!.push(args);
  };
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.queue = [];
  w.fbq = fbq;
  w._fbq = fbq;

  const s = document.createElement("script");
  s.async = true;
  s.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(s);

  fbq("consent", "grant");
  // No automatic button-click or page-metadata events: we send exactly
  // PageView and Contact, which is what the privacy notice says.
  fbq("set", "autoConfig", false, id);
  fbq("init", id);
  fbq("track", "PageView");
}

export default function MetaPixel() {
  const pathname = usePathname();
  const [consent, setConsent] = useState<Consent | null>(null);
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    if (!metaPixelId) return;
    setConsent(readConsent());
    const onChange = (e: Event) => setConsent((e as CustomEvent<Consent>).detail);
    window.addEventListener(CONSENT_EVENT, onChange);
    return () => window.removeEventListener(CONSENT_EVENT, onChange);
  }, []);

  // The staff area is never tracked, whatever the visitor chose.
  const excluded = pathname?.startsWith("/admin");

  useEffect(() => {
    if (!metaPixelId || excluded) return;
    const w = window as unknown as { fbq?: FbqFn };
    if (consent === "granted") {
      if (!w.fbq) {
        loadPixel(metaPixelId);
        lastPath.current = window.location.pathname;
      } else {
        w.fbq("consent", "grant");
      }
    } else if (consent === "denied") {
      w.fbq?.("consent", "revoke");
    }
  }, [consent, excluded]);

  useEffect(() => {
    if (!metaPixelId || excluded || consent !== "granted") return;
    const w = window as unknown as { fbq?: FbqFn };
    if (!w.fbq || lastPath.current === pathname) return;
    lastPath.current = pathname;
    w.fbq("track", "PageView");
  }, [pathname, consent, excluded]);

  return null;
}

"use client";

import { useEffect, useSyncExternalStore } from "react";
import { DEFAULT_LANGUAGE } from "@/lib/languages";
import { readLanguage } from "@/lib/google-translate";
import {
  currencyFor,
  formatConverted,
  type CurrencyCode,
  type FxRates,
} from "@/lib/currency";
import { money } from "@/lib/pricing";

/**
 * A price, in dollars, with the reader's own currency beside it.
 *
 * The server always renders the dollar figure, which is what every visitor
 * sees first, what crawlers index and what we bill. After mount, a visitor
 * reading in another language gets "≈ €78" ahead of it, using a daily rate
 * from /api/fx. English readers never fetch anything: the rates are requested
 * only once a non-English language is in force, and only once per page view.
 *
 * `translate="no"` keeps Google's widget from rewriting the figures (it
 * occasionally "translates" currency symbols), and keeps the text nodes React
 * owns where React left them.
 */

/* --------------------------------- The store -------------------------------- */

type State = { lang: string; fx: FxRates | null };

const SERVER: State = { lang: DEFAULT_LANGUAGE, fx: null };
let state: State = SERVER;
let booted = false;
let fetching: Promise<void> | null = null;
const listeners = new Set<() => void>();

const set = (next: Partial<State>) => {
  state = { ...state, ...next };
  listeners.forEach((fn) => fn());
};

/** The event components/LanguageSwitcher.tsx fires when the language changes. */
export const LANGUAGE_EVENT = "ir:language";

function ensureRates() {
  if (state.fx || fetching || currencyFor(state.lang) === "USD") return;
  fetching = fetch("/api/fx")
    .then((r) => (r.ok ? (r.json() as Promise<FxRates>) : null))
    .then((fx) => {
      if (fx?.rates) set({ fx });
    })
    .catch(() => {
      // No rates, no conversion: the dollar price stands on its own.
    })
    .finally(() => {
      fetching = null;
    });
}

function boot() {
  if (booted) return;
  booted = true;
  set({ lang: readLanguage() });
  ensureRates();
  window.addEventListener(LANGUAGE_EVENT, (e) => {
    const lang = (e as CustomEvent<string>).detail;
    if (typeof lang === "string") {
      set({ lang });
      ensureRates();
    }
  });
}

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => void listeners.delete(fn);
};

/** The reader's display currency and, when it isn't USD, the converter. */
export function useDisplayCurrency(): {
  lang: string;
  currency: CurrencyCode;
  convert: ((usd: number) => string) | null;
  updated: string | null;
} {
  const s = useSyncExternalStore(subscribe, () => state, () => SERVER);
  useEffect(boot, []);
  const currency = currencyFor(s.lang);
  const rate = currency === "USD" ? undefined : s.fx?.rates[currency];
  return {
    lang: s.lang,
    currency,
    convert: rate ? (usd) => formatConverted(usd, rate, currency, s.lang) : null,
    updated: rate ? s.fx!.updated : null,
  };
}

/* --------------------------------- The price -------------------------------- */

export default function Price({
  usd,
  className,
}: {
  usd: number;
  /** Applies to the whole figure; the dollar half is set smaller when converted. */
  className?: string;
}) {
  const { convert } = useDisplayCurrency();
  const local = convert?.(usd);
  if (!local) {
    return (
      <span translate="no" className={className}>
        {money(usd)}
      </span>
    );
  }
  return (
    <span
      translate="no"
      className={className}
      title={`Approximate. We quote and bill in US dollars: ${money(usd)}.`}
    >
      ≈&nbsp;{local}
      <span className="ml-[0.35em] whitespace-nowrap text-[max(0.62em,11px)] font-normal opacity-75">
        ({money(usd)})
      </span>
    </span>
  );
}

/**
 * The fine print: shown only while a converted price is on screen. Names the
 * rate's date and source; the source's free tier asks for the credit.
 */
export function CurrencyNote({ className }: { className?: string }) {
  const { convert, currency, updated } = useDisplayCurrency();
  if (!convert || !updated) return null;
  const day = updated.slice(0, 10);
  return (
    <p className={className}>
      Prices in {currency} are approximate, converted from US dollars at the{" "}
      {day} rate. We quote and bill in US dollars.{" "}
      <a
        href="https://www.exchangerate-api.com"
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-2"
      >
        Rates by Exchange Rate API
      </a>
      .
    </p>
  );
}

/**
 * Display currencies: what a visitor reading in another language sees a price in.
 *
 * Every rate on the site is set, quoted and billed in US dollars — `dayRates`
 * in lib/pricing.ts is the only place a price is written down. This module
 * converts a USD figure for display only, next to the dollar figure, and
 * marks it "≈" because it is approximate. Nothing it produces reaches JSON-LD, the FAQ
 * text, the WhatsApp messages, the marketing kit or the audit; those stay in
 * USD so the price a guest agrees on WhatsApp is the price on the page.
 *
 * The currency follows the language, because the language switcher is the
 * only signal we have that doesn't involve geolocating anyone: a German reader
 * is far likelier to think in euros than in dollars. English stays in dollars
 * (the UK, US and Australian visitors who read it don't share a currency, and
 * the dollar is what we bill in).
 */
import { DEFAULT_LANGUAGE } from "./languages";

export type CurrencyCode = "USD" | "EUR" | "RUB" | "JPY";

/** Language code → the currency its readers are shown. */
export const currencyForLanguage: Record<string, CurrencyCode> = {
  en: "USD",
  de: "EUR",
  fr: "EUR",
  it: "EUR",
  es: "EUR",
  nl: "EUR",
  ru: "RUB",
  ja: "JPY",
};

export const currencyFor = (lang: string): CurrencyCode =>
  currencyForLanguage[lang] ?? currencyForLanguage[DEFAULT_LANGUAGE];

/** The currencies /api/fx returns. USD is the base, so it is always 1. */
export const DISPLAY_CURRENCIES = Array.from(
  new Set(Object.values(currencyForLanguage)),
).filter((c) => c !== "USD");

/**
 * Number formatting per currency: the locale whose readers use it, so it's
 * "78 €" in German and "€78" in Dutch, a non-breaking space where the locale
 * wants one, and "¥12,800" or "7 950 ₽". Whole units only: a converted price is
 * an approximation, and "€78.41" would claim more precision than it has.
 */
const LOCALE_FOR_LANGUAGE: Record<string, string> = {
  de: "de-DE",
  fr: "fr-FR",
  it: "it-IT",
  es: "es-ES",
  nl: "nl-NL",
  ru: "ru-RU",
  ja: "ja-JP",
};

export function formatConverted(
  usd: number,
  rate: number,
  currency: CurrencyCode,
  lang: string,
): string {
  const value = usd * rate;
  // Large currencies round to a tidy figure: 7,947 ₽ reads as false precision.
  const step = value >= 10000 ? 100 : value >= 1000 && currency !== "EUR" ? 10 : 1;
  return new Intl.NumberFormat(LOCALE_FOR_LANGUAGE[lang] ?? "en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Math.round(value / step) * step);
}

export type FxRates = {
  /** USD → currency. */
  rates: Partial<Record<CurrencyCode, number>>;
  /** When the provider last updated, ISO 8601. */
  updated: string;
};

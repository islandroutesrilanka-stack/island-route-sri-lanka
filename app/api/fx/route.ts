import { NextResponse } from "next/server";
import { DISPLAY_CURRENCIES, type FxRates } from "@/lib/currency";

/**
 * USD exchange rates for display prices.
 *
 * Source: ExchangeRate-API's open endpoint (no key, no billing). It updates
 * once a day, includes RUB (the ECB stopped publishing it in 2022) and asks for
 * attribution, which <CurrencyNote> in the footer gives. The response is
 * cached here for six hours and at the CDN, so visitors never call the
 * provider directly and a provider outage costs us nothing: the route returns
 * 503 and every price simply stays in dollars.
 *
 * Only the currencies lib/currency.ts maps a language to are passed through,
 * each sanity-checked, so a malformed upstream answer can't put a nonsense
 * price on the page.
 */
export const revalidate = 21600;

const SOURCE = "https://open.er-api.com/v6/latest/USD";

export async function GET() {
  try {
    const res = await fetch(SOURCE, { next: { revalidate } });
    if (!res.ok) throw new Error(`upstream ${res.status}`);
    const data = (await res.json()) as {
      result?: string;
      time_last_update_unix?: number;
      rates?: Record<string, unknown>;
    };
    if (data.result !== "success" || !data.rates) throw new Error("bad payload");

    const rates: FxRates["rates"] = {};
    for (const c of DISPLAY_CURRENCIES) {
      const r = data.rates[c];
      if (typeof r === "number" && Number.isFinite(r) && r > 0) rates[c] = r;
    }
    const body: FxRates = {
      rates,
      updated: new Date((data.time_last_update_unix ?? Date.now() / 1000) * 1000).toISOString(),
    };
    return NextResponse.json(body, {
      headers: {
        "Cache-Control": "public, s-maxage=21600, stale-while-revalidate=86400",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "rates unavailable" },
      { status: 503, headers: { "Cache-Control": "public, s-maxage=300" } },
    );
  }
}

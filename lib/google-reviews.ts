/**
 * Google reviews, live from the Places API (New). Never stored.
 *
 * Google's Maps Platform terms forbid caching Places content beyond what the
 * API's own caching allows, and forbid copying it into your own database. So
 * nothing here writes to Supabase. Next's data cache keeps the last response
 * for a day (tagged `google-reviews`). Two things purge that tag early: the
 * admin "Sync Google Reviews Now" button, and the daily Vercel cron at
 * /api/cron/sync-google-reviews. The cached copy carries `fetchedAt`, which is
 * the "last synced" time the admin shows.
 *
 * Setup (Vercel → Project → Settings → Environment Variables, and .env.local):
 *   GOOGLE_PLACES_API_KEY   a Maps Platform key with "Places API (New)" enabled.
 *                           Restrict it to that API. It is used server-side only
 *                           and must never carry a NEXT_PUBLIC_ prefix.
 *   GOOGLE_PLACE_ID         the business's place id (ChIJ…), from Google's
 *                           Place ID Finder.
 *
 * Without either variable every function here returns an empty result and the
 * site renders exactly as it did before. Google returns at most five reviews,
 * chosen by Google ("most relevant"), not the five newest.
 *
 * Server-only: import it from server components and route handlers, never from
 * a "use client" file (the key would not reach the browser, but the call would
 * fail there).
 */
import { unstable_cache } from "next/cache";
import type { Review } from "./content";
import { safeUrl } from "./reviews";

export const GOOGLE_REVIEWS_TAG = "google-reviews";
const REVALIDATE_SECONDS = 60 * 60 * 24;
const TIMEOUT_MS = 4000;

export function googleReviewsConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_PLACES_API_KEY?.trim() &&
      process.env.GOOGLE_PLACE_ID?.trim(),
  );
}

type PlacesReview = {
  name?: string;
  rating?: number;
  text?: { text?: string };
  originalText?: { text?: string };
  publishTime?: string;
  relativePublishTimeDescription?: string;
  googleMapsUri?: string;
  authorAttribution?: { displayName?: string; uri?: string; photoUri?: string };
};

type PlacesResponse = {
  reviews?: PlacesReview[];
  googleMapsUri?: string;
  rating?: number;
  userRatingCount?: number;
};

export type GoogleReviewsResult = {
  configured: boolean;
  ok: boolean;
  /** Human-readable reason when ok is false. Never contains the key. */
  error?: string;
  reviews: Review[];
  /** The place on Google Maps: where "see all reviews" should point. */
  placeUrl?: string;
  rating?: number;
  ratingCount?: number;
  /** When this copy came from Google (ms since epoch). Set on success only. */
  fetchedAt?: number;
};

function toReview(r: PlacesReview): Review | null {
  const text = (r.text?.text || r.originalText?.text || "").trim();
  const name = r.authorAttribution?.displayName?.trim();
  if (!text || !name || !r.rating) return null;
  return {
    name,
    country: "",
    trip: "",
    rating: Math.max(1, Math.min(5, Math.round(r.rating))),
    text,
    platform: "google",
    sourceUrl: safeUrl(r.googleMapsUri) || undefined,
    date: r.publishTime?.slice(0, 10),
    relativeDate: r.relativePublishTimeDescription,
    authorUrl: safeUrl(r.authorAttribution?.uri) || undefined,
    authorPhoto: safeUrl(r.authorAttribution?.photoUri) || undefined,
  };
}

/** One uncached call to Google. Every failure resolves to `ok: false`. */
async function callGoogle(): Promise<GoogleReviewsResult> {
  const key = process.env.GOOGLE_PLACES_API_KEY!.trim();
  const placeId = process.env.GOOGLE_PLACE_ID!.trim();
  try {
    const res = await fetch(
      `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=en`,
      {
        headers: {
          "X-Goog-Api-Key": key,
          "X-Goog-FieldMask": "reviews,googleMapsUri,rating,userRatingCount",
        },
        /* Caching happens one level up, in `cachedGoogle`, so that a failed
           call is never cached and the cached copy can carry `fetchedAt`. */
        cache: "no-store",
        signal: AbortSignal.timeout(TIMEOUT_MS),
      },
    );
    if (!res.ok) {
      /* Google's error body names the problem ("API key not valid", "Places
         API (New) has not been used in project…") and never echoes the key. */
      let detail = "";
      try {
        const body = (await res.json()) as { error?: { message?: string } };
        detail = body.error?.message ?? "";
      } catch {}
      return {
        configured: true,
        ok: false,
        error: `Google answered ${res.status}${detail ? `: ${detail}` : ""}`,
        reviews: [],
      };
    }
    const data = (await res.json()) as PlacesResponse;
    return {
      configured: true,
      ok: true,
      reviews: (data.reviews ?? [])
        .map(toReview)
        .filter((r): r is Review => r !== null),
      placeUrl: safeUrl(data.googleMapsUri) || undefined,
      rating: data.rating,
      ratingCount: data.userRatingCount,
      fetchedAt: Date.now(),
    };
  } catch (e) {
    return {
      configured: true,
      ok: false,
      error:
        e instanceof Error && e.name === "TimeoutError"
          ? "Google did not answer within 4 seconds"
          : "Could not reach Google",
      reviews: [],
    };
  }
}

class GoogleFetchFailed extends Error {
  constructor(readonly result: GoogleReviewsResult) {
    super(result.error ?? "Google fetch failed");
  }
}

/* Throwing out of unstable_cache keeps a failure out of the cache: a Google
   outage costs one render without reviews, not a day of them. */
const cachedGoogle = unstable_cache(
  async () => {
    const result = await callGoogle();
    if (!result.ok) throw new GoogleFetchFailed(result);
    return result;
  },
  [GOOGLE_REVIEWS_TAG],
  { revalidate: REVALIDATE_SECONDS, tags: [GOOGLE_REVIEWS_TAG] },
);

/**
 * Fetch the place's reviews. Safe to call on every render: a good response is
 * in Next's data cache for a day, and every failure resolves to an empty list.
 *
 * `fresh` skips the cache and asks Google now. The admin button and the cron
 * use it, then purge the tag so the public pages refill the cache on their
 * next render.
 */
export async function fetchGoogleReviews(
  opts: { fresh?: boolean } = {},
): Promise<GoogleReviewsResult> {
  if (!googleReviewsConfigured())
    return { configured: false, ok: false, reviews: [] };
  if (opts.fresh) return callGoogle();
  try {
    return await cachedGoogle();
  } catch (e) {
    if (e instanceof GoogleFetchFailed) return e.result;
    return {
      configured: true,
      ok: false,
      error: "Could not reach Google",
      reviews: [],
    };
  }
}

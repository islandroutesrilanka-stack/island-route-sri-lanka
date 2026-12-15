/**
 * Google reviews, live from the Places API (New). Never stored.
 *
 * Google's Maps Platform terms forbid caching Places content beyond what the
 * API's own caching allows, and forbid copying it into your own database. So
 * nothing here writes to Supabase. Next's data cache keeps the last response
 * for a day (tagged `google-reviews`), and the admin "Sync Google Reviews"
 * button purges that tag to fetch again at once.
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

/**
 * Fetch the place's reviews. Safe to call on every render: the response is in
 * Next's data cache for a day, and every failure resolves to an empty list.
 */
export async function fetchGoogleReviews(
  opts: { fresh?: boolean } = {},
): Promise<GoogleReviewsResult> {
  if (!googleReviewsConfigured())
    return { configured: false, ok: false, reviews: [] };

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
        /* `fresh` is the admin preview: it bypasses the cache so the button
           shows what Google says now, then the route purges the tag so the
           public pages pick it up on their next render. */
        ...(opts.fresh
          ? { cache: "no-store" as const }
          : {
              next: {
                revalidate: REVALIDATE_SECONDS,
                tags: [GOOGLE_REVIEWS_TAG],
              },
            }),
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

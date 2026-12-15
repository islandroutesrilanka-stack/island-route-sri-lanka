import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { getAdminUser } from "@/lib/supabase/server";
import {
  GOOGLE_REVIEWS_TAG,
  fetchGoogleReviews,
  googleReviewsConfigured,
} from "@/lib/google-reviews";

/**
 * Admin "Sync Google Reviews Now".
 *
 * POST: fetch the place's reviews from Google now (bypassing the day-long
 * cache), purge the cached copy the public pages use, and return the result
 * as a preview. Nothing is written to Supabase: Google's terms forbid storing
 * Places content, so the public pages always render Google's live copy.
 *
 * Authorised exactly like /api/revalidate: the caller's Supabase session must
 * belong to an admin. The API key stays on the server; the response carries
 * reviews and status only.
 */
export const dynamic = "force-dynamic";

/**
 * GET: is Google set up, and when did the public pages last get reviews from
 * Google? Reads the cached copy, so it calls Google only when the cache is
 * empty (and then fills it, which is what the next page render would do).
 */
export async function GET() {
  const { isAdmin } = await getAdminUser();
  if (!isAdmin)
    return NextResponse.json(
      { ok: false, error: "Not authorised." },
      { status: 401 },
    );
  if (!googleReviewsConfigured())
    return NextResponse.json({ configured: false });
  const cached = await fetchGoogleReviews();
  return NextResponse.json({
    configured: true,
    ok: cached.ok,
    error: cached.error,
    lastSyncedAt: cached.fetchedAt ?? null,
    count: cached.reviews.length,
    rating: cached.rating,
    ratingCount: cached.ratingCount,
  });
}

export async function POST() {
  const { isAdmin } = await getAdminUser();
  if (!isAdmin)
    return NextResponse.json(
      { ok: false, error: "Not authorised." },
      { status: 401 },
    );

  const result = await fetchGoogleReviews({ fresh: true });
  if (result.configured) {
    revalidateTag(GOOGLE_REVIEWS_TAG);
    revalidatePath("/");
    revalidatePath("/about");
  }
  return NextResponse.json({ ...result, syncedAt: Date.now() });
}

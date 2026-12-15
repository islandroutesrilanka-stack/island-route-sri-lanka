import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { getAdminUser } from "@/lib/supabase/server";
import {
  GOOGLE_REVIEWS_TAG,
  fetchGoogleReviews,
  googleReviewsConfigured,
} from "@/lib/google-reviews";

/**
 * Admin "Sync Google Reviews".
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

/** GET: is Google set up? Answers from env alone; does not call Google. */
export async function GET() {
  const { isAdmin } = await getAdminUser();
  if (!isAdmin)
    return NextResponse.json(
      { ok: false, error: "Not authorised." },
      { status: 401 },
    );
  return NextResponse.json({ configured: googleReviewsConfigured() });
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
    revalidatePath("/about");
  }
  return NextResponse.json({ ...result, syncedAt: Date.now() });
}

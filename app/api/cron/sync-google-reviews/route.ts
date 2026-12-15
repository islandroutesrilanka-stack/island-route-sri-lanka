import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { createHash, timingSafeEqual } from "node:crypto";
import {
  GOOGLE_REVIEWS_TAG,
  fetchGoogleReviews,
  googleReviewsConfigured,
} from "@/lib/google-reviews";
import { esc, sendTelegramMessage } from "@/lib/telegram";

/**
 * Daily Google reviews refresh, called by Vercel Cron (see vercel.json).
 *
 * 1. Ask Google for the place's reviews now.
 * 2. Purge the cached copy and revalidate / and /about, so a new review is on
 *    the site within a day even when nobody presses the admin button.
 * 3. Send a Telegram alert when Google reports new reviews.
 *
 * Nothing is stored. Google's Maps Platform terms forbid keeping Places
 * content, and the cron has no admin session to write with anyway (the
 * service-role key never goes to Vercel). "New" is therefore worked out
 * without a database:
 *   - Google's total review count in yesterday's cached copy, compared with
 *     the count Google reports now. This catches every new review, even one
 *     that is not among the five Google returns.
 *   - Any returned review whose publishTime falls in the last day, so the
 *     alert can quote who wrote it.
 *
 * Auth: Vercel Cron sends `Authorization: Bearer $CRON_SECRET` when the
 * CRON_SECRET env var is set. Without that variable the route refuses every
 * call, so it can never be used to burn the Places quota.
 */
export const dynamic = "force-dynamic";

/** How far back a review counts as new: one cron interval plus an hour of
 *  slack, because Vercel may run a daily job at any minute within its hour. */
const NEW_WINDOW_MS = 25 * 60 * 60 * 1000;

function authorised(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return false;
  const given = req.headers.get("authorization") ?? "";
  /* Compare digests, so the comparison is constant-time whatever the length. */
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(`Bearer ${secret}`).digest();
  return timingSafeEqual(a, b);
}

export async function GET(req: NextRequest) {
  if (!authorised(req))
    return NextResponse.json({ ok: false, error: "Not authorised." }, { status: 401 });

  if (!googleReviewsConfigured())
    return NextResponse.json({ ok: false, configured: false });

  /* Yesterday's copy first (from the data cache; at worst a fresh call), then
     Google's answer now. */
  const before = await fetchGoogleReviews();
  const now = await fetchGoogleReviews({ fresh: true });

  if (!now.ok) {
    /* Leave the cache alone: the pages keep yesterday's good copy. */
    return NextResponse.json(
      { ok: false, configured: true, error: now.error },
      { status: 502 },
    );
  }

  revalidateTag(GOOGLE_REVIEWS_TAG);
  revalidatePath("/");
  revalidatePath("/about");

  const countBefore = before.ok ? before.ratingCount : undefined;
  const countNow = now.ratingCount;
  const newByCount =
    countBefore != null && countNow != null ? Math.max(0, countNow - countBefore) : 0;

  const cutoff = new Date(Date.now() - NEW_WINDOW_MS).toISOString().slice(0, 10);
  /* `date` is YYYY-MM-DD; the window is a day wide, so compare by day. */
  const recent = now.reviews.filter((r) => r.date && r.date >= cutoff);

  const newCount = Math.max(newByCount, recent.length);
  let telegram: "sent" | "skipped" | "failed" | "none" = "none";

  if (newCount > 0) {
    const lines = [
      `⭐ <b>${newCount} new Google review${newCount === 1 ? "" : "s"}</b>`,
      now.rating != null && countNow != null
        ? `Rating now ${now.rating.toFixed(1)} from ${countNow} reviews.`
        : "",
      ...recent.map(
        (r) =>
          `\n${"★".repeat(r.rating)} <b>${esc(r.name)}</b>\n${esc(
            r.text.length > 300 ? `${r.text.slice(0, 300)}…` : r.text,
          )}`,
      ),
      now.placeUrl ? `\n${esc(now.placeUrl)}` : "",
      "\nThe homepage and /about now show Google's latest reviews.",
    ].filter(Boolean);
    const sent = await sendTelegramMessage(lines.join("\n"));
    telegram = "ok" in sent ? "sent" : "skipped" in sent ? "skipped" : "failed";
  }

  return NextResponse.json({
    ok: true,
    configured: true,
    syncedAt: now.fetchedAt,
    returned: now.reviews.length,
    rating: now.rating,
    ratingCount: countNow,
    newCount,
    telegram,
  });
}

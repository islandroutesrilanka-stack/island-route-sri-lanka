/**
 * Review platforms: the one list every review surface reads.
 *
 * Client-safe (no server imports), because the admin's Quick Import form, the
 * admin editor's platform select and the public showcase's filter pills all
 * need the same ids and labels. The ids match the `source_platform` check
 * constraint in supabase/migrations/0002_review_platforms.sql.
 */

export const REVIEW_PLATFORMS = [
  "google",
  "tripadvisor",
  "getyourguide",
  "facebook",
  "instagram",
  "direct",
] as const;

export type ReviewPlatform = (typeof REVIEW_PLATFORMS)[number];

export const PLATFORM_LABEL: Record<ReviewPlatform, string> = {
  google: "Google",
  tripadvisor: "Tripadvisor",
  getyourguide: "GetYourGuide",
  facebook: "Facebook",
  instagram: "Instagram",
  direct: "Direct",
};

/** What a card says under the guest's name, e.g. "Posted on Google". */
export const PLATFORM_SOURCE_LINE: Record<ReviewPlatform, string> = {
  google: "Posted on Google",
  tripadvisor: "Posted on Tripadvisor",
  getyourguide: "Posted on GetYourGuide",
  facebook: "Posted on Facebook",
  instagram: "Shared on Instagram",
  direct: "Written to us",
};

export function asPlatform(v: unknown): ReviewPlatform {
  return REVIEW_PLATFORMS.includes(v as ReviewPlatform)
    ? (v as ReviewPlatform)
    : "direct";
}

/**
 * Only http(s) links leave the site. A review row is typed in by hand, so a
 * pasted `javascript:` URL must never become an href.
 */
export function safeUrl(v: unknown): string {
  if (typeof v !== "string") return "";
  const s = v.trim();
  return /^https?:\/\//i.test(s) ? s : "";
}

/**
 * The one review order every surface uses: featured first, then newest first.
 * Undated reviews keep their incoming (admin) order after the dated ones. Sort
 * is stable, so equal keys keep their order.
 */
export function sortReviews<
  T extends { featured?: boolean; date?: string },
>(reviews: T[]): T[] {
  return [...reviews].sort((a, b) => {
    const f = Number(Boolean(b.featured)) - Number(Boolean(a.featured));
    if (f) return f;
    if (a.date && b.date) return b.date.localeCompare(a.date);
    return Number(Boolean(b.date)) - Number(Boolean(a.date));
  });
}

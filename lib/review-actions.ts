"use server";

import { randomUUID } from "node:crypto";
import { getAnonSupabase } from "./supabase/server";
import { esc, sendTelegramMessage } from "./telegram";

/**
 * A guest review sent from /review.
 *
 * Saved as a pending, unverified `direct` row (published = false,
 * guest_submitted = true) for the owner to approve in
 * /admin/content/reviews. The insert runs as anon, so the row-level policy in
 * supabase/migrations/0003_guest_review_submissions.sql is the real gate:
 * a guest cannot publish, feature or link a review whatever this code is sent.
 * The checks here exist to give the guest a friendly message first.
 */

export type ReviewSubmitResult =
  | { ok: true }
  | { ok: false; code: "invalid" | "not_ready" | "error"; message: string };

const PROOF_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const PROOF_MAX_BYTES = 4 * 1024 * 1024;

function clean(v: FormDataEntryValue | null, max: number): string {
  if (typeof v !== "string") return "";
  return v
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/[ \t]+/g, " ")
    .trim()
    .slice(0, max);
}

/* The table or bucket from migration 0003 is missing. Say so plainly to the
   guest and offer WhatsApp instead of a raw database error. */
const NOT_READY =
  /row-level security|guest_submitted|proof_path|schema cache|bucket not found/i;

export async function submitGuestReview(
  fd: FormData,
): Promise<ReviewSubmitResult> {
  const invalid = (message: string): ReviewSubmitResult => ({
    ok: false,
    code: "invalid",
    message,
  });

  // Honeypot: a hidden field only a bot fills in.
  if (clean(fd.get("company"), 100)) return invalid("Rejected.");

  const name = clean(fd.get("name"), 120);
  const country = clean(fd.get("country"), 80);
  const trip = clean(fd.get("trip"), 200);
  const text = clean(fd.get("text"), 4000).replace(/\n{3,}/g, "\n\n");
  const rating = Number(fd.get("rating"));

  if (name.length < 2) return invalid("Please add your name.");
  if (!Number.isInteger(rating) || rating < 1 || rating > 5)
    return invalid("Please choose a star rating.");
  if (text.length < 10)
    return invalid("Please write a few words about your trip.");
  if ((text.match(/https?:\/\//gi) || []).length >= 2 || /<a\s+href=|\[url=/i.test(text))
    return invalid("Please leave links out of your review.");

  const sb = getAnonSupabase();
  if (!sb)
    return {
      ok: false,
      code: "not_ready",
      message: "Reviews can't be saved right now.",
    };

  /* Optional photo / proof of trip, to the private bucket. */
  let proofPath: string | null = null;
  const photo = fd.get("photo");
  if (photo instanceof File && photo.size > 0) {
    const ext = PROOF_TYPES[photo.type];
    if (!ext) return invalid("The photo must be a JPG, PNG or WebP image.");
    if (photo.size > PROOF_MAX_BYTES)
      return invalid("The photo is too large. Please choose one under 4 MB.");
    const month = new Date().toISOString().slice(0, 7);
    proofPath = `guest/${month}/${randomUUID()}.${ext}`;
    const { error } = await sb.storage
      .from("review-proofs")
      .upload(proofPath, photo, { contentType: photo.type, upsert: false });
    if (error) {
      console.error("review proof upload failed:", error.message);
      return NOT_READY.test(error.message)
        ? { ok: false, code: "not_ready", message: "Photo uploads aren't switched on yet." }
        : { ok: false, code: "error", message: "We couldn't upload your photo. Try again without it." };
    }
  }

  const { error } = await sb.from("reviews").insert({
    name,
    country: country || null,
    trip: trip || null,
    rating,
    text,
    source_platform: "direct",
    review_date: new Date().toISOString().slice(0, 10),
    published: false,
    featured: false,
    sort: 0,
    guest_submitted: true,
    proof_path: proofPath,
  });
  if (error) {
    console.error("guest review insert failed:", error.message);
    return NOT_READY.test(error.message)
      ? { ok: false, code: "not_ready", message: "Our review form isn't switched on yet." }
      : { ok: false, code: "error", message: "We couldn't save your review. Please try again." };
  }

  /* Tell the owner there's a review waiting. Awaited for the same reason as
     the booking alert in lib/actions.ts; it never throws. */
  await sendTelegramMessage(
    [
      "⭐ <b>New guest review waiting for approval</b>",
      `<b>${esc(name)}</b>${country ? `, ${esc(country)}` : ""} · ${"★".repeat(rating)}${"☆".repeat(5 - rating)}`,
      trip ? `Trip: ${esc(trip)}` : "",
      "",
      esc(text.length > 600 ? `${text.slice(0, 600)}…` : text),
      "",
      proofPath ? "📷 Photo attached" : "",
      "Approve it in Admin → Content → Reviews.",
    ]
      .filter((l, i, a) => l !== "" || (a[i - 1] ?? "") !== "")
      .join("\n"),
  ).catch(() => {});

  return { ok: true };
}

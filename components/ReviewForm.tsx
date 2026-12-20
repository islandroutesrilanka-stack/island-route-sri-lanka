"use client";

import { useRef, useState } from "react";
import { Check, ImagePlus, Loader2, MessageCircle, Send, Star, X } from "lucide-react";
import { submitGuestReview } from "@/lib/review-actions";
import { waLink } from "@/lib/site";

/* Same field treatment as the booking form (components/BookingForm.tsx). */
const inputCls =
  "w-full border border-ink/25 bg-white/70 px-4 py-3.5 text-[16px] text-ink placeholder:text-ink/65 focus:border-copper focus:outline-none transition-colors";
const labelCls = "eyebrow mb-2 block text-ink/65";

const RATING_WORDS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

/**
 * Phone photos are 3–8 MB. Shrink to 1600px on the long side as a JPEG before
 * sending, which keeps the upload quick on hotel Wi-Fi and well inside the
 * server action's limit. Anything the browser can't decode is sent as is and
 * the server checks type and size.
 */
async function shrink(file: File): Promise<File> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")?.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close();
    const blob = await new Promise<Blob | null>((r) =>
      canvas.toBlob(r, "image/jpeg", 0.82),
    );
    if (!blob) return file;
    return new File([blob], "proof.jpg", { type: "image/jpeg" });
  } catch {
    return file;
  }
}

export default function ReviewForm({ trips }: { trips: string[] }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [text, setText] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notReady, setNotReady] = useState(false);
  const [done, setDone] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const clearPhoto = () => {
    if (preview) URL.revokeObjectURL(preview);
    setPhoto(null);
    setPreview(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const pickPhoto = async (f: File | undefined) => {
    clearPhoto();
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      setError("Please choose a photo (JPG, PNG or WebP).");
      return;
    }
    const small = await shrink(f);
    setPhoto(small);
    setPreview(URL.createObjectURL(small));
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setNotReady(false);
    if (!rating) return setError("Please choose a star rating.");
    const fd = new FormData(e.currentTarget);
    fd.set("rating", String(rating));
    fd.delete("photo");
    if (photo) fd.set("photo", photo);
    setPending(true);
    try {
      const res = await submitGuestReview(fd);
      if (res.ok) {
        setDone(true);
        clearPhoto();
      } else {
        setError(res.message);
        setNotReady(res.code === "not_ready");
      }
    } catch {
      setError("Something went wrong sending your review. Please try again.");
    }
    setPending(false);
  };

  if (done) {
    return (
      <div className="border border-moss/30 bg-white/70 p-6 sm:p-8" role="status">
        <p className="flex items-center gap-2.5 font-display text-2xl text-ink">
          <Check size={22} className="shrink-0 text-moss" /> Thank you!
        </p>
        <p className="mt-3 text-[15px] leading-relaxed text-ink/75">
          Your review is with us. We read every one, and once we’ve checked it
          we’ll share it with other travellers on our website.
        </p>
      </div>
    );
  }

  const shown = hover || rating;

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      {/* Honeypot, hidden from people and screen readers. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Company <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <fieldset>
        <legend className={labelCls}>
          Your rating <span className="text-copper-deep">*</span>
        </legend>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <div
            className="flex"
            role="radiogroup"
            aria-label="Star rating"
            onMouseLeave={() => setHover(0)}
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={rating === n}
                aria-label={`${n} star${n > 1 ? "s" : ""}, ${RATING_WORDS[n]}`}
                onClick={() => setRating(n)}
                onMouseEnter={() => setHover(n)}
                className="p-1.5 text-copper-deep transition-transform hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-copper"
              >
                <Star
                  size={30}
                  strokeWidth={1.5}
                  className={n <= shown ? "fill-current" : "opacity-35"}
                />
              </button>
            ))}
          </div>
          <span className="text-[14px] text-ink/65" aria-live="polite">
            {shown ? RATING_WORDS[shown] : "Tap a star"}
          </span>
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="rv-name" className={labelCls}>
            Your name <span className="text-copper-deep">*</span>
          </label>
          <input
            id="rv-name"
            name="name"
            required
            maxLength={120}
            autoComplete="name"
            className={inputCls}
            placeholder="e.g. Sarah M."
          />
        </div>
        <div>
          <label htmlFor="rv-country" className={labelCls}>
            Country
          </label>
          <input
            id="rv-country"
            name="country"
            maxLength={80}
            autoComplete="country-name"
            className={inputCls}
            placeholder="e.g. United Kingdom"
          />
        </div>
      </div>

      <div>
        <label htmlFor="rv-trip" className={labelCls}>
          Route or tour
        </label>
        <input
          id="rv-trip"
          name="trip"
          maxLength={200}
          list="rv-trip-options"
          className={inputCls}
          placeholder="e.g. Airport → Mirissa"
        />
        <datalist id="rv-trip-options">
          {trips.map((t) => (
            <option key={t} value={t} />
          ))}
        </datalist>
      </div>

      <div>
        <label htmlFor="rv-text" className={labelCls}>
          Your review <span className="text-copper-deep">*</span>
        </label>
        <textarea
          id="rv-text"
          name="text"
          required
          rows={6}
          maxLength={4000}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className={inputCls}
          placeholder="How was your driver, the vehicle, the route? What would you tell a friend?"
        />
        <p className="mt-1.5 text-right text-[12px] text-ink/60">{text.length} / 4000</p>
      </div>

      <div>
        <span className={labelCls}>Photo from your trip (optional)</span>
        {preview ? (
          <div className="flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview}
              alt="Your chosen photo"
              className="h-20 w-20 shrink-0 border border-ink/15 object-cover"
            />
            <button
              type="button"
              onClick={clearPhoto}
              className="inline-flex items-center gap-1.5 text-[14px] text-ink/70 underline underline-offset-4 hover:text-ink"
            >
              <X size={15} /> Remove photo
            </button>
          </div>
        ) : (
          <label
            htmlFor="rv-photo"
            className="flex cursor-pointer items-center gap-3 border border-dashed border-ink/30 bg-white/50 px-4 py-4 text-[15px] text-ink/75 transition-colors hover:border-copper hover:text-ink"
          >
            <ImagePlus size={20} className="shrink-0 text-copper-deep" />
            Add a photo of your trip or booking
          </label>
        )}
        <input
          ref={fileRef}
          id="rv-photo"
          name="photo"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/*"
          className="sr-only"
          onChange={(e) => pickPhoto(e.target.files?.[0])}
        />
        <p className="mt-1.5 text-[13px] leading-relaxed text-ink/65">
          Only we see it. It helps us confirm the review is from a real
          journey and is never published.
        </p>
      </div>

      {error && (
        <div className="border border-red-700/30 bg-red-50 p-4 text-[14px] text-red-800" role="alert">
          <p>{error}</p>
          {notReady && (
            <a
              href={waLink(
                `Hello Island Routes! I'd like to leave a review of my trip.\n\n${text}`.trim(),
              )}
              data-wa-source="review:form-fallback"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 font-medium underline underline-offset-4"
            >
              <MessageCircle size={15} /> Send your review on WhatsApp instead
            </a>
          )}
        </div>
      )}

      <div className="space-y-3">
        <button
          type="submit"
          disabled={pending}
          className="flex w-full items-center justify-center gap-2.5 bg-ink px-8 py-4 text-[13px] uppercase tracking-[0.16em] text-sand transition-colors hover:bg-copper-deep disabled:opacity-60 sm:w-auto"
        >
          {pending ? <Loader2 size={17} className="animate-spin" /> : <Send size={16} />}
          {pending ? "Sending…" : "Send my review"}
        </button>
        <p className="text-[13px] leading-relaxed text-ink/65">
          By sending, you agree we may show your name, country, route and
          review on islandroutesrilanka.com. We check every review before it
          goes live.
        </p>
      </div>
    </form>
  );
}

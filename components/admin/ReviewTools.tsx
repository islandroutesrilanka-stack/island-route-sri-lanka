"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ExternalLink,
  Loader2,
  RefreshCw,
  Star,
  X,
  Zap,
} from "lucide-react";
import { getBrowserSupabase } from "@/lib/supabase/client";
import {
  PLATFORM_LABEL,
  type ReviewPlatform,
  safeUrl,
} from "@/lib/reviews";
import { refreshSite } from "./EntityManager";

const inputCls =
  "w-full border border-ink/15 bg-white px-3.5 py-2.5 text-[14px] text-ink focus:outline-none focus:border-copper transition-colors";
const labelCls = "eyebrow text-ink/50 block mb-1.5";

/* Quick Import order: the platforms a pasted review usually comes from first.
   Google is offered too, for a review older than the five the API returns. */
const IMPORT_PLATFORMS: ReviewPlatform[] = [
  "tripadvisor",
  "getyourguide",
  "facebook",
  "instagram",
  "google",
  "direct",
];

const today = () => new Date().toISOString().slice(0, 10);

type Draft = {
  platform: ReviewPlatform;
  name: string;
  country: string;
  trip: string;
  date: string;
  rating: number;
  text: string;
  url: string;
  featured: boolean;
  live: boolean;
};

const emptyDraft = (): Draft => ({
  platform: "tripadvisor",
  name: "",
  country: "",
  trip: "",
  date: today(),
  rating: 5,
  text: "",
  url: "",
  featured: false,
  live: true,
});

/**
 * Reviews-only tools above the list: Quick Import and Google sync.
 * Rendered by EntityManager through its `extras` slot.
 */
export default function ReviewTools({ onChanged }: { onChanged: () => void }) {
  return (
    <div className="mt-6 grid gap-4 lg:grid-cols-2">
      <QuickImport onSaved={onChanged} />
      <GoogleSync />
    </div>
  );
}

/* ------------------------------ Quick Import ------------------------------ */

function QuickImport({ onSaved }: { onSaved: () => void }) {
  const [open, setOpen] = useState(false);
  const [d, setD] = useState<Draft>(emptyDraft);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) =>
    setD((s) => ({ ...s, [k]: v }));

  const save = async () => {
    setError(null);
    if (!d.name.trim()) return setError("Add the guest's name.");
    if (!d.text.trim()) return setError("Paste the review text.");
    if (d.url.trim() && !safeUrl(d.url))
      return setError("The link must start with https://");
    const sb = getBrowserSupabase();
    if (!sb) return setError("Supabase isn't configured.");

    setSaving(true);
    const { error } = await sb.from("reviews").insert({
      source_platform: d.platform,
      name: d.name.trim(),
      country: d.country.trim() || null,
      trip: d.trip.trim() || null,
      review_date: d.date || null,
      rating: d.rating,
      text: d.text.trim(),
      source_url: safeUrl(d.url) || null,
      featured: d.featured,
      published: d.live,
    });
    setSaving(false);
    if (error) {
      /* The one failure worth translating: the columns are missing because
         supabase/migrations/0002_review_platforms.sql has not been run. */
      setError(
        /source_platform|source_url|review_date|featured|schema cache/i.test(
          error.message,
        )
          ? "The reviews table hasn't been upgraded yet. Run supabase/migrations/0002_review_platforms.sql in the Supabase SQL Editor, then try again."
          : error.message,
      );
      return;
    }
    setDone(
      d.live
        ? `${d.name.trim()}'s review is live on /about.`
        : `${d.name.trim()}'s review is saved as a draft.`,
    );
    setD(emptyDraft());
    setOpen(false);
    onSaved();
    refreshSite();
  };

  return (
    <section className="border border-ink/10 bg-white/70 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-sm">
          <h2 className="font-display text-xl text-ink">Quick Import</h2>
          <p className="mt-1 text-sm text-ink/55">
            Paste a review from Tripadvisor, GetYourGuide, Facebook or
            Instagram and publish it in one step.
          </p>
        </div>
        <button
          onClick={() => {
            setError(null);
            setDone(null);
            setOpen(true);
          }}
          className="inline-flex items-center gap-2 bg-copper px-4 py-2.5 text-[12px] uppercase tracking-[0.14em] text-sand transition-colors hover:bg-ink"
        >
          <Zap size={14} /> Quick Import Review
        </button>
      </div>
      {done && (
        <p className="mt-3 flex items-center gap-1.5 text-sm text-moss" role="status">
          <Check size={14} /> {done}
        </p>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-deep/50 p-4 backdrop-blur-sm md:items-center"
            onClick={() => setOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="quick-import-title"
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 16, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl bg-sand shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-ink/10 px-6 py-4">
                <h2 id="quick-import-title" className="font-display text-2xl text-ink">
                  Quick Import Review
                </h2>
                <button
                  onClick={() => setOpen(false)}
                  className="p-2 text-ink/50 hover:text-ink"
                  aria-label="Close"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-5 px-6 py-6">
                <fieldset>
                  <legend className={labelCls}>Platform</legend>
                  <div className="flex flex-wrap gap-2">
                    {IMPORT_PLATFORMS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        aria-pressed={d.platform === p}
                        onClick={() => set("platform", p)}
                        className={`border px-3 py-1.5 text-[13px] transition-colors ${
                          d.platform === p
                            ? "border-ink bg-ink text-sand"
                            : "border-ink/15 bg-white text-ink/70 hover:border-ink/40"
                        }`}
                      >
                        {PLATFORM_LABEL[p]}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <div>
                  <label htmlFor="qi-text" className={labelCls}>
                    Review text <span className="text-copper">*</span>
                  </label>
                  <textarea
                    id="qi-text"
                    rows={5}
                    autoFocus
                    className={inputCls}
                    value={d.text}
                    onChange={(e) => set("text", e.target.value)}
                    placeholder="Paste it word for word."
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="qi-name" className={labelCls}>
                      Guest name <span className="text-copper">*</span>
                    </label>
                    <input
                      id="qi-name"
                      className={inputCls}
                      value={d.name}
                      onChange={(e) => set("name", e.target.value)}
                      placeholder="As shown on the review, e.g. Sarah M."
                    />
                  </div>
                  <div>
                    <label htmlFor="qi-country" className={labelCls}>
                      Country
                    </label>
                    <input
                      id="qi-country"
                      className={inputCls}
                      value={d.country}
                      onChange={(e) => set("country", e.target.value)}
                      placeholder="e.g. United Kingdom"
                    />
                  </div>
                  <div>
                    <label htmlFor="qi-trip" className={labelCls}>
                      Journey taken
                    </label>
                    <input
                      id="qi-trip"
                      className={inputCls}
                      value={d.trip}
                      onChange={(e) => set("trip", e.target.value)}
                      placeholder="e.g. Winter Sun · 7 days"
                    />
                  </div>
                  <div>
                    <label htmlFor="qi-date" className={labelCls}>
                      Review date
                    </label>
                    <input
                      id="qi-date"
                      type="date"
                      className={inputCls}
                      value={d.date}
                      max={today()}
                      onChange={(e) => set("date", e.target.value)}
                    />
                  </div>
                </div>

                <fieldset>
                  <legend className={labelCls}>Rating</legend>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => set("rating", n)}
                        aria-label={`${n} star${n > 1 ? "s" : ""}`}
                        aria-pressed={d.rating === n}
                        className="p-1 text-copper-deep"
                      >
                        <Star
                          size={22}
                          className={n <= d.rating ? "fill-current" : "opacity-30"}
                        />
                      </button>
                    ))}
                  </div>
                </fieldset>

                <div>
                  <label htmlFor="qi-url" className={labelCls}>
                    Original link (optional)
                  </label>
                  <input
                    id="qi-url"
                    type="url"
                    inputMode="url"
                    className={inputCls}
                    value={d.url}
                    onChange={(e) => set("url", e.target.value)}
                    placeholder="https://"
                  />
                  <p className="mt-1.5 text-xs text-ink/45">
                    The card links “Read on {PLATFORM_LABEL[d.platform]}” to it.
                  </p>
                </div>

                <div className="flex flex-wrap gap-x-6 gap-y-2">
                  <label className="flex items-center gap-2.5 text-sm text-ink/70">
                    <input
                      type="checkbox"
                      checked={d.live}
                      onChange={(e) => set("live", e.target.checked)}
                      className="h-4 w-4 accent-[#B26A3B]"
                    />
                    Publish now (untick to save as a draft)
                  </label>
                  <label className="flex items-center gap-2.5 text-sm text-ink/70">
                    <input
                      type="checkbox"
                      checked={d.featured}
                      onChange={(e) => set("featured", e.target.checked)}
                      className="h-4 w-4 accent-[#B26A3B]"
                    />
                    Featured
                  </label>
                </div>

                {error && (
                  <p className="border border-red-700/30 bg-red-50 p-3 text-sm text-red-800" role="alert">
                    {error}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-ink/10 px-6 py-4">
                <button
                  onClick={() => setOpen(false)}
                  className="px-4 py-2.5 text-[12px] uppercase tracking-[0.14em] text-ink/60 hover:text-ink"
                >
                  Cancel
                </button>
                <button
                  onClick={save}
                  disabled={saving}
                  className="inline-flex items-center gap-2 bg-ink px-5 py-3 text-[12px] uppercase tracking-[0.14em] text-sand transition-colors hover:bg-copper disabled:opacity-60"
                >
                  {saving && <Loader2 size={14} className="animate-spin" />}
                  {d.live ? "Publish review" : "Save draft"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

/* ------------------------------- Google sync ------------------------------ */

type SyncResult = {
  configured: boolean;
  ok: boolean;
  error?: string;
  reviews: {
    name: string;
    rating: number;
    text: string;
    relativeDate?: string;
    sourceUrl?: string;
  }[];
  placeUrl?: string;
  rating?: number;
  ratingCount?: number;
  syncedAt?: number;
};

function GoogleSync() {
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<SyncResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/google-reviews")
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => setConfigured(j ? Boolean(j.configured) : null))
      .catch(() => setConfigured(null));
  }, []);

  const sync = async () => {
    setBusy(true);
    setError(null);
    try {
      const r = await fetch("/api/admin/google-reviews", { method: "POST" });
      if (!r.ok) throw new Error(r.status === 401 ? "Your admin session has expired. Sign in again." : `Request failed (${r.status}).`);
      const j = (await r.json()) as SyncResult;
      setResult(j);
      setConfigured(j.configured);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed.");
    }
    setBusy(false);
  };

  return (
    <section className="border border-ink/10 bg-white/70 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-sm">
          <h2 className="font-display text-xl text-ink">Google reviews</h2>
          <p className="mt-1 text-sm text-ink/55">
            Shown live on /about from your Google Business Profile, with
            Google’s attribution. Never stored here, so they don’t appear in
            the list below.
          </p>
        </div>
        <button
          onClick={sync}
          disabled={busy || configured === false}
          className="inline-flex items-center gap-2 border border-ink/20 bg-white px-4 py-2.5 text-[12px] uppercase tracking-[0.14em] text-ink transition-colors hover:border-ink disabled:opacity-50"
        >
          {busy ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <RefreshCw size={14} />
          )}
          Sync Google Reviews
        </button>
      </div>

      {configured === false && (
        <div className="mt-4 border border-copper/40 bg-copper/5 p-4 text-sm text-ink/70">
          <p className="font-medium text-ink">Not set up yet. Nothing is broken; the site just shows your other reviews.</p>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            <li>
              In Google Cloud, enable <b>Places API (New)</b> and create an API
              key restricted to it.
            </li>
            <li>
              Find your place id (starts <code>ChIJ</code>) with Google’s Place
              ID Finder.
            </li>
            <li>
              In Vercel → Settings → Environment Variables add{" "}
              <code>GOOGLE_PLACES_API_KEY</code> and{" "}
              <code>GOOGLE_PLACE_ID</code>, then redeploy.
            </li>
          </ol>
        </div>
      )}

      {error && (
        <p className="mt-3 text-sm text-red-800" role="alert">
          {error}
        </p>
      )}

      {result?.configured && !result.ok && (
        <p className="mt-3 border border-red-700/30 bg-red-50 p-3 text-sm text-red-800" role="alert">
          {result.error ?? "Google didn’t return reviews."} The site keeps
          showing your other reviews.
        </p>
      )}

      {result?.ok && (
        <div className="mt-4">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-moss" role="status">
            <Check size={14} />
            {result.reviews.length} review
            {result.reviews.length === 1 ? "" : "s"} from Google, refreshed on
            /about.
            {result.rating != null && (
              <span className="text-ink/55">
                Google rating {result.rating.toFixed(1)} from{" "}
                {result.ratingCount ?? 0} reviews.
              </span>
            )}
            {result.placeUrl && (
              <a
                href={result.placeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-copper-deep underline"
              >
                Open on Google <ExternalLink size={12} />
              </a>
            )}
          </p>
          {result.reviews.length > 0 && (
            <ul className="mt-3 max-h-64 divide-y divide-ink/5 overflow-y-auto border border-ink/10 bg-white">
              {result.reviews.map((r, i) => (
                <li key={i} className="px-4 py-3 text-sm">
                  <p className="text-ink">
                    {r.name}{" "}
                    <span className="text-copper-deep">{"★".repeat(r.rating)}</span>{" "}
                    <span className="text-ink/40">{r.relativeDate}</span>
                  </p>
                  <p className="mt-1 line-clamp-2 text-ink/60">{r.text}</p>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-2 text-xs text-ink/45">
            Google picks these (up to five, “most relevant”) and the site
            refreshes them daily on its own.
          </p>
        </div>
      )}
    </section>
  );
}

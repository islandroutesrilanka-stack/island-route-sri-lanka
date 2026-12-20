"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Link2,
  Loader2,
  MessageCircle,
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
import { qrSvg } from "@/lib/qr";
import { siteUrl } from "@/lib/site";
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
 * Reviews-only tools above the list: the review request helper, guest
 * submissions from /review awaiting approval, then Quick Import and Google
 * sync. Rendered by EntityManager through its `extras` slot.
 */
export default function ReviewTools({ onChanged }: { onChanged: () => void }) {
  return (
    <>
      <RequestReview />
      <GuestSubmissions onChanged={onChanged} />
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <QuickImport onSaved={onChanged} />
        <GoogleSync />
      </div>
    </>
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

/** "today at 07:02", "yesterday at 19:40", or "12 Dec at 07:01". */
function syncedLabel(ms: number): string {
  const d = new Date(ms);
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const day = (x: Date) => x.toDateString();
  const today = new Date();
  const yesterday = new Date(today.getTime() - 86_400_000);
  if (day(d) === day(today)) return `today at ${time}`;
  if (day(d) === day(yesterday)) return `yesterday at ${time}`;
  return `${d.toLocaleDateString("en-GB", { day: "numeric", month: "short" })} at ${time}`;
}

function GoogleSync() {
  const [configured, setConfigured] = useState<boolean | null>(null);
  /* When the public pages last got reviews from Google: the cached copy's
     fetch time, refreshed by this button and by the daily cron. */
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<SyncResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/google-reviews")
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        setConfigured(j ? Boolean(j.configured) : null);
        if (j?.lastSyncedAt) setLastSyncedAt(Number(j.lastSyncedAt));
      })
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
      if (j.ok && j.syncedAt) setLastSyncedAt(j.syncedAt);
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
            Shown live on the homepage and /about from your Google Business
            Profile, with Google’s attribution. Refreshed automatically every
            morning. Never stored here, so they don’t appear in the list below.
          </p>
          {configured && (
            <p className="mt-2 text-xs text-ink/55" role="status">
              Last synced:{" "}
              <span className="font-medium text-ink/75">
                {lastSyncedAt ? syncedLabel(lastSyncedAt) : "not yet"}
              </span>
            </p>
          )}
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
          Sync Google Reviews Now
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
              <code>GOOGLE_PLACE_ID</code> (and <code>CRON_SECRET</code> for
              the daily refresh), then redeploy.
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
            the homepage and /about.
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

/* --------------------------- Request a review ---------------------------- */

const REVIEW_LINK = `${siteUrl}/review`;

function requestMessage(guest: string, trip: string): string {
  const first = guest.trim().split(/\s+/)[0] ?? "";
  const hello = first ? `Hi ${first}!` : "Hello!";
  const about = trip.trim() ? `your ${trip.trim()} with us` : "travelling with us";
  return (
    `${hello} Thank you so much for ${about}. We hope you had a wonderful time in Sri Lanka. 🌴\n\n` +
    `If you have a minute, would you share a few words about your journey? ` +
    `It really helps other travellers find a driver they can trust:\n` +
    `${REVIEW_LINK}\n\n` +
    `Thank you, and we hope to see you again!\n— Island Routes Sri Lanka`
  );
}

/** wa.me wants the number in international form, digits only. */
const waDigits = (phone: string) => phone.replace(/\D/g, "").replace(/^00/, "");

function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (what: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      setTimeout(() => setCopied((c) => (c === what ? null : c)), 1800);
    } catch {
      window.prompt("Copy this:", text);
    }
  };
  return { copied, copy };
}

function RequestReview() {
  const [googleUrl, setGoogleUrl] = useState("");
  const [savedUrl, setSavedUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [urlMsg, setUrlMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [guest, setGuest] = useState("");
  const [trip, setTrip] = useState("");
  const [phone, setPhone] = useState("");
  const { copied, copy } = useCopy();

  useEffect(() => {
    getBrowserSupabase()
      ?.from("site_settings")
      .select("value")
      .eq("key", "review_url_google")
      .maybeSingle()
      .then(({ data }) => {
        const v = (data?.value as string | null) ?? "";
        setGoogleUrl(v);
        setSavedUrl(v);
      });
  }, []);

  const saveUrl = async () => {
    const v = googleUrl.trim();
    if (v && !safeUrl(v)) {
      setUrlMsg({ ok: false, text: "That doesn’t look like a web address. It should start with https://" });
      return;
    }
    const sb = getBrowserSupabase();
    if (!sb) return setUrlMsg({ ok: false, text: "Supabase isn't configured." });
    setSaving(true);
    setUrlMsg(null);
    const { error } = await sb
      .from("site_settings")
      .upsert({ key: "review_url_google", value: v });
    setSaving(false);
    if (error) {
      setUrlMsg({ ok: false, text: error.message });
      return;
    }
    setSavedUrl(v);
    setUrlMsg({ ok: true, text: v ? "Saved. The Google button on /review updates within a minute." : "Cleared. /review now shows the website form only." });
    refreshSite();
  };

  const message = requestMessage(guest, trip);
  const digits = waDigits(phone);
  const waHref = `https://wa.me/${digits.length >= 8 ? digits : ""}?text=${encodeURIComponent(message)}`;
  const qr = qrSvg(REVIEW_LINK);
  const qrHref = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(qr)}`;
  const btn =
    "inline-flex items-center justify-center gap-2 border border-ink/20 bg-white px-3.5 py-2.5 text-[12px] uppercase tracking-[0.14em] text-ink transition-colors hover:border-ink";

  return (
    <section className="mt-6 border border-copper/30 bg-white/70 p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-xl text-ink">Share review link / Request a Google review</h2>
        <a href="/review" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-[13px] text-copper-deep underline underline-offset-4">
          {REVIEW_LINK.replace(/^https?:\/\//, "")} <ExternalLink size={13} />
        </a>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
        {/* Google URL + guest details */}
        <div className="min-w-0 space-y-4">
          <div>
            <label htmlFor="rr-google" className={labelCls}>Google review URL</label>
            <div className="flex gap-2">
              <input
                id="rr-google"
                value={googleUrl}
                onChange={(e) => setGoogleUrl(e.target.value)}
                placeholder="https://g.page/r/…/review"
                className={inputCls}
              />
              <button onClick={saveUrl} disabled={saving || googleUrl.trim() === savedUrl} className={`${btn} shrink-0 disabled:opacity-50`}>
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />} Save
              </button>
            </div>
            <p className={`mt-1.5 text-[12px] ${urlMsg ? (urlMsg.ok ? "text-moss" : "text-red-700") : "text-ink/50"}`}>
              {urlMsg?.text ??
                "From Google Business Profile → “Ask for reviews”. Leave blank to hide the Google button on /review. Same setting as Settings → Review profiles."}
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="rr-guest" className={labelCls}>Guest name</label>
              <input id="rr-guest" value={guest} onChange={(e) => setGuest(e.target.value)} placeholder="e.g. Sarah" className={inputCls} />
            </div>
            <div>
              <label htmlFor="rr-trip" className={labelCls}>Route / tour</label>
              <input id="rr-trip" value={trip} onChange={(e) => setTrip(e.target.value)} placeholder="e.g. airport transfer to Mirissa" className={inputCls} />
            </div>
          </div>
          <div>
            <label htmlFor="rr-phone" className={labelCls}>Guest WhatsApp (optional)</label>
            <input id="rr-phone" value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" placeholder="+44 7700 900123 — blank lets you pick the chat" className={inputCls} />
          </div>
        </div>

        {/* Message preview + actions */}
        <div className="min-w-0">
          <span className={labelCls}>Message preview</span>
          <pre className="max-h-56 overflow-auto whitespace-pre-wrap break-words border border-ink/10 bg-sand/60 p-3.5 font-sans text-[13.5px] leading-relaxed text-ink/85">
            {message}
          </pre>
          <div className="mt-3 flex flex-wrap gap-2">
            <a href={waHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 bg-[#1f8f4e] px-3.5 py-2.5 text-[12px] uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#17703c]">
              <MessageCircle size={14} /> Open WhatsApp
            </a>
            <button onClick={() => copy("msg", message)} className={btn}>
              {copied === "msg" ? <Check size={14} /> : <Copy size={14} />} {copied === "msg" ? "Copied" : "Copy message"}
            </button>
            <button onClick={() => copy("link", REVIEW_LINK)} className={btn}>
              {copied === "link" ? <Check size={14} /> : <Link2 size={14} />} {copied === "link" ? "Copied" : "Copy link"}
            </button>
          </div>
        </div>

        {/* QR */}
        <div className="flex flex-col items-center gap-2 lg:w-44">
          <span className={`${labelCls} self-start lg:self-center`}>QR for drop-offs</span>
          <div
            className="w-40 border border-ink/10 bg-white p-1"
            role="img"
            aria-label={`QR code for ${REVIEW_LINK}`}
            dangerouslySetInnerHTML={{ __html: qr }}
          />
          <a href={qrHref} download="island-route-review-qr.svg" className="inline-flex items-center gap-1.5 text-[12px] text-ink/70 underline underline-offset-4 hover:text-ink">
            <Download size={13} /> Download SVG
          </a>
        </div>
      </div>
    </section>
  );
}

/* --------------------- Guest submissions (from /review) -------------------- */

type GuestRow = {
  id: string;
  name: string;
  country: string | null;
  trip: string | null;
  rating: number;
  text: string;
  created_at: string;
  proof_path: string | null;
};

function GuestSubmissions({ onChanged }: { onChanged: () => void }) {
  const [rows, setRows] = useState<GuestRow[] | null>(null);
  const [missing, setMissing] = useState(false);
  const [proofs, setProofs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    const sb = getBrowserSupabase();
    if (!sb) return setRows([]);
    const { data, error: err } = await sb
      .from("reviews")
      .select("id,name,country,trip,rating,text,created_at,proof_path")
      .eq("guest_submitted", true)
      .eq("published", false)
      .order("created_at", { ascending: false });
    if (err) {
      if (/guest_submitted|proof_path|column/i.test(err.message)) setMissing(true);
      else setError(err.message);
      setRows([]);
      return;
    }
    const list = (data ?? []) as GuestRow[];
    setRows(list);
    const signed: Record<string, string> = {};
    await Promise.all(
      list
        .filter((r) => r.proof_path)
        .map(async (r) => {
          const { data: s } = await sb.storage.from("review-proofs").createSignedUrl(r.proof_path!, 3600);
          if (s?.signedUrl) signed[r.id] = s.signedUrl;
        }),
    );
    setProofs(signed);
  };

  useEffect(() => {
    load();
  }, []);

  const publish = async (id: string) => {
    const sb = getBrowserSupabase();
    if (!sb) return;
    setBusy(id);
    setError(null);
    const { error: err } = await sb.from("reviews").update({ published: true }).eq("id", id);
    setBusy(null);
    if (err) return setError(err.message);
    setRows((r) => r?.filter((x) => x.id !== id) ?? null);
    onChanged();
    refreshSite();
  };

  if (missing) {
    return (
      <section className="mt-4 border border-ink/10 bg-white/70 p-5 text-sm text-ink/60">
        <h2 className="font-display text-xl text-ink">Guest reviews awaiting approval</h2>
        <p className="mt-1">
          Run <code>supabase/migrations/0003_guest_review_submissions.sql</code> to turn on the /review form.
        </p>
      </section>
    );
  }
  if (!rows || rows.length === 0) return null;

  return (
    <section className="mt-4 border border-copper/30 bg-white/70 p-5">
      <h2 className="font-display text-xl text-ink">
        Guest reviews awaiting approval <span className="text-copper-deep">({rows.length})</span>
      </h2>
      <p className="mt-1 text-sm text-ink/55">
        Sent from /review. Unverified until you check them: publish to show one on the site, or edit or delete it in the list below.
      </p>
      {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
      <ul className="mt-4 divide-y divide-ink/10">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start">
            {proofs[r.id] && (
              <a href={proofs[r.id]} target="_blank" rel="noopener noreferrer" className="shrink-0" title="Guest’s photo (private)">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={proofs[r.id]} alt={`Photo from ${r.name}`} className="h-20 w-20 border border-ink/15 object-cover" />
              </a>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-[14px] text-ink">
                <strong>{r.name}</strong>
                {r.country ? `, ${r.country}` : ""}
                <span className="ml-2 text-copper-deep">{"★".repeat(r.rating)}<span className="text-ink/20">{"★".repeat(5 - r.rating)}</span></span>
              </p>
              <p className="mt-0.5 text-[12px] text-ink/50">
                {r.trip ? `${r.trip} · ` : ""}
                {new Date(r.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                {r.proof_path ? " · photo attached" : ""}
              </p>
              <p className="mt-2 whitespace-pre-line break-words text-[14px] leading-relaxed text-ink/80">{r.text}</p>
            </div>
            <button
              onClick={() => publish(r.id)}
              disabled={busy === r.id}
              className="inline-flex shrink-0 items-center justify-center gap-2 bg-ink px-4 py-2.5 text-[12px] uppercase tracking-[0.14em] text-sand transition-colors hover:bg-copper-deep disabled:opacity-50"
            >
              {busy === r.id ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />} Approve &amp; publish
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

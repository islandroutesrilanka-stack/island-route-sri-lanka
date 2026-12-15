"use client";

import { useMemo, useState, type ReactNode } from "react";
import { ArrowUpRight, Star } from "lucide-react";
import type { Review } from "@/lib/content";
import {
  PLATFORM_LABEL,
  PLATFORM_SOURCE_LINE,
  REVIEW_PLATFORMS,
  type ReviewPlatform,
} from "@/lib/reviews";

export type ReviewProfile = { platform: ReviewPlatform; url: string };

/**
 * /about#reviews once there is at least one live review.
 *
 * Every card says where the guest wrote it and, when we have the link, sends
 * the reader there to check: a review is only as convincing as its source.
 * Nothing is labelled "verified", because pasting a review in does not verify
 * it. Google reviews carry Google's required attribution: the author's name
 * linked to their Google profile, and "Posted on Google" linked to the review.
 *
 * Deliberately no star average and no aggregateRating JSON-LD: Google does not
 * show review rich results for reviews a business publishes about itself, and
 * an average of hand-picked reviews would mislead.
 */
export default function ReviewShowcase({
  reviews,
  profiles,
}: {
  reviews: Review[];
  profiles: ReviewProfile[];
}) {
  const [filter, setFilter] = useState<ReviewPlatform | "all">("all");

  /* Pills only for platforms that have a review: a pill that filters to
     nothing is a dead end. In brief order: All, Google, Tripadvisor,
     GetYourGuide, Facebook, Instagram, then Direct. */
  const counts = useMemo(() => {
    const c = new Map<ReviewPlatform, number>();
    for (const r of reviews) {
      const p = r.platform ?? "direct";
      c.set(p, (c.get(p) ?? 0) + 1);
    }
    return c;
  }, [reviews]);
  const pills = REVIEW_PLATFORMS.filter((p) => counts.has(p));

  const shown =
    filter === "all"
      ? reviews
      : reviews.filter((r) => (r.platform ?? "direct") === filter);

  const [lead, ...rest] = shown;
  const leadIsFeature = Boolean(lead?.featured);

  return (
    <div className="mt-12">
      {pills.length > 1 && (
        <div
          role="group"
          aria-label="Filter reviews by platform"
          className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:flex-wrap md:px-0"
        >
          <Pill active={filter === "all"} onClick={() => setFilter("all")}>
            All <Count n={reviews.length} />
          </Pill>
          {pills.map((p) => (
            <Pill key={p} active={filter === p} onClick={() => setFilter(p)}>
              {PLATFORM_LABEL[p]} <Count n={counts.get(p) ?? 0} />
            </Pill>
          ))}
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {filter === "all"
          ? `Showing all ${reviews.length} reviews`
          : `Showing ${shown.length} ${PLATFORM_LABEL[filter]} review${shown.length === 1 ? "" : "s"}`}
      </p>

      {lead && leadIsFeature && (
        <div className={pills.length > 1 ? "mt-8" : ""}>
          <FeatureCard r={lead} />
        </div>
      )}

      <div
        className={`grid gap-5 md:grid-cols-2 lg:grid-cols-3 ${
          leadIsFeature ? "mt-5" : pills.length > 1 ? "mt-8" : ""
        }`}
      >
        {(leadIsFeature ? rest : shown).map((r, i) => (
          <Card key={`${r.platform}-${r.name}-${r.date ?? i}`} r={r} />
        ))}
      </div>

      {profiles.length > 0 && (
        <div className="mt-14 border-t border-ink/10 pt-8">
          <p className="eyebrow text-ink/55">Read or leave a review</p>
          <ul className="mt-4 flex flex-wrap gap-x-7 gap-y-3">
            {profiles.map((p) => (
              <li key={p.platform}>
                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-review-profile={p.platform}
                  className="group inline-flex items-center gap-1 text-[15px] text-ink underline decoration-ink/25 underline-offset-4 transition-colors hover:text-copper-deep hover:decoration-copper-deep"
                >
                  {PLATFORM_LABEL[p.platform]}
                  <ArrowUpRight
                    size={14}
                    className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden
                  />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/* --------------------------------- Parts --------------------------------- */

function Pill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex shrink-0 items-center gap-2 border px-4 py-2 text-[12px] uppercase tracking-[0.14em] transition-colors ${
        active
          ? "border-ink bg-ink text-sand"
          : "border-ink/20 text-ink/75 hover:border-ink hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

function Count({ n }: { n: number }) {
  return <span className="tabular-nums opacity-60">{n}</span>;
}

function Stars({ n, size = 14 }: { n: number; size?: number }) {
  return (
    <div
      className="flex gap-0.5 text-copper-deep"
      role="img"
      aria-label={`Rated ${n} out of 5`}
    >
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={size}
          fill="currentColor"
          className={i < n ? "" : "opacity-20"}
          aria-hidden
        />
      ))}
    </div>
  );
}

function Badge({ platform }: { platform: ReviewPlatform }) {
  return (
    <span className="inline-flex items-center border border-ink/15 bg-sand/70 px-2 py-1 text-[10.5px] font-medium uppercase tracking-[0.14em] text-ink/75">
      {PLATFORM_LABEL[platform]}
    </span>
  );
}

/** "March 2026" for a stored date; Google's own "3 weeks ago" when it gave one. */
function when(r: Review): string {
  if (r.relativeDate) return r.relativeDate;
  if (!r.date) return "";
  const d = new Date(`${r.date}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function Byline({ r }: { r: Review }) {
  const platform = r.platform ?? "direct";
  const date = when(r);
  return (
    <figcaption className="mt-6 flex items-end justify-between gap-4 border-t border-ink/10 pt-4">
      <div className="min-w-0">
        <p className="flex items-center gap-2 text-sm font-semibold text-ink">
          {r.authorPhoto && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={r.authorPhoto}
              alt=""
              width={24}
              height={24}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-6 w-6 rounded-full"
            />
          )}
          <span className="min-w-0 truncate">
            {r.authorUrl ? (
              <a
                href={r.authorUrl}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="hover:text-copper-deep"
              >
                {r.name}
              </a>
            ) : (
              r.name
            )}
            {r.country && (
              <span className="font-normal text-ink/60"> · {r.country}</span>
            )}
          </span>
        </p>
        {r.trip && (
          <p className="mt-2">
            <span className="inline-block bg-dune px-2 py-0.5 text-xs text-ink/75">
              {r.trip}
            </span>
          </p>
        )}
        <p className="mt-2 text-xs text-ink/60">
          {r.sourceUrl ? (
            <a
              href={r.sourceUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="underline decoration-ink/25 underline-offset-2 hover:text-copper-deep"
            >
              {PLATFORM_SOURCE_LINE[platform]}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : (
            PLATFORM_SOURCE_LINE[platform]
          )}
          {date && <> · {date}</>}
        </p>
      </div>
    </figcaption>
  );
}

function Card({ r }: { r: Review }) {
  return (
    <figure className="flex h-full flex-col border border-ink/10 bg-white/60 p-6 md:p-7">
      <div className="flex items-center justify-between gap-3">
        <Stars n={r.rating} />
        <Badge platform={r.platform ?? "direct"} />
      </div>
      <blockquote className="mt-4 flex-1 font-display text-[1.08rem] leading-relaxed text-ink/85">
        “{r.text}”
      </blockquote>
      <Byline r={r} />
    </figure>
  );
}

/** The featured review: same facts, set as a pull quote across the row. */
function FeatureCard({ r }: { r: Review }) {
  return (
    <figure className="border border-ink/10 bg-white/70 p-7 md:p-10 lg:p-12">
      <div className="flex items-center justify-between gap-3">
        <Stars n={r.rating} size={16} />
        <Badge platform={r.platform ?? "direct"} />
      </div>
      <blockquote className="mt-6 max-w-4xl font-display text-xl leading-snug text-ink md:text-2xl lg:text-[1.75rem]">
        “{r.text}”
      </blockquote>
      <div className="max-w-xl">
        <Byline r={r} />
      </div>
    </figure>
  );
}

/**
 * Public data layer.
 * Reads from Supabase when configured AND the table has published rows;
 * otherwise falls back to the built-in starter content in lib/.
 * Public pages revalidate every 60s, so admin edits appear within a minute.
 *
 * Every public getter is wrapped in React.cache, which memoises the result for
 * the lifetime of a single server render. Without it, a page that reads site
 * settings in generateMetadata and again in the layout makes two round trips
 * for identical data — and the homepage, which reads five collections, would
 * re-query on every component that needed them.
 */
import { cache } from "react";
import { getAnonSupabase } from "./supabase/server";
import { asPlatform, safeUrl } from "./reviews";
import { tours as seedTours, type Tour } from "./tours";
import {
  allDestinations as seedAllDestinations,
  isGuide,
  type Destination,
} from "./destinations";
import {
  services as seedServices,
  fleet as seedFleet,
  reviews as seedReviews,
  gallery as seedGallery,
  type Service,
  type Vehicle,
  type Review,
  type GalleryItem,
} from "./content";
import { posts as seedPosts, type Post } from "./blog";
import { assetBySrc } from "./media/registry";
import { IMAGE_KEY_PREFIX } from "./media/slots";
import { isLocationVerified } from "./media/types";
import { site as seedSite } from "./site";
import { DEFAULT_HERO_SLIDES } from "./media/hero-defaults";

/**
 * How long any single public content query may take before we give up and
 * serve the built-in fallback content instead.
 *
 * This matters more than it looks. The try/catch below was written to make the
 * site survive an unavailable backend — but a catch block cannot rescue you
 * from a request that never settles. Without an explicit deadline, an
 * unreachable or slow Supabase does not trigger the fallback; it stalls page
 * generation indefinitely, which turns a degraded backend into a failed build
 * or a hung request. Six seconds is generous for a query returning tens of
 * rows and still well inside any sensible serverless budget.
 */
const QUERY_TIMEOUT_MS = 6000;

async function fromTable<Row, T>(
  table: string,
  fallback: T[],
  map: (r: Row) => T,
  opts: { published?: boolean; order?: string } = {
    published: true,
    order: "sort",
  },
): Promise<T[]> {
  const sb = getAnonSupabase();
  if (!sb) return fallback;
  try {
    let q = sb.from(table).select("*");
    if (opts.published !== false) q = q.eq("published", true);
    if (opts.order) q = q.order(opts.order, { ascending: true });
    const { data, error } = await q.abortSignal(
      AbortSignal.timeout(QUERY_TIMEOUT_MS),
    );
    if (error || !data || data.length === 0) return fallback;
    return (data as Row[]).map(map);
  } catch {
    // Unreachable, slow, or misconfigured backend — serve seed content rather
    // than an error page. The site stays up; the admin sees stale data.
    return fallback;
  }
}

/* ---------------------------------- Tours ---------------------------------- */

type TourRow = {
  slug: string;
  title: string;
  category: Tour["category"];
  duration: string | null;
  /* `price_from` is still a column, and is deliberately not read. The fixed
     per-person package price was retired when pricing moved to the transport
     day rate (lib/pricing.ts); leaving the column in place keeps historic rows
     intact, but nothing may render it. */
  image: string | null;
  excerpt: string | null;
  highlights: string[] | null;
  includes: string[] | null;
  itinerary: Tour["itinerary"] | null;
  featured: boolean;
  /**
   * Optional. No such column exists yet — `select("*")` simply omits it, which
   * yields undefined and an empty link list. Adding a `destination_slugs jsonb`
   * column later starts populating this with no code change here.
   */
  destination_slugs?: string[] | null;
  /** Optional, same as destination_slugs — no column exists yet. */
  theme_slugs?: string[] | null;
};

/** Seed tours by slug — the relationship fallback below needs random access. */
const seedTourBySlug = new Map(seedTours.map((t) => [t.slug, t]));

const mapTour = (r: TourRow): Tour => {
  /*
    Relationship fallback.

    `destination_slugs` and `theme_slugs` are columns that do not exist yet, so
    `select("*")` omits them and every tour read from Supabase arrived with an
    empty link list. That is not a cosmetic gap: those two fields are the only
    thing connecting a journey to a place or an experience, so with a live
    database the destination pages showed no journeys, the ?theme= and
    ?destination= filters matched nothing, and the /experiences axis published
    no categories at all. The seed data was carrying the whole relationship
    graph and the moment Supabase was configured it stopped being read.

    So a row that says nothing about its relationships inherits them from the
    seed tour of the same slug — authored content in this repo, taken from each
    tour's own itinerary and highlights, not guessed at. `??` is deliberate: an
    explicit `[]` from a column that DOES exist means "no links" and wins over
    the seed. Adding the columns later therefore takes over cleanly, row by row,
    with no code change here.
  */
  const seed = seedTourBySlug.get(r.slug);

  return {
    slug: r.slug,
    title: r.title,
    category: r.category,
    duration: r.duration ?? "",
    image: r.image ?? "",
    excerpt: r.excerpt ?? "",
    highlights: r.highlights ?? [],
    includes: r.includes ?? [],
    itinerary: r.itinerary ?? undefined,
    featured: r.featured,
    destinationSlugs: r.destination_slugs ?? seed?.destinationSlugs ?? [],
    themeSlugs: r.theme_slugs ?? seed?.themeSlugs ?? [],
    /* Seed-only, with no `r.` counterpart and no column planned: these are
       paths into the media registry, where the alt text and the CC attribution
       live. A CMS field holding a bare path would be a foot-gun — a typo would
       silently produce an unattributed image — so editorial extras stay in the
       repo and the CMS keeps the fields it can validate. */
    storyImages: seed?.storyImages,
  };
};

export const getTours = cache(() =>
  fromTable<TourRow, Tour>("tours", seedTours, mapTour),
);
export async function getTourBySlug(slug: string) {
  return (await getTours()).find((t) => t.slug === slug);
}
export async function getFeaturedTours() {
  return (await getTours()).filter((t) => t.featured);
}

/* ------------------------------- Destinations ------------------------------- */

type DestRow = {
  slug: string;
  name: string;
  region: string | null;
  headline: string | null;
  description: string | null;
  best_for: string[] | null;
  best_time: string | null;
  highlights: string[] | null;
  image: string | null;
};

const mapDest = (r: DestRow): Destination => ({
  slug: r.slug,
  name: r.name,
  region: r.region ?? "",
  headline: r.headline ?? "",
  description: r.description ?? "",
  bestFor: r.best_for ?? [],
  bestTime: r.best_time ?? "",
  highlights: r.highlights ?? [],
  image: r.image ?? "",
});

/**
 * Every published destination row: the guides plus the explorer-only places
 * (rows whose headline is blank). Only the region explorer wants these.
 */
export const getAllDestinations = cache(() =>
  fromTable<DestRow, Destination>("destinations", seedAllDestinations, mapDest),
);

/**
 * Guides only: the rows with a headline. Everything that links to, lists or
 * routes /destinations/<slug> reads this, so a place added in admin stays an
 * explorer card until its Headline is filled in. See `isGuide`.
 */
export const getDestinations = cache(async () =>
  (await getAllDestinations()).filter(isGuide),
);
export async function getDestinationBySlug(slug: string) {
  return (await getDestinations()).find((d) => d.slug === slug);
}

/* --------------------------------- Services --------------------------------- */

type ServiceRow = {
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  image: string | null;
  icon: Service["icon"] | null;
};

/**
 * Services that duplicated the journey catalogue. Removed from the seed in
 * lib/content.ts, but the live Supabase `services` table was populated from
 * supabase/seed.sql and still holds these rows — so the seed edit alone would
 * change nothing in production. Filtering here closes that gap from both
 * directions and is the single place the decision lives.
 *
 * This is a denylist rather than a derivation because "duplicates a tour" is a
 * judgement about the content, not a fact present in it. If the services table
 * ever gains a published/active column, delete this and use that instead.
 */
const retiredServiceSlugs = new Set([
  "day-tours",
  "multi-day-tours",
  "safari-tours",
]);

export const getServices = cache(async () =>
  (
    await fromTable<ServiceRow, Service>("services", seedServices, (r) => ({
      slug: r.slug,
      name: r.name,
      tagline: r.tagline ?? "",
      description: r.description ?? "",
      image: r.image ?? "",
      icon: r.icon ?? "car",
    }))
  ).filter((s) => !retiredServiceSlugs.has(s.slug)),
);

/* ---------------------------------- Fleet ----------------------------------- */

type VehicleRow = {
  slug: string;
  name: string;
  category: string | null;
  passengers: number | null;
  luggage: string | null;
  features: string[] | null;
  ideal_for: string | null;
  image: string | null;
};

export const getFleet = cache(() =>
  fromTable<VehicleRow, Vehicle>("vehicles", seedFleet, (r) => ({
    slug: r.slug,
    name: r.name,
    category: r.category ?? "",
    passengers: r.passengers ?? 3,
    luggage: r.luggage ?? "",
    features: r.features ?? [],
    idealFor: r.ideal_for ?? "",
    image: r.image ?? "",
  })),
);

/* --------------------------------- Reviews ---------------------------------- */

type ReviewRow = {
  name: string;
  country: string | null;
  trip: string | null;
  rating: number;
  text: string;
  sort: number | null;
  /* 0002_review_platforms.sql. Optional: before that migration runs the
     columns are absent, and every row reads as a direct, unfeatured review. */
  source_platform?: string | null;
  source_url?: string | null;
  review_date?: string | null;
  featured?: boolean | null;
};

/** LIVE (published) reviews from Supabase. Google reviews are not here: they
 *  are fetched live by lib/google-reviews.ts and never stored. */
export const getReviews = cache(async () => {
  const rows = await fromTable<ReviewRow, Review>(
    "reviews",
    seedReviews,
    (r) => ({
      name: r.name,
      country: r.country ?? "",
      trip: r.trip ?? "",
      rating: r.rating,
      text: r.text,
      platform: asPlatform(r.source_platform),
      sourceUrl: safeUrl(r.source_url) || undefined,
      date: r.review_date ?? undefined,
      featured: Boolean(r.featured),
    }),
  );
  /* Featured first; otherwise the admin's sort order, which fromTable keeps.
     Array.prototype.sort is stable, so ties stay in that order. */
  return [...rows].sort(
    (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)),
  );
});

/* ---------------------------------- Posts ----------------------------------- */

type PostRow = {
  slug: string;
  title: string;
  excerpt: string | null;
  date: string;
  read_time: string | null;
  image: string | null;
  sections: Post["sections"] | null;
};

/**
 * The seed image for a slug — the fallback of last resort for a stale row.
 *
 * Built once rather than per row; `seedPosts` is a module constant.
 */
const seedPostImages = new Map(seedPosts.map((p) => [p.slug, p.image]));

/**
 * Reject a stored image that we already know shows the wrong place.
 *
 * `public.posts.image` was seeded from the old flat image map, so live rows
 * still point at assets this project has since disowned — a limestone karst
 * captioned as the Sri Lankan highland railway, a leopard with no location
 * behind it, two generic tropical panoramas. Editing `lib/blog.ts` alone does
 * not fix that: when Supabase is configured the seed is only a fallback, so the
 * database keeps winning.
 *
 * The test is deliberately narrow. `assetBySrc` only recognises URLs that are
 * in *our* registry, so:
 *
 *   • a registry asset whose location has been verified → kept;
 *   • a registry asset that has not → replaced by the seed's choice, which has;
 *   • anything else, including every image uploaded through the admin →
 *     untouched, because we know nothing about it and guessing would silently
 *     discard the editor's work.
 *
 * That makes this self-clearing: run `supabase/update-post-images.sql` and every
 * row resolves to a verified asset, at which point this stops substituting
 * anything and can be deleted.
 */
function postImage(slug: string, stored: string | null): string {
  const src = stored ?? "";
  const known = src ? assetBySrc(src) : null;
  if (known && !isLocationVerified(known)) {
    return seedPostImages.get(slug) ?? src;
  }
  return src || (seedPostImages.get(slug) ?? "");
}

export const getPosts = cache(() =>
  fromTable<PostRow, Post>(
    "posts",
    seedPosts,
    (r) => ({
      slug: r.slug,
      title: r.title,
      excerpt: r.excerpt ?? "",
      date: r.date,
      readTime: r.read_time ?? "",
      image: postImage(r.slug, r.image),
      sections: r.sections ?? [],
    }),
    { published: true, order: "date" },
  ),
);

export async function getPostBySlug(slug: string) {
  return (await getPosts()).find((p) => p.slug === slug);
}

/* ---------------------------------- Gallery --------------------------------- */

type GalleryRow = {
  src: string;
  caption: string | null;
  category: GalleryItem["category"];
  /* Added by supabase/add-gallery-metadata.sql. Nullable here rather than
     optional because a row written before that migration genuinely has them
     as null, and a deployment where the migration has not run yet should
     degrade to a plain image rather than throw. */
  alt: string | null;
  width: number | null;
  height: number | null;
  blur_data_url: string | null;
  place: string | null;
};

export const getGallery = cache(() =>
  fromTable<GalleryRow, GalleryItem>("gallery", seedGallery, (r) => ({
    src: r.src,
    caption: r.caption ?? "",
    /* Falling back to the caption is worse than purpose-written alt text and
       far better than an empty alt on a photograph that carries meaning. */
    alt: r.alt ?? r.caption ?? "",
    category: r.category,
    width: r.width ?? undefined,
    height: r.height ?? undefined,
    blurDataURL: r.blur_data_url ?? undefined,
    place: r.place,
  })),
);

/* ------------------------------- Site settings ------------------------------ */

export type SiteSettings = {
  siteName: string;
  tagline: string;
  phoneDisplay: string;
  phoneE164: string;
  whatsappNumber: string;
  email: string;
  address: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;

  /* ---- Homepage hero (editable in Admin → Settings) ----
     Brand messaging can be refined without touching component code.
     Every one of these has a hard-coded default below, so a missing row or an
     unreachable backend still renders the approved hero rather than an empty band. */
  heroHeadline: string;
  heroSubcopy: string;
  heroCtaPrimaryLabel: string;
  heroCtaPrimaryHref: string;
  heroCtaSecondaryLabel: string;
  heroCtaSecondaryHref: string;
  /** Blank uses the film's first frame; `none` renders the contour treatment. */
  heroPosterUrl: string;
  heroPosterAlt: string;
  /** Empty by decision. Populate to enable the cinematic video hero. */
  heroVideoUrl: string;
  /** Empty by decision — mobile uses the poster only. */
  heroVideoMobileUrl: string;

  /* ---- Hero slideshow (Admin → Settings → Homepage hero) ----
     Stored as settings rows rather than a `hero_slides` table on purpose. The
     data is a short, ordered, single-tenant list with no relations and no
     independent lifecycle — a table would add a migration, RLS policies and a
     join for something a textarea expresses perfectly.

     `heroSlides` is one slide per line:

         /images/packages/sigiriya-summit-view.webp | The view from Sigiriya… | 50% 45%

     path is required; alt and focal point are optional and fall back to the
     registry entry for that path, so verified provenance is never bypassed by
     typing a URL into the admin. Order in the textarea IS the running order;
     deleting a line removes the slide. */
  heroSlideshowEnabled: string;
  /** Seconds per slide. Clamped when parsed — see lib/media/hero.ts. */
  heroSlideDuration: string;
  heroSlides: string;

  /* ---- Featured journey (homepage §07) — one curated journey, no carousel ---- */
  featuredJourneySlug: string;
  featuredJourneyNote: string;
  featuredJourneyImage1: string;
  featuredJourneyImage2: string;
  featuredJourneyImage3: string;

  /* ---- Featured chauffeur-guide (homepage §06) ----
     Empty by default. Nothing is invented: with no guide configured the section
     renders the Why Island Routes argument alone. */
  featuredGuideName: string;
  featuredGuideRole: string;
  featuredGuideNote: string;
  featuredGuideImage: string;

  /* ---- Review profiles (Admin → Settings → Review profiles) ----
     Our pages on each platform, linked from /about#reviews as "Read or leave a
     review". Blank hides that platform's link. Facebook and Instagram default
     to the profiles in lib/site.ts; the rest have no default because a wrong
     link is worse than none. */
  reviewUrlGoogle: string;
  reviewUrlTripadvisor: string;
  reviewUrlGetyourguide: string;
  reviewUrlFacebook: string;
  reviewUrlInstagram: string;

  /* ---- Editable image slots (Admin → Images) ----

     Keyed by slot, not by settings row: the `img-` prefix that separates these
     from ordinary settings is stripped on the way in, so a page asks for
     "header-tours" and never has to know how the row is spelled. Missing keys
     are the normal case and mean "use the designed default" — see
     lib/media/slots.ts, which owns the list and the fallbacks. */
  images: Record<string, string>;
};

/**
 * The settings whose value is a plain string.
 *
 * `settingsKeyMap` may only point at these. Before `images` existed every field
 * was a string and the map could be typed against the whole record; now that
 * one field is an object, an untyped map would let a `string` be written into
 * it and typecheck.
 */
type StringSettingKey = {
  [K in keyof SiteSettings]: SiteSettings[K] extends string ? K : never;
}[keyof SiteSettings];

const defaultSettings: SiteSettings = {
  siteName: seedSite.name,
  tagline: seedSite.tagline,
  phoneDisplay: seedSite.phoneDisplay,
  phoneE164: seedSite.phoneE164,
  whatsappNumber: seedSite.whatsappNumber,
  email: seedSite.email,
  address: seedSite.address,
  /*
    Search copy. These three ship whenever the CMS says nothing — but the live
    `site_settings` table DOES carry seo_title, seo_description and
    seo_keywords rows, so in production these are fallbacks, not what Google
    sees. supabase/update-seo-metadata.sql updates the stored values to match;
    editing here alone changes preview deployments and nothing else.

    The title is 56 characters, inside the ~60 Google renders before it
    truncates, and leads with the brand because most of the traffic that
    converts here already knows the name.
  */
  seoTitle: "Island Routes Sri Lanka | Private Journeys & Custom Tours",
  /*
    189 characters. Google truncates the displayed snippet around 155—160, so
    the tail is written to be expendable: "private driver services and
    custom-tailored tour packages" — the phrases people actually search — land
    inside the first 90 characters, and what gets cut is the atmosphere.
  */
  seoDescription:
    "Experience Sri Lanka with our private driver services and custom-tailored tour packages. Discover wild landscapes, living culture, and extraordinary encounters with our expert local guides.",
  /*
    Long-tail intent phrases rather than head terms. Worth being honest about
    what this does: Google has ignored the keywords meta tag since 2009 and
    Bing treats it as a spam signal at worst, so this element earns nothing on
    its own. It is kept because it costs nothing, some smaller crawlers and
    internal site-search tools still read it, and it is a useful written record
    of which queries the page copy is meant to answer. The ranking work is done
    by the same phrases appearing in the title, the description and the body.
  */
  seoKeywords:
    "Private driver Sri Lanka, hire a car with driver Sri Lanka, custom tours Sri Lanka, tailor-made holidays Sri Lanka, Sri Lanka tour packages, independent travel Sri Lanka",

  // Approved brand copy. These ship whenever the CMS says nothing.
  heroHeadline: "Sri Lanka, Unscripted.",
  heroSubcopy:
    "Private journeys through an island of wild landscapes, living culture and extraordinary encounters.",
  heroCtaPrimaryLabel: "Plan Your Journey",
  heroCtaPrimaryHref: "/book",
  heroCtaSecondaryLabel: "See the journeys",
  heroCtaSecondaryHref: "#journeys",
  /*
    Blank so the hero opens on the film's own first frame — see HERO_MEDIA_SETS
    in lib/media/hero.ts. That pairing is what makes the video's arrival
    invisible, and naming any other image here breaks it: the poster would be
    one photograph and the footage another, so the fade becomes a cut between
    two different shots.

    Blank is also what lets the hero rotate between the sets. Filling any of the
    three fields below pins it to that one film, which is the right response to
    someone naming a specific poster — they have chosen a shot, and a rotation
    that overrode them half the time would look like a bug.

    Sigiriya stood here before the film existed, and is still self-hosted and
    individually verified — see `media.sigiriyaRock` — if it is ever wanted
    back. `none` returns the hero to the contour treatment.
  */
  heroPosterUrl: "",
  heroPosterAlt: "Sri Lanka — private journeys with Island Routes",
  /*
    Blank means "rotate through the shipped films" rather than "no video" — see
    HERO_MEDIA_SETS in lib/media/hero.ts for what ships and how it is replaced.
    `none` here or in the admin turns the video off entirely and leaves the
    poster as the hero.
  */
  heroVideoUrl: "",
  heroVideoMobileUrl: "",

  // Slideshow defaults ship ON; the slide list and its rules: lib/media/hero-defaults.ts
  heroSlideshowEnabled: "true",
  heroSlideDuration: "7",
  heroSlides: DEFAULT_HERO_SLIDES.join("\n"),

  // Empty → §07 falls back to the first featured tour.
  featuredJourneySlug: "",
  featuredJourneyNote: "",
  featuredJourneyImage1: "",
  featuredJourneyImage2: "",
  featuredJourneyImage3: "",

  // Empty → §06 renders without a guide. Nothing invented.
  featuredGuideName: "",
  featuredGuideRole: "",
  featuredGuideNote: "",
  featuredGuideImage: "",

  reviewUrlGoogle: "",
  reviewUrlTripadvisor: "",
  reviewUrlGetyourguide: "",
  reviewUrlFacebook: seedSite.facebook,
  reviewUrlInstagram: seedSite.instagram,

  images: {},
};

const settingsKeyMap: Record<string, StringSettingKey> = {
  site_name: "siteName",
  tagline: "tagline",
  phone_display: "phoneDisplay",
  phone_e164: "phoneE164",
  whatsapp_number: "whatsappNumber",
  email: "email",
  address: "address",
  seo_title: "seoTitle",
  seo_description: "seoDescription",
  seo_keywords: "seoKeywords",

  hero_headline: "heroHeadline",
  hero_subcopy: "heroSubcopy",
  hero_cta_primary_label: "heroCtaPrimaryLabel",
  hero_cta_primary_href: "heroCtaPrimaryHref",
  hero_cta_secondary_label: "heroCtaSecondaryLabel",
  hero_cta_secondary_href: "heroCtaSecondaryHref",
  hero_poster_url: "heroPosterUrl",
  hero_poster_alt: "heroPosterAlt",
  hero_video_url: "heroVideoUrl",
  hero_video_mobile_url: "heroVideoMobileUrl",
  hero_slideshow_enabled: "heroSlideshowEnabled",
  hero_slide_duration: "heroSlideDuration",
  hero_slides: "heroSlides",

  featured_journey_slug: "featuredJourneySlug",
  featured_journey_note: "featuredJourneyNote",
  featured_journey_image_1: "featuredJourneyImage1",
  featured_journey_image_2: "featuredJourneyImage2",
  featured_journey_image_3: "featuredJourneyImage3",

  featured_guide_name: "featuredGuideName",
  featured_guide_role: "featuredGuideRole",
  featured_guide_note: "featuredGuideNote",
  featured_guide_image: "featuredGuideImage",

  review_url_google: "reviewUrlGoogle",
  review_url_tripadvisor: "reviewUrlTripadvisor",
  review_url_getyourguide: "reviewUrlGetyourguide",
  review_url_facebook: "reviewUrlFacebook",
  review_url_instagram: "reviewUrlInstagram",
};

/**
 * Read once per render. `app/layout.tsx` needs settings in both
 * `generateMetadata` and the layout body — previously two Supabase round trips
 * on literally every page view.
 */
export const getSettings = cache(async (): Promise<SiteSettings> => {
  const sb = getAnonSupabase();
  if (!sb) return defaultSettings;
  try {
    const { data, error } = await sb
      .from("site_settings")
      .select("*")
      .abortSignal(AbortSignal.timeout(QUERY_TIMEOUT_MS));
    if (error || !data?.length) return defaultSettings;
    /* `images` is copied, not shared: `defaultSettings` is a module singleton
       and a shallow spread would hand every request the same object to write
       slot overrides into. */
    const merged: SiteSettings = { ...defaultSettings, images: {} };
    for (const row of data as { key: string; value: string | null }[]) {
      if (!row.value) continue;
      /* Image slots are the one open-ended namespace in this table: the admin
         can hold a row for any slot lib/media/slots.ts declares, and adding a
         slot must not require touching the key map below. Everything else is
         still an explicit, closed mapping. */
      if (row.key.startsWith(IMAGE_KEY_PREFIX)) {
        merged.images[row.key.slice(IMAGE_KEY_PREFIX.length)] = row.value;
        continue;
      }
      const k = settingsKeyMap[row.key];
      if (k) merged[k] = row.value;
    }
    return merged;
  } catch {
    return defaultSettings;
  }
});

/* ------------------------------ Sitemap support ----------------------------- */

export type SitemapRow = { slug: string; updatedAt?: string };

/**
 * Slugs plus real modification timestamps, for sitemap.xml.
 *
 * Kept separate from the domain getters on purpose: `updated_at` is metadata
 * that no page renders, and threading it through Tour/Destination/Post would
 * pollute types that exist to describe content. Falls back to slugs with no
 * timestamp when Supabase is unconfigured or the column is absent, in which
 * case the sitemap simply omits `lastModified` rather than inventing one.
 */
export const getSitemapRows = cache(
  async (table: "tours" | "destinations" | "posts"): Promise<SitemapRow[]> => {
    const sb = getAnonSupabase();
    if (!sb) return [];
    try {
      const { data, error } = await sb
        .from(table)
        .select(table === "destinations" ? "slug, updated_at, headline" : "slug, updated_at")
        .eq("published", true)
        .abortSignal(AbortSignal.timeout(QUERY_TIMEOUT_MS));
      if (error || !data?.length) return [];
      type Row = { slug: string; updated_at: string | null; headline?: string | null };
      return (data as unknown as Row[])
        /* Explorer-only places (blank headline) have no page to list. */
        .filter((r) => table !== "destinations" || (r.headline ?? "").trim() !== "")
        .map((r) => ({
          slug: r.slug,
          updatedAt: r.updated_at ?? undefined,
        }),
      );
    } catch {
      return [];
    }
  },
);

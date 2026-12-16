"use client";

import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import BannerSlots from "@/components/admin/images/BannerSlots";
import SlideshowEditor from "@/components/admin/images/SlideshowEditor";
import RecordImages, { type RecordImagesConfig } from "@/components/admin/images/RecordImages";
import { SITE_PAGES, slotsForPage, type SitePageId } from "@/lib/media/slots";

/**
 * Admin → Photos: the site's media manager.
 *
 * Every photograph on the site in one place, one tab per public page, so the
 * question "how do I change that picture on About?" has one obvious answer.
 * Underneath, a photo is one of three kinds and each is stored where it was:
 *
 * - **Hero slideshow** (Home): `site_settings` hero_slides and the film URLs.
 * - **Layout slots**: pictures that belong to no record (page banners, the
 *   About story pair, the itinerary on Services, route tiles, region and
 *   experience tiles, the closing band). `site_settings` rows with the `img-`
 *   prefix, defined with their shape and default in lib/media/slots.ts.
 * - **Record photos**: `tours.image`, `destinations.image`, `vehicles.image`,
 *   `gallery.src`, shown on the page where those records appear.
 *
 * No table or bucket was added for this: a blank slot is the built-in photo,
 * so "Use default" is just clearing it.
 *
 * Uploads go to the public `media` bucket, resized and stripped of EXIF in the
 * browser first (lib/media/optimize-upload.ts). Every save purges the live
 * pages through /api/revalidate. Access is the dashboard layout's admin check,
 * and the database and bucket policies refuse writes from anyone else anyway.
 */

const TOURS: RecordImagesConfig = {
  table: "tours",
  column: "image",
  select: "title, slug, category",
  order: "sort",
  label: (r) => String(r.title ?? ""),
  sub: (r) => String(r.category ?? ""),
  href: (r) => (r.slug ? `/tours/${r.slug}` : null),
  folder: "tours",
  hint: "The cover on the tour card and the top of the tour page. Landscape, at least 1600px wide.",
  editorHref: "/admin/content/tours",
  intro:
    "The cover photo of each journey: the tour card on Tours and the banner on the tour's own page. Each tour has one cover; a per-tour photo gallery would need a new database column.",
};

const DESTINATIONS: RecordImagesConfig = {
  table: "destinations",
  column: "image",
  select: "name, slug, region",
  order: "sort",
  label: (r) => String(r.name ?? ""),
  sub: (r) => String(r.region ?? ""),
  href: (r) => (r.slug ? `/destinations/${r.slug}` : null),
  folder: "destinations",
  hint: "Shown on the destination card and as the banner of its page. Must show this place. Landscape, at least 1600px wide.",
  editorHref: "/admin/content/destinations",
  intro:
    "One photo per destination, used for both its card and the banner of its page. A photo you upload here counts as checked by you to show the place, so it appears; a pasted link from elsewhere is only shown if it is a photo the site already knows.",
};

const FLEET: RecordImagesConfig = {
  table: "vehicles",
  column: "image",
  select: "name, slug",
  order: "sort",
  label: (r) => String(r.name ?? ""),
  sub: (r) => String(r.slug ?? ""),
  href: () => "/services#rates",
  folder: "fleet",
  hint: "A photo of our own car. Shown on the rate cards and the About page. Landscape, at least 1200px wide.",
  editorHref: "/admin/content/vehicles",
  allowUrl: false,
  intro:
    "Upload a photograph of our own vehicle and it replaces the “Photograph of our car coming soon” panel on the rate cards (Services, airport transfers, day trips) and the fleet on About. Only uploads count, so an old stock picture or render can never come back by accident.",
};

const GALLERY: RecordImagesConfig = {
  table: "gallery",
  column: "src",
  select: "caption, alt, category, slug",
  order: "sort",
  label: (r) => String(r.caption || r.alt || "Untitled photo"),
  sub: (r) => String(r.category ?? ""),
  href: () => "/gallery",
  folder: "gallery",
  hint: "Any orientation. The size and blur-up preview are stored with the photo.",
  editorHref: "/admin/content/gallery",
  storesMeta: true,
  intro:
    "Replace any photo on the Gallery page. Captions, categories and new photos are added in Content → Gallery.",
};

type Tab = SitePageId | "gallery";

const TABS: { id: Tab; label: string }[] = [
  ...SITE_PAGES.map((p) => ({ id: p.id as Tab, label: p.label })),
  { id: "gallery", label: "Gallery" },
];

/* Tabs this page had before it was organised by page, so old links land. */
const LEGACY: Record<string, Tab> = {
  homepage: "home",
  banners: "site",
  enquiry: "book",
  fleet: "about",
};

const INTRO: Record<Tab, string> = {
  home:
    "The opening slideshow, the seasonal tour cards and the “Where are you heading?” route tiles. The journey and destination cards further down use each record’s own photo: change those on the Journeys and Destinations tabs.",
  about:
    "The banner, the two photos beside “Our story”, and the fleet photos (also used on the rate cards on Services and the transfer and day-trip pages).",
  services:
    "The banner, the seasonal tour cards (shared with Home) and the photos in the 7-day itinerary section. Vehicle photos on the rate cards are on the About tab, under Fleet.",
  tours:
    "The banner, the region tiles in the region directory, and the cover photo of each journey (its card and the top of its own page).",
  destinations:
    "The banner, and one photo per destination for its card and the top of its own page.",
  experiences:
    "The banner and the photo for each experience category (its card on /experiences and the top of its own page).",
  book:
    "The hero photo behind “Tell us your dream. We’ll route it.” at the top of the Plan your journey (enquiry) page.",
  site:
    "Photos that are not one page’s: the closing band at the foot of every page, and the banners of Journal and Gallery.",
  gallery:
    "Replace any photo on the Gallery page. Captions, categories and new photos are added in Content → Gallery.",
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="font-display text-2xl text-ink">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function PageSlots({ page }: { page: SitePageId }) {
  const keys = slotsForPage(page).map((s) => s.key);
  return <BannerSlots keys={keys} intro={<></>} />;
}

export default function AdminImagesPage() {
  const [tab, setTab] = useState<Tab>("home");

  // The tab lives in the hash, so a reload or a shared link lands on it.
  useEffect(() => {
    const h = window.location.hash.slice(1);
    const t = LEGACY[h] ?? h;
    if (TABS.some((x) => x.id === t)) setTab(t as Tab);
  }, []);
  const go = (t: Tab) => {
    setTab(t);
    history.replaceState(null, "", `#${t}`);
  };

  const page = SITE_PAGES.find((p) => p.id === tab);

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-3xl text-ink">Photos</h1>
      <p className="mt-1 text-sm text-ink/55">
        View, upload and replace the photos on every page. Pick a page, then
        upload a photo, choose one from the library or paste a link. Photos are
        resized and their location data removed before upload, and saving
        updates the live site straight away. “Use default” puts the built-in
        photo back.
      </p>

      <div role="tablist" aria-label="Pages" className="mt-6 flex flex-wrap gap-x-1 gap-y-2 border-b border-ink/10">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => go(t.id)}
            className={`-mb-px border-b-2 px-3.5 py-2.5 text-[13px] transition-colors ${
              tab === t.id
                ? "border-copper text-ink"
                : "border-transparent text-ink/50 hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" className="mt-7">
        <div className="mb-8 flex flex-wrap items-start justify-between gap-3">
          <p className="max-w-xl text-sm text-ink/60">{INTRO[tab]}</p>
          {page && page.id !== "site" && (
            <a
              href={page.path}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 border border-ink/15 bg-white px-3 py-2 text-[12px] uppercase tracking-[0.12em] text-ink/60 transition-colors hover:border-copper hover:text-copper-deep"
            >
              Open {page.path === "/" ? "homepage" : page.path} <ExternalLink size={12} />
            </a>
          )}
        </div>

        <div className="space-y-14">
          {tab === "home" && (
            <>
              <Section title="Hero slideshow">
                <SlideshowEditor />
              </Section>
              <PageSlots page="home" />
            </>
          )}
          {tab === "about" && (
            <>
              <PageSlots page="about" />
              <Section title="Fleet">
                <RecordImages config={FLEET} />
              </Section>
            </>
          )}
          {tab === "services" && <PageSlots page="services" />}
          {tab === "tours" && (
            <>
              <PageSlots page="tours" />
              <Section title="Journey covers">
                <RecordImages config={TOURS} />
              </Section>
            </>
          )}
          {tab === "destinations" && (
            <>
              <PageSlots page="destinations" />
              <Section title="Destination photos">
                <RecordImages config={DESTINATIONS} />
              </Section>
            </>
          )}
          {tab === "experiences" && <PageSlots page="experiences" />}
          {tab === "book" && <PageSlots page="book" />}
          {tab === "site" && <PageSlots page="site" />}
          {tab === "gallery" && <RecordImages config={GALLERY} />}
        </div>
      </div>
    </div>
  );
}

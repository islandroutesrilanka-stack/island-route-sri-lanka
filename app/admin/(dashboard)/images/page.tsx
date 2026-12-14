"use client";

import { useEffect, useState } from "react";
import BannerSlots from "@/components/admin/images/BannerSlots";
import SlideshowEditor from "@/components/admin/images/SlideshowEditor";
import RecordImages, { type RecordImagesConfig } from "@/components/admin/images/RecordImages";
import { PACKAGE_SLOT_GROUP } from "@/lib/media/slots";

const PACKAGE_GROUPS = [PACKAGE_SLOT_GROUP];

/**
 * Admin → Image manager.
 *
 * Every photograph on the site in one place, one tab per kind:
 *
 * - **Homepage**: the hero slideshow and whether it or the film opens the page
 *   (`site_settings`: hero_slides, hero_video_url, hero_video_mobile_url).
 * - **Page banners**: the layout slots that belong to no record
 *   (`site_settings`, `img-*` keys; lib/media/slots.ts).
 * - **Tours / Destinations / Fleet / Gallery**: each record's photo
 *   (`tours.image`, `destinations.image`, `vehicles.image`, `gallery.src`).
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

const TABS = [
  { id: "homepage", label: "Homepage" },
  { id: "banners", label: "Page banners" },
  { id: "tours", label: "Tours" },
  { id: "destinations", label: "Destinations" },
  { id: "fleet", label: "Fleet" },
  { id: "gallery", label: "Gallery" },
] as const;
type Tab = (typeof TABS)[number]["id"];

export default function AdminImagesPage() {
  const [tab, setTab] = useState<Tab>("homepage");

  // The tab lives in the hash, so a reload or a shared link lands on it.
  useEffect(() => {
    const h = window.location.hash.slice(1);
    if (TABS.some((t) => t.id === h)) setTab(h as Tab);
  }, []);
  const go = (t: Tab) => {
    setTab(t);
    history.replaceState(null, "", `#${t}`);
  };

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-3xl text-ink">Image manager</h1>
      <p className="mt-1 text-sm text-ink/55">
        Upload, replace and preview every photo on the site. Photos are resized
        and their location data removed before upload. Saving updates the live
        site straight away.
      </p>

      <div role="tablist" aria-label="Image sections" className="mt-6 flex flex-wrap gap-x-1 gap-y-2 border-b border-ink/10">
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
        {tab === "homepage" && <SlideshowEditor />}
        {tab === "banners" && <BannerSlots exclude={PACKAGE_GROUPS} />}
        {tab === "tours" && (
          <div className="space-y-12">
            <section>
              <BannerSlots
                only={PACKAGE_GROUPS}
                intro={
                  <p className="text-sm text-ink/60">
                    The three seasonal tours shown as cards on the homepage, Services and the
                    7-day page. Upload a photo to replace a card&apos;s picture, then save. Clear
                    it to go back to the built-in photo.
                  </p>
                }
              />
            </section>
            <section>
              <h2 className="font-display text-2xl text-ink">Journey covers</h2>
              <div className="mt-2">
                <RecordImages config={TOURS} />
              </div>
            </section>
          </div>
        )}
        {tab === "destinations" && <RecordImages config={DESTINATIONS} />}
        {tab === "fleet" && <RecordImages config={FLEET} />}
        {tab === "gallery" && <RecordImages config={GALLERY} />}
      </div>
    </div>
  );
}

import type { MediaAsset } from "./types";
import { media, fromCmsUrl, sitePhotos, assetBySrc } from "./registry";
import { commonsPlaces } from "./commons";
import { experienceMedia } from "./experiences";
import { experienceCategories } from "@/lib/experiences";
import { regions } from "@/lib/regions";
import { tourPackages, winterSunItinerary } from "@/lib/itineraries";
import { photography } from "./photography";

/**
 * Editable image slots — the pictures that are part of the layout rather than
 * part of a record.
 *
 * ── The problem this solves ────────────────────────────────────────────────
 *
 * Half the photography on this site already belongs to a row somebody can edit:
 * a tour has an `image`, so does a destination, a driver, a post. The other
 * half does not. Eight page headers, seven region tiles, twelve experience
 * categories and the closing band were all literal identifiers compiled into
 * the bundle — `image={media.elephantRockSandbar.src}` — and the only way to
 * change one was to open an editor and ship a deploy. That is fine for a
 * project the developer owns and wrong for a site the client owns.
 *
 * A slot is a named position in the design with a photograph behind it. This
 * file is the list of them; `/admin/images` is the UI over that list; the value
 * lives in the `site_settings` table the admin already writes to, under the
 * `img-` prefix, so nothing new had to be migrated and no RLS policy changed.
 *
 * ── Fallbacks are the point, not a safety net ──────────────────────────────
 *
 * Every slot names a registry asset as its default, and that default is what
 * ships. An empty database renders exactly the site the seed files describe —
 * with its alt text, its focal point, its verified provenance and its
 * dimensions — and an override replaces one picture without disturbing any of
 * that machinery. So this is not "the images moved to the CMS". It is: the
 * images have a designed default and a client who can change their mind.
 *
 * ── On verification ────────────────────────────────────────────────────────
 *
 * `verifiedLocation: true` on this site means a human confirmed the photograph
 * shows where it claims to. An override is exactly that: someone chose this
 * file, for this named slot, in an admin panel, on purpose. Marking those
 * unverified would mean every upload silently disappeared behind
 * `requireVerifiedLocation` and the client would conclude the uploader is
 * broken. The registry's rule is unchanged for assets the *code* asserts; this
 * is the one path where the assertion is made by a person at the keyboard.
 */
export type ImageSlot = {
  /** Stored as `img-<key>` in site_settings. Stable — renaming orphans a row. */
  key: string;
  label: string;
  group: string;
  /** What the picture is for, in the admin, in one line. */
  help: string;
  /** Shape the design gives this slot, so the admin can crop before uploading. */
  ratio: string;
  /** The same shape as a number (width ÷ height): sizes the admin preview and
      drives the "this photo is a different shape" warning after an upload. */
  aspect: number;
  /** Smallest long-edge width that still looks sharp in this slot, in px. */
  minWidth: number;
  /** The public pages this picture appears on, for the admin's page view. */
  pages: SitePageId[];
  fallback: MediaAsset;
};

/**
 * The public pages the admin's photo manager is organised by. "site" holds the
 * slots that are not one page's: the closing band on every page and the
 * headers of the smaller pages (journal, gallery, enquiry).
 */
export type SitePageId =
  | "home"
  | "about"
  | "services"
  | "tours"
  | "destinations"
  | "experiences"
  | "book"
  | "site";

export const SITE_PAGES: { id: SitePageId; label: string; path: string }[] = [
  { id: "home", label: "Home", path: "/" },
  { id: "about", label: "About", path: "/about" },
  { id: "services", label: "Services", path: "/services" },
  { id: "tours", label: "Journeys", path: "/tours" },
  { id: "destinations", label: "Destinations", path: "/destinations" },
  { id: "experiences", label: "Experiences", path: "/experiences" },
  { id: "book", label: "Plan your journey", path: "/book" },
  { id: "site", label: "Site-wide", path: "/" },
];

/* The shapes the design uses, once, so every slot of a kind agrees. */
const WIDE = { ratio: "Wide 16:9 · 2000 × 1125 px or larger", aspect: 16 / 9, minWidth: 1600 };
const LANDSCAPE = { ratio: "Landscape 4:3 · 1400 × 1050 px or larger", aspect: 4 / 3, minWidth: 1200 };
const UPRIGHT_45 = { ratio: "Upright 4:5 · 1200 × 1500 px or larger", aspect: 4 / 5, minWidth: 1000 };
const UPRIGHT_34 = { ratio: "Upright 3:4 · 1200 × 1600 px or larger", aspect: 3 / 4, minWidth: 900 };
const UPRIGHT_23 = { ratio: "Upright 2:3 · 1200 × 1800 px or larger", aspect: 2 / 3, minWidth: 900 };
const THUMB = { ratio: "Landscape 4:3 · 800 × 600 px or larger (shown small)", aspect: 4 / 3, minWidth: 600 };

/** The prefix that separates image slots from ordinary settings rows. */
export const IMAGE_KEY_PREFIX = "img-";

const headerSlots: ImageSlot[] = [
  {
    key: "header-tours",
    label: "Journeys header",
    group: "Page headers",
    help: "Behind the title on /tours.",
    ...WIDE,
    pages: ["tours"],
    /* Was Trincomalee: a hazy blue bay that could be anywhere warm. The Nine
       Arch Bridge is a train crossing a viaduct in tea country, which is both
       unmistakably Sri Lankan and literally a journey. */
    fallback: media.nineArchBridge,
  },
  {
    key: "header-destinations",
    label: "Destinations header",
    group: "Page headers",
    help: "Behind the title on /destinations.",
    ...WIDE,
    pages: ["destinations"],
    /* Was a dusk lagoon sandbar — dark, low-contrast and unrecognisable at
       header scale. Sigiriya is the island's signature landmark and the file
       is the largest in the registry at 2560px. */
    fallback: media.sigiriyaRock,
  },
  {
    key: "header-experiences",
    label: "Experiences header",
    group: "Page headers",
    help: "Behind the title on /experiences.",
    ...WIDE,
    pages: ["experiences"],
    fallback: media.mirissaCoconutHill,
  },
  {
    key: "header-services",
    label: "Services header",
    group: "Page headers",
    help: "Behind the title on /services.",
    ...WIDE,
    pages: ["services"],
    fallback: commonsPlaces.Weligama,
  },
  {
    key: "header-about",
    label: "About header",
    group: "Page headers",
    help: "Behind the title on /about.",
    ...WIDE,
    pages: ["about"],
    fallback: commonsPlaces.Polonnaruwa,
  },
  {
    key: "header-blog",
    label: "Journal header",
    group: "Page headers",
    help: "Behind the title on /blog.",
    ...WIDE,
    pages: ["site"],
    fallback: media.galleFortStreet,
  },
  {
    key: "header-gallery",
    label: "Gallery header",
    group: "Page headers",
    help: "Behind the title on /gallery.",
    ...WIDE,
    pages: ["site"],
    /* One of the only two frames in the operator's collection that is
       genuinely 16:9, so it lands here uncropped. The page it heads is the
       gallery, so opening it with their own photography rather than a stock
       lagoon is the whole point. */
    fallback: photography.traditionalMasksWall,
  },
  {
    key: "header-book",
    label: "Plan your journey hero",
    group: "Plan your journey · hero",
    help: "Behind “Tell us your dream. We’ll route it.” at the top of /book, the enquiry page.",
    ...WIDE,
    pages: ["book"],
    fallback: media.arugamBayEvening,
  },
];

const bandSlots: ImageSlot[] = [
  {
    key: "band-cta",
    label: "Closing band",
    group: "Closing band",
    help: "The panel beside “Ready when you are” at the foot of every page.",
    /* Portrait, and that is deliberate — the band puts the picture in its own
       column beside the type rather than behind it, so a tall crop fits and a
       wide one gets cut to a strip. */
    ...UPRIGHT_23,
    pages: ["site"],
    /* The band is the last thing on every page and the one asking for the
       enquiry, so it gets the single best upright frame in the collection:
       the operator's own train on the Demodara curve, at a verified place. */
    fallback: photography.nineArchBridgeTrain,
  },
];

/* Region fallbacks are chosen so no two tiles on one screen repeat, and so
   none of them repeats the header of a page the tiles appear on. The North has
   no destination page and no journey yet — Jaffna stands for it honestly. */
const regionFallbacks: Record<string, MediaAsset> = {
  "cultural-triangle": photography.dambullaCaveTempleVerandah,
  "hill-country": commonsPlaces["Nuwara Eliya"],
  "south-coast": media.galleFortStreet,
  "wild-south": media.yalaLeopard,
  "east-coast": media.arugamBay,
  "west-coast": media.colomboLotusTower,
  north: commonsPlaces.Jaffna,
};

const regionSlots: ImageSlot[] = regions.map((r) => ({
  key: `region-${r.slug}`,
  label: r.name,
  group: "Regions",
  help: `Tile for ${r.name} in the region directory on /tours.`,
  ...LANDSCAPE,
  pages: ["tours"],
  fallback: regionFallbacks[r.slug] ?? media.sigiriyaRock,
}));

const experienceSlots: ImageSlot[] = experienceCategories.map((c) => ({
  key: `experience-${c.slug}`,
  label: c.name,
  group: "Experiences",
  help: `Card and hero for ${c.name} on /experiences.`,
  ...UPRIGHT_45,
  pages: ["experiences"],
  fallback: experienceMedia[c.slug] ?? media.sigiriyaRock,
}));

/* The three seasonal package cards (components/patterns/PackageCards.tsx) on
   the homepage, /services and /winter-sun-tour-7-days. They are not rows in
   the `tours` table, so they get slots of their own and show in the admin's
   Tours tab. The fallbacks are the photos the cards shipped with. */
export const PACKAGE_SLOT_GROUP = "Tour package cards";
const packageFallbacks: Record<string, MediaAsset> = {
  "south-coast-safari-5-days": sitePhotos.packageMirissaPalms,
  "classic-island-loop-7-days": sitePhotos.packageHillTrain,
  "grand-sri-lanka-surf-10-days": sitePhotos.packageSigiriyaView,
};

const packageSlots: ImageSlot[] = tourPackages.map((p) => ({
  key: `package-${p.slug}`,
  label: p.title,
  group: PACKAGE_SLOT_GROUP,
  help: `Photo on the "${p.title}" card on the homepage, /services and /winter-sun-tour-7-days.`,
  ...LANDSCAPE,
  pages: ["home", "services"],
  fallback: packageFallbacks[p.slug] ?? media.sigiriyaRock,
}));

/* The five "Where are you heading?" tiles on the homepage
   (components/patterns/QuickRoutes.tsx). Their fallbacks are the photos the
   tiles shipped with; QuickRoutes reads them from here and nowhere else. */
const quickRoutes: [slug: string, label: string, fallback: MediaAsset][] = [
  ["airport-mirissa", "Airport → Mirissa & Weligama", sitePhotos.southCoastMirissa],
  ["airport-galle", "Airport → Galle", sitePhotos.galleFort],
  ["airport-sigiriya", "Airport → Sigiriya", sitePhotos.sigiriyaSummit],
  ["kandy-ella", "Kandy → Ella", sitePhotos.ellaNineArch],
  ["yala-day", "South Coast → Yala safari day", sitePhotos.elephantMotherCalf],
];

const quickRouteSlots: ImageSlot[] = quickRoutes.map(([slug, label, fallback], i) => ({
  key: `route-${slug}`,
  label,
  group: "Homepage route tiles",
  help: `Tile under "Where are you heading?" on the homepage.${i === 0 ? " This one is the large tile." : ""}`,
  ...UPRIGHT_45,
  pages: ["home"],
  fallback,
}));

/* /about, "Our story": the two upright frames beside the founding story.
   Their defaults are the owner originals the page shipped with. */
const aboutSlots: ImageSlot[] = [
  {
    key: "about-story-1",
    label: "Our story, left photo",
    group: "About · Our story",
    help: "The left of the two upright photos beside “Our story” on /about.",
    ...UPRIGHT_34,
    pages: ["about"],
    fallback: sitePhotos.packageHillTrain,
  },
  {
    key: "about-story-2",
    label: "Our story, right photo",
    group: "About · Our story",
    help: "The right photo beside “Our story” on /about, set a little lower than the left one.",
    ...UPRIGHT_34,
    pages: ["about"],
    fallback: photography.teaBasketsUpThePath,
  },
];

/* /services, "Seven days, one driver, the whole island"
   (components/patterns/ItineraryHighlights.tsx): one tall photo beside the
   pitch and a small one on each headline day of the 7-day loop. */
export const ITINERARY_SLOT_GROUP = "Services · 7-day itinerary";
const itineraryDayFallbacks: Record<number, MediaAsset> = {
  1: sitePhotos.sigiriyaSummit,
  3: sitePhotos.kandyTemple,
  4: sitePhotos.ellaNineArch,
  5: sitePhotos.yalaLeopard,
  6: sitePhotos.southCoastMirissa,
};

const itinerarySlots: ImageSlot[] = [
  {
    key: "itinerary-feature",
    label: "Itinerary, tall photo",
    group: ITINERARY_SLOT_GROUP,
    help: "The tall photo under the 7-day itinerary pitch on /services (desktop only).",
    ...UPRIGHT_45,
    pages: ["services"],
    fallback: sitePhotos.hillCountryTrain,
  },
  ...winterSunItinerary
    .filter((d) => itineraryDayFallbacks[d.day])
    .map<ImageSlot>((d) => ({
      key: `itinerary-day-${d.day}`,
      label: `Day ${d.day}: ${d.place}`,
      group: ITINERARY_SLOT_GROUP,
      help: `The small photo beside Day ${d.day} in the itinerary on /services. Must show this stop.`,
      ...THUMB,
      pages: ["services"],
      fallback: itineraryDayFallbacks[d.day],
    })),
];

export const imageSlots: ImageSlot[] = [
  ...headerSlots,
  ...bandSlots,
  ...regionSlots,
  ...experienceSlots,
  ...packageSlots,
  ...quickRouteSlots,
  ...aboutSlots,
  ...itinerarySlots,
];

/** Slot definitions in admin order, bucketed by their group heading. */
export const imageSlotGroups: { group: string; slots: ImageSlot[] }[] =
  imageSlots.reduce<{ group: string; slots: ImageSlot[] }[]>((acc, slot) => {
    const bucket = acc.find((g) => g.group === slot.group);
    if (bucket) bucket.slots.push(slot);
    else acc.push({ group: slot.group, slots: [slot] });
    return acc;
  }, []);

const byKey = new Map(imageSlots.map((s) => [s.key, s]));

/** Every settings row this module owns, for the admin's save payload. */
export const imageSettingKeys = imageSlots.map((s) => IMAGE_KEY_PREFIX + s.key);

/**
 * The asset behind a slot: the admin's override if there is one, the designed
 * default otherwise.
 *
 * `images` is keyed without the `img-` prefix — `getSettings` strips it, so
 * callers work in slot keys and never in storage keys.
 */
export function slotAsset(
  images: Record<string, string> | undefined,
  key: string,
): MediaAsset | null {
  const slot = byKey.get(key);
  const override = images?.[key]?.trim();
  if (!override) return slot?.fallback ?? null;
  /* A photo picked from the library is a registry asset already: keep its
     own alt text, focal point, size and blur-up rather than flattening it. */
  const known = libraryBySrc.get(override) ?? assetBySrc(override);
  if (known) return known;
  return fromCmsUrl(override, slot?.fallback.alt ?? slot?.label ?? "", {
    depicts: slot?.fallback.depicts,
    verifiedLocation: true,
  });
}

/** Same lookup for the callers that only want a URL — `PageHeader`, `<Image>`. */
export function slotSrc(
  images: Record<string, string> | undefined,
  key: string,
): string {
  return slotAsset(images, key)?.src ?? "";
}

/** Slots shown on one public page, in admin order. */
export function slotsForPage(page: SitePageId): ImageSlot[] {
  return imageSlots.filter((s) => s.pages.includes(page));
}

/**
 * The site's own photo library: every photograph the code already ships with
 * a recorded provenance, for the admin's "Choose from library" picker. Picking
 * one stores its path, and `slotAsset` resolves that back to the full asset.
 *
 * Wikimedia Commons files are left out on purpose: they carry a licence credit
 * that is printed beside them where they are used, and a picker would let one
 * travel to a slot with no credit line.
 */
export const photoLibrary: MediaAsset[] = (() => {
  const seen = new Set<string>();
  const out: MediaAsset[] = [];
  for (const a of [
    ...Object.values(photography),
    ...Object.values(sitePhotos),
    ...Object.values(media),
  ] as MediaAsset[]) {
    if (!a?.src || seen.has(a.src)) continue;
    if (a.provenance.kind === "placeholder") continue;
    seen.add(a.src);
    out.push(a);
  }
  return out;
})();

const libraryBySrc = new Map(photoLibrary.map((a) => [a.src, a]));

/**
 * The typed media registry.
 *
 * Every asset the site uses is declared here with its source, licence and — for
 * anything making a place claim — whether a human has confirmed it shows that
 * place. Git is deliberately the home for this rather than a database: these are
 * temporary stock assets with provenance to track, and git gives history, diffs
 * and code review on every change. A `media` table arrives in a later phase, at
 * which point these rows migrate into it and component props do not change.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * VERIFICATION MODEL — three tiers. Read this before adding an asset.
 *
 * 1. ORIGINAL PHOTOGRAPHY — `kind: "original"`, verified by definition.
 *    The owner's own photographs. He knows where he was standing, so his
 *    identification of the frame IS the evidence. Each entry quotes his
 *    location mapping verbatim. These are self-hosted under /photography.
 *
 * 2. LICENSED STOCK, LOCATION VERIFIED — `kind: "stock"`, verifiedLocation
 *    true, declared INLINE (never via the `unsplash()` helper). Every one was
 *    opened and identified from a feature visible in the frame — a landmark,
 *    legible signage, a unique structure — and the identifying feature is
 *    named in a comment on the entry. Also self-hosted.
 *
 * 3. GENERIC STOCK — the `unsplash()` helper, `verifiedLocation: false`.
 *    Remote CDN images kept only because call sites still import them. Some
 *    carry a `depicts` string; that is a CLAIM, not a confirmation, and the
 *    gate blocks it.
 *
 * WHAT verifiedLocation: false MEANS
 * The asset must never be presented as a photograph of a specific place. It
 * cannot be captioned with a place name, cannot back a destination card, and
 * cannot be shared as that destination's OG image. `<Img requireVerifiedLocation>`
 * renders the GradientPanel instead. See isLocationVerified() in ./types.
 *
 * HISTORY, because it explains why tier 3 exists at all
 * `unsplash()` previously returned `verifiedLocation: true` on a blanket owner
 * sign-off — explicitly not a per-asset inspection. That inverted the gate:
 * `destinationAsset()` recovers provenance by URL via `bySrc`, so generic stock
 * was being certified and rendered under place names. A tropical beach shipped
 * as "Sigiriya", a lagoon as "Kandy", a cliff as "Ella", and `heroTrain` —
 * captioned "Highland railway, Sri Lanka" — turned out to be limestone karst
 * with long-tail boats. The sign-off was withdrawn; do not restore it. Verify
 * assets one at a time and declare them inline.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import type { MediaAsset, MediaProvenance } from "./types";
import { isPlaceholder, isLocationVerified } from "./types";
import { commonsPlaces, commonsSubjects } from "./commons";
import { buildSitePhotos, fleetPhotos } from "./site-photos";
import { isAdminUpload } from "./admin-uploads";

/*
  The `u()` URL builder and the `unsplash()` provenance helper stood here.

  Both are gone with the assets that used them. `unsplash()` existed to set
  `verifiedLocation` for eighteen entries in one place — which was exactly the
  problem: a single blanket sign-off certified photographs nobody had opened,
  and the gate that was supposed to catch a wrong image instead waved it
  through under a place name. Verification is a per-asset judgement now, and it
  is declared inline beside the asset it describes.

  Do not reintroduce either helper. A new photograph belongs in /public with
  its own inline provenance; nothing on this site should resolve an image over
  the network.
*/

/* ------------------------------- The registry ------------------------------- */

/*
  The eighteen hotlinked Unsplash assets that used to open this object —
  heroTrain, sigiriya, templeKandy, beachPanorama, beachPalms, beachAerial,
  beachChairs, beachSunset, surfWave, seaTurtle, mistyHills, sunraysValley,
  elephants, elephantHerd, leopard, safariJeep, coastalDrive, drivingWheel —
  have been removed, along with the `legacyImg` shim that exposed them.

  They were the last remote images on the site and they failed in both of the
  ways this file was built to prevent.

    1. Availability. Every one was hotlinked to images.unsplash.com. A page
       requesting several at once from a single server IP earns 429s; Next's
       optimiser then answers 400 and <Image> renders nothing at all — a blank
       tile with no error anywhere the visitor can see. Measured repeatedly on
       this site: ten blank tiles on /tours in one run, five in the next.

    2. Truth. All eighteen carried `verifiedLocation: false` (see the withdrawn
       helper's note in this file's history), so none could pass the gate, and
       the alt text told the story on its own: "A shoreline at sunset", "A road
       following a coastline", "Sunlight falling across a valley". `heroTrain`
       was worse than generic — it showed limestone karst and long-tail boats,
       photographed nowhere near Sri Lanka, while being named for a train.

  Their seven remaining call sites — five page headers, two images in the /about
  story block — now take self-hosted, individually verified photographs from the
  block below or from lib/media/commons.ts. Nothing in the codebase resolves an
  image over the network any more.
*/
export const media = {
  /* — Self-hosted, individually verified —————————————————————————
   *
   * These differ from everything above in two ways that matter.
   *
   * 1. They are served from /public rather than a stock CDN, so the crop,
   *    compression and availability are ours and no third-party hotlink can
   *    change or withdraw them.
   *
   * 2. `verifiedLocation` here is a real per-asset judgement, not the blanket
   *    sign-off the `unsplash()` helper applies. Each was opened and inspected,
   *    and each carries an identifying feature named in the note beside it. Any
   *    asset whose country could not be established from the frame itself is
   *    NOT in this block — see photo-candidates/ and the report for those.
   */

  /** Unsplash photograph by Yves Alarie (Dec 2026 swap). The source page is titled "Sigiriya, Sri Lanka" and geotagged Sigiriya; the rock's flat summit and Pidurangala viewpoint confirm it. Replaced our lower-resolution summit frame. */
  sigiriyaRock: {
    src: "/images/destinations/sigiriya-rock-pidurangala.webp",
    alt: "Sigiriya rock rising above the forest plain, seen from neighbouring Pidurangala, with the central hills behind",
    width: 1800,
    height: 1178,
    focal: "50% 45%",
    blurDataURL: "data:image/webp;base64,UklGRlYAAABXRUJQVlA4IEoAAADwAQCdASoQAAoAA4BaJbACsAEVu/lcdTAA/uq/LGBq/NgwwEIm8DLr895neK1MsGT6TSp/Aw0AfJCFUH+v28IJYDnYk+/KhAAAAA==",
    depicts: "Sigiriya, Cultural Triangle",
    provenance: {
      kind: "stock",
      source: "Unsplash — Yves Alarie",
      url: "https://unsplash.com/photos/i-oW2qqE9fk",
      license: "Unsplash License",
      verifiedLocation: true,
    },
  },

  /** Unsplash photograph by Yves Alarie (Dec 2026 swap). The source page is titled "Blue train to Ella, Nine Arch Bridge" and geotagged there; the curved stone viaduct and tunnel mouth are unmistakable. Replaced our portrait frame. */
  nineArchBridge: {
    src: "/images/destinations/nine-arch-bridge-blue-train.webp",
    alt: "A blue train crossing the curved Nine Arch Bridge at Demodara, near Ella, through thick jungle",
    width: 1800,
    height: 1200,
    focal: "50% 40%",
    blurDataURL: "data:image/webp;base64,UklGRmAAAABXRUJQVlA4IFQAAAAQAgCdASoQAAsAA4BaJbACdAEPhYxt+VX4AP7aqpuQ17g0Sgw2Q15lhQbHbM/TFS8BPiy6RZNbwgPAptZ0NH7XNWXXn+aH25Smn9fFwBci1rCAAAA=",
    depicts: "Nine Arch Bridge, Demodara, near Ella",
    provenance: {
      kind: "stock",
      source: "Unsplash — Yves Alarie",
      url: "https://unsplash.com/photos/3R50kTNBKiE",
      license: "Unsplash License",
      verifiedLocation: true,
    },
  },

  /** Unsplash photograph by Chathura Anuradha Subasinghe (Dec 2026 swap). The source page names the Temple of the Sacred Tooth Relic, Kandy; the octagonal Pattirippuwa and the wave-pattern wall confirm it. Key name kept so callers follow. */
  kandyTempleMoat: {
    src: "/images/destinations/kandy-temple-of-the-tooth-exterior.webp",
    alt: "The white walls and octagonal Pattirippuwa of the Temple of the Tooth, Kandy, at dusk",
    width: 1800,
    height: 1200,
    focal: "60% 45%",
    blurDataURL: "data:image/webp;base64,UklGRmAAAABXRUJQVlA4IFQAAADwAQCdASoQAAsAA4BaJYwCdAD1B/VAKZAA/mm5f5ZbALWqukK2EzerzCOVJASTP9hyXuByG00NXaXnLukbYk0Y7JUSw5GpUxmArVe13/IHRpcAAAA=",
    depicts: "Temple of the Sacred Tooth Relic, Kandy",
    provenance: {
      kind: "stock",
      source: "Unsplash — Chathura Anuradha Subasinghe",
      url: "https://unsplash.com/photos/40uQmE9Zq8g",
      license: "Unsplash License",
      verifiedLocation: true,
    },
  },

  /** Unsplash photograph by Sarmat Batagov (Dec 2026 swap), cropped to 3:2. The source page describes Galle Fort in the Bay of Galle; the bastioned headland matches. Key name kept so callers follow. */
  galleFortStreet: {
    src: "/images/destinations/galle-fort-aerial.webp",
    alt: "Galle Fort from the air: the walled old town on its headland, its bastioned ramparts ringed by the sea",
    width: 1800,
    height: 1200,
    focal: "50% 55%",
    blurDataURL: "data:image/webp;base64,UklGRlIAAABXRUJQVlA4IEYAAADQAQCdASoQAAsAA4BaJaACdAEUorKqAAD6n1OMXirTx3eVl7pwVWvNIQ6BuqjMC2HyNFeDBLUD4LFAvq9X638usIAHCAAA",
    depicts: "Galle Fort",
    provenance: {
      kind: "stock",
      source: "Unsplash — Sarmat Batagov",
      url: "https://unsplash.com/photos/j5X4k3SLMo8",
      license: "Unsplash License",
      verifiedLocation: true,
    },
  },

  /* — Owner's original photography ————————————————————————————
   *
   * Drone and camera work supplied by the site owner from his own archive
   * (WhatsApp-forwarded, so EXIF and GPS were stripped in transit — absence of
   * metadata is a property of the transport, not a gap in provenance).
   *
   * `kind: "original"` is verified by definition under MediaProvenance: the
   * photographer knows where he was standing. The owner's mapping of frame to
   * place is quoted verbatim above each entry, which is the same standard that
   * settled the Yala leopard.
   *
   * Resampled to 1600px on the long edge and re-encoded at JPEG q82. No crop,
   * no colour grading, no retouching — the photographs are unaltered.
   */

  /** Owner's location mapping, verbatim: "Arugam Bay: 49, 50, 51, 13, 06, 07, 09, 48, 47" — this is frame 49. */
  arugamBay: {
    src: "/photography/arugam-bay.jpg",
    alt: "The sweep of Arugam Bay from the air at dusk",
    width: 1600,
    height: 899,
    focal: "50% 50%",
    depicts: "Arugam Bay, East Coast",
    provenance: { kind: "original", verifiedLocation: true },
  },

  /** Owner's location mapping, verbatim: "elephant rock: 53, 55" — this is frame 55. */
  elephantRock: {
    src: "/photography/elephant-rock.jpg",
    alt: "A granite headland rising from the sand where the surf meets it",
    width: 1600,
    height: 898,
    focal: "50% 50%",
    depicts: "Elephant Rock, near Arugam Bay",
    provenance: { kind: "original", verifiedLocation: true },
  },

  /**
   * Owner's location mapping, verbatim: "whisky point : 13, 14" — this is
   * frame 14. Frame 13 was listed under BOTH "Arugam Bay" and "whisky point"
   * and is therefore NOT registered pending a single answer.
   */
  whiskyPoint: {
    src: "/photography/whisky-point-lineup.jpg",
    alt: "Surfers waiting in the line-up beyond the break",
    width: 1600,
    height: 899,
    focal: "50% 50%",
    depicts: "Whisky Point, near Arugam Bay",
    provenance: { kind: "original", verifiedLocation: true },
  },

  /** Owner's location mapping, verbatim: "Pottuvil Lagoon: 12, 01, 04, 15, 16, 20, 35, 36, 38, 39, 44, 45, 42" — this is frame 42. */
  pottuvilLagoon: {
    src: "/photography/pottuvil-lagoon.jpg",
    alt: "A mangrove-fringed lagoon meeting the sea",
    width: 1600,
    height: 899,
    focal: "50% 50%",
    depicts: "Pottuvil Lagoon, East Coast",
    provenance: { kind: "original", verifiedLocation: true },
  },

  /**
   * Owner's mapping lists frames 26 and 18 under "General use". They are the
   * owner's originals and so `kind: "original"`, but they carry NO `depicts`:
   * general use was authorised, a specific place was not. They must never be
   * captioned with one.
   */
  lagoonCrocodile: {
    src: "/photography/lagoon-crocodile.jpg",
    alt: "A crocodile on a lagoon bank",
    width: 1600,
    height: 900,
    focal: "50% 50%",
    provenance: { kind: "original", verifiedLocation: true },
  },
  lagoonMangroveBoat: {
    src: "/photography/lagoon-mangrove-boat.jpg",
    alt: "Travellers in a small boat beneath a mangrove canopy",
    width: 1600,
    height: 1066,
    focal: "50% 50%",
    provenance: { kind: "original", verifiedLocation: true },
  },

  /** Owner's mapping: frame 50, "Arugam Bay". Ground-level counterpart to the aerial above. */
  arugamBayEvening: {
    src: "/photography/arugam-bay-beach-evening.jpg",
    alt: "A palm-backed beach at golden hour",
    width: 1600,
    height: 899,
    focal: "50% 50%",
    depicts: "Arugam Bay, East Coast",
    provenance: { kind: "original", verifiedLocation: true },
  },

  /**
   * Frame 53. The owner was asked directly whether this was Elephant Rock or
   * another part of the coast — it reads as a river-mouth sandbar rather than
   * the headland in frame 55 — and confirmed: "Elephant Rock".
   */
  elephantRockSandbar: {
    src: "/photography/elephant-rock-sandbar.jpg",
    alt: "A sandbar where a river meets the sea",
    width: 1600,
    height: 898,
    focal: "50% 50%",
    depicts: "Elephant Rock, near Arugam Bay",
    provenance: { kind: "original", verifiedLocation: true },
  },

  /**
   * Frame 20. Listed under both "Pottuvil Lagoon" and "General use"; the owner
   * resolved it as "20 is Pottuvil, 36 is general", so this one carries the
   * location claim and frame 36 below does not.
   */
  pottuvilPaddleboards: {
    src: "/photography/pottuvil-lagoon-paddleboards.jpg",
    alt: "Paddleboarders crossing a mangrove lagoon, seen from above",
    width: 1600,
    height: 899,
    focal: "50% 50%",
    depicts: "Pottuvil Lagoon, East Coast",
    provenance: { kind: "original", verifiedLocation: true },
  },

  /*
    No `depicts` on the three below — deliberately.

    Frame 13 was listed under both "Arugam Bay" and "whisky point"; asked to
    choose, the owner answered "General use only, no location". Frame 36 was
    resolved the same way. Frame 35 was only ever authorised for general use.
    All three are the owner's originals, so `kind: "original"`, but none may be
    captioned with a place.
  */
  surfRightHander: {
    src: "/photography/surf-right-hander.jpg",
    alt: "A surfer riding a clean right-hand wave",
    width: 1600,
    height: 1066,
    focal: "50% 50%",
    provenance: { kind: "original", verifiedLocation: true },
  },
  lagoonHeronSunset: {
    src: "/photography/lagoon-heron-sunset.jpg",
    alt: "A heron standing in shallow water at sunset",
    width: 1600,
    height: 1066,
    focal: "50% 50%",
    provenance: { kind: "original", verifiedLocation: true },
  },
  lagoonElephant: {
    src: "/photography/lagoon-elephant.jpg",
    alt: "An elephant at the water's edge, framed by mangroves",
    width: 1600,
    height: 1066,
    focal: "50% 50%",
    provenance: { kind: "original", verifiedLocation: true },
  },

  /** Unsplash photograph by Rohit Varma (Dec 2026 swap). The source page is geotagged "Yala National Park Sri Lanka, Kataragama" and tagged Yala National Park. */
  yalaLeopard: {
    src: "/images/destinations/yala-leopard-track.webp",
    alt: "A leopard stepping out of the scrub onto a sandy safari track in Yala National Park",
    width: 1800,
    height: 1013,
    focal: "40% 55%",
    blurDataURL: "data:image/webp;base64,UklGRkwAAABXRUJQVlA4IEAAAADQAQCdASoQAAkAA4BaJZgCdAD1YacfEAD+zVezPBRBNgI43VUjMU0JWh8De2oyz1Cq6atTnVVPNnjt06wOgAAA",
    depicts: "Yala National Park",
    provenance: {
      kind: "stock",
      source: "Unsplash — Rohit Varma",
      url: "https://unsplash.com/photos/1abfbakHeno",
      license: "Unsplash License",
      verifiedLocation: true,
    },
  },

  /** Our own Coconut Tree Hill frame (Dec 2026); replaced an Unsplash photograph. */
  mirissaCoconutHill: {
    src: "/images/packages/mirissa-coconut-tree-hill-palms.webp",
    alt: "A traveller seen from behind on the red earth of Coconut Tree Hill, Mirissa, looking out over palms to the sea",
    width: 1440,
    height: 1080,
    focal: "50% 60%",
    blurDataURL: "data:image/webp;base64,UklGRlgAAABXRUJQVlA4IEwAAADQAQCdASoQAAwAA4BaJbACdADLtgLoMAD928G0tzV8Ibz2JQXR4H8VXQMCBsrLciCGAsZVxvLb4rZz+dUcv0rzSXT8bxMAgYDeAAAA",
    depicts: "Coconut Tree Hill, Mirissa",
    provenance: {
      kind: "original",
      photographer: "Island Routes Sri Lanka",
      verifiedLocation: true,
    },
  },

  /**
   * Identified by the Lotus Tower — Colombo's one unmistakable landmark, and
   * the only structure of its kind on the island. The railway yard and the
   * high-rise skyline behind it corroborate the city.
   */
  colomboLotusTower: {
    src: "/photography/colombo-lotus-tower.jpg",
    alt: "The Lotus Tower above Colombo's railway lines at sunset",
    width: 1600,
    height: 2400,
    focal: "50% 35%",
    depicts: "Lotus Tower, Colombo",
    provenance: {
      kind: "stock",
      source: "Unsplash",
      url: "https://unsplash.com/photos/KtDXt7DyfVM",
      license: "Unsplash License",
      verifiedLocation: true,
    },
  },

  /** Our own misty hill-country train curve (Dec 2026); replaced an Unsplash photograph of a traveller at a train door. */
  highlandTrainDoor: {
    src: "/images/packages/hill-country-train-mist-curve.webp",
    alt: "A blue hill-country train curving through misty eucalyptus forest, seen from an open carriage door",
    width: 1440,
    height: 1080,
    focal: "40% 50%",
    blurDataURL: "data:image/webp;base64,UklGRl4AAABXRUJQVlA4IFIAAAAQAgCdASoQAAwAA4BaJaAC7AEfN2PnjryAAPzqohk+NEKhX6fjfXg7FolDGH+eBVificblhlfA82/p+qTfZWNQTkbG8mT8YYZJqyZ5glM+IAAA",
    depicts: "Hill-country railway",
    provenance: {
      kind: "original",
      photographer: "Island Routes Sri Lanka",
      verifiedLocation: true,
    },
  },
} satisfies Record<string, MediaAsset>;

export type MediaKey = keyof typeof media;

/** The graded WebP photography in /public/images. See lib/media/site-photos.ts. */
export const sitePhotos = buildSitePhotos(media);

/* ------------------------- Production placeholder guard --------------------- */
/**
 * A development placeholder must never reach a visitor. Rather than trusting
 * anyone to remember, this fails the production build at module load.
 */
const placeholders = Object.entries(media).filter(([, a]) =>
  isPlaceholder(a as MediaAsset)
);

if (process.env.NODE_ENV === "production" && placeholders.length > 0) {
  throw new Error(
    `[media] ${placeholders.length} placeholder asset(s) present in a production build: ` +
      `${placeholders.map(([k]) => k).join(", ")}. ` +
      `Replace them with verified assets, or remove them before shipping.`
  );
}

/* ------------------------------ Legacy bridge ------------------------------- */
/*
  `legacyImg` — the flat URL map that preserved the shape of the original `img`
  export — has been removed. It existed to keep nineteen importers compiling
  while pages migrated to the typed registry one phase at a time, and its own
  note said it would go when the last importer did. That has now happened: the
  final seven call sites (five page headers and the two /about story images)
  read from `media` and `commonsPlaces` directly.

  Because the map flattened assets to bare URL strings, it also stripped the
  provenance the verification gate depends on — which is what `bySrc` below was
  built to undo. Every remaining consumer passes whole `MediaAsset` objects, so
  that round trip is one fewer place for an image to lose its papers.
*/

/**
 * Neutral branded social card — 1200×630, wordmark over an abstract contour
 * field. Deliberately depicts no place and contains no photography, so it can
 * stand in for any page without implying anything about a destination.
 */
/*
  The logo share card: the full Island Routes lockup on white, 1200x630, with
  the whole lockup inside the centre 630px square so WhatsApp's square
  thumbnail crop cannot cut it. A new filename rather than overwriting
  og-default.png, because WhatsApp and Facebook cache previews by image URL.
*/
export const OG_FALLBACK = "/og-image.png?v=2";

/** Crops to the 1200×630 ratio social platforms expect. */
export function toOgImage(src: string): string {
  // Previously fell back to the hero train photo, which meant a destination
  // with no image shared a picture of a train captioned with its own name.
  // An empty source now resolves to the neutral brand card instead.
  if (!src) return OG_FALLBACK;
  if (!src.includes("images.unsplash.com")) return src;
  const [base] = src.split("?");
  return `${base}?auto=format&fit=crop&w=1200&h=630&q=80`;
}

/**
 * The social image for a page that names a specific place.
 *
 * Metadata is generated outside the render tree, so it never passed through
 * <Img> and the verification guard did not apply to it — a page could refuse to
 * *display* an unverified photograph while still *sharing* it. This closes that
 * path using the same `isLocationVerified` predicate, so there is still exactly
 * one definition of "verified" in the codebase.
 */
export function toVerifiedOgImage(asset: MediaAsset | null | undefined): string {
  return isLocationVerified(asset) && asset ? toOgImage(asset.src) : OG_FALLBACK;
}

/**
 * Default social sharing image for the whole site.
 *
 * Was `toOgImage(legacyImg.heroTrain)` — so every page without its own social
 * image was shared as a hotlinked Unsplash photograph of limestone karst and
 * long-tail boats, which is not Sri Lanka and never was. It was also declared
 * to Open Graph as 1200×630 in app/layout.tsx while actually being a 2200px
 * landscape crop.
 *
 * The neutral brand card is genuinely 1200×630 and claims no place, so it is
 * honest at any size and for any page. Pages that *can* name their subject
 * already override this with `toVerifiedOgImage`.
 */
export const ogDefault = OG_FALLBACK;

/**
 * Reverse index: image URL → the registry entry it belongs to.
 *
 * Built once at module load. Exists because the CMS stores images as bare URL
 * strings, which drops the provenance the verification gate depends on. This is
 * how a flattened URL finds its way home. It disappears if Supabase ever stores
 * a registry key instead of a URL.
 */
/*
  The Commons collections are folded in alongside `media`.

  They were the missing half of this index. Once seed content started pointing
  at /commons/*.jpg — the Nuwara Eliya destination card, the gallery, the
  legacy tour catalogue — those URLs arrived here as strangers: `bySrc` knew
  nothing about them, so `destinationAsset` fell through to `fromCmsUrl`, which
  correctly reports an unknown URL as unverified, and the gate hid a photograph
  whose provenance was fully recorded two files away.

  Registering them is what makes "self-host it and record its licence" the
  single act that clears the gate. `media` is listed last so the owner's own
  photography wins any src collision, which is the right precedence — though in
  practice the two use different directories and cannot collide.

  Safe from cycles: lib/media/commons.ts imports only from ./types.
*/
const bySrc: ReadonlyMap<string, MediaAsset> = new Map(
  [
    ...Object.values(commonsPlaces),
    ...Object.values(commonsSubjects),
    ...Object.values(fleetPhotos),
    ...Object.values(sitePhotos),
    ...Object.values(media),
  ].map((a) => [a.src, a as MediaAsset])
);

/**
 * A destination's image as a MediaAsset.
 *
 * Destination images arrive as bare URL strings — from the seed content or from
 * Supabase — and are rendered beside a place name, which makes them location
 * claims. This wraps them so they carry `depicts` and, crucially, an honest
 * `verifiedLocation: false` until a human confirms otherwise. Consumers gate on
 * it via <Img requireVerifiedLocation>.
 *
 * Deliberately thin: it delegates to fromCmsUrl rather than restating the
 * provenance rules, so there is exactly one place where an asset can be
 * declared verified.
 */
/**
 * The registry entry for a given src, if there is one.
 *
 * Exists so callers that only have a URL — CMS fields, the hero slide list —
 * can recover the asset's real provenance, alt text and focal point instead of
 * inventing them. Returns null for anything not in the registry, which is the
 * honest answer: an unregistered path is an unverified image, and typing it
 * into the admin must not change that.
 */
export function assetBySrc(src: string): MediaAsset | null {
  return bySrc.get(src.trim()) ?? null;
}

export function destinationAsset(d: {
  name: string;
  region?: string;
  image: string;
}): MediaAsset | null {
  const base = fromCmsUrl(d.image, d.name, {
    depicts: d.region ? `${d.name}, ${d.region}` : d.name,
  });
  if (!base) return null;

  /*
    Recover the real provenance where we can.

    Destination records store `image` as a bare URL string, so by the time it
    reaches here the MediaAsset it came from — and its verification status —
    has been flattened away. Rebuilding blindly through fromCmsUrl stamped
    every destination `kind: "cms", verifiedLocation: false`, which silently
    overrode the registry and left every destination photograph blocked by the
    gate no matter what the registry said.

    Looking the URL back up restores the link. Only provenance is inherited:
    alt, depicts and focal keep their existing per-destination behaviour.

    A URL with no registry entry — a genuine CMS upload — is left exactly as it
    was: cms, unverified. Nothing is globally forced true.
  */
  const known = bySrc.get(d.image);
  if (known) return { ...base, provenance: known.provenance };
  /*
    A photo the owner uploaded through Admin → Images for this destination is
    the owner vouching that it shows the place: they chose it, for that row,
    behind an admin login. That is the same human check the registry records,
    so it passes the gate. A pasted URL from anywhere else still does not.
  */
  if (isAdminUpload(d.image)) {
    return { ...base, provenance: { kind: "cms", verifiedLocation: true } };
  }
  return base;
}

/** Build a MediaAsset from a bare CMS URL, so components stay contract-pure. */
export function fromCmsUrl(
  src: string,
  alt: string,
  opts: { depicts?: string; verifiedLocation?: boolean; focal?: MediaAsset["focal"] } = {}
): MediaAsset | null {
  if (!src) return null;
  return {
    src,
    alt,
    focal: opts.focal,
    depicts: opts.depicts,
    provenance: { kind: "cms", verifiedLocation: opts.verifiedLocation ?? false },
  };
}

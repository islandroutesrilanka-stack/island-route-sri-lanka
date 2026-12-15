"use client";

/**
 * "Explore Sri Lanka" — the interactive region map (homepage §02).
 *
 * Two deliberate decisions:
 *
 * 1. No mapping library and no tile requests. An inline SVG silhouette plus
 *    positioned anchors costs a few KB against ~150KB and a stream of network
 *    calls for Leaflet or Mapbox. On a homepage hero-adjacent section that
 *    trade is not close.
 *
 * 2. The SVG is decorative and aria-hidden. Every marker is a real anchor
 *    element overlaid on top — so it is keyboard-navigable, screen-reader
 *    legible and works with JavaScript disabled, and the region list beneath is
 *    always present rather than being a fallback nobody maintains. Nothing here
 *    is available only by pointing at a shape.
 *
 * 3. Two layers, drawn as different kinds of mark. Regions are filled and
 *    warm; destinations are hollow and cool, and smaller. Every marker has a
 *    44px target, and a touch tap goes to the nearest marker centre rather
 *    than the topmost target, so close pins like Galle and Mirissa never
 *    steal each other's taps.
 *
 * 4. On a phone a tap previews. Region pills, pins and place chips fill the
 *    preview card under the map, and its button goes there. With a mouse,
 *    hover previews and a click goes, as before.
 *
 * The coastline is real geometry, not a drawn approximation — see the note on
 * ISLAND_PATH below. It is still presented as an index to the regions rather
 * than as a navigational map: there are no borders, roads, scale or labels.
 */

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, MapPin } from "lucide-react";
import { regions } from "@/lib/regions";
import { placeSlug, placesForRegion, regionPlaces } from "@/lib/region-places";

/**
 * What the map needs of a destination. Structural rather than an import of
 * `Destination` so the caller can hand over whatever its own fetch returns —
 * today that is `getDestinations()`, which reads the CMS table and falls back
 * to the seed file.
 */
export type MapDestination = {
  slug: string;
  name: string;
  /** Region *display name*, which is how lib/destinations records it. */
  region: string;
  headline: string;
  bestFor: string[];
};

/**
 * Coastline derived from Natural Earth 1:10m Admin 0 Countries (public domain),
 * via the `world-atlas` TopoJSON build. Projected with d3-geo's Mercator fitted
 * to the viewBox below, then Douglas–Peucker simplified to 204 points on the
 * mainland — about 1.3px of tolerance at the size this renders, so the loss is
 * sub-pixel while the file stays ~3KB.
 *
 * That derivation was a one-off. d3-geo, topojson-client and world-atlas were
 * used to produce these strings and are deliberately NOT project dependencies:
 * the coastline of Sri Lanka is not going to change, so shipping a projection
 * library to redraw it on every page load would be absurd.
 *
 * Four landmasses, in order: mainland, Mannar, Delft, the Jaffna islands. The
 * Batticaloa lagoon barrier is in the source data but omitted — at this size it
 * reads as a scratch alongside the coast rather than as an island.
 *
 * The viewBox is 100 × 176 because that is the island's true Mercator bounding
 * box (1 : 1.764). The container aspect below must keep matching it, otherwise
 * `preserveAspectRatio` letterboxes the SVG inside the box and the hotspot
 * percentages — which are percentages of the *container* — stop lining up.
 */
const MAINLAND =
  "M99.24 123.51L99.56 128.6L97.15 138.24L94.91 142.79L94.74 145.22" +
  "L89.12 153.26L84.46 155.99L76.27 162.51L69.2 165.32L69.2 164.63" +
  "L68.4 164.48L67.91 165.85L65.18 167.21L51.53 171L47.35 174.48L44.78 174.48" +
  "L41.89 176L39.48 175.09L36.26 175.24L35.3 173.88L33.85 174.41L30.64 173.88" +
  "L24.86 171.07L24.53 171.45L19.71 166.68L16.82 160.62L16.02 156.37" +
  "L13.93 151.67L14.41 151.14L14.09 148.56L9.27 136.34L8.63 132.62" +
  "L9.27 127.16L7.18 119.56L7.5 118.42L8.63 122.15L9.27 120.17L8.95 119.03" +
  "L7.67 118.2L5.58 100.57L6.22 100.57L6.7 97.98L1.88 78.2L2.36 76.22" +
  "L1.88 72.8L3.33 71.43L5.58 66.86L4.13 69.98L5.58 70.97L4.13 73.4" +
  "L3.33 77.67L3.33 79.04L4.45 80.18L3.49 82.08L4.93 83.07L7.02 83.3" +
  "L7.99 82.54L6.22 79.34L7.67 76.53L6.7 72.34L7.67 70.66L9.75 58.4" +
  "L11.84 56.49L13.29 49.25L12.16 46.51L12.32 42.77L11.68 40.33L17.63 36.36" +
  "L20.2 28.81L20.68 23.69L18.43 22.47L17.79 19.87L21.8 18.12L22.77 16.66" +
  "L24.21 16.13L22.61 13.99L17.79 10.55L26.62 13.84L27.91 15.21L27.27 16.43" +
  "L28.23 17.05L34.5 14.91L42.85 17.35L36.26 13.61L34.66 14.14L31.93 13.53" +
  "L27.43 9.94L23.73 8.18L23.25 8.18L23.25 9.33L24.37 10.47L23.73 11.09" +
  "L20.68 8.79L19.71 8.41L21.48 10.25L20.36 10.02L13.61 6.5L11.36 2.75" +
  "L14.09 0.69L20.84 0.46L21.32 2.37L23.57 3.36L25.18 3.29L30.64 9.1" +
  "L35.3 11.47L29.68 7.11L26.46 3.36L21.64 1.38L21.48 0.69L22.45 0.31" +
  "L26.46 0.15L33.69 9.63L48.8 21.32L51.04 24.23L48.63 23.46L48.47 23.92" +
  "L50.88 26.21L51.85 26.75L51.2 25.6L52.17 25.29L54.9 30.94L52.97 30.49" +
  "L52.65 31.1L54.42 31.86L54.58 32.85L55.54 32.24L56.35 34.76L58.27 36.74" +
  "L57.63 37.51L56.51 36.29L54.58 35.68L56.67 37.89L57.15 39.11L56.35 40.1" +
  "L57.79 40.56L59.08 38.42L62.13 42.85L64.22 44.22L65.18 46.58L66.79 47.57" +
  "L67.91 51.16L68.24 50.55L68.88 50.85L70.48 53.29L70.48 54.13L69.2 55.12" +
  "L70.16 54.82L71.29 58.02L70.16 58.25L70.32 57.48L69.52 56.8L69.52 59.77" +
  "L67.11 58.55L65.99 60.08L67.75 59.16L69.52 61.37L72.57 61.6L73.38 61.14" +
  "L72.89 60.08L74.5 59.39L76.43 60.91L77.39 66.25L75.79 64.42L75.95 66.32" +
  "L77.88 67.39L80.12 76.91L79.32 78.05L78.04 74.01L77.71 76.53L79.48 78.43" +
  "L80.29 78.43L80.77 77.44L83.34 82.69L83.98 82.08L84.14 83.3L85.11 82.69" +
  "L85.11 84.52L86.71 86.42L85.75 87.64L86.23 89.16L87.19 90.22L88.48 90.07" +
  "L91.85 94.79L91.85 95.62L90.89 95.93L88.8 93.72L87.52 93.49L86.71 95.02" +
  "L89.44 95.09L91.85 98.44L91.85 99.65L92.01 98.74L93.78 100.03L94.58 102.09" +
  "L94.58 104.14L93.94 104.97L94.91 106.42L94.42 107.1L95.55 106.72" +
  "L95.87 109.23L96.67 106.27L97.32 106.72L99.4 112.95L99.24 123.51Z";

const MANNAR =
  "M2.68 34.15L2.2 33.92L2.04 33.46L2.04 33.08L2.68 32.85L4.77 32.85" +
  "L6.54 33.31L8.47 34.07L10.24 35.14L11.68 36.59L11.04 36.44L9.75 35.83" +
  "L8.95 35.68L11.04 38.04L11.36 38.73L10.4 38.57L9.59 38.04L8.79 37.2" +
  "L8.31 36.97L6.54 35.29L4.77 34.53L3.65 34.23L2.68 34.15Z";

const DELFT =
  "M3.49 14.91L3.17 15.29L2.68 15.59L1.56 15.67L0.6 15.29L0.11 14.75" +
  "L0.11 12.92L0.27 12.46L0.6 12.46L1.08 13.38L1.72 13.61L2.68 13.68" +
  "L3.01 13.84L3.49 14.91Z";

const JAFFNA_ISLANDS =
  "M10.88 9.63L10.08 9.1L9.43 8.1L8.31 5.89L8.79 5.12L8.95 4.13L9.27 3.36" +
  "L10.24 3.14L10.72 3.29L10.72 3.67L10.56 4.21L10.56 6.04L10.72 6.42" +
  "L11.36 6.88L12.16 6.81L12.32 6.96L12.32 7.65L12.48 7.95L14.25 8.87" +
  "L14.41 9.33L14.09 9.63L13.61 9.63L12.16 9.1L11.36 9.56L10.88 9.63Z";

const ISLAND_PATH = MAINLAND + MANNAR + DELFT + JAFFNA_ISLANDS;

/**
 * Both marker tables are projected through the same Mercator as the coastline
 * and expressed as % of the container. Every point was checked against the
 * simplified mainland polygon by point-in-polygon, not by eye — with a 0.5
 * viewBox-unit tolerance for the coastal ones, because a coastline simplified
 * at ~1.3px cannot adjudicate whether a beach town is on the beach. Tangalle
 * and Mirissa both fall 0.02–0.03 units outside it, which at the widest render
 * is a twentieth of a pixel.
 *
 * ---------------------------------------------------------------------------
 * Why the region anchors moved.
 *
 * Each one used to be a named town: cultural-triangle *was* Sigiriya,
 * hill-country *was* Nuwara Eliya, west-coast *was* Colombo, south-coast *was*
 * Galle. That was harmless while regions were the only layer. The moment
 * destinations went on the same map, four region dots and four destination
 * pins were coincident to 0.0px — the same coordinates twice, because they
 * were the same coordinates.
 *
 * So the anchors became what they always denoted: an area, not a place. Each
 * is now a real landmark elsewhere in its region, chosen for separation rather
 * than for fame, and each is at least 21px from the nearest destination pin on
 * a 128px phone map. The two closest markers anywhere on the map are now
 * Galle–Mirissa and Ella–Nuwara Eliya, which is simply where those towns are.
 */
const HOTSPOTS: Record<string, { x: number; y: number }> = {
  north: { x: 16.6, y: 4.3 }, //             Jaffna
  "cultural-triangle": { x: 33.5, y: 39 }, // Anuradhapura
  "east-coast": { x: 91, y: 54.4 }, //        Batticaloa
  "hill-country": { x: 37.7, y: 77.4 }, //    Adam's Peak
  "west-coast": { x: 8.1, y: 67.2 }, //       Negombo
  "wild-south": { x: 54.9, y: 86.1 }, //      Udawalawe
  "south-coast": { x: 51, y: 97.4 }, //       Tangalle
};

/**
 * The nine destinations that have a position. Keyed by slug, so a tenth added
 * through the CMS simply has no pin until someone projects it — it still
 * reaches the detail panel, the region's place list and its own page. A pin is
 * a claim about where a thing is; guessing one would be a lie on a map.
 */
const DESTINATION_PINS: Record<string, { x: number; y: number }> = {
  sigiriya: { x: 49.4, y: 48.1 },
  kandy: { x: 43.7, y: 65.1 },
  ella: { x: 62.2, y: 75.9 },
  "nuwara-eliya": { x: 50.7, y: 73.8 },
  yala: { x: 82.5, y: 88.5 },
  galle: { x: 25.3, y: 96.7 },
  mirissa: { x: 35.9, y: 99.3 },
  "arugam-bay": { x: 97.3, y: 76.6 },
  colombo: { x: 9.3, y: 74.4 },
};

/**
 * What is selected: a region, or one of the 31 places named in lib/regions.
 * A destination pin selects the place of the same name, so a pin, its chip in
 * the preview card and its region pill all light up together.
 */
type Selection =
  | { kind: "region"; slug: string }
  | { kind: "place"; region: string; name: string };

const selKey = (s: Selection) =>
  s.kind === "region" ? `r:${s.slug}` : `p:${s.name.toLowerCase()}`;

/**
 * Scenic routes, in viewBox units: the pin percentages with y × 1.76. They
 * are the roads we drive most, drawn as soft curves between the hubs:
 * Colombo, Kandy and Sigiriya; Kandy into the hills, Nuwara Eliya to Ella and
 * on to Arugam Bay; Ella down to Yala, then west along the south coast through
 * Mirissa and Galle and back up to Colombo. Every control point was checked to
 * keep its curve on the land.
 */
const ROUTES =
  "M9.3 130.9Q24 118 43.7 114.6Q50 100 49.4 84.7" +
  "M43.7 114.6Q49 122 50.7 129.9Q56 133 62.2 133.6Q80 131 97.3 134.8" +
  "M62.2 133.6Q70 150 82.5 155.8Q62 166 35.9 174.8Q30 173.5 25.3 170.2Q17 152 9.3 130.9";

/** The first sentence of a place note: the one-line highlight on the card. */
const firstSentence = (s: string) => (s.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? s).trim();

type Marker = {
  key: string;
  x: number;
  y: number;
  sel: Selection;
  href: string;
  scroll: boolean;
};

export default function IslandMap({
  basePath = "/destinations",
  hash = "",
  destinations = [],
}: {
  /**
   * Where a region click goes. Defaults to /destinations; /tours passes its
   * own path to reuse the same coastline, hotspots and accessibility model
   * rather than cloning the component.
   */
  basePath?: string;
  /**
   * Fragment appended after the query, e.g. "#regions", for callers whose
   * target page has that anchor. Empty by default.
   */
  hash?: string;
  /**
   * The destination layer. Anything here with an entry in DESTINATION_PINS is
   * drawn; a place whose name matches one links to its guide.
   */
  destinations?: MapDestination[];
} = {}) {
  const router = useRouter();
  const uid = useId().replace(/:/g, "");
  const mapRef = useRef<HTMLDivElement>(null);
  const pillsRef = useRef<HTMLDivElement>(null);

  const [active, setActive] = useState<Selection>({
    kind: "region",
    slug: regions[0].slug,
  });

  /*
    Touch devices preview first. On a phone a tap on a pin, a chip or a region
    pill shows the place in the preview card; the card's button (or a second
    tap on the same pin or chip) goes there. With a mouse, hover previews and a
    click goes, as it always has. Without JavaScript every marker is a plain
    link.
  */
  /* Read from the pointer that made the tap, not from a media query: a laptop
     with a touchscreen reports (hover: hover) yet is tapped with a finger. A
     tap's pointerdown arrives before its mouseenter, focus and click. */
  const pointer = useRef<string>("mouse");
  const onPointerDownCapture = (e: React.PointerEvent) => {
    pointer.current = e.pointerType;
  };
  const isTap = (e: React.MouseEvent) => e.detail !== 0 && pointer.current !== "mouse";

  useEffect(() => {
    // Open on the region the URL already filters by, if any.
    const r = new URLSearchParams(window.location.search).get("region");
    if (r && regions.some((x) => x.slug === r)) setActive({ kind: "region", slug: r });
  }, []);

  const regionSlug = active.kind === "region" ? active.slug : active.region;
  const region = regions.find((r) => r.slug === regionSlug) ?? regions[0];
  const regionIndex = regions.findIndex((r) => r.slug === region.slug);
  const places = placesForRegion(region);

  /* Place name -> destination, keyed lowercase: the names are CMS-editable on
     one side and hand-written in lib/regions on the other. */
  const byName = new Map(destinations.map((d) => [d.name.toLowerCase(), d]));

  const regionHref = (slug: string) => `${basePath}?region=${slug}${hash}`;
  const destinationHref = (slug: string) => `/destinations/${slug}`;
  /* A place with no guide of its own goes to its card in the region explorer
     on /destinations, which reads ?region= and #place-… to open and highlight
     it. */
  const placeHref = (regionSlug: string, name: string) => {
    const d = byName.get(name.toLowerCase());
    return d
      ? destinationHref(d.slug)
      : `/destinations?region=${regionSlug}#place-${placeSlug(name)}`;
  };

  /*
    The scroll jump. A region click is a query-string change on the page you
    are already on, and next/link resets scroll to the top by default. So it
    holds scroll when the link stays on this page and no fragment was asked
    for. Destination links go to another page and keep the default.
  */
  const pathname = usePathname();
  const holdScroll = pathname === basePath && !hash;

  const isSelected = (s: Selection) => selKey(s) === selKey(active);
  const select = (s: Selection) => setActive(s);
  const preview = (s: Selection) => {
    if (pointer.current === "mouse") select(s);
  };

  const placeName = active.kind === "place" ? active.name : null;
  const placeGuide = placeName ? byName.get(placeName.toLowerCase()) : undefined;
  const highlight = placeName
    ? placeGuide?.headline ||
      firstSentence(regionPlaces[placeName]?.note ?? "") ||
      region.character
    : region.character;

  const markers: Marker[] = [
    ...destinations.flatMap((d) => {
      const pos = DESTINATION_PINS[d.slug];
      /* Placed by the region whose place list names it (lib/regions), not by
         its CMS region label: the live labels are editorial ("Hill Capital",
         "Deep South") and are shown on cards and in page titles, so they need
         not match a map region's name. The label is the fallback. */
      const lower = d.name.toLowerCase();
      const r =
        regions.find((x) => x.places.some((p) => p.toLowerCase() === lower)) ??
        regions.find((x) => x.name === d.region);
      if (!pos || !r) return [];
      return [
        {
          key: `d-${d.slug}`,
          ...pos,
          sel: { kind: "place", region: r.slug, name: d.name } as Selection,
          href: destinationHref(d.slug),
          scroll: true,
        },
      ];
    }),
    ...regions.flatMap((r) => {
      const pos = HOTSPOTS[r.slug];
      if (!pos) return [];
      return [
        {
          key: `r-${r.slug}`,
          ...pos,
          sel: { kind: "region", slug: r.slug } as Selection,
          href: regionHref(r.slug),
          scroll: !holdScroll,
        },
      ];
    }),
  ];

  /*
    A tap goes to the nearest marker, not the topmost one. Every marker has a
    44px target, and on a phone the targets for Galle and Mirissa, or Ella and
    Nuwara Eliya, overlap. Rather than let paint order decide, a touch tap is
    resolved to whichever marker centre is closest to the finger, so a tap
    always lands on the place it was aimed at.
  */
  const onMarkerClick = (e: React.MouseEvent, m: Marker) => {
    if (!isTap(e)) return; // mouse or keyboard: just follow the link
    e.preventDefault();
    let target = m;
    const box = mapRef.current?.getBoundingClientRect();
    if (box) {
      let best = Infinity;
      for (const c of markers) {
        const dx = box.left + (c.x / 100) * box.width - e.clientX;
        const dy = box.top + (c.y / 100) * box.height - e.clientY;
        const dist = dx * dx + dy * dy;
        if (dist < best) {
          best = dist;
          target = c;
        }
      }
    }
    if (isSelected(target.sel)) router.push(target.href, { scroll: target.scroll });
    else select(target.sel);
  };

  /* Keep the selected region's pill in view, scrolling only the pill row. */
  useEffect(() => {
    const row = pillsRef.current;
    const pill = row?.querySelector<HTMLElement>(`[data-region="${region.slug}"]`);
    if (!row || !pill) return;
    row.scrollTo({
      left: pill.offsetLeft - (row.clientWidth - pill.offsetWidth) / 2,
      behavior: "smooth",
    });
  }, [region.slug]);

  const pulse = (
    <span
      aria-hidden
      className="map-pulse pointer-events-none absolute inset-0 m-auto h-6 w-6 rounded-full border border-copper-light"
    />
  );

  return (
    <div
      onPointerDownCapture={onPointerDownCapture}
      className="grid grid-cols-1 gap-y-6 lg:grid-cols-12 lg:items-center lg:gap-x-12">
      {/* ------------------ Region pills: phones and tablets ------------------
          A swipeable row in place of the tall region list. Each pill is still a
          link to the region's filter, so it works without JavaScript; on touch
          a tap previews the region instead, and the card's button applies it. */}
      <nav aria-label="Regions of Sri Lanka" className="-mx-5 min-w-0 md:-mx-8 lg:hidden">
        <div
          ref={pillsRef}
          className="no-scrollbar relative flex snap-x snap-mandatory gap-2 overflow-x-auto scroll-px-5 px-5 py-1 md:scroll-px-8 md:px-8"
        >
          {regions.map((r) => {
            const on = r.slug === region.slug;
            return (
              <Link
                key={r.slug}
                data-region={r.slug}
                href={regionHref(r.slug)}
                scroll={!holdScroll}
                aria-current={on ? "true" : undefined}
                onClick={(e) => {
                  if (isTap(e)) e.preventDefault();
                  select({ kind: "region", slug: r.slug });
                }}
                className={`flex min-h-[44px] shrink-0 snap-start items-center whitespace-nowrap border px-4 text-[11px] uppercase tracking-[0.14em] transition-colors duration-300 ${
                  on
                    ? "border-copper-light bg-copper-light text-deep"
                    : "border-sand/20 text-sand/75 hover:border-copper-light/60 hover:text-sand"
                }`}
              >
                {r.name}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* ---------------------------------- Map ---------------------------------- */}
      <div className="lg:col-span-5">
        {/* Sized by WIDTH, never by height: aspect-[100/176] derives the
            height so the box keeps the viewBox ratio and the marker
            percentages stay on the coastline (see ISLAND_PATH). */}
        <div
          ref={mapRef}
          className="relative mx-auto aspect-[100/176] w-[clamp(12rem,58vw,15rem)] lg:w-full lg:max-w-[17.5rem]"
        >
          {/* overflow-visible: the island's extremes sit on the viewBox edges,
              and the shelf strokes would be shaved along all four sides. */}
          <svg
            viewBox="0 0 100 176"
            aria-hidden="true"
            className="absolute inset-0 h-full w-full overflow-visible"
          >
            <defs>
              <linearGradient id={`${uid}-land`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#0E5E53" />
                <stop offset="1" stopColor="#07423C" />
              </linearGradient>
            </defs>
            {/* Coastal depth: the same coastline, offset and dark, so the
                island sits on the water rather than being printed on it. No
                blur filter, which would cost a raster pass on every resize. */}
            <path d={ISLAND_PATH} transform="translate(1.2 2.2)" className="fill-black/35" />
            {/* The shallow shelf: two soft strokes of the same geometry. */}
            <path
              d={ISLAND_PATH}
              fill="none"
              className="stroke-mist/[0.06]"
              strokeWidth={16}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d={ISLAND_PATH}
              fill="none"
              className="stroke-mist/[0.1]"
              strokeWidth={6}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d={ISLAND_PATH}
              fill={`url(#${uid}-land)`}
              className="stroke-copper-light/50"
              strokeWidth={1.1}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
            {/* Scenic routes: fine copper dashes drifting slowly along the
                roads. The offset period (-24) is a multiple of the dash period
                (3), so the loop has no seam. */}
            <path
              d={ROUTES}
              fill="none"
              className="map-route stroke-copper-light/60"
              strokeWidth={0.55}
              strokeDasharray="1.6 1.4"
              strokeLinecap="round"
            />
          </svg>

          {markers.map((m) => {
            const isRegion = m.sel.kind === "region";
            const on = isSelected(m.sel);
            const inRegion =
              m.sel.kind === "region" ? m.sel.slug === region.slug : m.sel.region === region.slug;
            const name = isRegion
              ? regions.find((r) => r.slug === (m.sel as { slug: string }).slug)!.name
              : (m.sel as { name: string }).name;

            let dot: string;
            if (isRegion) {
              dot = on
                ? "h-3.5 w-3.5 bg-copper-light ring-2 ring-deep"
                : inRegion
                  ? "h-3 w-3 bg-copper-light/80 ring-2 ring-deep"
                  : "h-2 w-2 bg-sand/70 ring-2 ring-deep group-hover/m:h-3 group-hover/m:w-3 group-hover/m:bg-copper-light";
            } else {
              dot = on
                ? "h-3 w-3 border-2 border-sand bg-copper-light"
                : inRegion
                  ? "h-2.5 w-2.5 border-[1.5px] border-copper-light bg-copper-light/25 group-hover/m:bg-copper-light/60"
                  : "h-[7px] w-[7px] border border-mist/75 group-hover/m:h-2.5 group-hover/m:w-2.5 group-hover/m:border-mist group-hover/m:bg-mist/40";
            }

            return (
              <Link
                key={m.key}
                href={m.href}
                scroll={m.scroll}
                onClick={(e) => onMarkerClick(e, m)}
                onMouseEnter={() => preview(m.sel)}
                onFocus={() => preview(m.sel)}
                aria-current={on ? "true" : undefined}
                title={isRegion ? `${name}: show its journeys` : `${name}: open the guide`}
                className={`group/m absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full outline-offset-0 ${
                  isRegion ? "" : "lg:h-8 lg:w-8"
                } ${on ? "z-20" : isRegion ? "z-10" : ""}`}
                style={{ left: `${m.x}%`, top: `${m.y}%` }}
              >
                <span className="sr-only">{name}</span>
                {on && pulse}
                <span
                  aria-hidden
                  className={`relative block rounded-full transition-all duration-300 ${dot}`}
                />
                {/* The name above the pin on hover or focus, desktop only:
                    on a phone the preview card names whatever was tapped. */}
                {!isRegion && (
                  <span
                    aria-hidden
                    className={`pointer-events-none absolute bottom-full left-1/2 mb-0.5 hidden -translate-x-1/2 whitespace-nowrap bg-deep/90 px-1.5 py-0.5 text-[10px] uppercase tracking-[0.12em] text-sand transition-opacity duration-200 lg:block ${
                      on ? "opacity-100" : "opacity-0 group-hover/m:opacity-100"
                    }`}
                  >
                    {name}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        {destinations.length > 0 && (
          <ul className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-1.5 text-[10px] uppercase tracking-[0.14em] text-sand/60 sm:text-[11px]">
            <li className="flex items-center gap-2">
              <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-sand/70" />
              Regions
            </li>
            <li className="flex items-center gap-2">
              <span
                aria-hidden
                className="h-[7px] w-[7px] shrink-0 rounded-full border border-mist/75"
              />
              Destinations
            </li>
            <li className="flex items-center gap-2">
              <svg aria-hidden width="18" height="4" className="shrink-0">
                <line
                  x1="1"
                  y1="2"
                  x2="17"
                  y2="2"
                  className="stroke-copper-light/70"
                  strokeWidth="1.5"
                  strokeDasharray="3 2.5"
                  strokeLinecap="round"
                />
              </svg>
              Scenic routes
            </li>
          </ul>
        )}
      </div>

      {/* ------------------------------ Preview card ------------------------------
          One card, two subjects: a region, or a place in it. Either way it runs
          badge, name, one line, the region's places as chips, and one clear
          button. The chips are the full-size route to every place, so nothing
          depends on hitting a pin. Keyed on the selection so it eases in when
          the subject changes. */}
      <div className="min-w-0 lg:col-span-4" aria-live="polite">
        <div
          key={selKey(active)}
          className="map-card-in border border-sand/10 bg-palm/50 p-5 shadow-[0_24px_48px_-28px_rgba(0,0,0,0.7)] sm:p-6"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 border border-copper-light/45 px-2 py-1 text-[10px] uppercase tracking-[0.16em] text-copper-light">
              <MapPin size={11} aria-hidden />
              {placeName ? region.name : `Region ${regionIndex + 1} of ${regions.length}`}
            </span>
            {placeName && placeGuide && (
              <span className="text-[10px] uppercase tracking-[0.16em] text-mist">
                Full guide
              </span>
            )}
          </div>
          <h3 className="h-display mt-3 text-[1.7rem] leading-tight text-sand sm:text-3xl lg:text-4xl">
            {placeName ?? region.name}
          </h3>
          <p className="mt-2 line-clamp-2 text-[15px] leading-relaxed text-sand/70 sm:text-base">
            {highlight}
          </p>

          <ul className="mt-4 flex flex-wrap gap-2">
            {places.map((p) => {
              const sel: Selection = { kind: "place", region: region.slug, name: p.name };
              const on = isSelected(sel);
              const guide = byName.has(p.name.toLowerCase());
              return (
                <li key={p.name}>
                  <Link
                    href={placeHref(region.slug, p.name)}
                    aria-current={on ? "true" : undefined}
                    title={guide ? `${p.name}: open the guide` : `${p.name}: read about it in the ${region.name} guide`}
                    onMouseEnter={() => preview(sel)}
                    onFocus={() => preview(sel)}
                    onClick={(e) => {
                      if (isTap(e) && !on) {
                        e.preventDefault();
                        select(sel);
                      }
                    }}
                    className={`inline-flex min-h-[38px] items-center gap-1.5 border px-3 text-[11px] uppercase tracking-[0.12em] transition-colors duration-300 ${
                      on
                        ? "border-copper-light bg-copper-light text-deep"
                        : "border-sand/20 text-sand/80 hover:border-copper-light/60 hover:text-sand"
                    }`}
                  >
                    {guide && (
                      <span
                        aria-hidden
                        className={`h-1.5 w-1.5 rounded-full ${on ? "bg-deep" : "bg-mist"}`}
                      />
                    )}
                    {p.name}
                  </Link>
                </li>
              );
            })}
          </ul>

          <Link
            href={placeName ? placeHref(region.slug, placeName) : regionHref(region.slug)}
            scroll={placeName ? undefined : !holdScroll}
            className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 bg-copper px-5 text-[12px] uppercase tracking-[0.16em] text-white transition-colors duration-300 hover:bg-copper-deep sm:w-auto"
          >
            {placeName ? "Explore destination" : `Explore ${region.name}`}
            <ArrowRight size={15} aria-hidden />
          </Link>
        </div>
      </div>

      {/* ------------------- Region list: desktop. Always present ------------------- */}
      <nav aria-label="Regions of Sri Lanka" className="hidden lg:col-span-3 lg:block">
        <ul className="border-b border-sand/10">
          {regions.map((r) => {
            const on = r.slug === region.slug;
            return (
              <li key={r.slug} className="border-t border-sand/10">
                <Link
                  href={regionHref(r.slug)}
                  scroll={!holdScroll}
                  aria-current={on ? "true" : undefined}
                  onMouseEnter={() => preview({ kind: "region", slug: r.slug })}
                  onFocus={() => preview({ kind: "region", slug: r.slug })}
                  className={`flex items-center justify-between border-l-2 py-3.5 pl-3 text-[13px] uppercase leading-tight tracking-[0.14em] transition-colors duration-300 ${
                    on
                      ? "border-copper-light text-copper-light"
                      : "border-transparent text-sand/65 hover:text-sand"
                  }`}
                >
                  {r.name}
                  <ArrowRight size={14} className="opacity-60" />
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { regions } from "@/lib/regions";
import { placeSlug, regionPlaces } from "@/lib/region-places";
import { ISLAND_PATH, PLACE_PINS, type Align } from "@/lib/island-geometry";
import {
  FILTER_EVENT,
  readFilter,
  writeFilter,
  type DestinationFilter,
} from "@/lib/destination-filter";

/**
 * The island map on /destinations.
 *
 * A sibling of IslandMap (homepage and /tours) built from the same coastline
 * and the same 31 projected points, but with a different job. IslandMap sends
 * people somewhere else. This one filters the page it sits on: choosing a pin
 * or a region writes `?region=…&place=…` and the region explorer below opens
 * that region's tab and rings that place's card (lib/destination-filter.ts).
 *
 * Everything is inline: an SVG the size of a paragraph and some absolutely
 * placed buttons. No map SDK, no tiles, no iframe. The box takes its height
 * from aspect-ratio before any script runs, so it cannot shift the page.
 *
 * The pins are buttons for the keyboard and for screen readers, but the mouse
 * and the finger go through one handler on the whole map that picks the
 * nearest pin. On a phone the south-coast pins sit a few pixels apart, so
 * 44px targets on each would overlap and the last one painted would win every
 * tap. Choosing by distance gives each pin the ground that is nearest to it.
 *
 * The status a tooltip shows is the honest one: READ THE GUIDE links to a
 * published guide, GUIDE IN PROGRESS links to nothing.
 */

export type DestinationMapProps = {
  /** Slugs of the destinations that have a published guide. */
  guideSlugs: string[];
  /** The id of the section the "places below" button scrolls to. */
  resultsId?: string;
};

type Pin = {
  name: string;
  slug: string;
  region: string;
  regionName: string;
  x: number;
  y: number;
  label: [number, number, Align];
  note: string;
  guide: string | null;
};

/* Projection for the graticule, fitted to the pins: Colombo (6.93N 79.85E)
   sits at 9.3/74.4, Arugam Bay (81.83E) at x 97.3, Jaffna (9.66N) at y 4.9.
   Expressed in viewBox units (100 × 176). */
const lonX = (lon: number) => 9.3 + 44.44 * (lon - 79.85);
const latY = (lat: number) => (74.4 - 25.46 * (lat - 6.93)) * 1.76;

/* With no region open, these carry names: the published guides plus the two
   northern and eastern anchors, so the island reads end to end. */
const DEFAULT_LABELS = new Set([
  "Jaffna",
  "Trincomalee",
  "Sigiriya",
  "Kandy",
  "Nuwara Eliya",
  "Ella",
  "Colombo",
  "Galle",
  "Mirissa",
  "Yala",
  "Arugam Bay",
]);

/* PLACE_PINS' offsets were laid out one region at a time. With no region open
   two of these default names meet a neighbour from another region (Ella runs
   into Arugam Bay, Nuwara Eliya into Colombo), so they sit elsewhere here. */
const DEFAULT_OFFSETS: Record<string, [number, number, Align]> = {
  Ella: [0, -12, "c"],
  "Nuwara Eliya": [-6, 16, "l"],
};

const LABEL_TRANSFORM: Record<Align, string> = {
  l: "translate(-100%, -50%)",
  r: "translate(0, -50%)",
  c: "translate(-50%, -50%)",
};

export default function DestinationMap({
  guideSlugs,
  resultsId = "regions",
}: DestinationMapProps) {
  const uid = useId();
  const boxRef = useRef<HTMLDivElement>(null);

  const pins = useMemo<Pin[]>(() => {
    const guides = new Set(guideSlugs);
    return regions.flatMap((r) =>
      r.places.flatMap((name) => {
        const at = PLACE_PINS[name];
        if (!at) return [];
        const copy = regionPlaces[name];
        const slug = copy?.destinationSlug;
        return [
          {
            name,
            slug: placeSlug(name),
            region: r.slug,
            regionName: r.name,
            ...at,
            note: copy?.note ?? "",
            guide: slug && guides.has(slug) ? slug : null,
          },
        ];
      }),
    );
  }, [guideSlugs]);

  const [region, setRegion] = useState<string | null>(null);
  const [place, setPlace] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);

  /* Arrive on whatever the URL already says. The page is static, so the
     query is read here rather than handed down from the server. A
     #place-<slug> from IslandMap's links counts as a place too. */
  useEffect(() => {
    const f = readFilter();
    if (!f.region) return;
    setRegion(f.region);
    const fromHash = window.location.hash.match(/^#place-([a-z0-9-]+)$/)?.[1];
    const p = f.place ?? fromHash ?? null;
    if (p && pins.some((x) => x.slug === p && x.region === f.region)) setPlace(p);
  }, [pins]);

  /* The explorer below can change the region too, with its own tabs. */
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<DestinationFilter>).detail;
      if (d.source === "map") return;
      setRegion(d.region);
      setPlace(d.place);
      setHover(null);
    };
    window.addEventListener(FILTER_EVENT, on);
    return () => window.removeEventListener(FILTER_EVENT, on);
  }, []);

  const choosePlace = useCallback((p: Pin) => {
    setRegion(p.region);
    setPlace(p.slug);
    setHover(null);
    writeFilter({ region: p.region, place: p.slug, source: "map" });
  }, []);

  const chooseRegion = useCallback((slug: string) => {
    setRegion(slug);
    setPlace(null);
    setHover(null);
    writeFilter({ region: slug, place: null, source: "map" });
  }, []);

  /* The nearest pin to a pointer, within reach. Reach is wider for a finger. */
  const nearest = useCallback(
    (clientX: number, clientY: number, reach: number) => {
      const box = boxRef.current?.getBoundingClientRect();
      if (!box) return null;
      let best: Pin | null = null;
      let bestD = reach;
      for (const p of pins) {
        const d = Math.hypot(
          box.left + (p.x / 100) * box.width - clientX,
          box.top + (p.y / 100) * box.height - clientY,
        );
        if (d < bestD) {
          best = p;
          bestD = d;
        }
      }
      return best;
    },
    [pins],
  );

  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const p = nearest(e.clientX, e.clientY, 26);
    setHover(p ? p.slug : null);
  };

  const onClick = (e: React.MouseEvent) => {
    /* detail 0 is a keyboard activation of a pin button; its own handler has
       it. Anything else is a mouse click or a tap somewhere on the map. */
    if (e.detail === 0) return;
    const touch = (e.nativeEvent as PointerEvent).pointerType === "touch";
    const p = nearest(e.clientX, e.clientY, touch ? 34 : 26);
    if (p) choosePlace(p);
  };

  const bySlug = useMemo(() => new Map(pins.map((p) => [p.slug, p])), [pins]);
  const shown = (hover && bySlug.get(hover)) || (place && bySlug.get(place)) || null;
  const activeRegion = regions.find((r) => r.slug === region) ?? null;
  const regionPins = activeRegion ? pins.filter((p) => p.region === activeRegion.slug) : [];
  const regionGuides = regionPins.filter((p) => p.guide).length;

  const labelled = (p: Pin) =>
    activeRegion ? p.region === activeRegion.slug : DEFAULT_LABELS.has(p.name);

  const scrollToResults = () => {
    document
      .getElementById(resultsId)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
      {/* Regions: a scrolling row of chips on a phone, a list beside the map
          from lg. Both write the same filter as the pins. */}
      <div className="min-w-0 lg:col-span-5 lg:pt-4">
        <p
          id={`${uid}-regions`}
          className="text-[11px] uppercase tracking-[0.18em] text-sand/60"
        >
          Choose a region
        </p>
        <ul
          aria-labelledby={`${uid}-regions`}
          className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:border-t lg:border-sand/10"
        >
          {regions.map((r) => {
            const on = r.slug === region;
            const rp = pins.filter((p) => p.region === r.slug);
            const g = rp.filter((p) => p.guide).length;
            return (
              <li key={r.slug} className="shrink-0 lg:border-b lg:border-sand/10">
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => chooseRegion(r.slug)}
                  className={`group flex min-h-[44px] items-center gap-3 whitespace-nowrap border px-4 text-[13px] tracking-wide transition-colors duration-base ease-luxury lg:w-full lg:justify-between lg:border-0 lg:px-0 lg:py-3.5 ${
                    on
                      ? "border-copper-light bg-copper-light/15 text-sand"
                      : "border-sand/20 text-sand/75 hover:border-sand/45 hover:text-sand"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span
                      aria-hidden
                      className={`hidden h-px transition-all duration-slow ease-luxury lg:block ${
                        on ? "w-6 bg-copper-light" : "w-3 bg-sand/30 group-hover:w-5"
                      }`}
                    />
                    <span className="lg:font-display lg:text-xl lg:font-light lg:tracking-normal">
                      {r.name}
                    </span>
                  </span>
                  <span className="hidden text-[11px] uppercase tracking-[0.14em] text-sand/55 lg:inline">
                    {rp.length} places · {g} {g === 1 ? "guide" : "guides"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <ul className="mt-8 hidden gap-6 text-[11px] uppercase tracking-[0.16em] text-sand/65 lg:flex">
          <li className="flex items-center gap-2">
            <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-copper-light ring-2 ring-sand/80" />
            Guide published
          </li>
          <li className="flex items-center gap-2">
            <span aria-hidden className="h-2.5 w-2.5 rounded-full border-[1.5px] border-sand/80" />
            Guide in progress
          </li>
        </ul>
      </div>

      <div className="min-w-0 lg:col-span-7">
        <div
          ref={boxRef}
          role="group"
          aria-label="Map of Sri Lanka. Choose a place to filter the regions below."
          onPointerMove={onPointerMove}
          onPointerLeave={() => setHover(null)}
          onClick={onClick}
          className="relative mx-auto aspect-[100/176] w-[min(100%,19rem)] cursor-crosshair touch-manipulation select-none md:w-[21rem] lg:w-[23rem]"
        >
          <svg
            viewBox="0 0 100 176"
            aria-hidden
            className="absolute inset-0 h-full w-full overflow-visible"
          >
            <defs>
              <linearGradient id={`${uid}-land`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#17564A" />
                <stop offset="1" stopColor="#0F4238" />
              </linearGradient>
            </defs>

            {/* Graticule: whole degrees, faint, labelled at the edge. */}
            <g className="stroke-sand/[0.09]" strokeWidth="0.25" strokeDasharray="0.8 1.6">
              {[6, 7, 8, 9].map((lat) => (
                <line key={lat} x1="-6" x2="106" y1={latY(lat)} y2={latY(lat)} />
              ))}
              {[80, 81].map((lon) => (
                <line key={lon} y1="-4" y2="180" x1={lonX(lon)} x2={lonX(lon)} />
              ))}
            </g>
            <g className="fill-sand/35" fontSize="2.6" letterSpacing="0.2">
              {/* 7°N reaches the east coast at Arugam Bay, so it is labelled on
                  the west, where the line meets the sea south of Colombo. */}
              {[7, 8, 9].map((lat) => (
                <text
                  key={lat}
                  x={lat === 7 ? -4 : 104}
                  y={latY(lat) - 1}
                  textAnchor={lat === 7 ? "start" : "end"}
                >
                  {lat}°N
                </text>
              ))}
              {[80, 81].map((lon) => (
                <text key={lon} x={lonX(lon) + 1} y="2">
                  {lon}°E
                </text>
              ))}
            </g>

            <path d={ISLAND_PATH} transform="translate(1 1.8)" className="fill-black/30" />
            <path
              d={ISLAND_PATH}
              fill={`url(#${uid}-land)`}
              className="stroke-sand/40"
              strokeWidth="0.35"
              strokeLinejoin="round"
            />

          </svg>

          {/* North point */}
          <div
            aria-hidden
            className="pointer-events-none absolute -left-1 top-[13%] flex flex-col items-center text-[10px] tracking-[0.2em] text-sand/50 md:-left-6"
          >
            <span className="h-5 w-px bg-sand/40" />
            <span className="mt-1">N</span>
          </div>

          {pins.map((p) => {
            const inRegion = !activeRegion || p.region === activeRegion.slug;
            const on = p.slug === place;
            const hot = p.slug === hover;
            const showLabel = labelled(p) || on || hot;
            const [dx, dy, align] =
              (!activeRegion && DEFAULT_OFFSETS[p.name]) || p.label;
            const far = Math.hypot(dx, dy) >= 11;
            return (
              <div
                key={p.slug}
                className="pointer-events-none absolute"
                style={{ left: `${p.x}%`, top: `${p.y}%` }}
              >
                {showLabel && far && (
                  <svg
                    aria-hidden
                    width="1"
                    height="1"
                    className="absolute left-0 top-0 overflow-visible"
                  >
                    <line
                      x1="0"
                      y1="0"
                      x2={dx * 0.78}
                      y2={dy * 0.78}
                      className="stroke-sand/40"
                      strokeWidth="0.75"
                    />
                  </svg>
                )}
                <button
                  type="button"
                  tabIndex={inRegion ? 0 : -1}
                  aria-pressed={on}
                  aria-label={`${p.name}, ${p.regionName}. ${
                    p.guide ? "Guide published." : "Guide in progress."
                  }`}
                  onClick={(e) => {
                    if (e.detail !== 0) return;
                    choosePlace(p);
                  }}
                  onFocus={() => setHover(p.slug)}
                  onBlur={() => setHover(null)}
                  className="pointer-events-none absolute left-0 top-0 grid h-6 w-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-sand"
                >
                  {on && (
                    <span
                      aria-hidden
                      className="map-pulse absolute h-3.5 w-3.5 rounded-full bg-copper-light/60"
                    />
                  )}
                  <span
                    aria-hidden
                    className={`relative block rounded-full transition-[transform,opacity,background-color] duration-base ease-luxury ${
                      p.guide
                        ? "bg-copper-light ring-[1.5px] ring-sand/90"
                        : "border-[1.5px] border-sand/90 bg-[#0F4238]"
                    } ${on ? "h-3.5 w-3.5" : "h-2 w-2"} ${hot && !on ? "scale-150" : ""} ${
                      inRegion ? "opacity-100" : "opacity-35"
                    }`}
                  />
                </button>
                {showLabel && (
                  <span
                    aria-hidden
                    className={`map-label-in absolute left-0 top-0 whitespace-nowrap text-[10.5px] uppercase leading-none tracking-[0.12em] [text-shadow:0_1px_2px_rgba(3,39,34,0.95),0_0_6px_rgba(3,39,34,0.8)] md:text-[11px] ${
                      on || hot ? "font-medium text-sand" : inRegion ? "text-sand/85" : "text-sand/45"
                    }`}
                    style={{
                      transform: `translate(${dx}px, ${dy}px) ${LABEL_TRANSFORM[align]}`,
                    }}
                  >
                    {p.name}
                  </span>
                )}
              </div>
            );
          })}

          {shown && (
            <Tooltip
              key={shown.slug}
              pin={shown}
              near={pins.filter((q) => q !== shown && pinGap(q, shown) < NEAR)}
              onChoose={choosePlace}
            />
          )}
        </div>

        {/* The live line: what the filter now says, and the way down to it. */}
        <div
          aria-live="polite"
          className="mx-auto mt-8 flex min-h-[44px] w-[min(100%,23rem)] flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-sand/15 pt-4 md:w-[26rem]"
        >
          {activeRegion ? (
            <>
              <p className="text-[13px] text-sand/80">
                <span className="text-sand">{activeRegion.name}</span> ·{" "}
                {regionPins.length} places · {regionGuides}{" "}
                {regionGuides === 1 ? "guide" : "guides"}
              </p>
              <button
                type="button"
                onClick={scrollToResults}
                className="inline-flex min-h-[44px] items-center gap-1.5 text-[12px] uppercase tracking-[0.16em] text-mango transition-colors hover:text-sand"
              >
                See them below
                <ArrowDown aria-hidden className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </>
          ) : (
            <p className="text-[13px] text-sand/70">
              Tap a pin or a region. The places below follow your choice.
            </p>
          )}
        </div>
        <ul className="mx-auto mt-4 flex w-[min(100%,23rem)] gap-6 text-[11px] uppercase tracking-[0.16em] text-sand/65 md:w-[26rem] lg:hidden">
          <li className="flex items-center gap-2">
            <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-copper-light ring-2 ring-sand/80" />
            Guide published
          </li>
          <li className="flex items-center gap-2">
            <span aria-hidden className="h-2.5 w-2.5 rounded-full border-[1.5px] border-sand/80" />
            Guide in progress
          </li>
        </ul>
      </div>
    </div>
  );
}

/* Some places sit closer than a fingertip can tell apart (Galle and Unawatuna
   are 6px apart on a phone), so the card names whatever else is that close.
   The gap is in map-width units: y is a share of a box 1.76 times as tall. */
const NEAR = 9;
const pinGap = (a: Pin, b: Pin) => Math.hypot(a.x - b.x, (a.y - b.y) * 1.76);

/* One quiet accent per region, drawn from what each region is: temple brick,
   tea, lagoon, savanna, open sea, sunset coral, palmyra. Each reads at 4.8:1
   or better on the card and on its own 10% tint, so it can carry small text. */
const REGION_TONE: Record<string, string> = {
  "cultural-triangle": "#9A4F24",
  "hill-country": "#356243",
  "south-coast": "#1C6670",
  "wild-south": "#7D5F14",
  "east-coast": "#2A5A86",
  "west-coast": "#9C4436",
  north: "#6A4570",
};

/**
 * The card beside a pin. It sits above the pin, or below it near the top of
 * the island, and keeps inside the map box at either coast. The card never
 * reaches over its own pin.
 */
function Tooltip({
  pin,
  near,
  onChoose,
}: {
  pin: Pin;
  near: Pin[];
  onChoose: (p: Pin) => void;
}) {
  const below = pin.y < 22;
  const side = pin.x < 32 ? "left" : pin.x > 68 ? "right" : "center";
  const tone = REGION_TONE[pin.region] ?? "#07423C";
  const style = {
    top: `${pin.y}%`,
    ...(side === "left"
      ? { left: `max(-0.5rem, calc(${pin.x}% - 1.5rem))` }
      : side === "right"
        ? { right: `max(-0.5rem, calc(${100 - pin.x}% - 1.5rem))` }
        : { left: `${pin.x}%` }),
    "--tone": tone,
    "--tint": `${tone}1A`,
  } as CSSProperties & Record<"--tone" | "--tint", string>;
  const shift = `${side === "center" ? "-translate-x-1/2" : ""} ${
    below ? "translate-y-5" : "-translate-y-[calc(100%+1.25rem)]"
  }`;
  return (
    <div
      role="tooltip"
      onPointerMove={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      className={`map-card-in absolute z-20 w-[14rem] cursor-auto rounded-[3px] border border-[#0b2e26]/15 bg-[#FBF7EE]/[0.97] text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_2px_6px_-2px_rgba(3,39,34,0.45),0_26px_50px_-18px_rgba(3,39,34,0.85)] backdrop-blur-md ${shift}`}
      style={style}
    >
      {/* The region's accent: a strip set just inside the top edge, so it reads
          against the cream rather than merging into the dark map behind. */}
      <span
        aria-hidden
        className="absolute inset-x-[5px] top-[5px] h-[3px] rounded-full bg-[color:var(--tone)]"
      />
      <div className="px-4 pb-3 pt-[22px]">
        <p className="inline-flex items-center gap-1.5 rounded-full bg-[color:var(--tint)] py-[3px] pl-2 pr-2.5 text-[10px] font-medium uppercase leading-none tracking-[0.16em] text-[color:var(--tone)]">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[color:var(--tone)]" />
          {pin.regionName}
        </p>
        <p className="mt-2.5 font-display text-[23px] font-light leading-[1.1] tracking-[-0.01em] text-ink">
          {pin.name}
        </p>
        {pin.note && (
          <p className="mt-2 line-clamp-3 text-[13px] leading-snug text-ink/75">{pin.note}</p>
        )}
        <div className="mt-3 border-t border-[#0b2e26]/10 pt-1.5">
          {pin.guide ? (
            <Link
              href={`/destinations/${pin.guide}`}
              className="group inline-flex min-h-[32px] items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-ink transition-colors hover:text-[color:var(--tone)]"
            >
              <span aria-hidden className="h-2 w-2 rounded-full bg-[color:var(--tone)]" />
              Read the guide
              <ArrowUpRight
                aria-hidden
                className="-ml-0.5 h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-px group-hover:translate-x-px"
                strokeWidth={1.75}
              />
            </Link>
          ) : (
            <span className="inline-flex min-h-[32px] items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-ink/70">
              <span aria-hidden className="h-2 w-2 rounded-full border-[1.5px] border-ink/45" />
              Guide in progress
            </span>
          )}
        </div>
        {near.length > 0 && (
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <span className="mr-0.5 text-[10px] uppercase tracking-[0.16em] text-ink/70">Close by</span>
            {near.map((q) => (
              <button
                key={q.slug}
                type="button"
                onClick={() => onChoose(q)}
                className="inline-flex min-h-[32px] items-center rounded-full border border-[#0b2e26]/15 bg-white/60 px-3 text-[12px] text-ink transition-colors hover:border-[color:var(--tone)] hover:text-[color:var(--tone)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[color:var(--tone)]"
              >
                {q.name}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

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
import {
  ArrowDown,
  ArrowUpRight,
  Binoculars,
  Compass,
  Landmark,
  Mountain,
  UtensilsCrossed,
  Waves,
  type LucideIcon,
} from "lucide-react";
import { regions } from "@/lib/regions";
import { placeSlug, regionPlaces } from "@/lib/region-places";
import { ISLAND_PATH, PLACE_PINS, type Align } from "@/lib/island-geometry";
import {
  INTERESTS,
  getInterest,
  placeHas,
  regionForInterest,
  type Interest,
  type InterestSlug,
} from "@/lib/place-interests";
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
 * It filters two ways. By region is the default and the server-rendered
 * state. By interest sets the map between two columns of three interests
 * (lib/place-interests.ts); choosing one lights the places that fit with a
 * brass ring, dims the rest, writes `?interest=…`, and the explorer below
 * narrows its cards to match. The interests never add a page or a link: a pin
 * still links only to a guide that exists.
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
 * With an interest chosen, only the lit pins take part.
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

type Mode = "region" | "interest";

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

/* Thin line icons, drawn in brass. One per interest, nothing pictorial. */
const INTEREST_ICON: Record<InterestSlug, LucideIcon> = {
  coastal: Waves,
  wildlife: Binoculars,
  adventure: Mountain,
  heritage: Landmark,
  offbeat: Compass,
  food: UtensilsCrossed,
};

type Rect = [number, number, number, number];

/**
 * Names for the lit pins of an interest, kept apart.
 *
 * An interest crosses regions, so the per-region offsets in PLACE_PINS can meet
 * a neighbour they were never laid out against. Each lit pin tries its own
 * offset, then the island-wide one, and takes the first that clears every name
 * already placed and every other lit pin. A pin with no clear spot stays
 * unnamed until it is hovered or chosen; it is still ringed and still in the
 * card's Close by list. Widths are estimated on the generous side, so a near
 * miss drops a name rather than letting two touch.
 */
function placeInterestLabels(lit: Pin[], first: string | null, width: number) {
  const out = new Map<string, [number, number, Align]>();
  if (!width) return out;
  const H = width * 1.76;
  const fs = width >= 330 ? 11 : 10.5;
  const charW = fs * 0.84;
  const h = fs + 4;
  const at = (p: Pin) => [(p.x / 100) * width, (p.y / 100) * H] as const;
  const rank = (p: Pin) => (p.slug === first ? 0 : p.guide ? 1 : 2);
  const order = [...lit].sort((a, b) => rank(a) - rank(b));
  const placed: Rect[] = [];
  for (const p of order) {
    const [px, py] = at(p);
    const w = p.name.length * charW + 6;
    const tries = [p.label, DEFAULT_OFFSETS[p.name]].filter(Boolean) as [
      number,
      number,
      Align,
    ][];
    for (const t of tries) {
      const [dx, dy, al] = t;
      const ax = px + dx;
      const ay = py + dy;
      const x0 = al === "l" ? ax - w : al === "r" ? ax : ax - w / 2;
      const r: Rect = [x0, ay - h / 2, x0 + w, ay + h / 2];
      const hitsName = placed.some(
        (q) => r[0] < q[2] + 3 && r[2] + 3 > q[0] && r[1] < q[3] + 2 && r[3] + 2 > q[1],
      );
      const hitsPin = lit.some((q) => {
        if (q === p) return false;
        const [qx, qy] = at(q);
        return qx > r[0] - 5 && qx < r[2] + 5 && qy > r[1] - 5 && qy < r[3] + 5;
      });
      if (!hitsName && !hitsPin) {
        placed.push(r);
        out.set(p.slug, t);
        break;
      }
    }
  }
  return out;
}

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

  const [mode, setMode] = useState<Mode>("region");
  const [interest, setInterest] = useState<InterestSlug | null>(null);
  const [region, setRegion] = useState<string | null>(null);
  const [place, setPlace] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [boxW, setBoxW] = useState(0);

  /* The map box's width, for keeping interest labels apart. */
  useEffect(() => {
    const el = boxRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => setBoxW(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* Arrive on whatever the URL already says. The page is static, so the
     query is read here rather than handed down from the server. A
     #place-<slug> from IslandMap's links counts as a place too. */
  useEffect(() => {
    const f = readFilter();
    if (f.interest) {
      setMode("interest");
      setInterest(f.interest);
    }
    const r = f.region ?? (f.interest ? regionForInterest(f.interest, null) : null);
    if (!r) return;
    setRegion(r);
    const fromHash = window.location.hash.match(/^#place-([a-z0-9-]+)$/)?.[1];
    const p = f.place ?? fromHash ?? null;
    if (
      p &&
      pins.some((x) => x.slug === p && x.region === r) &&
      (!f.interest || placeHas(p, f.interest))
    )
      setPlace(p);
  }, [pins]);

  /* The explorer below can change the region too, with its own tabs, and can
     clear the interest. */
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<DestinationFilter>).detail;
      if (d.source === "map") return;
      setRegion(d.region);
      setPlace(d.place);
      setInterest(d.interest);
      setHover(null);
    };
    window.addEventListener(FILTER_EVENT, on);
    return () => window.removeEventListener(FILTER_EVENT, on);
  }, []);

  const choosePlace = useCallback(
    (p: Pin) => {
      setRegion(p.region);
      setPlace(p.slug);
      setHover(null);
      writeFilter({ region: p.region, place: p.slug, interest, source: "map" });
    },
    [interest],
  );

  const chooseRegion = useCallback((slug: string) => {
    setRegion(slug);
    setPlace(null);
    setHover(null);
    setInterest(null);
    writeFilter({ region: slug, place: null, interest: null, source: "map" });
  }, []);

  /* Choosing an interest keeps the open region if anything in it fits, and
     otherwise opens the region where most of it is. A chosen place that does
     not fit is let go. Choosing the same interest again clears it. */
  const chooseInterest = (slug: InterestSlug) => {
    const next = interest === slug ? null : slug;
    let r = region;
    let p = place;
    if (next) {
      r = regionForInterest(next, region);
      if (p && (r !== region || !placeHas(p, next))) p = null;
    }
    setInterest(next);
    setRegion(r);
    setPlace(p);
    setHover(null);
    if (r) writeFilter({ region: r, place: p, interest: next, source: "map" });
  };

  /* Back to regions drops the interest, so no filter is left on that the
     controls on screen no longer show. */
  const chooseMode = (m: Mode) => {
    if (m === mode) return;
    setMode(m);
    if (m === "region" && interest) {
      setInterest(null);
      if (region) writeFilter({ region, place, interest: null, source: "map" });
    }
  };

  const lit = useMemo(
    () => (interest ? pins.filter((p) => placeHas(p.slug, interest)) : null),
    [pins, interest],
  );
  const litSet = useMemo(() => (lit ? new Set(lit.map((p) => p.slug)) : null), [lit]);
  const interestLabels = useMemo(
    () => (lit ? placeInterestLabels(lit, place, boxW) : null),
    [lit, place, boxW],
  );

  const interestStats = useMemo(
    () =>
      Object.fromEntries(
        INTERESTS.map((i) => {
          const m = pins.filter((p) => placeHas(p.slug, i.slug));
          return [i.slug, { places: m.length, guides: m.filter((p) => p.guide).length }];
        }),
      ) as Record<InterestSlug, { places: number; guides: number }>,
    [pins],
  );

  /* The nearest pin to a pointer, within reach. Reach is wider for a finger. */
  const nearest = useCallback(
    (clientX: number, clientY: number, reach: number) => {
      const box = boxRef.current?.getBoundingClientRect();
      if (!box) return null;
      let best: Pin | null = null;
      let bestD = reach;
      for (const p of lit ?? pins) {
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
    [pins, lit],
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
  const activeInterest = getInterest(interest);
  const byInterest = mode === "interest";

  const labelled = (p: Pin) =>
    interestLabels
      ? interestLabels.has(p.slug)
      : activeRegion
        ? p.region === activeRegion.slug
        : DEFAULT_LABELS.has(p.name);

  const offsetFor = (p: Pin): [number, number, Align] =>
    interestLabels?.get(p.slug) ??
    ((!interestLabels && !activeRegion && DEFAULT_OFFSETS[p.name]) || p.label);

  const scrollToResults = () => {
    document
      .getElementById(resultsId)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const legend = (
    <>
      <li className="flex items-center gap-2">
        <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-copper-light ring-2 ring-sand/80" />
        Guide published
      </li>
      <li className="flex items-center gap-2">
        <span aria-hidden className="h-2.5 w-2.5 rounded-full border-[1.5px] border-sand/80" />
        Guide in progress
      </li>
    </>
  );

  return (
    <div>
      {/* Two ways in. Region is the default and what the server renders. */}
      <div
        role="group"
        aria-label="Filter the map"
        className="inline-flex rounded-full border border-sand/20 p-1"
      >
        {(
          [
            ["region", "By region"],
            ["interest", "By interest"],
          ] as const
        ).map(([m, label]) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => chooseMode(m)}
            className={`min-h-[44px] rounded-full px-5 text-[11px] uppercase tracking-[0.18em] transition-colors duration-base ease-luxury focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sand ${
              mode === m ? "bg-sand text-[#0b2e26]" : "text-sand/75 hover:text-sand"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div
        className={`mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start md:mt-10 ${
          byInterest ? "lg:gap-6 xl:gap-8" : "lg:gap-12"
        }`}
      >
        {byInterest ? (
          <>
            {/* Below lg: one row of chips, the same shape as the regions'. */}
            <div className="min-w-0 lg:hidden">
              <p
                id={`${uid}-interests`}
                className="text-[11px] uppercase tracking-[0.18em] text-sand/60"
              >
                Choose an interest
              </p>
              <ul
                aria-labelledby={`${uid}-interests`}
                className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0"
              >
                {INTERESTS.map((i) => {
                  const on = i.slug === interest;
                  const Icon = INTEREST_ICON[i.slug];
                  return (
                    <li key={i.slug} className="shrink-0">
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => chooseInterest(i.slug)}
                        className={`flex min-h-[44px] items-center gap-2.5 whitespace-nowrap border px-4 text-[13px] tracking-wide transition-colors duration-base ease-luxury ${
                          on
                            ? "border-[#DDB672] bg-[#DDB672]/15 text-sand"
                            : "border-sand/20 text-sand/75 hover:border-sand/45 hover:text-sand"
                        }`}
                      >
                        <Icon aria-hidden className="h-4 w-4 text-[#DDB672]" strokeWidth={1.5} />
                        {i.name}
                        <span className="text-[11px] tabular-nums text-sand/60">
                          {interestStats[i.slug].places}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
            <InterestColumn
              items={INTERESTS.slice(0, 3)}
              side="left"
              active={interest}
              stats={interestStats}
              onChoose={chooseInterest}
            />
          </>
        ) : (
          /* Regions: a scrolling row of chips on a phone, a list beside the
             map from lg. Both write the same filter as the pins. */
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
              {legend}
            </ul>
          </div>
        )}

        <div className={`min-w-0 ${byInterest ? "lg:col-span-6" : "lg:col-span-7"}`}>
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
              const fits = litSet ? litSet.has(p.slug) : null;
              const bright = fits ?? (!activeRegion || p.region === activeRegion.slug);
              const on = p.slug === place;
              const hot = p.slug === hover;
              const showLabel = labelled(p) || on || hot;
              const [dx, dy, align] = offsetFor(p);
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
                        className={fits ? "stroke-[#DDB672]/50" : "stroke-sand/40"}
                        strokeWidth="0.75"
                      />
                    </svg>
                  )}
                  <button
                    type="button"
                    tabIndex={bright ? 0 : -1}
                    aria-pressed={on}
                    aria-label={`${p.name}, ${p.regionName}. ${
                      p.guide ? "Guide published." : "Guide in progress."
                    }${fits && activeInterest ? ` Fits ${activeInterest.name}.` : ""}`}
                    onClick={(e) => {
                      if (e.detail !== 0) return;
                      choosePlace(p);
                    }}
                    onFocus={() => setHover(p.slug)}
                    onBlur={() => setHover(null)}
                    className="pointer-events-none absolute left-0 top-0 grid h-6 w-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-sand"
                  >
                    {fits && (
                      /* The interest's mark: a brass ring with a soft glow,
                         under the pin so the guide / in-progress dot still
                         reads inside it. */
                      <span
                        aria-hidden
                        className="map-label-in absolute h-[18px] w-[18px] rounded-full border border-[#DDB672]/90 bg-[#DDB672]/[0.14] shadow-[0_0_12px_rgba(221,182,114,0.45)]"
                      />
                    )}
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
                        bright ? "opacity-100" : fits === false ? "opacity-25" : "opacity-35"
                      }`}
                    />
                  </button>
                  {showLabel && (
                    <span
                      aria-hidden
                      className={`map-label-in absolute left-0 top-0 whitespace-nowrap text-[10.5px] uppercase leading-none tracking-[0.12em] [text-shadow:0_1px_2px_rgba(3,39,34,0.95),0_0_6px_rgba(3,39,34,0.8)] md:text-[11px] ${
                        on || hot
                          ? "font-medium text-sand"
                          : fits
                            ? "text-[#EDD9AE]"
                            : bright
                              ? "text-sand/85"
                              : "text-sand/45"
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
                near={(lit ?? pins).filter((q) => q !== shown && pinGap(q, shown) < NEAR)}
                onChoose={choosePlace}
              />
            )}
          </div>

          {/* The live line: what the filter now says, and the way down to it. */}
          <div
            aria-live="polite"
            className="mx-auto mt-8 flex min-h-[44px] w-[min(100%,23rem)] flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-sand/15 pt-4 md:w-[26rem]"
          >
            {byInterest && activeInterest ? (
              <>
                <p className="text-[13px] text-sand/80">
                  <span className="text-[#EDD9AE]">{activeInterest.name}</span> ·{" "}
                  {interestStats[activeInterest.slug].places} places ·{" "}
                  {interestStats[activeInterest.slug].guides}{" "}
                  {interestStats[activeInterest.slug].guides === 1 ? "guide" : "guides"}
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
            ) : byInterest ? (
              <p className="text-[13px] text-sand/70">
                Choose an interest. The places that fit it light up in brass.
              </p>
            ) : activeRegion ? (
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
          <ul
            className={`mx-auto mt-4 w-[min(100%,23rem)] flex-wrap gap-x-6 gap-y-2 text-[11px] uppercase tracking-[0.16em] text-sand/65 md:w-[26rem] ${
              byInterest ? "flex" : "flex lg:hidden"
            }`}
          >
            {legend}
            {byInterest && (
              <li className="flex items-center gap-2">
                <span
                  aria-hidden
                  className="h-3.5 w-3.5 rounded-full border border-[#DDB672] bg-[#DDB672]/15"
                />
                Fits your interest
              </li>
            )}
          </ul>
        </div>

        {byInterest && (
          <InterestColumn
            items={INTERESTS.slice(3)}
            side="right"
            active={interest}
            stats={interestStats}
            onChoose={chooseInterest}
          />
        )}
      </div>
    </div>
  );
}

/**
 * Three interests beside the map, from lg. The two columns mirror each other
 * about the island: the left one is set right-aligned with its icons on the
 * map side, and a short brass rule reaches from the chosen one toward the map.
 */
function InterestColumn({
  items,
  side,
  active,
  stats,
  onChoose,
}: {
  items: Interest[];
  side: "left" | "right";
  active: InterestSlug | null;
  stats: Record<InterestSlug, { places: number; guides: number }>;
  onChoose: (slug: InterestSlug) => void;
}) {
  const left = side === "left";
  return (
    <ul className="hidden min-w-0 flex-col justify-center gap-4 lg:col-span-3 lg:flex lg:min-h-[40.5rem]">
      {items.map((i) => {
        const on = i.slug === active;
        const Icon = INTEREST_ICON[i.slug];
        const s = stats[i.slug];
        return (
          <li key={i.slug}>
            <button
              type="button"
              aria-pressed={on}
              onClick={() => onChoose(i.slug)}
              className={`group relative flex w-full items-start gap-4 rounded-[3px] border px-4 py-5 transition-colors duration-base ease-luxury focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sand ${
                left ? "flex-row-reverse text-right" : "text-left"
              } ${
                on
                  ? "border-[#DDB672]/60 bg-[#DDB672]/[0.08]"
                  : "border-sand/10 hover:border-sand/30 hover:bg-sand/[0.03]"
              }`}
            >
              <span
                aria-hidden
                className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border transition-colors duration-base ease-luxury ${
                  on
                    ? "border-[#DDB672] bg-[#DDB672] text-[#0b2e26]"
                    : "border-[#DDB672]/45 text-[#DDB672] group-hover:border-[#DDB672]"
                }`}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.5} />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-[19px] font-light leading-tight text-sand xl:text-[21px]">
                  {i.name}
                </span>
                <span className="mt-1.5 block text-[13px] leading-snug text-sand/70">
                  {i.line}
                </span>
                <span className="mt-2.5 block text-[10.5px] uppercase tracking-[0.16em] text-[#DDB672]">
                  {s.places} places · {s.guides} {s.guides === 1 ? "guide" : "guides"}
                </span>
              </span>
              <span
                aria-hidden
                className={`absolute top-1/2 h-px bg-[#DDB672] transition-all duration-slow ease-luxury ${
                  left ? "left-full" : "right-full"
                } ${on ? "w-5 opacity-100" : "w-0 opacity-0"}`}
              />
            </button>
          </li>
        );
      })}
    </ul>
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

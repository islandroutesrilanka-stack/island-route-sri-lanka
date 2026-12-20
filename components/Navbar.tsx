"use client";

import BrandJourney from "./BrandJourney";
import { WordmarkLetters } from "./ScriptWordmark";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { Menu, X, Instagram, Facebook } from "lucide-react";
import LanguageSwitcher, { TranslateHost } from "@/components/LanguageSwitcher";
import { WhatsAppMark } from "@/components/icons";
import { socialProfiles, waLink, defaultWaMessage } from "@/lib/site";
import { DUR_MS, EASE_LUXURY_CSS } from "@/lib/motion";

/**
 * Primary navigation — five destinations and one action.
 *
 * Five is the count, and it is deliberate: each item is an axis a traveller
 * actually navigates by (a journey, a place, a thing to do, our writing, us),
 * and the sixth control is not a destination at all but the conversion. A nav
 * where everything looks equally clickable converts nothing.
 *
 * "Journeys" points at /tours — the URL is preserved for SEO, the label speaks
 * the brand's language. "Experiences" now points at the real /experiences axis
 * rather than a homepage anchor.
 *
 * The language control is the one addition, and it is placed after the
 * links rather than among them: it is not somewhere you can go. It sits
 * between the last destination and the conversion, which is where a
 * utility belongs — reachable, unweighted, and out of the CTA's way.
 *
 * On a phone it is in the bar itself, left of the menu button, and not in
 * the sheet. Someone who cannot read the page cannot be expected to guess
 * that the control which fixes that is behind a button labelled in the
 * language they cannot read. It is the one utility that has to be visible
 * before anything else is understood.
 *
 * Services, Gallery and Reviews are demoted, not removed: they stay in the
 * mobile sheet and in the footer. Fleet and Contact live in the footer only —
 * they are merging into /about and /book respectively.
 *
 * ── The sheet ───────────────────────────────────────────────────────────────
 *
 * The phone menu is a centred column, and the order in it is an argument: five
 * places to go, then the three quieter ones, then the two ways to start a
 * conversation, then where to find us elsewhere. It descends from destination
 * to intent to afterthought, and nothing in it competes with the booking
 * button for weight.
 *
 * Its contents rise in on a stagger. See `riseDelay` for why that is a
 * transition rather than an animation — the reason is Google Translate, and it
 * is not optional.
 *
 * ── On the absence of an animation library ──────────────────────────────────
 *
 * This component used framer-motion, and because it is mounted by the root
 * layout that put framer on the critical path of every page on the site:
 * 107 kB of JavaScript to download, parse and execute before anything could
 * hydrate, measured at roughly a fifth of the page's total main-thread time.
 * Worse, `initial={{ opacity: 0 }}` is written into the server HTML, so the
 * header — the topmost element on every page — was painted invisible and
 * stayed that way until the bundle had run.
 *
 * Every gesture below is the same as it was. The entrance is the same curve,
 * distance and stagger as CSS keyframes (globals.css), which run off the style
 * sheet rather than off hydration. The sliding rule is the one thing that
 * genuinely needed measurement, and it gets exactly that: eighteen lines that
 * read the active link's box and hand it to a CSS transition. That is what
 * framer's shared-layout animation does internally, minus the library.
 */
const links = [
  { href: "/tours", label: "Journeys" },
  { href: "/destinations", label: "Destinations" },
  { href: "/experiences", label: "Experiences" },
  { href: "/services", label: "Services" },
  { href: "/gallery", label: "Gallery" },
  { href: "/blog", label: "Journal" },
  { href: "/about", label: "About" },
];

/**
 * The phone menu reaches every page the footer does, in three groups.
 *
 * Pages are the browsing pages, set large. Under them, two small labelled
 * groups: jumps to sections of other pages, then the key booking pages. There
 * is no /journal route; the journal lives at /blog. Reviews and the fleet are
 * sections of /about, and contact is part of /book (see Footer.tsx).
 */
const menuExplore = links;

const menuGroups: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "Quick sections & info",
    links: [
      { href: "/destinations#island-map", label: "Map of Sri Lanka" },
      { href: "/about#fleet", label: "Our fleet" },
      { href: "/about#reviews", label: "Reviews" },
      { href: "/faq", label: "Questions, answered" },
      { href: "/book#contact", label: "Contact us" },
    ],
  },
  {
    title: "Popular packages & transfers",
    links: [
      { href: "/winter-sun-tour-7-days", label: "7-day Winter Sun tour" },
      { href: "/south-coast-airport-transfers", label: "Airport to South Coast" },
      { href: "/south-coast-day-trips", label: "South Coast day trips" },
    ],
  },
];

/**
 * The networks the mobile sheet links, and the glyph each one gets.
 *
 * Filtered from `socialProfiles` rather than listed again, so the sheet and the
 * footer can never disagree about which accounts exist or where they point.
 * WhatsApp is filtered out on purpose: it has its own button directly above,
 * and a menu that offers the same channel twice reads as padding rather than
 * as choice.
 */
const menuSocialIcons: Record<string, typeof Instagram> = {
  Instagram,
  Facebook,
};
const menuSocials = socialProfiles.filter((p) => p.name in menuSocialIcons);

/** Entrance: transform and opacity only. See the note at the render below. */
const enter = (delay: number, from: string, dur: string): CSSProperties =>
  ({
    "--rise-from": from,
    "--rise-dur": dur,
    animationDelay: `${delay}s`,
  }) as CSSProperties;

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  // True while the home video is still under the bar (see the fade below).
  const [overHero, setOverHero] = useState(false);
  const [open, setOpen] = useState(false);
  /* The sheet link that was tapped for another page, while that page loads. */
  const [leaving, setLeaving] = useState<string | null>(null);
  const pathname = usePathname();
  const isHome = pathname === "/";

  const navRef = useRef<HTMLElement>(null);
  const [rule, setRule] = useState<{ x: number; w: number } | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const hero = isHome ? document.querySelector("[data-hero]") : null;
      setOverHero(!!hero && hero.getBoundingClientRect().bottom > 140);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isHome]);

  /*
    Closing on a route change. A layout effect, so the sheet goes in the same
    commit as the new page arrives, before it is painted, and in step with the
    fade below.
  */
  useLayoutEffect(() => setOpen(false), [pathname]);

  /*
    A sheet link to another page. It used to close the sheet on tap, which
    collapsed it over the page being left: for the 150-400ms the next page took
    to arrive, the old one showed through the fading sheet, and then the new
    one replaced it. Now the tap only marks the link, the sheet stays over the
    old page, and it goes when the new page commits: instantly (`leaving`
    turns its transition off) since the new page is fading up from the same
    cream underneath it, so the two read as one motion. A link to the page
    already showing (a #section on it, or the page itself) still closes the
    sheet the usual way, because no route change is coming to do it. A
    modifier click opens a new tab and leaves the sheet alone.
  */
  const follow = (href: string) => (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const path = href.split(/[?#]/)[0];
    if (path && path !== pathname) setLeaving(href);
    else setOpen(false);
  };

  /*
    The sheet only exists below lg. Opened on a tablet in portrait and then
    rotated (or a desktop window widened past 1024px), it vanished while
    `open` stayed true: the page kept its scroll lock with no visible way to
    release it, because the close button is lg:hidden too, and the floating
    WhatsApp button stayed tucked away. Crossing the breakpoint closes it.
  */
  useEffect(() => {
    if (!open) return;
    const wide = window.matchMedia("(min-width: 1024px)");
    if (wide.matches) return setOpen(false);
    const onChange = (e: MediaQueryListEvent) => e.matches && setOpen(false);
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, [open]);

  /*
    Page change: the new page fades up from the cream behind it.

    Opacity only, on <main> itself. A transform would make <main> the
    containing block for every fixed element inside a page (the gallery
    lightbox, for one) for as long as it ran, and a wrapper would sit between
    the layout and every page's own markup. Nothing is held back: the new page
    is already in place and fully interactive, it is only fading in, and the
    curve is front-loaded so most of it has landed in the first 80ms.

    It runs in a layout effect so it starts before the new page is first
    painted; in an effect the page would show at full strength for a frame
    and then blink out. Keyed on the path, so a hash link or a filter that
    only changes the query never fades. The first load never runs it either:
    the ref starts at the current path, which also stops StrictMode's second
    run from fading on mount. A cold load gets the CSS page-enter in
    globals.css instead, so a first visit never fades twice. WAAPI is not
    covered by the global reduced-motion rule in globals.css, so it asks for
    itself.
  */
  const shownPath = useRef(pathname);
  useLayoutEffect(() => {
    if (shownPath.current === pathname) return;
    shownPath.current = pathname;
    const main = document.getElementById("main");
    if (!main?.animate) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fade = main.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: DUR_MS.page,
      easing: EASE_LUXURY_CSS,
    });
    return () => fade.cancel();
  }, [pathname]);

  // Close the mobile menu on Escape, and stop the page scrolling behind it
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    /*
      Hiding the overflow also removes a classic scrollbar (Windows, or any
      desktop browser narrower than lg), so the viewport grew by its width and
      the whole bar shifted right, the close button sliding out from under
      the pointer that had just opened it. Keeping the gutter while locked
      holds everything where it was. Phones use overlay scrollbars, so there
      it changes nothing.
    */
    const root = document.documentElement;
    const prevGutter = root.style.scrollbarGutter;
    root.style.scrollbarGutter = "stable";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      root.style.scrollbarGutter = prevGutter;
    };
  }, [open]);

  useLayoutEffect(() => {
    if (!open) return;
    /*
      Tell the page the sheet is open, so the floating WhatsApp button can get
      out of its way (globals.css). The two collide: the float is fixed to the
      bottom-right corner and the sheet ends with its own WhatsApp button, so
      on a short phone the bubble sat directly on top of it — the same channel
      offered twice, one covering the other.

      A data attribute rather than a prop or a context because the float is a
      server component in the root layout with no JavaScript of its own, and
      making it a client component to hide it would add a hydration boundary
      to every page on the site to solve a corner-of-the-screen problem.

      A layout effect, not a plain effect: it runs in the same commit as the
      sheet's open classes, before the browser paints, so the button starts
      leaving on the very frame the sheet starts arriving. A plain effect can
      land a frame or more later on a slow phone, after the sheet is already
      moving.
    */
    document.documentElement.dataset.navOpen = "true";
    return () => {
      delete document.documentElement.dataset.navOpen;
    };
  }, [open]);

  const solid = scrolled || !isHome || open;
  /* The closed bar's own layers (scrim, fill, fade) follow the page only.
     Opening the menu never touches them: the sheet layer brings its own green
     bar and covers them, so one opacity is the only thing that moves. */
  const barSolid = scrolled || !isHome;

  /*
    Exact-or-descendant, not `startsWith`.

    Plain `startsWith` marked /tours current on /tours-and-transfers-style
    siblings and, more to the point, would light up two items the moment any
    future route shares a prefix. `/` is excluded entirely — every path starts
    with it.
  */
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  /*
    The sliding rule.

    Measure the current link's box against the nav and hand the numbers to a
    CSS transition on a single shared element — which is what a shared-layout
    animation is, once the library is taken away. Layout effect rather than
    effect so the first measurement lands before paint and the rule never
    appears in the wrong place.

    It is rendered only once a measurement exists. That makes it the one part
    of the header that needs JavaScript, and it is the right part to give up:
    the current section is already carried by `aria-current` and by the copper
    of the active label. The rule is the flourish on top of a state that is
    legible without it.
  */
  const measure = useCallback(() => {
    const nav = navRef.current;
    const el = nav?.querySelector<HTMLElement>("[data-nav-active]");
    if (!nav || !el) return setRule(null);
    /*
      Rects, not `offsetLeft`.

      `offsetLeft` is measured from the offset parent, and each link's offset
      parent is not this nav — it is the `rise-in` wrapper immediately around
      it, because an element carrying a transform animation counts as one. So
      every link reported an offset of 0 and the rule sat at the far left of
      the nav with the right width and the wrong position, whichever section
      you were in. Two rects subtract to the distance that was actually
      wanted, and they answer for the real box regardless of what is wrapped
      around it.
    */
    const bar = nav.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    const x = box.left - bar.left;
    const w = box.width;
    // Same numbers, same object: an observer that feeds this must not be
    // able to re-render its way into a loop.
    setRule((prev) => (prev && prev.x === x && prev.w === w ? prev : { x, w }));
  }, []);

  useLayoutEffect(() => {
    measure();
    /*
      The active label can change width without the window moving: the
      display font swaps in, and the language switcher rewrites every label
      in place. Watching the element itself catches both, and catches them
      even when the nav's overall width happens to come out the same.
    */
    const el = navRef.current?.querySelector<HTMLElement>("[data-nav-active]");
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure, pathname]);

  useEffect(() => {
    // Nav labels reflow when the font swaps in and when the viewport changes.
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  /*
    The sheet's staggered entrance.

    A transition, not a keyed animation.

    The stagger used to be a CSS animation restarted by giving each link a
    `key` that carried `open`, because an animation only replays for an element
    the browser has not seen before. Remounting is exactly what must not happen
    once the page can be translated: Google rewrites the text nodes it finds,
    and a node React creates afterwards is one it never revisits — so the sheet
    reopened in English on an otherwise German page. A transition replays on
    the same element, so the words survive.

    The rise is vertical now rather than in from the leading edge. A centred
    column has no leading edge to enter from; things arriving sideways under a
    centred headline look like they missed their mark. Eight pixels up, and the
    whole sheet settles rather than slides.

    Closing collapses the delays to zero. A staggered exit means the last item
    is still on screen a third of a second after the menu was dismissed, which
    reads as lag — the gesture people want back is instant.
  */
  const riseDelay = (i: number): CSSProperties => ({
    transitionDelay: open ? `${0.05 * i}s` : "0s",
  });

  const rise = `transition-[opacity,transform] duration-slow ease-luxury ${
    open ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
  }`;

  return (
    /*
      Entrance animation.

      Transform and opacity only — never height or padding. Every page's top
      padding is calibrated to this header's h-16/md:h-20, so anything that
      animated its box would shift the whole document on load.

      It plays once: Navbar is mounted by the root layout and survives
      client-side navigation, so the keyframe runs on first paint and never
      again. Reduced motion is handled globally in globals.css, which collapses
      every animation on the site to a single frame.
    */
    <header
      style={enter(0.05, "-18px", "0.7s")}
      /* Always transparent. The open menu's green bar and cream surface live
         in the sheet layer below, which fades as one; a background-color
         transition here would repaint on the main thread every frame while
         the sheet faded on the compositor, and on a phone the two drifted.
         The border stays (transparent) so the bar height never shifts. */
      className="rise-only fixed inset-x-0 top-0 z-50 border-b border-transparent bg-transparent"
    >
      {/*
        Scrim keeps nav text legible over bright hero imagery.

        Sized from the measurement rather than by eye. The bar is h-16 / h-20,
        so nav text sits in the top quarter of this band — which is why the
        gradient holds near its full weight down to 45% and only then falls
        away, instead of easing off linearly from the first pixel and leaving
        the type in the thin end of it. At the worst frame a hero can produce,
        a pure white one, that puts `text-sand/70` — the faintest thing in the
        bar — above 4.5:1 on this layer alone, before the hero adds its own.

        The band is taller than the bar it protects (14rem against 5rem) for
        the same reason a film title has a graded top edge: the fade has to
        finish somewhere the eye does not read as an edge.

        Colour: the bar's own green (#0b2e26), not the darker footer `deep`
        (#032722), so the hero band and the scrolled bar are one colour. It is
        always mounted and cross-fades with the fill on the same 500ms,
        instead of vanishing the instant the bar goes solid while the fill
        is still fading in (which flashed the photo through between two
        different greens). The alphas are a step up from the `deep` version
        to keep the same contrast on the slightly lighter green: text-sand/70
        stays above 4.5:1 over a pure white hero.

        Top edge: the band starts fully opaque, the exact green of the phone's
        status bar / browser bar (themeColor in app/layout.tsx), and eases to
        0.86 over its first 8%, holds ~0.8 behind the links, then clears by 80%
        (about 180px) so the video shows through, so where the bar's tint meets the page there
        is no step in tone. Above it, the same 96px green bleed as the fill
        (::before), so no rounding at the top edge can show the photo.
      */}
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-x-0 top-0 h-56 bg-[linear-gradient(to_bottom,#0b2e26,rgba(11,46,38,0.86)_8%,rgba(11,46,38,0.8)_26%,rgba(11,46,38,0.42)_42%,rgba(11,46,38,0.1)_62%,transparent_80%)] transition-opacity duration-slow ease-luxury [will-change:opacity] before:absolute before:inset-x-0 before:bottom-full before:h-[calc(6rem_+_env(safe-area-inset-top,0px))] before:bg-[#0b2e26] before:content-[''] ${
          barSolid ? "opacity-0" : "opacity-100"
        }`}
      />
      {/*
        Scrolled bar = solid fill + feathered fade, so the green dissolves into
        the page instead of ending on a line.

        The fill is opaque, not /95 with a blur: at 95% the page scrolling
        under the bar ghosted through it, which on a phone read as faint icons
        and text caught in the header. It stops 10px (mobile) / 12px (md+)
        above the bar's bottom edge. That is just below the logo, the tallest
        thing in the bar (40px of 64 / 48px of 80, centred, so it ends at 52 /
        64px), so every word, button and the mark stay on full-strength green.

        The fade starts there, inside the bar, and runs 17px / 22px past it, so
        the softening begins higher up and reads as one long, gentle feather.
        Eased stops (not a 2-stop ramp) avoid a visible band. Both layers are
        absolutely positioned with pointer-events off (no layout, no blocked
        clicks) and switch on with opacity only. Opening the mobile menu leaves
        both alone: the sheet layer brings its own green bar and covers them.

        Top bleed: the fill reaches 96px above the bar (plus any top safe
        area), off-screen. On phones the fixed bar can land a fraction of a
        pixel low while the URL bar collapses, during rubber-band overscroll or
        on fractional pixel ratios, which used to show a 1px cream sliver of the
        page above it. With green already behind the edge, no rounding can
        expose anything. The header box itself is unchanged, so its height and
        every page's top offset stay as they are.

        Height: fixed to the bar (bleed + bar, less the fade's overlap), not
        to the header's bottom, so it ends exactly where the old
        bottom-2.5 / md:bottom-3 did (55 / 69 / 68px).
      */}
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-x-0 top-[calc(-6rem_-_env(safe-area-inset-top,0px))] h-[calc(151px_+_env(safe-area-inset-top,0px))] bg-[#0b2e26] transition-opacity duration-slow ease-luxury [will-change:opacity] md:h-[calc(165px_+_env(safe-area-inset-top,0px))] lg:h-[calc(164px_+_env(safe-area-inset-top,0px))] ${
          barSolid ? "opacity-100" : "opacity-0"
        }`}
      />
      {/* The fade is placed from the fill's bottom (1px overlap, invisible
          since both are solid green there), not from the header's: the
          header's own box is not what the feather should hang from.
          Over the home video it runs 3.5x longer (96 / 120px) on gentler
          stops: the video is lighter than the bar, and the short feather
          read there as a line where the green stopped. Once the video has
          gone it switches back to the short one, over the hero's own dark
          foot, so the swap is never seen. */}
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-x-0 transition-opacity duration-slow ease-luxury [will-change:opacity] ${
          overHero
            ? "h-[96px] bg-[linear-gradient(to_bottom,#0b2e26,rgba(11,46,38,0.9)_10%,rgba(11,46,38,0.74)_26%,rgba(11,46,38,0.52)_44%,rgba(11,46,38,0.3)_62%,rgba(11,46,38,0.13)_78%,rgba(11,46,38,0.04)_90%,rgba(11,46,38,0))] md:h-[120px]"
            : "h-[27px] bg-[linear-gradient(to_bottom,#0b2e26,rgba(11,46,38,0.86)_16%,rgba(11,46,38,0.62)_36%,rgba(11,46,38,0.36)_56%,rgba(11,46,38,0.15)_75%,rgba(11,46,38,0.04)_90%,rgba(11,46,38,0))] md:h-[34px]"
        } top-[54px] md:top-[68px] lg:top-[67px] ${barSolid ? "opacity-100" : "opacity-0"}`}
      />
      {/* `z-10` so the language panel, which drops out of this bar, paints
          over the sheet below it — a later sibling would otherwise win. */}
      <div className="relative z-10 mx-auto max-w-[1600px] px-5 md:px-8 lg:px-6 xl:px-10 min-[1440px]:px-12 min-[1600px]:px-14">
        {/* Height is unchanged (h-16 / md:h-20). Every page's top padding is
            calibrated to it, so anything added here has to fit inside it. */}
        {/* Three zones from lg up: wordmark left, links centred, language +
            CTA right. On xl+ a 1fr/auto/1fr grid centres the links on the
            bar itself; at lg (1024–1279) there is not enough width for two
            equal side columns, so it stays flex and the links sit between. */}
        <div className="flex h-16 items-center justify-between gap-5 md:h-20 xl:grid xl:grid-cols-[1fr_auto_1fr] xl:gap-10">
          {/* Wordmark. Tighter optical tracking on the display face, and the
              locality set in small caps rather than as a second-class label. */}
          <div className="rise-only shrink-0 justify-self-start" style={enter(0.22, "-8px", "0.5s")}>
            {/* A brand name, not a phrase: `translate` keeps it reading
                Island Routes in every language the switcher offers. */}
            <Link
              href="/"
              translate="no"
              className="lockup-nav group flex items-center whitespace-nowrap"
            >
              {/* The island mark, cut out with no tile. The bar is dark in both
                  states (transparent over the hero, deep green once solid), so
                  it is always the bright gold / aqua mark with the bright
                  journey tones, matching the hero and the footer. */}
              <span className="brand-mark">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand-mark-transparent.png?v=3"
                alt=""
                width={160}
                height={200}
                className="lockup-nav-mark w-auto [filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.35))]"
              />
              <BrandJourney id="nav" />
              </span>
              <span className="flex items-baseline gap-2.5">
              {/* Gold copperplate wordmark, written letter by letter at load
                  by a glowing pen, then traced by a looping gold light-trail;
                  see .brand-stance in globals.css. The twin, the pen and the
                  pulse are decoration. */}
              <span className="brand-stance relative inline-block">
                <span className="brand-script lockup-nav-word inline-block">
                  <WordmarkLetters />
                  <span aria-hidden className="brand-trail">
                    <WordmarkLetters />
                  </span>
                </span>
                <span aria-hidden className="brand-pen-track">
                  <span className="brand-pen" />
                </span>
                <span aria-hidden className="brand-pulse-track">
                  <span className="brand-pulse" />
                </span>
              </span>
              <span
                className={`hidden text-[10px] uppercase tracking-[0.28em] transition-colors min-[1480px]:inline ${
                  solid ? "text-[#e3c27a]" : "text-sand/70"
                }`}
              >
                Sri Lanka
              </span>
              </span>
            </Link>
          </div>

          {/*
            Nav typography.

            Smaller, wider and lighter than before — 11px at 0.2em reads as
            considered rather than shouted, which is the whole difference
            between a nav that looks premium and one that looks like a toolbar.
            The active state is a single rule that slides between items (the
            same device RegionExplorer uses for its tabs), so the current
            section is legible without heavy colour or weight.
          */}
          <nav
            ref={navRef}
            aria-label="Main"
            className="relative hidden items-center gap-3.5 lg:flex xl:gap-6 min-[1440px]:gap-7 min-[1600px]:gap-9"
          >
            {links.map((l, i) => {
              const active = isActive(l.href);
              return (
                <div
                  key={l.href}
                  className="rise-only"
                  style={enter(0.275 + i * 0.055, "-8px", "0.5s")}
                >
                  <Link
                    href={l.href}
                    data-nav-active={active ? "" : undefined}
                    aria-current={active ? "page" : undefined}
                    className={`relative block whitespace-nowrap py-1 text-[11px] uppercase tracking-[0.08em] xl:tracking-[0.14em] min-[1440px]:tracking-[0.16em] min-[1600px]:tracking-[0.2em] transition-colors duration-base ${
                      active ? "text-copper-light" : "text-sand/80 hover:text-sand"
                    }`}
                  >
                    {l.label}
                  </Link>
                </div>
              );
            })}

            {rule && (
              <span
                aria-hidden
                style={{ transform: `translateX(${rule.x}px)`, width: rule.w }}
                className="pointer-events-none absolute bottom-1 left-0 h-px origin-left bg-copper-light/80 transition-[transform,width] duration-slow ease-luxury"
              />
            )}
          </nav>

          {/* Right zone: language and the one call to action. */}
          <div className="hidden shrink-0 items-center justify-self-end gap-2.5 lg:flex xl:gap-4 min-[1600px]:gap-5">
            <div
              className="rise-only"
              style={enter(0.275 + links.length * 0.055, "-8px", "0.5s")}
            >
              {/* `solid` here means "light bar"; ours is dark in both states. */}
              <LanguageSwitcher solid={false} />
            </div>

            <div
              className="rise-only"
              style={enter(0.275 + (links.length + 1) * 0.055, "-8px", "0.5s")}
            >
              <Link
                href="/book"
                aria-current={isActive("/book") ? "page" : undefined}
                className="inline-block whitespace-nowrap bg-sand px-3.5 py-3 text-[11px] uppercase tracking-[0.12em] text-ink transition-colors duration-base hover:bg-copper-deep hover:text-sand xl:px-5 xl:tracking-[0.16em] min-[1600px]:px-6 min-[1600px]:tracking-[0.2em]"
              >
                Plan your journey
              </Link>
            </div>
          </div>

          {/* The mobile pair. Two controls, both 44px, both reachable with
              the thumb that is already holding the phone. */}
          <div className="flex items-center gap-1 lg:hidden">
            <LanguageSwitcher solid={false} touch />

            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-nav"
              onClick={() => {
                setLeaving(null);
                setOpen((v) => !v);
              }}
              className="-mr-2 flex h-11 w-11 items-center justify-center text-sand transition-colors"
            >
              {open ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/*
        Mobile sheet: one layer, one opacity.

        Everything the open menu adds — the bar's full green, the cream sheet
        and the feather where the two meet — sits in this one container, and
        the container's opacity is the only property that animates. The bar's
        own scrim, fill and fade underneath never change when the menu opens;
        this layer simply covers them. On a phone there is then nothing to
        drift: no sibling layers on their own timelines, no background-color
        repainting on the main thread, no height animating through layout.
        Earlier versions had all three, and in a desktop browser they stayed in
        step, but a real phone starts each one on its own frame.

        Always mounted and always laid out at full size, never `hidden`,
        `invisible` or collapsed to zero height. The browser paints and
        rasterises it at load, ahead of time, so the first frame of the fade
        has nothing left to draw — a layer revealed from `visibility: hidden`
        or a zero-height row has to be painted on the tap, and on a phone that
        paint is the visible lag. `translateZ(0)` and `will-change: opacity`
        keep it on its own compositor layer, and nothing inside it is `fixed`,
        so the transform's containing block changes nothing.

        Closed, its opacity is 0.001, not 0. Chromium and WebKit skip painting
        a layer that is fully transparent, so at 0 the paint would still wait
        for the tap; at 0.001 it is painted at load and the tap only changes a
        compositor value. 0.001 of the cream rounds to nothing on an 8-bit
        screen, so it stays invisible.

        Closed, it also ignores the pointer and is `inert`, so nothing in it can be
        tapped, focused or read out while it is invisible. Absolutely
        positioned, so the header's box stays the height of the bar.
        Following a link to another page drops the transition (`leaving`), so
        the sheet goes in the same frame as the new page arrives.
      */}
      <div
        /* React 18 (the App Router's stable build) passes `inert` through
           only as a string: `true` is dropped with a warning. The types are
           React 19's boolean, hence the cast. On React 19, make it a boolean. */
        {...(open ? {} : { inert: "" as unknown as boolean })}
        aria-hidden={open ? undefined : true}
        className={`absolute inset-x-0 top-0 [transform:translateZ(0)] [will-change:opacity] ${
          leaving && !open ? "transition-none" : "transition-opacity duration-slow ease-luxury"
        } lg:hidden ${open ? "opacity-100" : "pointer-events-none opacity-[0.001]"}`}
      >
        {/* The bar's green, from the 96px bleed above the screen down to the
            bar's bottom edge (64 / 80px), so the open bar never depends on
            the closed bar's layers having faded in. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-[calc(-6rem_-_env(safe-area-inset-top,0px))] h-[calc(160px_+_env(safe-area-inset-top,0px))] bg-[#0b2e26] md:h-[calc(176px_+_env(safe-area-inset-top,0px))]"
        />
        <nav
          id="mobile-nav"
          aria-label="Main"
          className="relative mt-16 border-b border-ink/10 bg-sand md:mt-20"
        >
          {/*
            One centred column.

            Left-aligned links read as a list of options to be worked through.
            Centred, at this size, on this much space, they read as a title
            sequence — which is the difference between a menu that looks like
            navigation and one that looks like an invitation. Everything below
            inherits the alignment from here; the rows that need it add their
            own `justify-center`.

            The bottom padding clears the home indicator on phones that have
            one, which matters because the social row is the last thing in the
            sheet and sits exactly where the gesture bar lives.
          */}
          <div
            style={{
              paddingBottom: "max(2.25rem, env(safe-area-inset-bottom))",
            }}
            /* `overscroll-contain`: flinging past the end of the sheet stops
               there instead of chaining to, and rubber-banding, the page
               behind it (older iOS Safari ignores the body's scroll lock). */
            className="max-h-[calc(100svh-4rem)] overflow-y-auto overscroll-contain px-6 pt-8 text-center"
          >
            {menuExplore.map((l, i) => {
              const active = isActive(l.href) || leaving === l.href;
              return (
                <div key={l.href} style={riseDelay(i)} className={rise}>
                  <Link
                    href={l.href}
                    onClick={follow(l.href)}
                    aria-current={active ? "page" : undefined}
                    /* `h-display` keeps these in the site's display voice
                       (Fraunces Light, tight). A size down from the old
                       five-link column because the sheet now carries every
                       page; short screens step down again. */
                    className={`h-display relative block py-2.5 text-[1.55rem] transition-colors [@media(max-height:720px)]:py-1.5 [@media(max-height:720px)]:text-[1.35rem] ${
                      active ? "text-copper-deep" : "text-ink"
                    }`}
                  >
                    {l.label}
                    {active && (
                      <span
                        aria-hidden
                        className="pointer-events-none absolute inset-x-0 bottom-1 mx-auto h-px w-10 bg-copper-deep/70 [@media(max-height:720px)]:hidden"
                      />
                    )}
                  </Link>
                </div>
              );
            })}

            {/* The footer's money pages and help pages, as two labelled
                groups. Each opens with the short centred rule that closes
                the group above it. Links are 15px with py-2: a 38px row,
                above the 24px tap floor of WCAG 2.5.8. */}
            {menuGroups.map((g, gi) => (
              <div
                key={g.title}
                style={riseDelay(menuExplore.length + gi)}
                className={rise}
              >
                <div aria-hidden className="mx-auto mt-7 h-px w-12 bg-ink/15" />
                <p className="mt-6 text-[10px] uppercase tracking-[0.28em] text-copper-deep">
                  {g.title}
                </p>
                <ul className="mt-2">
                  {g.links.map((l) => {
                    const active = isActive(l.href) || leaving === l.href;
                    return (
                      <li key={l.href}>
                        <Link
                          href={l.href}
                          onClick={follow(l.href)}
                          aria-current={active ? "page" : undefined}
                          className={`inline-block py-2 text-[15px] transition-colors hover:text-copper-deep ${
                            active ? "text-copper-deep" : "text-ink/80"
                          }`}
                        >
                          {l.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}

            <div style={riseDelay(menuExplore.length + menuGroups.length)} className={rise}>
              <Link
                href="/book"
                className="mt-8 block bg-ink py-4 text-[13px] uppercase tracking-[0.16em] text-sand transition-colors hover:bg-copper-deep"
              >
                Plan your journey
              </Link>
            </div>

            {/* The WhatsApp channel stays — the raw number does not. It opens
                a pre-filled chat, which is the useful part; printing the
                digits only added noise the header had to carry.

                Both buttons run at the site's button measure — 13px, 0.16em,
                16px of vertical padding — which is what the booking CTA and the
                two buttons in every closing band are set in. They were a size
                down and a notch wider, near enough to look like a mistake
                rather than a decision. The outlined one inverts to a solid ink
                fill on press, the way the outlined button beside every primary
                CTA on this site does; it used to only darken its own border,
                which is a gesture the site makes nowhere else.

                The mark is WhatsApp's own shape in the site's green rather
                than the brand's. #25D366 on sand is under 2:1 and looks
                washed out at 17px; moss is a real colour from this palette
                and reads as deliberate. The shape is what carries the
                recognition, and the label carries the meaning. */}
            <div style={riseDelay(menuExplore.length + menuGroups.length + 1)} className={rise}>
              <a
                href={waLink(defaultWaMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-4 flex items-center justify-center gap-3 border border-ink/25 py-4 text-[13px] uppercase tracking-[0.16em] text-ink transition-colors hover:bg-ink hover:text-sand"
              >
                <WhatsAppMark
                  size={18}
                  className="text-moss transition-colors group-hover:text-mist"
                />
                WhatsApp us
              </a>
            </div>

            {/* Socials close the sheet, and are the quietest thing in it.

                Bare, where the footer's are boxed. The two buttons directly
                above are already a filled rectangle and an outlined one, and a
                third and a fourth outline underneath them turned the bottom of
                the sheet into a stack of boxes — the icons started reading as
                empty form fields rather than as a signature. The 44px target
                stays; only the border goes.

                Drawn at 1.5 rather than lucide's default 2. A two-pixel stroke
                is a weight this sheet contains nowhere else now that the links
                are set in Fraunces Light — the icons were the boldest marks in
                a column whose type had just been made the finest. At 1.5 they
                sit down among the hairlines, which is where the quietest thing
                here belongs. */}
            <div style={riseDelay(menuExplore.length + menuGroups.length + 2)} className={rise}>
              <ul className="mt-8 flex items-center justify-center gap-5">
                {menuSocials.map(({ name, handle, href }) => {
                  const Icon = menuSocialIcons[name];
                  return (
                    <li key={name}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${name} — ${handle}`}
                        title={`${name} — ${handle}`}
                        className="flex h-11 w-11 items-center justify-center text-ink/55 transition-colors hover:text-copper-deep"
                      >
                        <Icon size={19} strokeWidth={1.5} aria-hidden />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </nav>
        {/* The feather where the green bar meets the cream, drawn over the
            sheet's top edge (1px overlap with the green, invisible there). */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-[63px] h-[27px] bg-[linear-gradient(to_bottom,#0b2e26,rgba(11,46,38,0.86)_16%,rgba(11,46,38,0.62)_36%,rgba(11,46,38,0.36)_56%,rgba(11,46,38,0.15)_75%,rgba(11,46,38,0.04)_90%,rgba(11,46,38,0))] md:top-[79px] md:h-[34px]"
        />
      </div>

      {/* Google's gadget builds itself in here and is hidden in
          globals.css. It has to hang off something that survives every
          client-side navigation, and the header is exactly that. */}
      <TranslateHost />
    </header>
  );
}

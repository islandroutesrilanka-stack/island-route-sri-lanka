/**
 * The site's motion tokens, for the few places that animate from JavaScript
 * (framer-motion on /gallery and /book, the Web Animations page fade in the
 * navbar).
 *
 * The source of truth is the `--ease-*` / `--dur-*` custom properties at the
 * top of app/globals.css, which Tailwind exposes as `ease-luxury`,
 * `ease-settle`, `duration-fast|base|slow|reveal|drift` and as the default for
 * every bare `transition*` utility. These numbers mirror them one for one;
 * change both together.
 *
 *   luxury  a long expo-style ease-out: moves at once, then glides to rest.
 *           Everything that enters, opens, slides or lifts.
 *   settle  a gentle symmetrical-ish ease for fades and colour, where a fast
 *           start would read as a flash.
 *
 * Nothing here overshoots. No springs, no back-easing, no scale past 1: the
 * site should feel heavy and calm, like a well-damped car door.
 *
 * Imports nothing, so it costs nothing on the critical path.
 */
export const EASE_LUXURY = [0.22, 1, 0.36, 1] as const;
export const EASE_SETTLE = [0.25, 0.46, 0.45, 0.94] as const;

export const EASE_LUXURY_CSS = "cubic-bezier(0.22, 1, 0.36, 1)";
export const EASE_SETTLE_CSS = "cubic-bezier(0.25, 0.46, 0.45, 0.94)";

/** Milliseconds, for the Web Animations API and inline styles. */
export const DUR_MS = {
  fast: 180,
  base: 280,
  /** Route changes: the cream-backed fade of <main>. */
  page: 260,
  /** Cold load: the CSS page-enter on <main> (globals.css). */
  enter: 380,
  slow: 450,
  reveal: 700,
  drift: 1200,
} as const;

/** Seconds, for framer-motion. */
export const DUR = {
  fast: DUR_MS.fast / 1000,
  base: DUR_MS.base / 1000,
  page: DUR_MS.page / 1000,
  enter: DUR_MS.enter / 1000,
  slow: DUR_MS.slow / 1000,
  reveal: DUR_MS.reveal / 1000,
  drift: DUR_MS.drift / 1000,
} as const;

/** The vertical lift for entrances. Never more than this. */
export const LIFT_PX = 16;

import type { CSSProperties } from "react";

/* The wordmark, one span per letter, each with its place on the pen's path:
   a = where the letter starts and b = how long its stroke takes, both as
   fractions of the write-on (--write in globals.css). a is the letter's
   left edge in Pinyon Script's advances (measured); b is its width × 1.3,
   so each stroke overlaps the next and the pen never waits. Fractions of
   the word, so the timing tracks the pen at every size. */
const WORDMARK: { c: string; a: number; b: number }[] = [
  { c: "I", a: 0, b: 0.193 },
  { c: "s", a: 0.12, b: 0.107 },
  { c: "l", a: 0.174, b: 0.09 },
  { c: "a", a: 0.214, b: 0.138 },
  { c: "n", a: 0.292, b: 0.159 },
  { c: "d", a: 0.385, b: 0.143 },
  { c: " ", a: 0, b: 0 },
  { c: "R", a: 0.513, b: 0.242 },
  { c: "o", a: 0.671, b: 0.126 },
  { c: "u", a: 0.739, b: 0.14 },
  { c: "t", a: 0.818, b: 0.087 },
  { c: "e", a: 0.857, b: 0.114 },
  { c: "s", a: 0.917, b: 0.107 },
];

export function WordmarkLetters() {
  return (
    <>
      {WORDMARK.map(({ c, a, b }, i) =>
        c === " " ? (
          " "
        ) : (
          <span key={i} className="brand-l" style={{ "--a": a, "--b": b } as CSSProperties}>
            {c}
          </span>
        ),
      )}
    </>
  );
}

/* The footer's wordmark: the same gold copperplate, already written (no
   pen, no write-on; .brand-settled in globals.css), traced by the same
   looping gold light-trail. Always one line (nowrap): "Island Routes" is one name.
   Pass the size classes. */
export function SettledScriptWordmark({ className = "" }: { className?: string }) {
  return (
    <span translate="no" className="brand-stance brand-settled relative inline-block whitespace-nowrap">
      <span className={`brand-script inline-block ${className}`}>
        <WordmarkLetters />
        <span aria-hidden className="brand-trail">
          <WordmarkLetters />
        </span>
      </span>
      <span aria-hidden className="brand-pulse-track">
        <span className="brand-pulse" />
      </span>
    </span>
  );
}

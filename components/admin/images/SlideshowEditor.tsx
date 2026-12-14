"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Check, Loader2, Plus, Save, Trash2 } from "lucide-react";
import ImageField from "@/components/admin/ImageField";
import { refreshSite } from "@/components/admin/EntityManager";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { DEFAULT_HERO_SLIDES } from "@/lib/media/hero-defaults";

/**
 * The homepage slideshow, as pictures rather than the `path | alt | focal`
 * text the setting stores. Writes the same `hero_slides` value the Settings
 * page edits as text, so the two stay interchangeable.
 *
 * ── Film or slideshow ──────────────────────────────────────────────────────
 *
 * The homepage plays the brand film by default, and the slideshow only shows
 * with the film off (lib/media/hero.ts, `resolveHero`). Film off is stored as
 * `none` in both video fields, which is what Settings already means by it. The
 * switch here writes exactly that, and puts back whatever was there before
 * when it is turned on again, so a custom film URL is never lost.
 */

type Slide = { src: string; alt: string; focal: string };

const FOCI = [
  { v: "", label: "Centre (default)" },
  { v: "50% 30%", label: "Upper" },
  { v: "50% 70%", label: "Lower" },
  { v: "30% 50%", label: "Left" },
  { v: "70% 50%", label: "Right" },
];

function parse(raw: string): Slide[] {
  return raw
    .split("\n")
    .map((l) => l.split("|").map((p) => p.trim()))
    .filter(([p]) => p && (p.startsWith("/") || p.startsWith("http")))
    .map(([src, alt = "", focal = ""]) => ({ src, alt, focal }));
}

const serialise = (s: Slide[]) =>
  s
    .filter((x) => x.src.trim())
    .map((x) => {
      const parts = [x.src.trim(), x.alt.trim()];
      if (x.focal) parts.push(x.focal);
      return parts.filter((p, i) => i === 0 || p || x.focal).join(" | ");
    })
    .join("\n");

export default function SlideshowEditor() {
  const sb = getBrowserSupabase();
  const [loading, setLoading] = useState(true);
  const [slides, setSlides] = useState<Slide[]>([]);
  const [custom, setCustom] = useState(false);
  const [filmOn, setFilmOn] = useState(true);
  const [videoWas, setVideoWas] = useState({ d: "", m: "" });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sb) return;
    (async () => {
      const { data } = await sb
        .from("site_settings")
        .select("key, value")
        .in("key", ["hero_slides", "hero_video_url", "hero_video_mobile_url"]);
      const get = (k: string) => (data?.find((r: { key: string }) => r.key === k)?.value ?? "").trim();
      const parsed = parse(get("hero_slides"));
      setSlides(parsed);
      setCustom(parsed.length > 0);
      const d = get("hero_video_url");
      const m = get("hero_video_mobile_url");
      setVideoWas({ d, m });
      setFilmOn(!(d.toLowerCase() === "none" && m.toLowerCase() === "none"));
      setLoading(false);
    })();
  }, [sb]);

  if (!sb) return null;

  const update = (i: number, patch: Partial<Slide>) =>
    setSlides((s) => s.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const move = (i: number, by: number) =>
    setSlides((s) => {
      const n = [...s];
      const j = i + by;
      if (j < 0 || j >= n.length) return s;
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });

  const save = async () => {
    setSaving(true);
    setError(null);
    const restore = (was: string) => (was.toLowerCase() === "none" ? "" : was);
    const rows = [
      { key: "hero_slides", value: custom ? serialise(slides) : "" },
      { key: "hero_video_url", value: filmOn ? restore(videoWas.d) : "none" },
      { key: "hero_video_mobile_url", value: filmOn ? restore(videoWas.m) : "none" },
    ];
    const { error: err } = await sb.from("site_settings").upsert(rows);
    setSaving(false);
    if (err) return setError(err.message);
    refreshSite();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  if (loading)
    return (
      <p className="flex items-center gap-2 text-sm text-ink/50">
        <Loader2 size={15} className="animate-spin" /> Loading…
      </p>
    );

  return (
    <div className="space-y-6">
      <div className="border border-ink/10 bg-white/70 p-5 md:p-6">
        <h3 className="font-display text-xl text-ink">What the homepage opens with</h3>
        <div className="mt-3 flex flex-col gap-2 text-sm text-ink/75">
          <label className="flex items-start gap-2.5">
            <input type="radio" checked={filmOn} onChange={() => setFilmOn(true)} className="mt-1 accent-copper" />
            <span>
              <b className="font-medium text-ink">The film</b> (currently the default). The slideshow below is kept but
              not shown.
            </span>
          </label>
          <label className="flex items-start gap-2.5">
            <input type="radio" checked={!filmOn} onChange={() => setFilmOn(false)} className="mt-1 accent-copper" />
            <span>
              <b className="font-medium text-ink">The photo slideshow</b>, cross-fading through the slides below.
            </span>
          </label>
        </div>
      </div>

      <div className="border border-ink/10 bg-white/70 p-5 md:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h3 className="font-display text-xl text-ink">Slides</h3>
          {custom ? (
            <button
              onClick={() => {
                if (confirm("Go back to the built-in slides? Your list is discarded when you save.")) {
                  setCustom(false);
                  setSlides([]);
                }
              }}
              className="text-[12px] text-ink/50 underline decoration-dotted underline-offset-2 hover:text-copper"
            >
              Use the built-in slides
            </button>
          ) : (
            <button
              onClick={() => {
                setSlides(DEFAULT_HERO_SLIDES.map((src) => ({ src, alt: "", focal: "" })));
                setCustom(true);
              }}
              className="inline-flex items-center gap-1.5 text-[12px] text-copper hover:underline"
            >
              <Plus size={13} /> Customise these slides
            </button>
          )}
        </div>
        <p className="mt-1 text-sm text-ink/50">
          Landscape photos work best: the hero is cropped wide, about 21:9 on desktop. The first slide loads first, so
          make it the strongest.
        </p>

        {!custom ? (
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {DEFAULT_HERO_SLIDES.map((src, i) => (
              <li key={src} className="relative aspect-[16/9] overflow-hidden bg-ink/5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="h-full w-full object-cover" />
                <span className="absolute left-1.5 top-1.5 bg-ink/70 px-1.5 py-0.5 text-[10px] text-sand">
                  {i + 1} · built-in
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <ol className="mt-5 space-y-5">
            {slides.map((s, i) => (
              <li key={i} className="border-t border-ink/10 pt-5 first:border-0 first:pt-0">
                <div className="mb-2 flex items-center justify-between">
                  <span className="eyebrow text-ink/50">Slide {i + 1}</span>
                  <span className="flex items-center gap-1">
                    <button onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up" className="p-1.5 text-ink/50 hover:text-copper disabled:opacity-30">
                      <ArrowUp size={15} />
                    </button>
                    <button onClick={() => move(i, 1)} disabled={i === slides.length - 1} aria-label="Move down" className="p-1.5 text-ink/50 hover:text-copper disabled:opacity-30">
                      <ArrowDown size={15} />
                    </button>
                    <button onClick={() => setSlides((x) => x.filter((_, j) => j !== i))} aria-label="Remove slide" className="p-1.5 text-ink/50 hover:text-red-700">
                      <Trash2 size={15} />
                    </button>
                  </span>
                </div>
                <ImageField value={s.src} onChange={(v) => update(i, { src: v })} folder="hero" compact />
                <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_auto]">
                  <input
                    value={s.alt}
                    onChange={(e) => update(i, { alt: e.target.value })}
                    placeholder="Describe the photo, e.g. Sigiriya rock at sunrise from Pidurangala"
                    className="w-full border border-ink/15 bg-white px-3 py-2 text-sm focus:border-copper focus:outline-none"
                  />
                  <select
                    value={s.focal}
                    onChange={(e) => update(i, { focal: e.target.value })}
                    aria-label="Keep in frame"
                    className="border border-ink/15 bg-white px-3 py-2 text-sm focus:border-copper focus:outline-none"
                  >
                    {FOCI.map((f) => (
                      <option key={f.v} value={f.v}>
                        Keep in frame: {f.label}
                      </option>
                    ))}
                  </select>
                </div>
              </li>
            ))}
            <li>
              <button
                onClick={() => setSlides((x) => [...x, { src: "", alt: "", focal: "" }])}
                className="inline-flex items-center gap-1.5 border border-dashed border-ink/25 px-4 py-2.5 text-[12px] text-ink/60 hover:border-copper hover:text-copper"
              >
                <Plus size={13} /> Add a slide
              </button>
            </li>
          </ol>
        )}
      </div>

      <div className="sticky bottom-0 flex flex-wrap items-center gap-4 border-t border-ink/10 bg-sand/95 py-4 backdrop-blur">
        <button
          onClick={save}
          disabled={saving}
          className="inline-flex items-center gap-2 bg-ink px-6 py-3 text-[12px] uppercase tracking-[0.14em] text-sand transition-colors hover:bg-copper disabled:opacity-60"
        >
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          Save homepage
        </button>
        {saved && (
          <span className="inline-flex items-center gap-1.5 text-sm text-moss">
            <Check size={15} /> Saved, the homepage is refreshing
          </span>
        )}
        {error && <span className="text-sm text-red-700">{error}</span>}
      </div>
    </div>
  );
}

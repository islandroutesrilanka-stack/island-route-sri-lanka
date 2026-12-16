"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, ExternalLink, Loader2, Save } from "lucide-react";
import ImageField from "@/components/admin/ImageField";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { IMAGE_KEY_PREFIX, SITE_PAGES, imageSlotGroups } from "@/lib/media/slots";

/**
 * Admin → Images → Page banners & layout.
 *
 * The pictures that belong to the layout rather than to a record. A tour's
 * photograph is edited on the tour; the photograph behind the word "Journeys"
 * belongs to no row at all, and until this page existed the only way to change
 * it was to edit a TypeScript file and deploy.
 *
 * ── Why it writes to site_settings ─────────────────────────────────────────
 *
 * Because the table is already there, already writable by an authenticated
 * admin under an existing RLS policy, and already read once per render by
 * `getSettings`. A dedicated `page_images` table would have needed a
 * migration, a policy, and a second round trip on every page view to buy
 * exactly nothing: this is thirty key/value pairs. The `img-` prefix keeps
 * them out of the way of the typed settings, and `getSettings` sorts them into
 * `settings.images` as it reads.
 *
 * ── Blank means default, and that is a feature ─────────────────────────────
 *
 * Every field starts empty and shows the built-in photograph marked "Default".
 * "Use default" empties it again. So the client can experiment without ever
 * being able to leave the site with a hole in it — the worst case is the site
 * they already have.
 */
export default function BannerSlots({
  only,
  exclude,
  keys,
  intro,
}: {
  /** Show (and save) only these slot groups. */
  only?: string[];
  /** Leave these slot groups out. */
  exclude?: string[];
  /** Show (and save) only these slots, by key, in the registry's order. */
  keys?: string[];
  /** Replaces the default paragraph at the top. */
  intro?: React.ReactNode;
} = {}) {
  const sb = getBrowserSupabase();
  const [values, setValues] = useState<Record<string, string>>({});
  /* What the database holds, to tell an unsaved upload from a saved one. */
  const [stored, setStored] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const groups = useMemo(
    () =>
      imageSlotGroups
        .filter(
          (g) =>
            (!only || only.includes(g.group)) && !exclude?.includes(g.group),
        )
        .map((g) => ({
          group: g.group,
          slots: keys ? g.slots.filter((s) => keys.includes(s.key)) : g.slots,
        }))
        .filter((g) => g.slots.length > 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [only?.join("|"), exclude?.join("|"), keys?.join("|")],
  );
  /* Only the slots shown here are written on save, so two instances on
     different tabs can never overwrite each other's rows. */
  const allSlots = useMemo(() => groups.flatMap((g) => g.slots), [groups]);

  useEffect(() => {
    if (!sb) return;
    (async () => {
      const { data } = await sb.from("site_settings").select("*");
      const v: Record<string, string> = {};
      data?.forEach((r: { key: string; value: string | null }) => {
        if (r.key.startsWith(IMAGE_KEY_PREFIX)) {
          v[r.key.slice(IMAGE_KEY_PREFIX.length)] = r.value ?? "";
        }
      });
      setValues(v);
      setStored(v);
      setLoading(false);
    })();
  }, [sb]);

  if (!sb)
    return (
      <div className="border border-copper/40 bg-copper/5 p-6 text-sm text-ink/70">
        Supabase isn&apos;t configured yet — see SETUP.md.
      </div>
    );

  const save = async () => {
    setSaving(true);
    setError(null);
    /* Every slot is written, including the empty ones. An emptied row has to
       reach the database or "Use default" would only ever work until the next
       reload — the stale override would still be sitting there. */
    const { error: err } = await sb.from("site_settings").upsert(
      allSlots.map((s) => ({
        key: IMAGE_KEY_PREFIX + s.key,
        value: (values[s.key] ?? "").trim(),
      })),
    );
    if (err) {
      setError(err.message);
      setSaving(false);
      return;
    }
    /* Fire-and-forget, and after the write: pages revalidate within a minute
       anyway, so a failed purge is slow, not wrong. */
    void fetch("/api/revalidate", { method: "POST" }).catch(() => {});
    setStored({ ...values });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const changed = allSlots.filter((s) => (values[s.key] ?? "").trim()).length;
  const unsaved = allSlots.filter(
    (s) => (values[s.key] ?? "").trim() !== (stored[s.key] ?? "").trim(),
  ).length;

  return (
    <div className="max-w-3xl">
      {intro ?? (
      <p className="text-sm text-ink/60">
        The photography built into the layout: the banners at the top of Tours,
        Destinations, Experiences, Services, About, Blog, Gallery and Book, the
        region tiles, the experience cards, the homepage route tiles and the closing band. Leave a slot
        empty to keep the built-in image.
      </p>
      )}
      <p className="mt-1 text-sm text-ink/40">
        {changed} of {allSlots.length} {allSlots.length === 1 ? "photo" : "photos"} customised.
        Saving updates the live site within seconds.
      </p>

      {loading ? (
        <p className="mt-8 flex items-center gap-2 text-sm text-ink/50">
          <Loader2 size={15} className="animate-spin" /> Loading…
        </p>
      ) : (
        <>
          {groups.map((g) => (
            <div
              key={g.group}
              className="mt-8 border border-ink/10 bg-white/70 p-6 md:p-8"
            >
              <h2 className="font-display text-2xl text-ink">{g.group}</h2>
              <div className="mt-6 space-y-7">
                {g.slots.map((slot) => {
                  const custom = Boolean((values[slot.key] ?? "").trim());
                  /* The first page the slot is on that has a real path of its
                     own; the site-wide ones are seen on any page. */
                  const page = SITE_PAGES.find((p) => slot.pages.includes(p.id));
                  return (
                    <div key={slot.key} className="border-t border-ink/10 pt-6 first:border-0 first:pt-0">
                      <div className="mb-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <h3 className="eyebrow text-ink/70">{slot.label}</h3>
                        <span className="bg-dune px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] text-ink/55">
                          {slot.ratio}
                        </span>
                        <span
                          className={`text-[10px] uppercase tracking-[0.12em] ${
                            custom ? "text-copper-deep" : "text-ink/35"
                          }`}
                        >
                          {custom ? "Your photo" : "Built-in photo"}
                        </span>
                        {page && (
                          <a
                            href={page.path}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ml-auto inline-flex items-center gap-1 text-[11px] text-ink/45 transition-colors hover:text-copper-deep"
                          >
                            View on site <ExternalLink size={11} />
                          </a>
                        )}
                      </div>
                      <ImageField
                        value={values[slot.key] ?? ""}
                        onChange={(v) =>
                          setValues((s) => ({ ...s, [slot.key]: v }))
                        }
                        fallbackSrc={slot.fallback.src}
                        folder={`slots/${slot.key}`}
                        hint={slot.help}
                        aspect={slot.aspect}
                        minWidth={slot.minWidth}
                        picker
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="sticky bottom-0 mt-6 flex flex-wrap items-center gap-4 border-t border-ink/10 bg-sand/95 py-4 backdrop-blur">
            <button
              onClick={save}
              disabled={saving}
              className="inline-flex items-center gap-2 bg-ink px-6 py-3 text-[12px] uppercase tracking-[0.14em] text-sand transition-colors hover:bg-copper disabled:opacity-60"
            >
              {saving ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Save size={14} />
              )}
              Save images
            </button>
            {unsaved > 0 && !saving && !saved && (
              <span className="text-sm text-amber-800">
                {unsaved} unsaved {unsaved === 1 ? "change" : "changes"}
              </span>
            )}
            {saved && (
              <span className="inline-flex items-center gap-1.5 text-sm text-moss">
                <Check size={15} /> Saved, the live site is refreshing
              </span>
            )}
            {error && <span className="text-sm text-red-700">{error}</span>}
          </div>
        </>
      )}
    </div>
  );
}

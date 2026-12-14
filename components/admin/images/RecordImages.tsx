"use client";

import { useEffect, useState } from "react";
import { Check, ExternalLink, Loader2, Save } from "lucide-react";
import ImageField, { type UploadedImage } from "@/components/admin/ImageField";
import { refreshSite } from "@/components/admin/EntityManager";
import { getBrowserSupabase } from "@/lib/supabase/client";

/**
 * One photograph per record, edited in a list: tours, destinations, the fleet
 * and the gallery. Each row saves on its own, so replacing one tour's cover
 * never touches another row, and each save purges the live pages.
 *
 * Only the image column (and, for the gallery, the metadata that belongs to
 * the file) is written. Titles, prices and copy stay with the full editors in
 * Content, which this page links to.
 */

type Row = Record<string, unknown> & { id: string };

export type RecordImagesConfig = {
  table: "tours" | "destinations" | "vehicles" | "gallery";
  /** The column holding the photo URL. */
  column: "image" | "src";
  /** Extra columns to read for labels. */
  select: string;
  order: string;
  label: (r: Row) => string;
  sub?: (r: Row) => string;
  /** Public page for a row, to check the result. */
  href?: (r: Row) => string | null;
  folder: string;
  hint: string;
  /** Where the full record editor lives. */
  editorHref: string;
  intro: string;
  allowUrl?: boolean;
  /** Gallery rows also store the file's size and blur-up preview. */
  storesMeta?: boolean;
};

export default function RecordImages({ config }: { config: RecordImagesConfig }) {
  const sb = getBrowserSupabase();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [meta, setMeta] = useState<Record<string, UploadedImage>>({});
  const [state, setState] = useState<Record<string, "saving" | "saved" | string>>({});
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!sb) return;
    let live = true;
    (async () => {
      const { data, error } = await sb
        .from(config.table)
        .select(`id, ${config.column}, ${config.select}`)
        .order(config.order, { ascending: true });
      if (!live) return;
      if (error) setLoadError(error.message);
      setRows((data as unknown as Row[]) ?? []);
    })();
    return () => {
      live = false;
    };
  }, [sb, config]);

  if (!sb) return null;

  const current = (r: Row) => draft[r.id] ?? String(r[config.column] ?? "");
  const dirty = (r: Row) => draft[r.id] !== undefined && draft[r.id] !== String(r[config.column] ?? "");

  const save = async (r: Row) => {
    setState((s) => ({ ...s, [r.id]: "saving" }));
    const url = current(r).trim();
    const payload: Record<string, unknown> = { [config.column]: url };
    const m = meta[r.id];
    if (config.storesMeta && m && m.url === url) {
      payload.width = m.width;
      payload.height = m.height;
      payload.blur_data_url = m.blurDataURL;
    }
    const { error } = await sb.from(config.table).update(payload).eq("id", r.id);
    if (error) {
      setState((s) => ({ ...s, [r.id]: error.message }));
      return;
    }
    setRows((rs) => rs?.map((x) => (x.id === r.id ? { ...x, ...payload } : x)) ?? rs);
    setDraft((d) => {
      const n = { ...d };
      delete n[r.id];
      return n;
    });
    refreshSite();
    setState((s) => ({ ...s, [r.id]: "saved" }));
    setTimeout(() => setState((s) => ({ ...s, [r.id]: "" })), 2500);
  };

  return (
    <div>
      <p className="max-w-2xl text-sm text-ink/60">{config.intro}</p>
      <p className="mt-1 text-sm text-ink/40">
        Titles, text and new entries are edited in{" "}
        <a href={config.editorHref} className="underline decoration-dotted underline-offset-2 hover:text-copper">
          Content
        </a>
        .
      </p>

      {loadError && <p className="mt-6 text-sm text-red-700">{loadError}</p>}
      {rows === null ? (
        <p className="mt-8 flex items-center gap-2 text-sm text-ink/50">
          <Loader2 size={15} className="animate-spin" /> Loading…
        </p>
      ) : rows.length === 0 ? (
        <p className="mt-8 text-sm text-ink/50">Nothing here yet.</p>
      ) : (
        <ul className="mt-6 space-y-5">
          {rows.map((r) => {
            const st = state[r.id] ?? "";
            const link = config.href?.(r);
            return (
              <li key={r.id} className="border border-ink/10 bg-white/70 p-5 md:p-6">
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <div>
                    <h3 className="font-display text-xl text-ink">{config.label(r)}</h3>
                    {config.sub && <p className="text-[12px] text-ink/45">{config.sub(r)}</p>}
                  </div>
                  {link && (
                    <a
                      href={link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[12px] text-ink/50 hover:text-copper"
                    >
                      View page <ExternalLink size={12} />
                    </a>
                  )}
                </div>
                <ImageField
                  value={current(r)}
                  onChange={(v) => setDraft((d) => ({ ...d, [r.id]: v }))}
                  onUploaded={(m) => setMeta((s) => ({ ...s, [r.id]: m }))}
                  folder={`${config.folder}/${String(r.slug ?? r.id)}`}
                  hint={config.hint}
                  allowUrl={config.allowUrl ?? true}
                  compact
                />
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => save(r)}
                    disabled={!dirty(r) || st === "saving"}
                    className="inline-flex items-center gap-2 bg-ink px-5 py-2.5 text-[11px] uppercase tracking-[0.14em] text-sand transition-colors hover:bg-copper disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {st === "saving" ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
                    Save
                  </button>
                  {st === "saved" && (
                    <span className="inline-flex items-center gap-1.5 text-sm text-moss">
                      <Check size={15} /> Saved, the live page is refreshing
                    </span>
                  )}
                  {st && st !== "saving" && st !== "saved" && (
                    <span className="text-sm text-red-700">{st}</span>
                  )}
                  {dirty(r) && st === "" && (
                    <span className="text-[12px] text-copper">Unsaved change</span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

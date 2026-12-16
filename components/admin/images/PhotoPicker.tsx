"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Check, Loader2, X } from "lucide-react";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { photoLibrary } from "@/lib/media/slots";

/**
 * "Choose photo": pick a picture that already exists instead of uploading.
 *
 * Two shelves:
 *  - **Site photos**: the photography the site ships with (lib/media), so a
 *    slot can borrow a photo used elsewhere, or go back to one it used before.
 *  - **Earlier uploads**: files already uploaded for this slot or table, so
 *    trying a new photo and changing your mind never means uploading again.
 *    The `media` bucket is public-read, so listing it needs no new policy.
 *
 * Picking only fills the field. Nothing is written until the page's Save.
 */
type Upload = { src: string; name: string; at: string | null };

export default function PhotoPicker({
  folder,
  current,
  onPick,
  onClose,
}: {
  /** The bucket folder this field uploads to. */
  folder: string;
  /** The src shown now, so it can be marked. */
  current: string;
  onPick: (src: string) => void;
  onClose: () => void;
}) {
  const sb = getBrowserSupabase();
  const [shelf, setShelf] = useState<"library" | "uploads">("library");
  const [uploads, setUploads] = useState<Upload[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (shelf !== "uploads" || uploads || !sb) return;
    (async () => {
      const { data, error } = await sb.storage.from("media").list(folder, {
        limit: 60,
        sortBy: { column: "created_at", order: "desc" },
      });
      if (error) {
        setErr(error.message);
        setUploads([]);
        return;
      }
      setUploads(
        (data ?? [])
          /* Folders come back as entries with no id. */
          .filter((f) => f.id && /\.(webp|jpe?g|png|avif)$/i.test(f.name))
          .map((f) => ({
            src: sb.storage.from("media").getPublicUrl(`${folder}/${f.name}`).data.publicUrl,
            name: f.name,
            at: f.created_at ?? null,
          })),
      );
    })();
  }, [shelf, uploads, sb, folder]);

  const items =
    shelf === "library"
      ? photoLibrary.map((a) => ({ src: a.src, title: a.depicts || a.alt }))
      : (uploads ?? []).map((u) => ({
          src: u.src,
          title: u.at ? `Uploaded ${new Date(u.at).toLocaleDateString()}` : u.name,
        }));

  return (
    <div className="border border-ink/10 bg-white p-4">
      <div className="flex items-center justify-between gap-4">
        <div role="tablist" aria-label="Photo source" className="flex gap-1">
          {(
            [
              ["library", "Site photos"],
              ["uploads", "Earlier uploads"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={shelf === id}
              onClick={() => setShelf(id)}
              className={`px-3 py-1.5 text-[12px] uppercase tracking-[0.12em] transition-colors ${
                shelf === id ? "bg-ink text-sand" : "text-ink/55 hover:text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close photo chooser"
          className="p-1.5 text-ink/45 transition-colors hover:text-ink"
        >
          <X size={16} />
        </button>
      </div>

      {shelf === "uploads" && !uploads ? (
        <p className="mt-4 flex items-center gap-2 text-[12px] text-ink/50">
          <Loader2 size={14} className="animate-spin" /> Loading uploads…
        </p>
      ) : items.length === 0 ? (
        <p className="mt-4 text-[12px] text-ink/50">
          {err ?? "Nothing uploaded for this spot yet. Use Upload to add the first photo."}
        </p>
      ) : (
        <ul className="mt-4 grid max-h-72 grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-4 md:grid-cols-5">
          {items.map((it) => {
            const on = it.src === current;
            return (
              <li key={it.src}>
                <button
                  type="button"
                  onClick={() => onPick(it.src)}
                  title={it.title}
                  aria-label={`Use ${it.title}`}
                  aria-pressed={on}
                  className={`group relative block aspect-[4/3] w-full overflow-hidden border bg-dune transition ${
                    on ? "border-copper ring-2 ring-copper" : "border-ink/10 hover:border-copper"
                  }`}
                >
                  <Image
                    src={it.src}
                    alt=""
                    fill
                    sizes="140px"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  {on && (
                    <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-copper text-sand">
                      <Check size={12} />
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

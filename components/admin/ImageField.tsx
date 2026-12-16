"use client";

import { useId, useRef, useState } from "react";
import { AlertTriangle, ImageUp, Images, Loader2, RotateCcw, X } from "lucide-react";
import PhotoPicker from "@/components/admin/images/PhotoPicker";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { formatBytes, prepareImage } from "@/lib/media/optimize-upload";

/**
 * One editable picture: preview, upload, paste-a-URL, clear.
 *
 * ── Why an uploader and not just the text box ──────────────────────────────
 *
 * Every image in this admin was a plain text input holding a URL, with a
 * thumbnail underneath if the URL happened to resolve. That is a developer's
 * control: it assumes you already have the file hosted somewhere, know its
 * address, and can paste it. The client has a photograph on a phone. Between
 * those two facts sat a deploy, or an email to the developer, which is exactly
 * the dependency this field removes.
 *
 * ── Where the file goes ────────────────────────────────────────────────────
 *
 * Straight to the `media` bucket in this project's own Supabase Storage — the
 * one the hero video and poster already live in, public-read, so no signing,
 * no proxy route and no new infrastructure. `next.config.mjs` already allows
 * `*.supabase.co` under `images.remotePatterns`, so the URL that comes back is
 * immediately usable by next/image; nothing else has to be told about it.
 *
 * Uploads are `upsert: false` under a timestamped name, so a re-upload never
 * overwrites a file another record still points at, and `cacheControl` is a
 * year because the name is unique — the URL for a given file never needs to be
 * re-fetched, and a changed picture is a different URL.
 *
 * ── What happens to the file first ─────────────────────────────────────────
 *
 * `prepareImage` (lib/media/optimize-upload.ts) runs in the browser before the
 * upload: it checks the file is a photo, turns it upright, caps the long edge at
 * 2560px, re-encodes to WebP and drops EXIF (including a phone's GPS position).
 * 2560px keeps every desktop slot sharp at 2x; next/image still serves each
 * visitor a sized AVIF/WebP from it.
 */

const ACCEPT = "image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif";

/** What an upload produced, for tables that store more than the URL. */
export type UploadedImage = {
  url: string;
  width: number;
  height: number;
  blurDataURL: string;
};

export default function ImageField({
  value,
  onChange,
  /** Shown when the field is empty — the picture the site uses by default. */
  fallbackSrc,
  /** Folder inside the bucket, so uploads stay sorted by what they are for. */
  folder = "uploads",
  hint,
  compact = false,
  allowUrl = true,
  onUploaded,
  aspect,
  minWidth,
  picker = false,
}: {
  value: string;
  onChange: (next: string) => void;
  fallbackSrc?: string;
  folder?: string;
  hint?: string;
  compact?: boolean;
  /** Show the paste-a-URL box. Off where only uploads are honoured (fleet). */
  allowUrl?: boolean;
  /** Called after a successful upload, with the stored file's metadata. */
  onUploaded?: (img: UploadedImage) => void;
  /** The slot's shape (width ÷ height): the preview is drawn in it, and a
      photo of a very different shape gets a cropping warning. */
  aspect?: number;
  /** Below this width a photo is flagged as likely to look soft. */
  minWidth?: number;
  /** Offer "Choose photo": the site's library and earlier uploads here. */
  picker?: boolean;
}) {
  const sb = getBrowserSupabase();
  const inputId = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [warn, setWarn] = useState<string | null>(null);
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [picking, setPicking] = useState(false);

  /* Plain-language checks against the slot, run on whatever the preview
     loads: a fresh upload, a pasted URL or a library pick. Advice, not a
     block: the admin may know the crop works. */
  const check = (w: number, h: number) => {
    const msgs: string[] = [];
    if (minWidth && w < minWidth)
      msgs.push(`At ${w}px wide it may look soft here; ${minWidth}px or more is best.`);
    if (aspect && Math.abs(Math.log(w / h / aspect)) > Math.log(1.3))
      msgs.push(
        `This photo is ${w > h ? "landscape" : w < h ? "upright" : "square"} but the slot is ${
          aspect > 1.05 ? "landscape" : aspect < 0.95 ? "upright" : "square"
        }${Math.abs(Math.log(w / h / aspect)) > Math.log(1.8) ? ", so a lot of it will be cropped away" : ", so its edges will be cropped"}.`,
      );
    setWarn(msgs.length ? msgs.join(" ") : null);
  };

  const shown = value.trim() || fallbackSrc || "";
  const isOverride = Boolean(value.trim());

  const upload = async (file: File) => {
    setError(null);
    setNote(null);
    setWarn(null);
    if (!sb) {
      setError("Not signed in to Supabase. Reload the admin and try again.");
      return;
    }
    setBusy(true);
    try {
      const img = await prepareImage(file);
      /* Sanitised and timestamped: Storage keys are URL path segments, so
         spaces and accents in a phone's filename would come back
         percent-encoded and be a nuisance to read in the bucket forever. */
      const dot = file.name.lastIndexOf(".");
      const stem = (dot > -1 ? file.name.slice(0, dot) : file.name)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 48);
      const path = `${folder}/${Date.now()}-${stem || "image"}.${img.ext}`;

      const { error: upErr } = await sb.storage.from("media").upload(path, img.blob, {
        cacheControl: "31536000",
        upsert: false,
        contentType: img.ext === "webp" ? "image/webp" : "image/jpeg",
      });
      if (upErr) throw new Error(upErr.message);

      const { data } = sb.storage.from("media").getPublicUrl(path);
      onChange(data.publicUrl);
      onUploaded?.({
        url: data.publicUrl,
        width: img.width,
        height: img.height,
        blurDataURL: img.blurDataURL,
      });
      setNote(
        `Uploaded ${img.width}×${img.height}, ${formatBytes(img.bytesBefore)} → ${formatBytes(img.bytesAfter)}, location data removed. Remember to save.` +
          (img.warning ? ` ${img.warning}` : ""),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "The upload failed. Please try again.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-start gap-4">
        <div
          className={`relative shrink-0 overflow-hidden border border-ink/10 bg-dune ${
            aspect ? "h-28" : compact ? "h-20 w-28" : "h-28 w-44"
          }`}
          /* Drawn in the slot's own shape, so the crop the site will make is
             the crop the admin sees. */
          style={aspect ? { width: Math.round(Math.min(220, Math.max(72, 112 * aspect))) } : undefined}
        >
          {shown ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={shown}
              alt=""
              className="h-full w-full object-cover"
              /* A broken URL is the single most likely thing to be wrong in
                 this field, and a silently blank box tells the admin nothing.
                 Failing loudly here is the whole point of a preview. */
              onError={() => {
                setDims(null);
                setError("That URL did not load as an image.");
              }}
              onLoad={(e) => {
                const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
                setDims({ w, h });
                if (isOverride) check(w, h);
                else setWarn(null);
              }}
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-[11px] uppercase tracking-[0.14em] text-ink/35">
              No image
            </span>
          )}
          {busy && (
            <span className="absolute inset-0 flex items-center justify-center bg-ink/50 text-sand">
              <Loader2 size={18} className="animate-spin" />
            </span>
          )}
          {!isOverride && shown && (
            <span className="absolute inset-x-0 bottom-0 bg-ink/70 px-1.5 py-0.5 text-center text-[10px] uppercase tracking-[0.12em] text-sand">
              Default
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <label
              htmlFor={inputId}
              className="inline-flex cursor-pointer items-center gap-2 border border-ink/15 bg-white px-3 py-2 text-[12px] uppercase tracking-[0.12em] text-ink/70 transition-colors hover:border-copper hover:text-copper-deep"
            >
              <ImageUp size={14} />
              {busy ? "Uploading…" : "Upload"}
            </label>
            <input
              ref={fileRef}
              id={inputId}
              type="file"
              accept={ACCEPT}
              className="sr-only"
              disabled={busy}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void upload(f);
              }}
            />
            {picker && (
              <button
                type="button"
                aria-expanded={picking}
                onClick={() => setPicking((p) => !p)}
                className={`inline-flex items-center gap-2 border px-3 py-2 text-[12px] uppercase tracking-[0.12em] transition-colors ${
                  picking
                    ? "border-copper bg-copper/5 text-copper-deep"
                    : "border-ink/15 bg-white text-ink/70 hover:border-copper hover:text-copper-deep"
                }`}
              >
                <Images size={14} /> Choose photo
              </button>
            )}
            {isOverride && (
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setWarn(null);
                  onChange("");
                }}
                className="inline-flex items-center gap-2 border border-ink/15 bg-white px-3 py-2 text-[12px] uppercase tracking-[0.12em] text-ink/55 transition-colors hover:border-red-300 hover:text-red-700"
              >
                {fallbackSrc ? <RotateCcw size={14} /> : <X size={14} />}
                {fallbackSrc ? "Use default" : "Clear"}
              </button>
            )}
          </div>

          {allowUrl && (
          <input
            type="text"
            value={value}
            placeholder={
              fallbackSrc
                ? "Using the built-in image"
                : "…or paste an image URL"
            }
            onChange={(e) => {
              setError(null);
              onChange(e.target.value);
            }}
            className="w-full border border-ink/15 bg-white px-3 py-2 text-[12px] text-ink/70 focus:border-copper focus:outline-none"
          />
          )}
          {dims && (
            <p className="text-[11px] text-ink/45">
              {isOverride ? "Your photo" : "Built-in photo"}: {dims.w} × {dims.h} px
            </p>
          )}
          {note && <p className="text-[11px] text-moss">{note}</p>}
          {warn && (
            <p className="flex items-start gap-1.5 text-[11px] text-amber-800">
              <AlertTriangle size={12} className="mt-px shrink-0" />
              {warn}
            </p>
          )}
          {hint && <p className="text-[11px] text-ink/40">{hint}</p>}
        </div>
      </div>

      {picker && picking && (
        <PhotoPicker
          folder={folder}
          current={value.trim() || fallbackSrc || ""}
          onPick={(src) => {
            setError(null);
            setNote("Photo chosen. Remember to save.");
            onChange(src);
            setPicking(false);
          }}
          onClose={() => setPicking(false)}
        />
      )}

      {error && (
        <p className="flex items-start gap-2 border border-red-300 bg-red-50 px-3 py-2 text-[12px] text-red-800">
          <AlertTriangle size={14} className="mt-0.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

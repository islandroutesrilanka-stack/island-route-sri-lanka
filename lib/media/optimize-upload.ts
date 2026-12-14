/**
 * Prepare a photograph for upload, in the browser, before it leaves the
 * owner's phone or laptop.
 *
 * - **Validates** the file is a photo the browser can decode (JPEG, PNG, WebP,
 *   AVIF; HEIC only where the browser itself reads it, i.e. Safari).
 * - **Turns it upright** using the camera's orientation tag, so a portrait
 *   phone shot is not uploaded sideways.
 * - **Resizes** so the long edge is at most 2560px. That is more than the widest
 *   slot on the site asks for at 2x; anything bigger is upload time and
 *   storage, not quality. next/image still serves each visitor a sized
 *   AVIF/WebP from this master.
 * - **Re-encodes** to WebP (JPEG where the browser cannot write WebP). Drawing
 *   to a canvas keeps only pixels, so EXIF goes, including the GPS position a
 *   phone writes into every photo.
 * - **Makes the blur-up preview** (a 16px WebP data URL), and reports the
 *   dimensions, for the tables that store them (gallery).
 */

export const MAX_EDGE = 2560;
/** Raw input ceiling: generous because the file is shrunk before upload. */
export const MAX_INPUT_BYTES = 40 * 1024 * 1024;
/** Below this on the long edge the photo will look soft in a full-width slot. */
export const SOFT_EDGE = 1400;

export type PreparedImage = {
  blob: Blob;
  ext: "webp" | "jpg";
  width: number;
  height: number;
  blurDataURL: string;
  bytesBefore: number;
  bytesAfter: number;
  /** A short human warning, e.g. the photo is small; null when all is well. */
  warning: string | null;
};

const READABLE = /^image\/(jpeg|png|webp|avif|heic|heif)$/i;

function canvasBlob(c: HTMLCanvasElement, type: string, q: number) {
  return new Promise<Blob | null>((res) => c.toBlob(res, type, q));
}

async function decode(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if ("createImageBitmap" in window) {
    try {
      return await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
      /* fall through to <img>, which some browsers decode more formats with */
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function prepareImage(file: File): Promise<PreparedImage> {
  if (file.type && !READABLE.test(file.type)) {
    throw new Error(
      "That file is not a photo this uploader can read. Please choose a JPEG, PNG or WebP.",
    );
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error(
      `That file is ${(file.size / 1024 / 1024).toFixed(0)} MB. Please choose one under 40 MB.`,
    );
  }

  let src: ImageBitmap | HTMLImageElement;
  try {
    src = await decode(file);
  } catch {
    throw new Error(
      /hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name)
        ? "This browser cannot read HEIC photos. On iPhone, set Camera → Formats → Most Compatible, or export the photo as JPEG first."
        : "That file could not be opened as an image. It may be damaged; try exporting it again as JPEG.",
    );
  }

  const w0 = "naturalWidth" in src ? src.naturalWidth : src.width;
  const h0 = "naturalHeight" in src ? src.naturalHeight : src.height;
  if (!w0 || !h0) throw new Error("That image has no size. Please try another file.");

  const scale = Math.min(1, MAX_EDGE / Math.max(w0, h0));
  const width = Math.round(w0 * scale);
  const height = Math.round(h0 * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser could not process the image.");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(src, 0, 0, width, height);

  let blob = await canvasBlob(canvas, "image/webp", 0.84);
  let ext: PreparedImage["ext"] = "webp";
  if (!blob || blob.type !== "image/webp") {
    blob = await canvasBlob(canvas, "image/jpeg", 0.86);
    ext = "jpg";
  }
  if (!blob) throw new Error("This browser could not encode the image.");

  // 16px-wide blur placeholder, same recipe as the site's own photos.
  const tw = 16;
  const th = Math.max(1, Math.round((16 * height) / width));
  const tiny = document.createElement("canvas");
  tiny.width = tw;
  tiny.height = th;
  tiny.getContext("2d")?.drawImage(canvas, 0, 0, tw, th);
  let blurDataURL = tiny.toDataURL("image/webp", 0.5);
  if (!blurDataURL.startsWith("data:image/webp")) blurDataURL = tiny.toDataURL("image/jpeg", 0.5);

  if ("close" in src) src.close();

  const longEdge = Math.max(w0, h0);
  return {
    blob,
    ext,
    width,
    height,
    blurDataURL,
    bytesBefore: file.size,
    bytesAfter: blob.size,
    warning:
      longEdge < SOFT_EDGE
        ? `This photo is only ${w0}×${h0}px, so it may look soft in large slots. A larger original is better.`
        : null,
  };
}

export const formatBytes = (n: number) =>
  n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;

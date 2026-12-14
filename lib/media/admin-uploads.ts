/**
 * Photographs uploaded through the admin (Admin → Image manager, or any image
 * field) land in this project's public `media` bucket in Supabase Storage.
 *
 * Some content fields can only be trusted when they hold one of those uploads.
 * The vehicle `image` column is the case in point: it used to carry render
 * URLs of a class of car rather than ours, so the site ignored it and drew a
 * "Photograph of our car coming soon" panel instead. An upload is different. It
 * is a file the owner chose in the admin, for this vehicle, on purpose, so it
 * replaces the panel. A pasted path to an old render still does not.
 */
export const ADMIN_UPLOAD_PATH = "/storage/v1/object/public/media/";

export function isAdminUpload(url: string | null | undefined): url is string {
  return Boolean(url && /^https:\/\/[^/]+\.supabase\.co\//.test(url) && url.includes(ADMIN_UPLOAD_PATH));
}

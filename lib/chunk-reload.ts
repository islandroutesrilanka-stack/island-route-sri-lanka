/**
 * Recovery for "missing chunk" errors after a deploy.
 *
 * A visitor whose page was loaded from the previous build (or who arrives in
 * the seconds while a new build propagates) can ask for a JS chunk the CDN
 * does not serve yet / any more. webpack throws ChunkLoadError, the error
 * boundary renders, and a plain reload fixes it. So the boundaries reload once,
 * automatically, for that one class of error.
 *
 * Loop guard: the reload time is stored in sessionStorage. Another automatic
 * reload is refused within RELOAD_WINDOW_MS of the last one, so a chunk that
 * is genuinely broken shows the error page after a single retry. If
 * sessionStorage is unavailable (privacy mode, blocked storage) we never
 * auto-reload, because the guard could not be enforced.
 */

const KEY = "ir:chunk-reload-at";
const RELOAD_WINDOW_MS = 2 * 60 * 1000;

const CHUNK_ERROR =
  /ChunkLoadError|Loading (CSS )?chunk [\w-]+ failed|Failed to fetch dynamically imported module|Importing a module script failed/i;

export function isChunkLoadError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const { name, message } = error as { name?: unknown; message?: unknown };
  return (
    name === "ChunkLoadError" ||
    (typeof message === "string" && CHUNK_ERROR.test(message))
  );
}

/** Reloads the page once for a chunk error. Returns true if a reload was started. */
export function reloadOnceForChunkError(error: unknown): boolean {
  if (typeof window === "undefined" || !isChunkLoadError(error)) return false;
  try {
    const last = Number(window.sessionStorage.getItem(KEY) ?? 0);
    if (Number.isFinite(last) && Date.now() - last < RELOAD_WINDOW_MS) return false;
    window.sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}

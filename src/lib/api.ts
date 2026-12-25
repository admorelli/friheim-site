/** Where the status/news islands find the intermediate API.
 *
 * PUBLIC_FRIHEIM_API_BASE is a public build-time value (never a
 * secret; the database stays behind the API either way):
 * - unset/empty: same-origin /api/* — the local container proxies it
 *   to friheim-api.
 * - "none": no public API yet (GitHub Pages today). Islands show the
 *   honest "unavailable" status fallback (news falls back to the
 *   static items in src/data/news.ts) without a doomed request.
 * - "https://api.example": public API base; its CORS must allow only
 *   the site origin (https://admorelli.github.io or the custom
 *   domain). Registration stays manual until that API is hardened
 *   (captcha/email, separate write user) — see friheim-api. */
const configured = (import.meta.env.PUBLIC_FRIHEIM_API_BASE ?? "").trim();

export function apiUrl(path: string): string | null {
  if (configured === "none") return null;
  return `${configured.replace(/\/$/, "")}${path}`;
}

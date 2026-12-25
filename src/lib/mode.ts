/** Build mode (Allan, 2026-12-25).
 *
 * - "full" (default): the complete website — home, how to play,
 *   status, rules, FAQ, contact and the account panel. This is what
 *   the hosted site (Docker today, public host later) serves,
 *   same-origin with the API so panel cookies stay httpOnly.
 * - "devlog": GitHub Pages only. A development-news site: devlog
 *   home, news archive and links to the public repos/releases.
 *   No sign-in, no panel, no live status — a static host must never
 *   collect passwords, and invented status would be a lie.
 *
 * Set at build time: FRIHEIM_SITE_MODE=devlog npm run build.
 * The Pages workflow sets it; the Docker build does not. */
export const isDevlog = import.meta.env.FRIHEIM_SITE_MODE === "devlog";

/** Prefix an internal path with the Astro base path.
 * On GitHub Pages the site lives under /friheim-site/; on a custom
 * domain or in the local container the base is /. Internal links must
 * go through here so both work without code changes. */
const base = import.meta.env.BASE_URL.replace(/\/$/, "");

export function withBase(path = "/"): string {
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

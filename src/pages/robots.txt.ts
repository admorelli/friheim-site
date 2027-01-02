import type { APIRoute } from "astro";
import { isDevlog } from "../lib/mode";

/** robots.txt generated at build time, next to the sitemap it
 * points at. The account panel and registration routes are never
 * for crawlers; in devlog mode they are not even published. */
export const GET: APIRoute = ({ site }) => {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, "/");
  const origin = (site?.origin ?? "https://admorelli.github.io").replace(/\/$/, "");
  const disallow = isDevlog
    ? ""
    : ["panel/", "register/", "registo/", "registro/"]
        .map((path) => `Disallow: ${base}${path}\n`)
        .join("");
  const body =
    `User-agent: *\nAllow: /\n${disallow}\n` +
    `Sitemap: ${origin}${base}sitemap.xml\n`;
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};

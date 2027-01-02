import type { APIRoute } from "astro";
import { isDevlog } from "../lib/mode";
import { newsItems } from "../data/news";

/** Sitemap generated at build time so it always matches what this
 * build actually publishes: the GitHub Pages devlog only ships home
 * and news (the rest is pruned), the full site ships its public
 * pages but never the account panel. URLs are built from the same
 * site/base env as every other link, so a custom domain needs no
 * code change. */
export const GET: APIRoute = ({ site }) => {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, "/");
  const origin = (site?.origin ?? "https://admorelli.github.io").replace(/\/$/, "");
  const lastNews = newsItems[0]?.date;
  const pages: { path: string; lastmod?: string; priority: string }[] = isDevlog
    ? [
        { path: "", lastmod: lastNews, priority: "1.0" },
        { path: "news/", lastmod: lastNews, priority: "0.9" },
      ]
    : [
        { path: "", lastmod: lastNews, priority: "1.0" },
        { path: "news/", lastmod: lastNews, priority: "0.9" },
        { path: "how-to-play/", priority: "0.8" },
        { path: "status/", priority: "0.7" },
        { path: "rules/", priority: "0.7" },
        { path: "faq/", priority: "0.7" },
        { path: "contact/", priority: "0.5" },
      ];
  const urls = pages
    .map(
      (page) =>
        `  <url><loc>${origin}${base}${page.path}</loc>` +
        (page.lastmod ? `<lastmod>${page.lastmod}</lastmod>` : "") +
        `<priority>${page.priority}</priority></url>`,
    )
    .join("\n");
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};

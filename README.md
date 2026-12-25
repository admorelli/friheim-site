# Friheim Site

Website for **Friheim — Midgard Pure**, the free, no-pay-to-win
Ragnarok Renewal server family (Pure 1–5x, Swift 6–20x, Storm 50–100x).

## Architecture

```
browser -> this site (Astro static + /api proxy) -> friheim-api -> MariaDB
```

- **Astro, static output.** Node exists only at build time; production
  serves plain HTML/CSS with a tiny JS island for live status/news.
- **The site never talks to the database.** No DB credentials, no DB
  network, no DB ports. Dynamic data comes only from the intermediate
  API ([admorelli/friheim-api](https://github.com/admorelli/friheim-api),
  ASP.NET Core C#), proxied same-origin under `/api/*`.
- **Identity:** navy/teal/gold per the Friheim visual identity;
  executable tokens in `src/styles/tokens.css` (canonical copy from
  `friheim-assets/brand/tokens.css` — import, do not copy hex by hand).
- No Gravity assets, sprites or screenshots of content we do not run.

## Develop

```bash
npm ci
npm run dev     # Astro dev server
npm run build   # static output in dist/
```

## Run (Podman, local test)

```bash
podman build -t localhost/friheim-site:dev .
podman run --rm -p 127.0.0.1:18770:8080 \
  -e FRIHEIM_API_UPSTREAM=http://host.containers.internal:18771 \
  localhost/friheim-site:dev
```

Full local stack (site + API + throwaway test DB) lives in the
umbrella repo compose file. Production target: Cloudflare Tunnel
HTTPS in front of this container, API unpublished.

Prepared with AI assistance (Muse) and reviewed by the author.

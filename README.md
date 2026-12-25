# Friheim Site

Website for **Friheim — Midgard Pure**, the free, no-pay-to-win
Ragnarok Renewal server family (Pure, Swift and Storm — three
paces, each with a fixed XP rate set by Friheim; players choose
the server, never a rate).

## Architecture

```
browser -> this site (Astro static + /api proxy) -> friheim-api -> MariaDB
```

- **Astro, static output.** Node exists only at build time; production
  serves plain HTML/CSS with a tiny JS island for live status/news.
- **The site never talks to the database.** No DB credentials, no DB
  network, no DB ports. Dynamic data comes only from the intermediate
  API ([admorelli/friheim-api](https://github.com/admorelli/friheim-api),
  ASP.NET Core C#): proxied same-origin under `/api/*` in the local
  container, or via the public build-time `PUBLIC_FRIHEIM_API_BASE`
  when a public API exists. With no public API (`none`, the GitHub
  Pages default today) status shows an honest "unavailable"
  fallback — never invented numbers — and news falls back to the
  statically published items in `src/data/news.ts` (kept in sync
  with `friheim-api/news.json`). Registration stays manual until
  a public API is hardened (captcha/email, separate write user).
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

## GitHub Pages

The static site is live on GitHub Pages as a project site:
<https://admorelli.github.io/friheim-site/> (base path
`/friheim-site`, set in `astro.config.mjs`; internal links go through
`withBase()` in `src/lib/paths.ts`). Routes are English
(`/how-to-play/`, `/status/`, `/news/`, `/rules/`, `/faq/`,
`/contact/`); the old Portuguese routes redirect to them.

`.github/workflows/pages.yml` builds from `main` and deploys with
minimum permissions and no secrets (Pages source: GitHub Actions,
enabled by the owner on 2026-12-25).

Limits: Pages serves this static site only — never the API, the
database, patch downloads or Gravity game data. This repo is public.

Custom domain later, no code change: add the domain in Settings →
Pages (DNS `CNAME` to `admorelli.github.io`, HTTPS enforced there)
and set repo variables `FRIHEIM_SITE_URL=https://<domain>`,
`FRIHEIM_BASE_PATH=/`. When a public API exists, set repo variable
`PUBLIC_FRIHEIM_API_BASE=https://api.<domain>` and restrict the API's
CORS (`FRIHEIM_CORS_ORIGINS`) to the site origin only
(`https://admorelli.github.io` today — origin has no path).

English-first: UI strings live in `src/i18n/en.ts` (the source for
future translations); routes, docs and commits are English.

Prepared with AI assistance (Muse) and reviewed by the author.

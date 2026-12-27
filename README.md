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

Real local stack (site + panel + the three realm APIs, Allan
2026-12-25): `docker-compose.web.yml` in the umbrella repo serves
everything same-origin at <http://127.0.0.1:18780/> (panel at
`/panel/`). There is one global Friheim account: a single "Sign in"
in the header, login/logout/me only via `/api/pure/*` (the Pure API
is the global account API) and one session cookie (`friheim_panel`,
httpOnly, SameSite=Lax) that is never rewritten per realm. The
panel's Pure/Swift/Storm tabs only choose whose characters to view
(`GET /api/pure/me/characters?realm=<id>`, servers from
`GET /api/pure/me/realms`); switching realm never signs out. The
site proxies `/api/<realm>/*` to that realm's API over the dedicated
`friheim-web` network — Swift/Storm serve status/news only, and the
proxy refuses auth/me there and never forwards the session cookie
to them. Databases are never on that network and publish no ports.
Production target: HTTPS (custom domain) in front of this
container, APIs unpublished, `FRIHEIM_COOKIE_SECURE=1`.

The panel includes the graphical Auction House (Allan,
2026-12-27): Browse/Search, Buy Orders, Mine, Claims and History
per realm, through `/api/pure/ah/*?realm=<id>` on the global
account API only (the realm tabs select the economy, never a
sign-in). Buying a listing and cancelling my listing/buy order
are real escrow trades on the website — buying debits one of my
own characters, which must be logged out of the game, and the
item waits under Claims. Listing an item, creating a buy order,
selling into a buy order and collecting claims need the live
inventory and stay in game (`@ah list` / `@ah orders` /
`@ah claims`); the panel says so instead of faking them. Item
names are Gravity data: the panel shows item IDs, refine, cards,
grade and random options, and names are shown in game. The
Auction House is part of the panel, so the devlog/Pages build
prunes it with the rest of the panel — no sign-in, form or
authenticated Auction House ever reaches Pages.

Prices are multi-unit (Allan, 2026-12-27): zeny, barter items
(quantity of item #id), episode coins/tokens and other
valuables, Blessings, and credits earned through gameplay;
cosmetics are a separate segment and nothing is pay-to-win.
The panel shows each row's unit and filters by it
(`?currency=` on the API; the filter also learns new unit ids
from the API catalog/rows, so a new episode coin needs no site
rebuild). Only zeny can be bought or have buy-order escrow
cancelled on the website today; other units are paid/cancelled
in game where the live inventory/credit balance is checked,
and the panel says so per row. Cancelling a listing works for
every unit.

## Two build modes

One codebase, two builds (Allan, 2026-12-25):

- **Full site (default)** — home, how to play, status, rules, FAQ,
  contact and the account panel. Served by the hosted site (the
  Docker container today), same-origin with the API.
- **Development log** — `FRIHEIM_SITE_MODE=devlog npm run build`.
  Development news plus links to the public repos/releases only;
  every full-site page (sign-in, panel, status, …) is pruned from
  `dist/` after the build. This is the GitHub Pages build.

## GitHub Pages (development log)

The development log is live on GitHub Pages as a project site:
<https://admorelli.github.io/friheim-site/> (base path
`/friheim-site`, set in `astro.config.mjs`; internal links go through
`withBase()` in `src/lib/paths.ts`). It serves the devlog home and
`/news/` only — no sign-in, no panel, no live status.

`.github/workflows/pages.yml` builds from `main` and deploys with
minimum permissions and no secrets (Pages source: GitHub Actions,
enabled by the owner on 2026-12-25).

Limits: Pages serves this static site only — never the API, the
database, patch downloads or Gravity game data. This repo is public.

Custom domain later, no code change: add the domain in Settings →
Pages (DNS `CNAME` to `admorelli.github.io`, HTTPS enforced there)
and set repo variables `FRIHEIM_SITE_URL=https://<domain>`,
`FRIHEIM_BASE_PATH=/`. The devlog build never calls the API
(`PUBLIC_FRIHEIM_API_BASE=none` in the workflow); the full site's
public API, when it exists, belongs to the hosted site, not Pages.

English-first: UI strings live in `src/i18n/en.ts` (the source for
future translations); routes, docs and commits are English.

Prepared with AI assistance (Muse) and reviewed by the author.

# Friheim Site — agent guide

Astro static website for Friheim — Midgard Pure. Presentation only:
pages, identity tokens, and a tiny JS island for live status/news.

## Hard boundaries

- **Never talk to the database.** No DB credentials, drivers, ports or
  network in this repo/container. Dynamic data only via the
  intermediate API (`admorelli/friheim-api`): same-origin `/api/*`
  proxy locally, or `PUBLIC_FRIHEIM_API_BASE` when a public API
  exists; `none` shows the honest unavailable fallback.
- **GitHub Pages is the development log only** (Allan, 2026-12-25;
  project site `https://admorelli.github.io/friheim-site/`, base
  path via `FRIHEIM_BASE_PATH`, internal links through `withBase()`).
  The Pages workflow builds with `FRIHEIM_SITE_MODE=devlog`: devlog
  home + news + repo/release links, full-site pages pruned from
  `dist/` in `astro.config.mjs`. The full website and account panel
  are hosted separately (Docker), same-origin with the API — never
  put sign-in, panel or live status on Pages. Never the API,
  database, patch downloads or Gravity data on Pages either. Pages
  activation and custom domain are the owner's explicit decisions.
- **One global account** (Allan, 2026-12-25): a single "Sign in" in
  the header (never "Sign in · Pure/Swift/Storm"), login/logout/me
  only via `/api/pure/*`, one `friheim_panel` session cookie never
  rewritten per realm. The panel's realm tabs only choose whose
  characters/data to view (`/api/pure/me/characters?realm=<id>`,
  `/api/pure/me/realms`); switching realm never signs out.
  Swift/Storm APIs serve status/news only from this site.
- No Node in production: Astro builds static HTML/CSS/JS; the runtime
  container serves files and proxies `/api/*`. Node/TypeScript exist
  at build time only (Allan, 2026-12-25: Astro acceptable, no Node/TS
  services).
- Visual identity is normative: import `src/styles/tokens.css`, never
  copy hex by hand; Play gold unique, progress teal with numbers,
  badges for rhythm/state, AA contrast, no Gravity art.
- Content is ours: no official sprites/maps/screenshots, no fake
  counters, no superlatives, no placeholder text in production pages.
- Auction House panel (Allan, 2026-12-27): full-screen graphical
  AH in the panel (Browse, Sell/Publish preview, Buy Orders, My
  Listings, Claims, History; categories/filters rail left,
  results/publish right) per realm via `/api/pure/ah/*?realm=<id>`
  only — site -> API -> DB. The UI is the shared Market UI
  component vendored byte-for-byte from `friheim-market-ui/web`
  into `src/lib/market-ui/`; change it there first, then
  re-vendor. Empty search browses everything.
  never site -> DB, and never on the devlog/Pages build (pruned
  with the panel). Buy/cancel are real escrow actions; buying
  needs the paying character offline and delivers into Claims.
  Listing, buy-order creation, selling into an order and claim
  collection stay in game (`@ah ...`): say so honestly, never
  fake them. Item names are Gravity data: show IDs/properties.
  Multi-unit prices (Allan, 2026-12-27): zeny, barter items,
  episode coins/tokens/valuables, Blessings, credits earned in
  game; cosmetics a separate segment, never pay-to-win. Show
  each row's unit, filter by `?currency=`, learn new unit ids
  from the API catalog/rows. Only zeny buy / zeny buy-order
  cancel on the website; other units in game, said per row.
- XP rates are fixed per server and set by Friheim (Allan,
  2026-12-25): players choose the server, never a rate. Design
  ranges are internal — never publish them as a player choice or
  slider, and never invent an exact rate that is not decided;
  say "fixed rate set by Friheim".

## Language: English-first

- **English is the source language** for this repo — UI, routes,
  docs, comments and commit messages (Allan, 2026-12-25).
  Translations are generated later from the English source, never
  the other way round; conversation with Allan stays pt-PT.
- Shared UI strings (nav, buttons, states) live in
  `src/i18n/en.ts`; do not hard-code them in components. Page body
  copy stays in the pages until a second language exists.
- Routes are English (`/how-to-play/`, `/status/`, `/news/`,
  `/rules/`, `/faq/`, `/contact/`). The old Portuguese routes only
  exist as redirects in `astro.config.mjs` — do not link to them.
- News is published in English in both places, same date/tag/
  title/body: `friheim-api/news.json` (live `/api/news`) and
  `src/data/news.ts` (static copy GitHub Pages shows while there
  is no public API).

## Project-wide rules

- Friheim is free, no pay-to-win; the game server is authoritative.
- Layers: Presentation -> BLL -> DML, dependencies only downwards.
  YAGNI: smallest diff that proves the need, no speculative abstraction.
- No secrets, credentials, `.env` or private keys in git. No Gravity
  game data (GRF/System/BGM/sprites/tables) in any Friheim repo.
- Version locking lives in the umbrella repo `admorelli/friheim`
  (`versions.lock.json`); do not invent local version schemes.
- Small commits in English. AI-assisted work is disclosed as such.
- Do not push unless explicitly asked.

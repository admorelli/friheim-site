# Friheim Site — agent guide

Astro static website for Friheim — Midgard Pure. Presentation only:
pages, identity tokens, and a tiny JS island for live status/news.

## Hard boundaries

- **Never talk to the database.** No DB credentials, drivers, ports or
  network in this repo/container. Dynamic data only via the
  intermediate API (`admorelli/friheim-api`): same-origin `/api/*`
  proxy locally, or `PUBLIC_FRIHEIM_API_BASE` when a public API
  exists; `none` shows the honest unavailable fallback.
- **GitHub Pages hosts this static site only** (project site
  `https://admorelli.github.io/friheim-site/`, base path via
  `FRIHEIM_BASE_PATH`, internal links through `withBase()`). Never
  the API, database, patch downloads or Gravity data. Pages
  activation and custom domain are the owner's explicit decisions.
- No Node in production: Astro builds static HTML/CSS/JS; the runtime
  container serves files and proxies `/api/*`. Node/TypeScript exist
  at build time only (Allan, 2026-12-25: Astro acceptable, no Node/TS
  services).
- Visual identity is normative: import `src/styles/tokens.css`, never
  copy hex by hand; Play gold unique, progress teal with numbers,
  badges for rhythm/state, AA contrast, no Gravity art.
- Content is ours: no official sprites/maps/screenshots, no fake
  counters, no superlatives, no placeholder text in production pages.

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

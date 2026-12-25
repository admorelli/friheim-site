import { defineConfig } from "astro/config";

// Static output only: production serves plain HTML/CSS with a tiny
// island of JS for live status/news. No Node in production.
//
// Default target is the GitHub Pages project site:
//   https://admorelli.github.io/friheim-site/
// A future custom domain needs no code change, only build env:
//   FRIHEIM_SITE_URL=https://<domain> FRIHEIM_BASE_PATH=/
// The local Podman container overrides both to serve from the root.
const site = process.env.FRIHEIM_SITE_URL || "https://admorelli.github.io";
const base = process.env.FRIHEIM_BASE_PATH || "/friheim-site";

// Build mode (Allan, 2026-12-25): GitHub Pages is the development
// log only (FRIHEIM_SITE_MODE=devlog, set by the Pages workflow);
// the hosted Docker site builds the full website, panel included.
// In devlog mode the full-site pages are pruned from dist after the
// build, so no sign-in/panel/status page ever reaches the static
// host. Keep this list in sync with src/pages/.
const devlog = process.env.FRIHEIM_SITE_MODE === "devlog";
const devlogPrune = {
  name: "friheim-devlog-prune",
  hooks: {
    "astro:build:done": async ({ dir }) => {
      const { rm } = await import("node:fs/promises");
      for (const page of [
        "how-to-play", "status", "rules", "faq", "contact", "panel",
        "como-jogar", "estado", "regras", "contacto",
      ]) {
        await rm(new URL(`${page}/`, dir), { recursive: true, force: true });
      }
    },
  },
};

export default defineConfig({
  site,
  base,
  output: "static",
  integrations: devlog ? [devlogPrune] : [],
  build: { format: "directory" },
  // Old Portuguese routes (pre-English-first rename, 2026-12-25).
  // Static output generates a redirect page per entry. Astro does
  // NOT prefix redirect destinations with the base path, so build
  // them from `base` here: /friheim-site/... on GitHub Pages,
  // /... in the root container and on a future custom domain.
  redirects: Object.fromEntries(
    [
      ["/como-jogar", "/how-to-play/"],
      ["/estado", "/status/"],
      ["/noticias", "/news/"],
      ["/regras", "/rules/"],
      ["/contacto", "/contact/"],
    ].map(([from, to]) => [from, `${base.replace(/\/$/, "")}${to}`]),
  ),
});

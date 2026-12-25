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

export default defineConfig({
  site,
  base,
  output: "static",
  build: { format: "directory" },
});

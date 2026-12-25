import { defineConfig } from "astro/config";

// Static output only: production serves plain HTML/CSS with a tiny
// island of JS for live status/news. No Node in production.
export default defineConfig({
  output: "static",
  build: { format: "directory" },
});

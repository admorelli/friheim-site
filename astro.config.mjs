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
      const { readdir, readFile, rm } = await import("node:fs/promises");
      for (const page of [
        "how-to-play", "differences", "roadmap", "status", "rules", "faq", "contact", "panel",
        "como-jogar", "estado", "regras", "contacto", "register",
        "registo", "registro",
      ]) {
        await rm(new URL(`${page}/`, dir), { recursive: true, force: true });
      }

      // Astro still emits scripts for pruned pages. Remove every
      // generated asset not reachable from the remaining HTML so
      // the static devlog never ships panel/registration code or
      // credential-handling JavaScript as an orphan file.
      const walk = async (url) => {
        const files = [];
        for (const entry of await readdir(url, { withFileTypes: true })) {
          const child = new URL(`${entry.name}${entry.isDirectory() ? "/" : ""}`, url);
          if (entry.isDirectory()) files.push(...await walk(child));
          else files.push(child);
        }
        return files;
      };
      const astroDir = new URL("_astro/", dir);
      const assets = await readdir(astroDir).catch(() => []);
      const reachable = new Set();
      const queue = [];
      const scan = async (url) => {
        const text = await readFile(url, "utf8").catch(() => "");
        for (const asset of assets) {
          if (!reachable.has(asset) && text.includes(asset)) {
            reachable.add(asset);
            queue.push(asset);
          }
        }
      };
      for (const file of await walk(dir)) {
        if (file.pathname.endsWith(".html")) await scan(file);
      }
      while (queue.length) {
        await scan(new URL(queue.shift(), astroDir));
      }
      for (const asset of assets) {
        if (!reachable.has(asset)) {
          await rm(new URL(asset, astroDir), { force: true });
        }
      }

      // Fail the Pages build rather than publish a credential form
      // or auth code if a future page/asset slips past the prune.
      const forbidden = [
        /<form[\s>]/i,
        /type\s*=\s*["']password["']/i,
        /\b(?:login|register)-form\b/i,
        /\/auth\/(?:login|register)\b/i,
        /href\s*=\s*["'][^"']*\/(?:panel|register|registo|registro)\//i,
      ];
      for (const file of await walk(dir)) {
        if (!/\.(?:html|js|mjs)$/i.test(file.pathname)) continue;
        const text = await readFile(file, "utf8");
        if (forbidden.some((pattern) => pattern.test(text))) {
          throw new Error(
            `Devlog build contains panel/registration material: ${file.pathname}`,
          );
        }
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

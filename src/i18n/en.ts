/** English source strings for shared UI (nav, buttons, states).
 *
 * English-first (Allan, 2026-12-25): this file is the source of
 * truth; future translations are generated from it, never the other
 * way round. Page body copy stays in the pages until a second
 * language actually exists — no speculative i18n framework. */
export const en = {
  metaDescription:
    "Friheim — Midgard Pure. Free Renewal server, no pay-to-win. One family, three paces; each server's XP rate is fixed and set by Friheim.",
  skipToContent: "Skip to content",
  navLabel: "Main",
  nav: [
    ["Home", "/"],
    ["How to play", "/how-to-play/"],
    ["Status", "/status/"],
    ["News", "/news/"],
    ["Rules", "/rules/"],
    ["FAQ", "/faq/"],
    ["Contact", "/contact/"],
    ["Panel", "/panel/"],
  ] as const,
  theme: {
    toLight: "Switch to light theme",
    toDark: "Switch to dark theme",
  },
  footer: {
    tagline: "— free, no pay-to-win. Progression is earned by playing.",
    disclaimer:
      "Fan project, not affiliated with Gravity. Official game data is brought by the player, never redistributed here.",
  },
  home: {
    play: "Play",
    playAria: "Play Friheim — how to play",
    noPayToWin: "How no pay-to-win works",
    latestNews: "Latest news",
    allNews: "All news",
  },
  news: {
    empty: "No news for now.",
  },
  status: {
    checking: "Checking status…",
    pureBadge: "Pure · fixed rate",
    server: "Server",
    playersOnline: "Players online",
    version: "Version",
    online: "Online",
    offline: "Offline",
    offlineMaintenance: "Offline / maintenance",
    playing: (n: number) => ` · ${n} playing`,
    unavailable: "Status unavailable",
    checkedViaApi: (server: string, dataPin: string) =>
      `${server} · data ${dataPin} · checked just now via the Friheim API.`,
    notResponding:
      "The server is not responding. If it persists, check the news or talk to us.",
    apiUnreachable:
      "We could not reach the status API. The game may be fine — try again in a little while.",
  },
} as const;

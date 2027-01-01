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
    ["Differences", "/differences/"],
    ["Roadmap", "/roadmap/"],
    ["Status", "/status/"],
    ["News", "/news/"],
    ["Rules", "/rules/"],
    ["FAQ", "/faq/"],
    ["Contact", "/contact/"],
  ] as const,
  navDevlog: [
    ["Devlog", "/"],
    ["News", "/news/"],
  ] as const,
  devlog: {
    badge: "Development log",
    heading: "Building Friheim in the open.",
    lead: "Friheim is a free Renewal server with no pay-to-win, built in public. This GitHub Pages site is the development log: what changed, with exact dates and numbers, and where the code lives.",
    note: "Current phase: closed testers, by invitation. There is no sign-in here — the full website and account panel are hosted separately, never on a static host.",
    newsHeading: "Development news",
    codeHeading: "Code and releases",
    codeNote: "All Friheim code is public. No public client or launcher release is published yet; when one is, it will appear on the releases page linked below and be announced in the news above.",
    codeLink: "Code",
    releasesLink: "Releases",
    aiNote: "Development is AI-assisted (Muse) and reviewed by the author; upstream contributions disclose it too.",
    wordmarkSuffix: "— development log",
    github: "GitHub",
  },
  account: {
    signIn: "Sign in",
    signOut: "Sign out",
    panel: "Account panel",
    signedInAs: "Signed in as",
    unavailable: "Account service unavailable",
  },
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

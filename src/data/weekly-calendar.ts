/** Weekly event calendar — structured source data.
 *
 * One reusable definition of Friheim's weekly rhythm: the calendar
 * page renders from this list today, and the launcher, panel or API
 * can consume the same shape later without re-typing the schedule.
 * Times are wall-clock in `weeklyCalendarTimeZone`; `end: null`
 * marks an instant (a reset) rather than a window. Rewards are
 * always earned by playing — no paid entry, no VIP rate — and the
 * booster cap resets for everyone at the same weekly moment. */

export type WeeklyEventCategory =
  | "reset"
  | "woe"
  | "battlegrounds"
  | "mvp-bounty"
  | "hunting";

export interface WeeklyEvent {
  id: string;
  /** 1 = Monday … 7 = Sunday (ISO weekday). */
  weekday: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  /** "HH:MM" wall-clock start in the calendar time zone. */
  start: string;
  /** "HH:MM" wall-clock end, or null for an instant such as a reset. */
  end: string | null;
  category: WeeklyEventCategory;
  title: string;
  realms: readonly ("Pure" | "Swift" | "Storm")[];
  description: string;
}

export const weeklyCalendarTimeZone = "Europe/Lisbon";

export const weeklyCalendarDays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

export const weeklyEvents: readonly WeeklyEvent[] = [
  {
    id: "weekly-reset",
    weekday: 1,
    start: "00:00",
    end: null,
    category: "reset",
    title: "Weekly reset",
    realms: ["Pure", "Swift", "Storm"],
    description:
      "Booster cap and the hunting and MVP bounty rotations refresh for everyone at the same moment. Money cannot move or raise this reset.",
  },
  {
    id: "battlegrounds-tuesday",
    weekday: 2,
    start: "20:00",
    end: "22:00",
    category: "battlegrounds",
    title: "Battlegrounds evening",
    realms: ["Pure", "Swift", "Storm"],
    description:
      "Queued team battles for badges and earned credits. Entry is free and gear comes from playing, never from a shop.",
  },
  {
    id: "mvp-bounty-wednesday",
    weekday: 3,
    start: "20:00",
    end: "22:00",
    category: "mvp-bounty",
    title: "MVP bounty window",
    realms: ["Pure", "Swift", "Storm"],
    description:
      "A featured set of MVPs carries a bounty in earned credits, weighted by difficulty and time. MVP card rates stay 1x on every realm.",
  },
  {
    id: "battlegrounds-thursday",
    weekday: 4,
    start: "20:00",
    end: "22:00",
    category: "battlegrounds",
    title: "Battlegrounds evening",
    realms: ["Pure", "Swift", "Storm"],
    description:
      "The second battlegrounds evening of the week, so one missed night does not lock anyone out of the rotation.",
  },
  {
    id: "hunting-friday",
    weekday: 5,
    start: "19:00",
    end: "23:00",
    category: "hunting",
    title: "Hunting evening",
    realms: ["Swift", "Storm"],
    description:
      "Hunting missions pay their weekly best on the faster realms. Pure keeps its vanilla pace without a mission board, by design.",
  },
  {
    id: "woe-saturday",
    weekday: 6,
    start: "20:00",
    end: "22:00",
    category: "woe",
    title: "War of Emperium",
    realms: ["Pure", "Swift", "Storm"],
    description:
      "The week's main castle war. Guilds bring what they earned; there is no paid entry, rented power or VIP advantage.",
  },
  {
    id: "woe-sunday",
    weekday: 7,
    start: "17:00",
    end: "19:00",
    category: "woe",
    title: "War of Emperium — second front",
    realms: ["Pure", "Swift", "Storm"],
    description:
      "A second, earlier castle war for guilds that cannot make Saturday evening, closing the week before Monday's reset.",
  },
] as const;

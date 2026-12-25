/** Tunisia's local time and date for the hero phone, whatever the visitor's own timezone. */
export const TUNIS_TZ = "Africa/Tunis";

// h23, not hour12: false, which some engines print as "24:00" at midnight.
const time = new Intl.DateTimeFormat("en-GB", { timeZone: TUNIS_TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const date = new Intl.DateTimeFormat("en-GB", { timeZone: TUNIS_TZ, weekday: "short", day: "numeric", month: "short" });

/** "14:05" and "Fri 25 Dec" (no comma: engines disagree on it). */
export const tunisTime = (at: number) => ({
  time: time.format(at),
  date: date.format(at).replace(",", ""),
});

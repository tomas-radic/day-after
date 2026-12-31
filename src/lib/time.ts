// Dates and times in the person's own time zone.
// The server runs in UTC, so every function here takes the zone explicitly.
import type { Locale } from "./i18n";
import { HOUR, MINUTE } from "./bac";

export const DEFAULT_ZONE = "Europe/Bratislava";
export const HALF_HOUR = 30 * MINUTE;

/** "00:00", "00:30", … "23:30" */
export const HALF_HOURS = Array.from(
  { length: 48 },
  (_, i) => `${String(i >> 1).padStart(2, "0")}:${i % 2 ? "30" : "00"}`,
);

export const isZone = (zone: string) => {
  try {
    new Intl.DateTimeFormat("en", { timeZone: zone });
    return true;
  } catch {
    return false;
  }
};

type Parts = { year: number; month: number; day: number; hour: number; minute: number };

// Creating a formatter is slow and the graph needs many, so each one is kept.
const formatters = new Map<string, Intl.DateTimeFormat>();
function formatter(key: string, make: () => Intl.DateTimeFormat) {
  let found = formatters.get(key);
  if (!found) formatters.set(key, (found = make()));
  return found;
}

export function partsIn(zone: string, ms: number): Parts {
  const format = formatter(`parts ${zone}`, () => new Intl.DateTimeFormat("en-GB", {
    timeZone: zone, hourCycle: "h23",
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
  }));
  const parts = Object.fromEntries(format.formatToParts(ms).map((part) => [part.type, Number(part.value)]));
  const { year = 0, month = 0, day = 0, hour = 0, minute = 0 } = parts;
  return { year, month, day, hour, minute };
}

const two = (n: number) => String(n).padStart(2, "0");

/** "07:40" */
export function clock(zone: string, ms: number): string {
  const { hour, minute } = partsIn(zone, ms);
  return `${two(hour)}:${two(minute)}`;
}

/** "2026-12-31", the value of a date field */
export function dateValue(zone: string, ms: number): string {
  const { year, month, day } = partsIn(zone, ms);
  return `${year}-${two(month)}-${two(day)}`;
}

// Written out instead of using Intl: Node and the browsers disagree on Slovak spacing,
// and React complains when the server's text differs from the browser's.
const WEEKDAYS: Record<Locale, readonly string[]> = {
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  sk: ["ne", "po", "ut", "st", "št", "pi", "so"],
};
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Thu 31 Dec" or "št 31. 12." */
export function dayName(locale: Locale, zone: string, ms: number): string {
  const { year, month, day } = partsIn(zone, ms);
  const weekday = WEEKDAYS[locale][new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
  return locale === "sk" ? `${weekday} ${day}. ${month}.` : `${weekday} ${day} ${MONTHS[month - 1]}`;
}

/** The time, plus the day when it isn't today. */
export function clockAndDay(locale: Locale, zone: string, ms: number, now: number): string {
  const time = clock(zone, ms);
  return dateValue(zone, ms) === dateValue(zone, now) ? time : `${time}, ${dayName(locale, zone, ms)}`;
}

/** Turns a date field and a time field ("2026-12-31", "22:30") into a moment. null if they aren't valid. */
export function momentIn(zone: string, date: string, time: string): number | null {
  const wanted = Date.parse(`${date}T${time}:00Z`);
  if (Number.isNaN(wanted)) return null;
  // How far the zone's clock is from UTC depends on the moment itself (summer time),
  // so guess, look at the clock there, and correct. The second pass settles days when clocks change.
  let guess = wanted;
  for (let i = 0; i < 2; i++) {
    const { year, month, day, hour, minute } = partsIn(zone, guess);
    guess += wanted - Date.UTC(year, month - 1, day, hour, minute);
  }
  return guess;
}

export const floorToHalfHour = (ms: number) => Math.floor(ms / HALF_HOUR) * HALF_HOUR;

/** Whole hours between two moments that fit on an axis with room for `max` labels. */
export function axisHours(zone: string, from: number, to: number, max: number): number[] {
  const hours = (to - from) / HOUR;
  const every = [1, 2, 3, 4, 6, 12, 24].find((step) => hours / step <= max) ?? 24;
  const ticks: number[] = [];
  for (let t = Math.ceil(from / HALF_HOUR) * HALF_HOUR; t < to; t += HALF_HOUR) {
    const { hour, minute } = partsIn(zone, t);
    if (minute === 0 && hour % every === 0) ticks.push(t);
  }
  return ticks;
}

/** The current time, rounded down to a whole minute. */
export const thisMinute = (): number => Math.floor(Date.now() / 60_000) * 60_000;

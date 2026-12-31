import { describe, expect, it } from "vitest";
import { HOUR } from "./bac";
import { HALF_HOURS, axisHours, clock, clockAndDay, dateValue, dayName, floorToHalfHour, isZone, momentIn } from "./time";

const zone = "Europe/Bratislava";
const newYear = Date.UTC(2026, 11, 31, 23); // midnight in Bratislava

it("offers only full and half hours", () => {
  expect(HALF_HOURS).toHaveLength(48);
  expect(HALF_HOURS.slice(0, 3)).toEqual(["00:00", "00:30", "01:00"]);
  expect(HALF_HOURS.at(-1)).toBe("23:30");
});

it("shows a moment in the person's zone, not the server's", () => {
  expect(clock(zone, newYear)).toBe("00:00");
  expect(dateValue(zone, newYear)).toBe("2027-01-01");
  expect(dateValue("America/New_York", newYear)).toBe("2026-12-31");
});

it("adds the day only when it isn't today", () => {
  expect(clockAndDay("en", zone, newYear + HOUR, newYear)).toBe("01:00");
  expect(clockAndDay("en", zone, newYear - HOUR, newYear)).toBe("23:00, Thu 31 Dec");
  expect(dayName("sk", zone, newYear)).toBe("pi 1. 1.");
});

describe("momentIn", () => {
  it("reads fields as local time in winter and in summer", () => {
    expect(momentIn(zone, "2026-12-31", "18:00")).toBe(Date.UTC(2026, 11, 31, 17));
    expect(momentIn(zone, "2026-07-01", "18:00")).toBe(Date.UTC(2026, 6, 1, 16));
  });

  it("is right around the nights when clocks change", () => {
    // 29 March 2026: 02:00 becomes 03:00. 25 October 2026: 03:00 becomes 02:00.
    expect(momentIn(zone, "2026-03-29", "01:30")).toBe(Date.UTC(2026, 2, 29, 0, 30));
    expect(momentIn(zone, "2026-03-29", "03:30")).toBe(Date.UTC(2026, 2, 29, 1, 30));
    expect(momentIn(zone, "2026-10-25", "04:00")).toBe(Date.UTC(2026, 9, 25, 3));
  });

  it("goes there and back", () => {
    const moment = momentIn(zone, "2026-10-24", "23:30")!;
    expect([dateValue(zone, moment), clock(zone, moment)]).toEqual(["2026-10-24", "23:30"]);
  });

  it("refuses what isn't a date", () => {
    expect(momentIn(zone, "", "18:00")).toBeNull();
    expect(momentIn(zone, "2026-13-40", "18:00")).toBeNull();
  });
});

it("rounds down to half an hour", () => {
  expect(clock(zone, floorToHalfHour(newYear + 7 * HOUR + 40 * 60_000))).toBe("07:30");
});

it("puts axis labels on round local hours", () => {
  const ticks = axisHours(zone, newYear - 6 * HOUR, newYear + 12 * HOUR, 6);
  expect(ticks.map((t) => clock(zone, t))).toEqual(["18:00", "21:00", "00:00", "03:00", "06:00", "09:00"]);
});

it("knows real time zones", () => {
  expect(isZone(zone)).toBe(true);
  expect(isZone("Mars/Base")).toBe(false);
});

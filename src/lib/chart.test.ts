import { expect, it } from "vitest";
import { type Body, HOUR, estimate } from "./bac";
import { path, scale, timeRange } from "./chart";

const now = Date.UTC(2027, 0, 1, 7);
const adam: Body = { birthYear: 1984, sex: "male", heightCm: 181, weightKg: 82, pace: "average" };

it("puts zero at the bottom and the highest level under the headroom", () => {
  const s = scale({ width: 400, height: 200, headroom: 50 }, 0, 100, 2);
  expect([s.x(0), s.x(50), s.x(100)]).toEqual([0, 200, 400]);
  expect([s.y(0), s.y(2)]).toEqual([200, 50]);
});

it("draws nothing for no points and closes areas", () => {
  const s = scale({ width: 100, height: 100, headroom: 0 }, 0, 100, 1);
  expect(path([], s, true)).toBe("");
  expect(path([{ t: 0, v: 0 }, { t: 50, v: 1 }], s, true)).toBe("M0.0 100.0L50.0 0.0Z");
});

it("always shows some hours around now, and the whole way to sober", () => {
  expect(timeRange([], [], now)).toEqual([now - 6.5 * HOUR, now + 4 * HOUR]);
  const drinks = Array.from({ length: 8 }, () => ({ ml: 500, abv: 5, takenAt: null }));
  const result = estimate(adam, [{ startsAt: now - 9 * HOUR, endsAt: now - 4 * HOUR, food: "full", drinks }], now);
  const [from, to] = timeRange([result], [now - 9 * HOUR], now);
  expect(from).toBeLessThan(now - 9 * HOUR);
  expect(to).toBeGreaterThan(result.latestSoberAt!);
});

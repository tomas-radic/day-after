import { describe, expect, it } from "vitest";
import {
  type Body, type Drink, type DrinkingPeriod, HOUR, MINUTE,
  bodyWater, estimate, gramsOfAlcohol, levelAt, peakOf,
} from "./bac";

const adam: Body = { birthYear: 1984, sex: "male", heightCm: 181, weightKg: 82, pace: "average" };
const beer: Drink = { ml: 500, abv: 5, takenAt: null };
const evening = Date.UTC(2026, 11, 31, 17);

const period = (drinks: Drink[], extra: Partial<DrinkingPeriod> = {}): DrinkingPeriod => ({
  startsAt: evening, endsAt: evening + 4 * HOUR, food: "empty", drinks, ...extra,
});

describe("gramsOfAlcohol", () => {
  it("counts a half-litre of 5 % beer as almost 20 grams", () => {
    expect(gramsOfAlcohol(beer)).toBeCloseTo(19.7, 1);
  });
});

describe("bodyWater", () => {
  it("matches the Watson formula worked out by hand", () => {
    expect(bodyWater(adam, 2026)).toBeCloseTo(45.46, 2);
    expect(bodyWater({ ...adam, sex: "female", heightCm: 168, weightKg: 62 }, 2026)).toBeCloseTo(31.15, 2);
  });
});

describe("estimate", () => {
  it("is sober without any drinks", () => {
    expect(estimate(adam, [], evening)).toMatchObject({ level: 0, isSober: true, soberAt: null, average: [] });
  });

  it("ignores drinks without alcohol", () => {
    const water: Drink = { ml: 500, abv: 0, takenAt: null };
    expect(estimate(adam, [period([water])], evening + HOUR).soberAt).toBeNull();
    const withWater = estimate(adam, [period([{ ...beer, takenAt: evening }, water])], evening + HOUR);
    const without = estimate(adam, [period([{ ...beer, takenAt: evening }])], evening + HOUR);
    expect(withWater.level).toBe(without.level);
  });

  it("gives the level worked out by hand for one beer", () => {
    // 19.725 g × 0.8 / 45.46 l = 0.347 ‰, minus 0.15 ‰ for one hour
    const result = estimate(adam, [period([{ ...beer, takenAt: evening }])], evening + HOUR);
    expect(result.level).toBeCloseTo(0.197, 3);
    expect(result.soberAt! - evening).toBeGreaterThan(2.3 * HOUR);
    expect(result.soberAt! - evening).toBeLessThan(2.4 * HOUR);
  });

  it("spreads untimed drinks evenly over the session", () => {
    const spread = estimate(adam, [period([beer, beer, beer, beer])], evening);
    const timed = [30, 90, 150, 210].map((minutes) => ({ ...beer, takenAt: evening + minutes * MINUTE }));
    expect(spread.average).toEqual(estimate(adam, [period(timed)], evening).average);
  });

  it("adds up sessions that overlap", () => {
    const at = evening + 5 * HOUR;
    const one = estimate(adam, [period([beer, beer])], at);
    const both = estimate(adam, [period([beer, beer]), period([beer], { startsAt: evening + 2 * HOUR })], at);
    expect(both.level).toBeGreaterThan(one.level);
    expect(both.soberAt!).toBeGreaterThan(one.soberAt!);
  });

  it("peaks lower and later after a proper meal", () => {
    const drinks = [{ ...beer, takenAt: evening }];
    const empty = peakOf(estimate(adam, [period(drinks)], evening).average)!;
    const full = peakOf(estimate(adam, [period(drinks, { food: "full" })], evening).average)!;
    expect(full.v).toBeLessThan(empty.v);
    expect(full.t).toBeGreaterThan(empty.t);
  });

  it("keeps the cautious time later than any personal pace", () => {
    for (const pace of ["slow", "average", "fast"] as const) {
      const result = estimate({ ...adam, pace }, [period([beer, beer, beer])], evening);
      expect(result.latestSoberAt!).toBeGreaterThan(result.soberAt!);
    }
  });

  it("says how high the level will still climb", () => {
    const fresh = estimate(adam, [period([{ ...beer, takenAt: evening }])], evening);
    expect(fresh.level).toBe(0);
    expect(fresh.isSober).toBe(false);
    expect(fresh.rising).toMatchObject({ t: evening + 30 * MINUTE });
    expect(estimate(adam, [period([{ ...beer, takenAt: evening }])], evening + HOUR).rising).toBeNull();
  });

  it("uses the time until now for a session that is still going", () => {
    const open = period([beer, beer], { endsAt: null });
    const closed = period([beer, beer], { endsAt: evening + 2 * HOUR });
    const now = evening + 2 * HOUR;
    expect(estimate(adam, [open], now).average).toEqual(estimate(adam, [closed], now).average);
  });
});

describe("levelAt", () => {
  it("is zero before the first drink and after the last trace", () => {
    const { average, soberAt } = estimate(adam, [period([beer])], evening);
    expect(levelAt(average, evening - HOUR)).toBe(0);
    expect(levelAt(average, soberAt! + HOUR)).toBe(0);
  });
});

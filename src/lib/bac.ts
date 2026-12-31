// The alcohol estimate. Pure functions: no database, no clock, no React.
// All times are milliseconds since 1970, all levels are per mille (‰).

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
/** The curve has one point every 5 minutes. */
export const STEP = 5 * MINUTE;

export type Sex = "female" | "male";
export type Food = "empty" | "light" | "full";
export type Pace = "slow" | "average" | "fast";

export type Body = {
  birthYear: number;
  sex: Sex;
  heightCm: number;
  weightKg: number;
  pace: Pace;
};

export type Drink = {
  ml: number;
  /** Alcohol by volume, in percent. */
  abv: number;
  /** null = no exact time, so it is spread over the session. */
  takenAt: number | null;
};

export type DrinkingPeriod = {
  startsAt: number;
  /** null = still going. */
  endsAt: number | null;
  food: Food;
  drinks: readonly Drink[];
};

export type Point = { t: number; v: number };

export type Estimate = {
  /** Curve at the person's own pace. Empty when there was no alcohol. */
  average: Point[];
  /** Curve for a body that breaks alcohol down slowly. */
  slow: Point[];
  level: number;
  isSober: boolean;
  /** null when there was no alcohol at all. */
  soberAt: number | null;
  latestSoberAt: number | null;
  /** The highest point still to come, or null when the level only falls. */
  rising: Point | null;
};

/** How much the level falls in an hour. */
export const PACES: Record<Pace, number> = { slow: 0.12, average: 0.15, fast: 0.18 };
/** The cautious second curve. Most people are between 0.10 and 0.20. */
export const CAUTIOUS_PACE = 0.1;

/** Time until a drink has passed from the stomach into the blood. */
const ABSORPTION: Record<Food, number> = {
  empty: 30 * MINUTE,
  light: 60 * MINUTE,
  full: 90 * MINUTE,
};
const ETHANOL_GRAMS_PER_ML = 0.789;
const WATER_SHARE_OF_BLOOD = 0.8;

export function gramsOfAlcohol(drink: Pick<Drink, "ml" | "abv">): number {
  return drink.ml * (drink.abv / 100) * ETHANOL_GRAMS_PER_ML;
}

/** Litres of water in the body, by the Watson formula (1980). */
export function bodyWater(body: Body, year: number): number {
  const { heightCm, weightKg } = body;
  if (body.sex === "female") return -2.097 + 0.1069 * heightCm + 0.2466 * weightKg;
  const age = year - body.birthYear;
  return 2.447 - 0.09516 * age + 0.1074 * heightCm + 0.3362 * weightKg;
}

type Dose = { grams: number; start: number; duration: number };

function dosesOf(period: DrinkingPeriod, now: number): Dose[] {
  const span = Math.max(0, (period.endsAt ?? now) - period.startsAt);
  const untimed = period.drinks.filter((drink) => drink.takenAt === null).length;
  let index = 0;
  return period.drinks
    .map((drink) => ({
      grams: gramsOfAlcohol(drink),
      // Four untimed drinks in four hours land at 0:30, 1:30, 2:30 and 3:30.
      start: drink.takenAt ?? period.startsAt + ((index++ + 0.5) / untimed) * span,
      duration: ABSORPTION[period.food],
    }))
    .filter((dose) => dose.grams > 0);
}

/** Walks forward in 5-minute steps: add what was absorbed, take away what was broken down. */
function curveOf(doses: Dose[], perGram: number, perHour: number): Point[] {
  if (doses.length === 0) return [];
  const absorbedBy = Math.max(...doses.map((dose) => dose.start + dose.duration));
  let t = Math.floor(Math.min(...doses.map((dose) => dose.start)) / STEP) * STEP;
  let v = 0;
  const points: Point[] = [{ t, v }];
  while (t < absorbedBy || v > 0) {
    let grams = 0;
    for (const dose of doses) {
      const from = Math.max(t, dose.start);
      const to = Math.min(t + STEP, dose.start + dose.duration);
      if (to > from) grams += (dose.grams * (to - from)) / dose.duration;
    }
    v = Math.max(0, v + grams * perGram - (perHour * STEP) / HOUR);
    if (v < 1e-9) v = 0;
    t += STEP;
    points.push({ t, v });
  }
  return points;
}

export function levelAt(curve: readonly Point[], t: number): number {
  const first = curve[0];
  if (!first || t <= first.t) return 0;
  const index = Math.floor((t - first.t) / STEP);
  const before = curve[index];
  const after = curve[index + 1];
  if (!before || !after) return 0;
  return before.v + ((after.v - before.v) * (t - before.t)) / STEP;
}

export function peakOf(curve: readonly Point[]): Point | null {
  return curve.reduce<Point | null>((best, point) => (!best || point.v > best.v ? point : best), null);
}

export function estimate(body: Body, periods: readonly DrinkingPeriod[], now: number): Estimate {
  const doses = periods.flatMap((period) => dosesOf(period, now));
  const perGram = WATER_SHARE_OF_BLOOD / bodyWater(body, new Date(now).getUTCFullYear());
  const average = curveOf(doses, perGram, PACES[body.pace]);
  const slow = curveOf(doses, perGram, CAUTIOUS_PACE);

  const level = levelAt(average, now);
  const soberAt = average.at(-1)?.t ?? null;
  const ahead = peakOf(average.filter((point) => point.t > now));
  return {
    average,
    slow,
    level,
    isSober: soberAt === null || soberAt <= now,
    soberAt,
    latestSoberAt: slow.at(-1)?.t ?? null,
    rising: ahead && ahead.v > level + 0.01 ? ahead : null,
  };
}

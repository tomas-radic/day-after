// The arithmetic behind the graphs, apart from the drawing.
import { type Estimate, HOUR, MINUTE, type Point } from "./bac";

export type Scale = { from: number; to: number; x: (t: number) => number; y: (v: number) => number };

type Box = { width: number; height: number; headroom: number };

/** Maps times to pixels from the left and levels to pixels from the top. */
export function scale({ width, height, headroom }: Box, from: number, to: number, highest: number): Scale {
  return {
    from, to,
    x: (t) => ((t - from) / (to - from)) * width,
    y: (v) => height - (v / highest) * (height - headroom),
  };
}

/** The stretch of time worth showing: from the first drink to a while after the last trace. */
export function timeRange(estimates: readonly Estimate[], starts: readonly number[], now: number): [from: number, to: number] {
  const first = estimates.flatMap((one) => one.average[0]?.t ?? []);
  const last = estimates.flatMap((one) => one.latestSoberAt ?? []);
  const from = Math.min(now - 6 * HOUR, ...starts, ...first) - 30 * MINUTE;
  const to = Math.max(now + 4 * HOUR, ...last.map((t) => t + 1.5 * HOUR));
  return [from, to];
}

export const highestLevel = (estimates: readonly Estimate[]) =>
  estimates.reduce((highest, one) => one.slow.reduce((max, point) => Math.max(max, point.v), highest), 0.6);

/** An SVG path through the points. "area" closes it along the bottom. */
export function path(points: readonly Point[], { x, y }: Scale, area = false): string {
  if (points.length === 0) return "";
  return points.map(({ t, v }, i) => `${i ? "L" : "M"}${x(t).toFixed(1)} ${y(v).toFixed(1)}`).join("") + (area ? "Z" : "");
}

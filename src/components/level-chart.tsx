"use client";
import { type Estimate, STEP, levelAt, peakOf } from "@/lib/bac";
import { highestLevel, path, scale, timeRange } from "@/lib/chart";
import type { SessionView } from "@/lib/diary";
import { axisHours } from "@/lib/time";
import { usePreferences } from "./preferences";
import { useWidth } from "./use-width";

const LANE = 28;

type Props = {
  estimate: Estimate;
  sessions: readonly SessionView[];
  now: number;
  /** The time being looked at. */
  at: number;
  onChange: (at: number) => void;
};

/** The glass: the beer's surface is the alcohol level. */
export function LevelChart(props: Props) {
  const [ref, width] = useWidth<HTMLDivElement>();
  // The chart depends on its width in pixels, which only the browser knows.
  return <div className="chart" ref={ref}>{width !== null && <Drawing {...props} width={width} />}</div>;
}

function Drawing({ estimate, sessions, now, at, onChange, width }: Props & { width: number }) {
  const { t, level, number, clock, zone } = usePreferences();
  const { average, slow } = estimate;

  const height = width < 700 ? 230 : 310;
  const total = height + 34 + sessions.length * LANE;
  const [from, to] = timeRange([estimate], sessions.map((session) => session.startsAt), now);
  const highest = highestLevel([estimate]);
  const s = scale({ width, height, headroom: 62 }, from, to, highest * 1.02);
  const peak = peakOf(average);

  const lines = [];
  // Whole and half levels, but not more lines than fit.
  const gap = highest > 3 ? 1 : 0.5;
  for (let v = gap; v < highest; v += gap) lines.push(v);

  const isNow = at === now;
  const label = isNow ? `${t("chart.now")} ${clock(at)}` : clock(at);
  const labelWidth = label.length * 8 + 12;
  const labelX = Math.max(labelWidth / 2 + 4, Math.min(width - labelWidth / 2 - 4, s.x(at)));
  const poured = { transformOrigin: `50% ${height}px` };

  // The slider moves in 5-minute steps counted from now, so "now" is one of its stops.
  const firstStop = now - Math.floor((now - from) / STEP) * STEP;

  return (
    <>
      <svg height={total} viewBox={`0 0 ${width} ${total}`} role="img" aria-label={t("chart.label")}>
        <g className="liquid" style={poured}>
          <path d={path(slow, s, true)} fill="var(--haze)" />
          <path d={path(slow, s)} fill="none" stroke="var(--ink)" strokeWidth="1.5" strokeDasharray="3 5" />
          <path d={path(average, s, true)} fill="var(--beer)" />
        </g>
        <rect y={height} width={width} height={total - height} fill="var(--beer)" />
        {lines.map((v) => (
          <g key={v}>
            <path d={`M0 ${s.y(v)}H${width}`} stroke="var(--hair)" />
            <text className="t-soft" x={width - 12} y={s.y(v) - 5} textAnchor="end">{number(v)} ‰</text>
          </g>
        ))}
        <path d={`M0 ${height}H${width}`} stroke="var(--ink)" />
        <path className="liquid" style={poured} d={path(average, s)} fill="none" stroke="var(--ink)" strokeWidth="2.5" strokeLinejoin="round" />
        {axisHours(zone, from, to, width / 62).filter((hour) => s.x(hour) > 22 && s.x(hour) < width - 22).map((hour) => (
          <g key={hour}>
            <path d={`M${s.x(hour)} ${height}v6`} stroke="var(--ink)" />
            <text x={s.x(hour)} y={height + 21} textAnchor="middle">{clock(hour)}</text>
          </g>
        ))}
        {sessions.map((session, i) => {
          const start = s.x(session.startsAt);
          const end = Math.max(start + 4, s.x(session.endsAt ?? now));
          const top = height + 32 + i * LANE;
          const room = session.name.length * 7.2 + 16;
          const [x, anchor] = end - start > room ? [start + 8, "start"] : end + room < width ? [end + 8, "start"] : [start - 8, "end"];
          return (
            <g key={session.id}>
              <rect x={start} y={top} width={end - start} height="22" rx="4" fill="var(--paper)" />
              <text x={x} y={top + 16} textAnchor={anchor as "start" | "end"}>{session.name}</text>
            </g>
          );
        })}
        <path d={`M${s.x(at)} 22V${height}`} stroke="var(--pen)" strokeWidth="2" />
        {peak && (
          <text x={Math.max(12, Math.min(width - 160, s.x(peak.t) - 50))} y={s.y(highest) - 10} stroke="var(--room)" strokeWidth="5" style={{ paintOrder: "stroke" }}>
            {t("chart.peak", { level: level(peak.v), time: clock(peak.t) })}
          </text>
        )}
        <rect x={labelX - labelWidth / 2} width={labelWidth} height="26" rx="5" fill="var(--pen)" />
        <text x={labelX} y="18" textAnchor="middle" style={{ fill: "var(--on-pen)", fontWeight: 700 }}>{label}</text>
        <circle cx={s.x(at)} cy={s.y(levelAt(average, at))} r="7" fill="var(--pen)" stroke="var(--room)" strokeWidth="2" />
      </svg>
      {/* An invisible slider over the graph gives dragging, touch and arrow keys for free. */}
      <input
        type="range" min={firstStop} max={to} step={STEP} value={at} style={{ height }}
        aria-label={t("chart.scrub")}
        aria-valuetext={t("chart.value", { time: clock(at), level: level(levelAt(average, at)) })}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </>
  );
}

"use client";
import Link from "next/link";
import { useMemo } from "react";
import type { Estimate } from "@/lib/bac";
import { highestLevel, path, scale, timeRange } from "@/lib/chart";
import { type PersonView, estimateFor } from "@/lib/diary";
import { axisHours } from "@/lib/time";
import { Avatar } from "./avatar";
import { useDiary } from "./diary-context";
import { usePreferences } from "./preferences";
import { useWidth } from "./use-width";

type Row = { person: PersonView; estimate: Estimate };

export function FriendsView() {
  const { t, when, clock, zone } = usePreferences();
  const { people, sessions, now, openSheet } = useDiary();
  const [ref, width] = useWidth<HTMLUListElement>();

  const rows = useMemo(() => {
    const all: Row[] = people.map((person) => ({ person, estimate: estimateFor(person, sessions, now) }));
    const until = ({ estimate }: Row) => Math.max(now, estimate.soberAt ?? 0);
    return all.sort((a, b) => until(a) - until(b) || a.estimate.level - b.estimate.level);
  }, [people, sessions, now]);

  const estimates = rows.map((row) => row.estimate);
  const [from, to] = timeRange(estimates, [], now);
  const last = rows.findLast((row) => !row.estimate.isSober);

  return (
    <main>
      <section className="intro">
        <div className="inner">
          {last?.estimate.soberAt && last.estimate.latestSoberAt ? (
            <>
              <h1>{t("friends.allSoberAround", { time: when(last.estimate.soberAt, now) })}</h1>
              <p>{t("friends.last", { name: last.person.name, time: when(last.estimate.latestSoberAt, now) })}</p>
            </>
          ) : <h1>{t("friends.allSober")}</h1>}
        </div>
      </section>
      <section className="band">
        <div className="inner">
          <div className="head">
            <h2>{t("friends.first")}</h2>
            <button type="button" className="btn" onClick={() => openSheet({ type: "person" })}>{t("friends.add")}</button>
          </div>
          <ul className="race" ref={ref}>
            {rows.map((row) => <Racer key={row.person.id} {...row} width={width} range={[from, to]} highest={highestLevel(estimates)} />)}
          </ul>
          <div className="ticks">
            {width !== null && axisHours(zone, from, to, width / 62)
              .map((hour) => ({ hour, left: ((hour - from) / (to - from)) * 100 }))
              .filter(({ left }) => left > 4 && left < 96)
              .map(({ hour, left }) => <span key={hour} className="num" style={{ left: `${left}%` }}>{clock(hour)}</span>)}
          </div>
          <div className="key">
            <span><i />{t("level.ownColumn")}</span>
            <span><i className="slow plain" />{t("level.slowColumn")}</span>
            <span><i className="line" />{t("chart.now")}</span>
          </div>
          <p className="fine">{t("common.disclaimer")}</p>
        </div>
      </section>
    </main>
  );
}

function Racer({ person, estimate, width, range, highest }: Row & { width: number | null; range: [number, number]; highest: number }) {
  const { t, level, when } = usePreferences();
  const { me, now } = useDiary();
  const { isSober, soberAt, latestSoberAt } = estimate;
  const height = 64;
  const s = scale({ width: width ?? 1, height, headroom: 8 }, ...range, highest);
  const status = soberAt === null || latestSoberAt === null ? t("friends.none")
    : isSober ? t("level.soberSince", { time: when(soberAt, now) })
    : t("friends.range", { time: when(soberAt, now), latest: when(latestSoberAt, now) });

  return (
    <li>
      <Link href={person.id === me.id ? "/" : `/people/${person.id}`}>
        <Avatar person={person} />
        <span><b>{person.name}</b>{status}</span>
        <b className="r">{level(estimate.level)} ‰</b>
        <svg height={height} viewBox={`0 0 ${width ?? 1} ${height}`} aria-hidden="true">
          <path d={path(estimate.slow, s, true)} fill="var(--haze)" />
          <path d={path(estimate.average, s, true)} fill="var(--beer)" />
          <path d={path(estimate.average, s)} fill="none" stroke="var(--ink)" strokeWidth="2" />
          <path d={`M${s.x(now)} 0V${height}`} stroke="var(--pen)" strokeWidth="2" />
        </svg>
      </Link>
    </li>
  );
}

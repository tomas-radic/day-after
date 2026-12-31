"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { CAUTIOUS_PACE, type Estimate, HOUR, PACES, STEP, levelAt } from "@/lib/bac";
import { type PersonView, estimateFor, isRecent } from "@/lib/diary";
import { decimal } from "@/lib/i18n";
import { Avatar } from "./avatar";
import { useDiary } from "./diary-context";
import { LevelChart } from "./level-chart";
import { usePreferences } from "./preferences";
import { Slip } from "./slip";

/** One person's page: the level now, the graph, and what they drank. Used for you and for friends. */
export function LevelView({ person }: { person: PersonView }) {
  const { t, level, locale, clock, day } = usePreferences();
  const { me, people, sessions, now, openSheet } = useDiary();
  // null follows the clock; a number is a time chosen on the graph.
  const [chosen, setChosen] = useState<number | null>(null);
  const at = chosen ?? now;

  const estimate = useMemo(() => estimateFor(person, sessions, now), [person, sessions, now]);
  const mine = sessions.filter((session) => session.people.includes(person.id));
  const recent = mine.filter((session) => isRecent(session, now));
  const earlier = mine.filter((session) => !isRecent(session, now)).reverse();
  const isMe = person.id === me.id;
  const others = people.filter((one) => one.id !== person.id);
  const pace = decimal(locale, PACES[person.pace], 2);

  return (
    <main>
      <section className="hero" aria-label={t("level.title")}>
        <div className="read">
          <h1>
            <span>{person.name}, {chosen === null ? t("level.now") : `${day(at)} ${clock(at)}`}</span>
            {chosen !== null && <button type="button" className="btn bare" onClick={() => setChosen(null)}>{t("level.back")}</button>}
            {!isMe && <button type="button" className="btn bare" onClick={() => openSheet({ type: "person", personId: person.id })}>{t("level.edit", { name: person.name })}</button>}
          </h1>
          <p className="level"><span>{level(levelAt(estimate.average, at))}</span><small>‰</small></p>
          <Outlook estimate={estimate} />
        </div>
        <LevelChart
          key={person.id} estimate={estimate} sessions={recent} now={now} at={at}
          onChange={(value) => setChosen(Math.abs(value - now) < STEP ? null : value)}
        />
      </section>

      <div className="band">
        <div className="inner">
          <div className="key">
            <span><i />{isMe ? t("level.yourPace", { pace }) : t("level.theirPace", { name: person.name, pace })}</span>
            <span><i className="slow" />{t("level.slowPace", { pace: decimal(locale, CAUTIOUS_PACE, 2) })}</span>
          </div>
          <Hourly estimate={estimate} />
        </div>
      </div>

      <section className="band">
        <div className="inner">
          <div className="head">
            <h2>{t("level.last24")}</h2>
            <button type="button" className="btn" onClick={() => openSheet({ type: "session", personId: person.id })}>{t("session.new")}</button>
          </div>
          <div className="slips">
            {recent.map((session) => <Slip key={session.id} session={session} person={person} />)}
            {recent.length === 0 && <p>{t("level.noSessions")}</p>}
          </div>
          {earlier.length > 0 && (
            <details>
              <summary>{t("level.earlier")}</summary>
              <div className="slips">{earlier.map((session) => <Slip key={session.id} session={session} person={person} />)}</div>
            </details>
          )}
        </div>
      </section>

      <section className="band">
        <div className="inner">
          <div className="head">
            <h2>{t(isMe ? "level.friendsNow" : "level.others")}</h2>
            {others.length === 0 && <button type="button" className="btn" onClick={() => openSheet({ type: "person" })}>{t("friends.add")}</button>}
          </div>
          {others.length === 0 ? <p>{t("level.noFriends")}</p> : <div className="mates">{others.map((one) => <Mate key={one.id} person={one} />)}</div>}
          <p className="fine">{t("common.disclaimer")}</p>
        </div>
      </section>
    </main>
  );
}

function Outlook({ estimate }: { estimate: Estimate }) {
  const { t, level, clock, when } = usePreferences();
  const { now } = useDiary();
  const { isSober, soberAt, latestSoberAt, rising } = estimate;
  const latest = latestSoberAt === null ? "" : when(latestSoberAt, now);

  if (soberAt === null || latestSoberAt === null) {
    return <div className="until"><strong>{t("level.sober")}</strong><p>{t("level.nothingLeft")}</p></div>;
  }
  return (
    <div className="until">
      <strong>{t(isSober ? "level.soberSince" : "level.soberAround", { time: when(soberAt, now) })}</strong>
      <p>
        {rising && `${t("level.rising", { level: level(rising.v), time: clock(rising.t) })} `}
        {!isSober ? t("level.latest", { time: latest }) : latestSoberAt > now ? t("level.traces", { time: latest }) : t("level.nothingLeft")}
      </p>
    </div>
  );
}

function Hourly({ estimate }: { estimate: Estimate }) {
  const { t, level, when } = usePreferences();
  const { now } = useDiary();
  const hours = Math.min(48, Math.ceil(((estimate.latestSoberAt ?? now) - now) / HOUR) + 1);
  if (hours <= 1) return null;
  return (
    <details>
      <summary>{t("level.hourly")}</summary>
      <table>
        <thead><tr><th>{t("level.time")}</th><th>{t("level.ownColumn")}</th><th>{t("level.slowColumn")}</th></tr></thead>
        <tbody>
          {Array.from({ length: hours }, (_, i) => now + i * HOUR).map((hour) => (
            <tr key={hour}>
              <td>{when(hour, now)}</td>
              <td>{level(levelAt(estimate.average, hour))} ‰</td>
              <td>{level(levelAt(estimate.slow, hour))} ‰</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

function Mate({ person }: { person: PersonView }) {
  const { t, level, when } = usePreferences();
  const { me, sessions, now } = useDiary();
  const estimate = estimateFor(person, sessions, now);
  return (
    <Link className="mate" href={person.id === me.id ? "/" : `/people/${person.id}`}>
      <Avatar person={person} />
      <span>
        <b>{estimate.isSober ? t("level.sober") : `${level(estimate.level)} ‰`}</b>
        {estimate.isSober || estimate.soberAt === null ? person.name : t("level.until", { name: person.name, time: when(estimate.soberAt, now) })}
      </span>
    </Link>
  );
}

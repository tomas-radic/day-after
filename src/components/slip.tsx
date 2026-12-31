"use client";
import { useState } from "react";
import { gramsOfAlcohol } from "@/lib/bac";
import { type DrinkView, type PersonView, type SessionView, groupDrinks } from "@/lib/diary";
import { kindKey } from "@/lib/i18n";
import { useDiary } from "./diary-context";
import { Tally } from "./drawings";
import { Stepper } from "./fields";
import { usePreferences } from "./preferences";
import { useDrinkActions } from "./use-actions";

/** One session as a pub slip, with one person's drinks as pen strokes. */
export function Slip({ session, person }: { session: SessionView; person: PersonView }) {
  const { t, number, clock, day } = usePreferences();
  const { people, now, openSheet } = useDiary();
  const { addAnother, remove } = useDrinkActions();
  const [editing, setEditing] = useState(false);

  const groups = groupDrinks(session, person.id);
  const grams = session.drinks.filter((drink) => drink.personId === person.id).reduce((sum, drink) => sum + gramsOfAlcohol(drink), 0);
  const others = people
    .filter((one) => one.id !== person.id && session.people.includes(one.id))
    .map((one) => `${one.name} ${session.drinks.filter((drink) => drink.personId === one.id).length}`);
  const from = clock(session.startsAt);
  const nameOf = (drink: DrinkView) => drink.customName ?? t(kindKey(drink.kind));

  return (
    <article className="slip">
      <header>
        <div>
          <h3>{session.name}</h3>
          <p className="soft">
            {day(session.startsAt)}, {session.endsAt === null ? t("session.open", { from })
              : session.startsAt > now ? t("session.future", { from })
              : t("session.closed", { from, to: clock(session.endsAt) })}
          </p>
        </div>
        <button type="button" className="btn bare" onClick={() => setEditing(!editing)}>{t(editing ? "session.done" : "session.edit")}</button>
      </header>
      <ul>
        {groups.length === 0 && <li>{t("session.empty")}</li>}
        {groups.map(({ key, first, drinks }) => {
          const name = nameOf(first);
          return (
            <li key={key}>
              <span>
                <b>{name}</b>
                <small>{first.ml} ml, {first.abv ? `${number(first.abv)} %` : t("drink.noAlcohol")}</small>
              </span>
              {editing ? (
                <Stepper
                  value={drinks.length}
                  less={t("drink.lessOf", { name })} more={t("drink.moreOf", { name })}
                  onLess={() => remove(session.id, drinks.at(-1) ?? first, name)}
                  onMore={() => addAnother(session.id, drinks.at(-1) ?? first, name)}
                />
              ) : <Tally count={drinks.length} soft={first.abv < 1} />}
            </li>
          );
        })}
      </ul>
      <footer>
        <p className="soft">
          {t("session.grams", { grams: Math.round(grams) })}
          {others.length > 0 && <><br />{t("session.alsoHere", { people: others.join(", ") })}</>}
        </p>
        <div className="acts">
          <button type="button" className="btn" onClick={() => openSheet({ type: "drink", personId: person.id, sessionId: session.id })}>{t("nav.add")}</button>
          {editing && (
            <button type="button" className="btn bare" onClick={() => openSheet({ type: "session", personId: person.id, sessionId: session.id })}>{t("session.changeTime")}</button>
          )}
        </div>
      </footer>
    </article>
  );
}

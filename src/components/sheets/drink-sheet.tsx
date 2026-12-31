"use client";
import { useMemo, useState } from "react";
import { type SessionView, estimateFor, isRecent } from "@/lib/diary";
import { CATEGORIES, type Category, type DrinkKind, kindsIn, specOf } from "@/lib/drinks";
import { addDrinksLabel, categoryKey, kindKey } from "@/lib/i18n";
import { clock, dateValue, floorToHalfHour, momentIn } from "@/lib/time";
import { addDrinks } from "@/server/actions";
import { useDiary } from "../diary-context";
import { Vessel } from "../drawings";
import { Choice, type LocalMoment, MomentField, Stepper, TextField } from "../fields";
import { usePreferences } from "../preferences";
import { useDrinkActions, useRun } from "../use-actions";
import { PeopleChoice } from "./people-choice";
import { Sheet } from "./sheet";

const NEW = "new";

export function DrinkSheet({ personId, sessionId }: { personId: number; sessionId?: number }) {
  const { t, locale, zone, number } = usePreferences();
  const { people, sessions, now, openSheet, closeSheet, showToast } = useDiary();
  const { pending, error, setError, run } = useRun();
  const { undoAdding } = useDrinkActions();

  const [category, setCategory] = useState<Category>("beer");
  const [kind, setKind] = useState<DrinkKind>("lager12");
  const [ml, setMl] = useState(specOf("lager12").ml);
  const [abv, setAbv] = useState(number(specOf("lager12").abv));
  const [customName, setCustomName] = useState("");
  const [count, setCount] = useState(1);
  const [who, setWho] = useState([personId]);

  // Without a chosen session: one that is still going, otherwise the latest.
  const [chosenId, setChosenId] = useState(sessionId);
  const mine = sessions.filter((one) => one.people.includes(personId));
  const session = sessions.find((one) => one.id === chosenId) ?? mine.findLast((one) => one.endsAt === null) ?? mine.at(-1) ?? sessions.at(-1);
  const offered = sessions.filter((one) => one === session || isRecent(one, now)).reverse();

  // null = not touched yet, so the usual answer for the session applies.
  const [exact, setExact] = useState<boolean | null>(null);
  const [typedMoment, setTypedMoment] = useState<LocalMoment | null>(null);
  const isExact = exact ?? session?.endsAt === null;
  const usual = (one: SessionView) => Math.max(one.startsAt, floorToHalfHour(one.endsAt ?? now));
  const moment = typedMoment ?? (session ? { date: dateValue(zone, usual(session)), time: clock(zone, usual(session)) } : { date: "", time: "00:00" });
  const takenAt = isExact ? momentIn(zone, moment.date, moment.time) : null;

  const strength = Number(abv.replace(",", "."));
  const spec = specOf(kind);

  function chooseKind(next: DrinkKind) {
    setKind(next);
    setMl(specOf(next).ml);
    setAbv(number(specOf(next).abv));
    setCustomName("");
  }
  function chooseCategory(next: Category) {
    setCategory(next);
    const [first] = kindsIn(next);
    if (first) chooseKind(first);
  }
  function chooseSession(id: number | typeof NEW) {
    if (id === NEW) return openSheet({ type: "session", personId, thenDrink: true });
    setChosenId(id);
    setExact(null);
    setTypedMoment(null);
  }

  function submit() {
    if (!session) return;
    if (isExact && takenAt === null) return setError({ key: "error.drinkTime" });
    // Checked here as well, because Number("") is 0 and would pass as "no alcohol".
    if (abv.trim() === "" || Number.isNaN(strength)) return setError({ key: "error.drinkValues" });
    const form = { sessionId: session.id, people: who, kind, customName: spec.custom ? customName : null, ml, abv: strength, takenAt, count };
    run(() => addDrinks(form), (ids) => {
      closeSheet();
      const names = people.filter((person) => who.includes(person.id)).map((person) => person.name).join(", ");
      showToast(t("done.drinks", { count, drink: form.customName || t(kindKey(kind)), people: names }), undoAdding(ids));
    });
  }

  return (
    <Sheet
      title={t("nav.add")} pending={pending} error={error} onSubmit={submit}
      submitLabel={who.length ? addDrinksLabel(locale, count * who.length) : t("drink.choosePeople")}
      note={session && who.length > 0 && (
        <Effect personId={who.includes(personId) ? personId : who[0]!} session={session} ml={ml} abv={strength || 0} takenAt={takenAt} count={count} />
      )}
    >
      <div className="cats" role="group" aria-label={t("drink.kind")}>
        {CATEGORIES.map((one) => (
          <button key={one} type="button" aria-pressed={one === category} onClick={() => chooseCategory(one)}>{t(categoryKey(one))}</button>
        ))}
      </div>
      <div className="menu">
        {kindsIn(category).map((one) => {
          const { vessel, colour, abv: usualAbv } = specOf(one);
          return (
            <button key={one} type="button" aria-pressed={one === kind} onClick={() => chooseKind(one)}>
              <Vessel name={vessel} colour={colour} />
              <span>{t(kindKey(one))}<small>{usualAbv ? `${number(usualAbv)} %` : t("drink.noAlcohol")}</small></span>
            </button>
          );
        })}
      </div>
      {spec.custom && <TextField label={t("drink.what")} value={customName} onChange={setCustomName} maxLength={40} />}
      <Choice label={t("drink.size")} value={ml} onChange={setMl} options={spec.sizes.map((size) => [size, `${size} ml`] as const)} />
      <div className="row">
        <TextField label={t("drink.abv")} value={abv} onChange={setAbv} inputMode="decimal" maxLength={5} />
        <div>
          <span className="lab">{t("drink.each")}</span>
          <Stepper value={count} less={t("drink.less")} more={t("drink.more")} onLess={() => setCount(Math.max(1, count - 1))} onMore={() => setCount(Math.min(20, count + 1))} />
        </div>
      </div>
      <PeopleChoice label={t("drink.who")} chosen={who} onChange={setWho} />
      <Choice<number | typeof NEW>
        label={t("drink.session")} value={session?.id ?? null} onChange={chooseSession}
        options={[...offered.map((one) => [one.id, one.name] as const), [NEW, t("session.newOption")]]}
      />
      <Choice
        label={t("drink.when")} value={isExact ? "exact" : "spread"} onChange={(value) => setExact(value === "exact")}
        options={[["spread", t("drink.spread")], ["exact", t("drink.exact")]]}
      />
      {isExact && <MomentField label={t("level.time")} value={moment} onChange={setTypedMoment} />}
    </Sheet>
  );
}

type EffectProps = { personId: number; session: SessionView; ml: number; abv: number; takenAt: number | null; count: number };

/** What the drinks would do, worked out in the browser before anything is saved. */
function Effect({ personId, session, ml, abv, takenAt, count }: EffectProps) {
  const { t, level, clock, when } = usePreferences();
  const { people, sessions, now } = useDiary();
  const person = people.find((one) => one.id === personId);

  const estimates = useMemo(() => {
    if (!person) return null;
    const extra = Array.from({ length: count }, (_, i) => ({ id: -i, personId, kind: "otherMix" as const, customName: null, ml, abv, takenAt }));
    const withExtra = sessions.map((one) => (one.id === session.id ? { ...one, drinks: [...one.drinks, ...extra] } : one));
    return { before: estimateFor(person, sessions, now), after: estimateFor(person, withExtra, now) };
  }, [person, personId, sessions, session.id, now, ml, abv, takenAt, count]);

  if (!person || !estimates) return null;
  const { before, after } = estimates;
  if (abv <= 0 || after.soberAt === null) return <p>{t("drink.noEffect")}</p>;

  const { rising } = after;
  const values = { name: person.name, from: level(before.level), to: level(rising?.v ?? after.level), end: when(after.soberAt, now) };
  return (
    <p>
      {rising ? t("drink.climbs", { ...values, time: clock(rising.t) }) : after.isSober ? t("drink.goesSober", values) : t("drink.goes", values)}
    </p>
  );
}

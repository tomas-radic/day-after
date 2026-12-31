"use client";
import { useState } from "react";
import { type Food, HOUR } from "@/lib/bac";
import type { SessionView } from "@/lib/diary";
import { clock, dateValue, floorToHalfHour, momentIn } from "@/lib/time";
import { createSession, deleteSession, updateSession } from "@/server/actions";
import { useDiary } from "../diary-context";
import { Choice, MomentField, TextField } from "../fields";
import { usePreferences } from "../preferences";
import { useRun } from "../use-actions";
import { PeopleChoice } from "./people-choice";
import { DeleteButton, Sheet } from "./sheet";

/** thenDrink: the person wanted to add a drink, but needs a session for it first. */
type Props = { personId: number; session?: SessionView; thenDrink?: boolean };

export function SessionSheet({ personId, session, thenDrink = false }: Props) {
  const { t, zone, day } = usePreferences();
  const { now, openSheet, closeSheet, showToast } = useDiary();
  const { pending, error, setError, run } = useRun();

  const fields = (ms: number) => ({ date: dateValue(zone, floorToHalfHour(ms)), time: clock(zone, floorToHalfHour(ms)) });
  const [name, setName] = useState(session?.name ?? "");
  const [start, setStart] = useState(fields(session?.startsAt ?? (thenDrink ? now : now - 3 * HOUR)));
  const [end, setEnd] = useState(fields(session?.endsAt ?? now));
  const [going, setGoing] = useState(session ? session.endsAt === null : thenDrink);
  const [food, setFood] = useState<Food>(session?.food ?? "light");
  const [people, setPeople] = useState(session?.people ?? [personId]);

  function submit() {
    const startsAt = momentIn(zone, start.date, start.time);
    const endsAt = going ? null : momentIn(zone, end.date, end.time);
    if (startsAt === null || (!going && endsAt === null)) return setError({ key: "error.dates" });
    const form = { name: name.trim() || t("session.defaultName", { day: day(startsAt) }), startsAt, endsAt, food, people };

    if (session) {
      run(() => updateSession(session.id, form), () => { closeSheet(); showToast(t("done.sessionSaved")); });
    } else {
      run(() => createSession(form), (sessionId) => {
        if (thenDrink) openSheet({ type: "drink", personId, sessionId });
        else closeSheet();
        showToast(t("done.sessionCreated"));
      });
    }
  }

  return (
    <Sheet
      title={t(session ? "session.change" : "session.new")} submitLabel={t(session ? "session.save" : "session.create")}
      pending={pending} error={error} onSubmit={submit}
      more={session && (
        <DeleteButton
          label={t("session.delete")} sure={t("session.deleteSure")}
          onDelete={() => run(() => deleteSession(session.id), () => { closeSheet(); showToast(t("done.sessionDeleted")); })}
        />
      )}
    >
      <TextField label={t("session.name")} value={name} onChange={setName} maxLength={60} placeholder={t("session.namePlaceholder")} />
      <div className="row wide">
        <MomentField label={t("session.from")} value={start} onChange={setStart} />
        {!going && <MomentField label={t("session.to")} value={end} onChange={setEnd} />}
      </div>
      <Choice
        label={t("session.isOver")} value={going ? "going" : "ended"} onChange={(value) => setGoing(value === "going")}
        options={[["ended", t("session.ended")], ["going", t("session.going")]]}
      />
      <Choice label={t("session.food")} value={food} onChange={setFood} options={[["empty", t("food.empty")], ["light", t("food.light")], ["full", t("food.full")]]} />
      <PeopleChoice label={t("session.people")} chosen={people} onChange={setPeople} />
    </Sheet>
  );
}

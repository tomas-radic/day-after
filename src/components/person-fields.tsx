"use client";
import type { Pace, Sex } from "@/lib/bac";
import type { PersonView } from "@/lib/diary";
import { Choice, TextField } from "./fields";
import { usePreferences } from "./preferences";

/** What is typed so far. Numbers are text until the form is checked. */
export type PersonDraft = { name: string; birthYear: string; sex: Sex | null; heightCm: string; weightKg: string; pace: Pace };

export const emptyPerson: PersonDraft = { name: "", birthYear: "", sex: null, heightCm: "", weightKg: "", pace: "average" };

export const draftOf = (person: PersonView): PersonDraft => ({
  name: person.name, birthYear: String(person.birthYear), sex: person.sex,
  heightCm: String(person.heightCm), weightKg: String(person.weightKg), pace: person.pace,
});

export function PersonFields({ draft, onChange }: { draft: PersonDraft; onChange: (draft: PersonDraft) => void }) {
  const { t } = usePreferences();
  const set = (change: Partial<PersonDraft>) => onChange({ ...draft, ...change });
  return (
    <>
      <div className="row">
        <TextField label={t("person.name")} value={draft.name} onChange={(name) => set({ name })} maxLength={40} autoComplete="off" />
        <TextField label={t("person.birthYear")} value={draft.birthYear} onChange={(birthYear) => set({ birthYear })} inputMode="numeric" maxLength={4} />
      </div>
      <Choice label={t("person.sex")} value={draft.sex} onChange={(sex) => set({ sex })} options={[["female", t("person.female")], ["male", t("person.male")]]} />
      <div className="row">
        <TextField label={t("person.height")} value={draft.heightCm} onChange={(heightCm) => set({ heightCm })} inputMode="numeric" maxLength={3} />
        <TextField label={t("person.weight")} value={draft.weightKg} onChange={(weightKg) => set({ weightKg })} inputMode="numeric" maxLength={3} />
      </div>
      <Choice label={t("person.pace")} value={draft.pace} onChange={(pace) => set({ pace })}
        options={[["slow", t("person.slow")], ["average", t("person.average")], ["fast", t("person.fast")]]} />
      <p className="soft">{t("person.paceHint")}</p>
    </>
  );
}

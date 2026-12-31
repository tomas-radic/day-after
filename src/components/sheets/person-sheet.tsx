"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { PersonView } from "@/lib/diary";
import { check, personForm } from "@/lib/forms";
import { removeFriend, savePerson } from "@/server/actions";
import { signOut } from "@/server/auth-actions";
import { useDiary } from "../diary-context";
import { PersonFields, draftOf, emptyPerson } from "../person-fields";
import { usePreferences } from "../preferences";
import { useRun } from "../use-actions";
import { DeleteButton, Sheet } from "./sheet";

/** Your own details, a friend's, or a new friend when there is no person yet. */
export function PersonSheet({ person }: { person?: PersonView }) {
  const { t } = usePreferences();
  const { me, closeSheet, showToast } = useDiary();
  const { pending, error, setError, run } = useRun();
  const [draft, setDraft] = useState(person ? draftOf(person) : emptyPerson);
  const router = useRouter();
  const isMe = person?.id === me.id;

  function submit() {
    const checked = check(personForm, draft);
    if (!checked.ok) return setError(checked.error);
    run(() => savePerson(person?.id ?? null, checked.value), () => {
      closeSheet();
      showToast(person ? t("done.detailsSaved") : t("done.added", { name: checked.value.name }));
    });
  }

  function remove(friend: PersonView) {
    run(() => removeFriend(friend.id), () => {
      closeSheet();
      showToast(t("done.removed", { name: friend.name }));
      router.push("/friends");
      router.refresh();
    });
  }

  return (
    <Sheet
      title={isMe ? t("person.you") : person ? t("level.edit", { name: person.name }) : t("friends.add")}
      submitLabel={t(person ? "person.save" : "person.add")} pending={pending} error={error} onSubmit={submit}
      more={isMe ? <button type="button" className="btn bare" onClick={() => run(async () => { await signOut(); return { ok: true, value: undefined }; }, () => {})}>{t("person.signOut")}</button>
        : person && <DeleteButton label={t("person.remove", { name: person.name })} sure={t("person.removeSure", { name: person.name })} onDelete={() => remove(person)} />}
    >
      <p className="soft">{t(isMe ? "person.youHint" : "person.friendHint")}</p>
      <PersonFields draft={draft} onChange={setDraft} />
    </Sheet>
  );
}

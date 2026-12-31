"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { isRecent } from "@/lib/diary";
import { Avatar } from "./avatar";
import { useDiary } from "./diary-context";
import { LanguageSwitch } from "./language-switch";
import { usePreferences } from "./preferences";

export function TopBar() {
  const { me, people, sessions, now, openSheet } = useDiary();
  const { t } = usePreferences();
  const path = usePathname();

  // On a friend's page, "Add a drink" is about that friend.
  const viewedId = Number(path.match(/^\/people\/(\d+)$/)?.[1]);
  const personId = people.find((person) => person.id === viewedId)?.id ?? me.id;
  const addDrink = () => {
    const hasSession = sessions.some((session) => isRecent(session, now));
    openSheet(hasSession ? { type: "drink", personId } : { type: "session", personId, thenDrink: true });
  };

  return (
    <header className="top">
      <Link className="brand" href="/">day-after</Link>
      <nav aria-label={t("nav.main")}>
        <Link className="tab" href="/" aria-current={path === "/" ? "page" : undefined}>{t("nav.level")}</Link>
        <button type="button" className="btn go" onClick={addDrink}>{t("nav.add")}</button>
        <Link className="tab" href="/friends" aria-current={path === "/" ? undefined : "page"}>{t("nav.friends")}</Link>
      </nav>
      <LanguageSwitch />
      <button type="button" className="me" aria-label={t("nav.profile", { name: me.name })} onClick={() => openSheet({ type: "person", personId: me.id })}>
        <Avatar person={me} />
      </button>
    </header>
  );
}

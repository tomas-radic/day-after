"use client";
import { useDiary } from "../diary-context";
import { DrinkSheet } from "./drink-sheet";
import { PersonSheet } from "./person-sheet";
import { SessionSheet } from "./session-sheet";

/** Shows the open sheet. The key gives every opening a fresh, empty form. */
export function Sheets(): React.ReactElement | null {
  const { sheet, people, sessions } = useDiary();
  if (!sheet) return null;
  switch (sheet.type) {
    case "drink":
      return <DrinkSheet key={`drink ${sheet.sessionId} ${sheet.personId}`} {...sheet} />;
    case "session":
      return <SessionSheet key={`session ${sheet.sessionId}`} {...sheet} session={sessions.find((one) => one.id === sheet.sessionId)} />;
    case "person":
      return <PersonSheet key={`person ${sheet.personId}`} person={people.find((one) => one.id === sheet.personId)} />;
  }
}

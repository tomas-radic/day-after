"use client";
// The state shared by all signed-in screens: the data, the current minute,
// which sheet is open, and the message at the bottom.
import { createContext, use, useCallback, useMemo, useState, useSyncExternalStore } from "react";
import type { Diary, PersonView } from "@/lib/diary";
import { thisMinute } from "@/lib/time";

/** Which sheet is open and what it is about. */
export type Sheet =
  | { type: "drink"; personId: number; sessionId?: number }
  | { type: "session"; personId: number; sessionId?: number; thenDrink?: boolean }
  | { type: "person"; personId?: number };

export type Toast = { id: number; text: string; undo?: () => void };

type DiaryState = Diary & {
  me: PersonView;
  /** The current time in milliseconds, renewed every minute. */
  now: number;
  sheet: Sheet | null;
  openSheet: (sheet: Sheet) => void;
  closeSheet: () => void;
  toast: Toast | null;
  showToast: (text: string, undo?: () => void) => void;
  hideToast: () => void;
};

const DiaryContext = createContext<DiaryState | null>(null);

function everyFewSeconds(tick: () => void) {
  const timer = setInterval(tick, 5000);
  // Phones stop timers in the background; catch up when the app is opened again.
  document.addEventListener("visibilitychange", tick);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", tick);
  };
}

let toastId = 0;

export function DiaryProvider({ diary, serverNow, children }: { diary: Diary; serverNow: number; children: React.ReactNode }) {
  // While the page loads, use the server's minute so both sides draw the same thing. Then follow the browser's clock.
  const now = useSyncExternalStore(everyFewSeconds, thisMinute, () => serverNow);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const closeSheet = useCallback(() => setSheet(null), []);
  const hideToast = useCallback(() => setToast(null), []);
  const showToast = useCallback((text: string, undo?: () => void) => setToast({ id: ++toastId, text, undo }), []);

  const value = useMemo(
    () => ({ ...diary, me: diary.people[0], now, sheet, openSheet: setSheet, closeSheet, toast, showToast, hideToast }),
    [diary, now, sheet, toast, closeSheet, showToast, hideToast],
  );
  return <DiaryContext value={value}>{children}</DiaryContext>;
}

export function useDiary(): DiaryState {
  const value = use(DiaryContext);
  if (!value) throw new Error("useDiary needs a DiaryProvider above it.");
  return value;
}

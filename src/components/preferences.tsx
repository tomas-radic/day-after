"use client";
import { createContext, use, useMemo } from "react";
import type { Failure } from "@/lib/forms";
import { type Locale, type Translate, decimal, translator } from "@/lib/i18n";
import { clock, clockAndDay, dayName } from "@/lib/time";

type Preferences = {
  locale: Locale;
  zone: string;
  t: Translate;
  /** 0.3 → "0.30" or "0,30" */
  level: (value: number) => string;
  number: (value: number) => string;
  clock: (ms: number) => string;
  day: (ms: number) => string;
  /** The time, plus the day when it isn't today. */
  when: (ms: number, now: number) => string;
  explain: (failure: Failure) => string;
};

const PreferencesContext = createContext<Preferences | null>(null);

/** Makes the language and time zone available to every component below. */
export function PreferencesProvider({ locale, zone, children }: { locale: Locale; zone: string; children: React.ReactNode }) {
  const value = useMemo<Preferences>(() => {
    const t = translator(locale);
    return {
      locale, zone, t,
      level: (value) => decimal(locale, value, 2),
      number: (value) => decimal(locale, value),
      clock: (ms) => clock(zone, ms),
      day: (ms) => dayName(locale, zone, ms),
      when: (ms, now) => clockAndDay(locale, zone, ms, now),
      explain: (failure) => ("name" in failure ? t(failure.key, { name: failure.name }) : t(failure.key)),
    };
  }, [locale, zone]);
  return <PreferencesContext value={value}>{children}</PreferencesContext>;
}

export function usePreferences(): Preferences {
  const value = use(PreferencesContext);
  if (!value) throw new Error("usePreferences needs a PreferencesProvider above it.");
  return value;
}

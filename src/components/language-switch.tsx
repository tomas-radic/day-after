"use client";
import { useTransition } from "react";
import { LOCALES } from "@/lib/i18n";
import { setLanguage } from "@/server/auth-actions";
import { usePreferences } from "./preferences";

export function LanguageSwitch() {
  const { locale, t } = usePreferences();
  const [, start] = useTransition();
  return (
    <div className="langs" role="group" aria-label={t("nav.language")}>
      {LOCALES.map((one) => (
        <button key={one} type="button" lang={one} aria-pressed={one === locale} onClick={() => start(() => setLanguage(one))}>
          {one.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

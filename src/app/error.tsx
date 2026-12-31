"use client";
import { usePreferences } from "@/components/preferences";

/** Shown when a page breaks, for example when the database is not reachable. */
export default function ErrorPage() {
  const { t } = usePreferences();
  return (
    <main className="intro oops">
      <h1>{t("error.pageTitle")}</h1>
      <button type="button" className="btn go" onClick={() => location.reload()}>{t("error.retry")}</button>
    </main>
  );
}

import Link from "next/link";
import { translator } from "@/lib/i18n";
import { getLocale } from "@/server/request";

export default async function NotFound() {
  const t = translator(await getLocale());
  return (
    <main className="intro oops">
      <h1>{t("error.pageMissing")}</h1>
      <Link className="btn go" href="/">{t("error.home")}</Link>
    </main>
  );
}

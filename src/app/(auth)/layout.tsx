import { redirect } from "next/navigation";
import { Mug } from "@/components/drawings";
import { translator } from "@/lib/i18n";
import { currentPersonId } from "@/server/auth";
import { getLocale } from "@/server/request";

/** The yellow door with the glass, shared by signing in and signing up. */
export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  if (await currentPersonId()) redirect("/");
  const t = translator(await getLocale());
  return (
    <main className="door">
      <div className="pic">
        <h1>{t("auth.headline")}</h1>
        <Mug label={t("auth.mug")} />
      </div>
      {children}
    </main>
  );
}

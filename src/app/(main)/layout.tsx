import { redirect } from "next/navigation";
import { connection } from "next/server";
import { DiaryProvider } from "@/components/diary-context";
import { Sheets } from "@/components/sheets";
import { ToastMessage } from "@/components/toast";
import { TopBar } from "@/components/top-bar";
import { thisMinute } from "@/lib/time";
import { requirePersonId } from "@/server/auth";
import { loadDiary } from "@/server/sessions";

/** Everything behind the sign-in. It loads the data once and all screens below share it. */
export default async function MainLayout({ children }: { children: React.ReactNode }) {
  const personId = await requirePersonId();
  await connection();
  const now = thisMinute();
  const diary = await loadDiary(personId, now);
  if (!diary) redirect("/sign-in");
  return (
    <DiaryProvider diary={diary} serverNow={now}>
      <div className="app">
        <TopBar />
        {children}
      </div>
      <Sheets />
      <ToastMessage />
    </DiaryProvider>
  );
}

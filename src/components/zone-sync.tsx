"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Tells the server the browser's time zone, so the first page already shows the right times. */
export function ZoneSync({ zone }: { zone: string }) {
  const router = useRouter();
  useEffect(() => {
    const actual = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!actual || actual === zone) return;
    document.cookie = `zone=${encodeURIComponent(actual)}; path=/; max-age=31536000; samesite=lax`;
    // If cookies are blocked, refreshing would never end.
    if (document.cookie.includes("zone=")) router.refresh();
  }, [zone, router]);
  return null;
}

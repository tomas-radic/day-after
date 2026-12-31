// What we know about the visitor from the current request.
import "server-only";
import { cookies, headers } from "next/headers";
import { type Locale, isLocale, localeFromHeader } from "@/lib/i18n";
import { DEFAULT_ZONE, isZone } from "@/lib/time";

export async function getLocale(): Promise<Locale> {
  const chosen = (await cookies()).get("lang")?.value;
  return isLocale(chosen) ? chosen : localeFromHeader((await headers()).get("accept-language"));
}

/** The browser writes its time zone into a cookie (see zone-sync.tsx). */
export async function getZone(): Promise<string> {
  const zone = (await cookies()).get("zone")?.value;
  return zone && isZone(zone) ? zone : DEFAULT_ZONE;
}

/** Dokku's nginx puts the visitor's address here; the last entry is the one nginx saw itself. */
export async function getAddress(): Promise<string> {
  return (await headers()).get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown";
}

import { db } from "@/server/db";

/** Health check. Dokku waits for this before it sends visitors to a new version. */
export async function GET() {
  await db.$queryRaw`SELECT 1`;
  return new Response("ok");
}
export const dynamic = "force-dynamic";

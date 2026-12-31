// Slows down password guessing. It lives in memory, which is enough for one server process.
const WINDOW = 15 * 60_000;
const attempts = new Map<string, number[]>();

/** Counts one attempt. Returns false when there were too many in the last 15 minutes. */
export function allow(key: string, limit: number, now = Date.now()): boolean {
  if (attempts.size > 10_000) {
    for (const [old, times] of attempts) if ((times.at(-1) ?? 0) <= now - WINDOW) attempts.delete(old);
  }
  const recent = (attempts.get(key) ?? []).filter((time) => time > now - WINDOW);
  if (recent.length >= limit) return false;
  attempts.set(key, [...recent, now]);
  return true;
}

export const forget = (key: string) => attempts.delete(key);

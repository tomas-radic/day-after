import { execFileSync } from "node:child_process";

/** Points the tests at their own database and brings its tables up to date. */
export default function setup() {
  try {
    process.loadEnvFile();
  } catch {}
  const url = process.env.TEST_DATABASE_URL ?? "";
  // The tests delete everything, so refuse any database that isn't clearly theirs.
  if (!new URL(url || "postgresql://none/none").pathname.endsWith("_test")) {
    throw new Error("Set TEST_DATABASE_URL to a database whose name ends with _test.");
  }
  process.env.DATABASE_URL = url;
  execFileSync("npx", ["prisma", "migrate", "deploy"], { env: process.env, stdio: "pipe" });
}

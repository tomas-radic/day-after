import { beforeEach, expect, it } from "vitest";
import { LOGIN_DAYS, checkCredentials, createAccount, createLogin, deleteLogin, findLogin } from "./accounts";
import { db } from "./db";
import { body, emptyDatabase } from "./testing/factory";
import { allow } from "./throttle";

const form = { ...body, email: "adam@example.com", password: "correct horse" };
const wrong = { ok: false, error: { key: "error.credentials" } };
beforeEach(emptyDatabase);

it("signs in with the right password only", async () => {
  const created = await createAccount(form);
  expect(created.ok).toBe(true);
  expect(await checkCredentials(" Adam@example.com", "correct horse")).toEqual(created);
  expect(await checkCredentials("adam@example.com", "wrong horse")).toEqual(wrong);
  expect(await checkCredentials("nobody@example.com", "correct horse")).toEqual(wrong);
});

it("never stores the password itself", async () => {
  await createAccount(form);
  expect((await db.person.findFirstOrThrow()).passwordHash).not.toContain("correct");
});

it("allows one account per email", async () => {
  await createAccount(form);
  expect(await createAccount(form)).toEqual({ ok: false, error: { key: "error.emailTaken" } });
});

it("keeps a login until it expires or is deleted", async () => {
  const created = await createAccount(form);
  if (!created.ok) throw new Error();
  const token = await createLogin(created.value);
  expect(await db.login.findFirst({ where: { tokenHash: token } })).toBeNull();
  expect(await findLogin(token)).toBe(created.value);
  expect(await findLogin("made up")).toBeNull();
  expect(await findLogin(token, Date.now() + (LOGIN_DAYS + 1) * 24 * 3_600_000)).toBeNull();
  await deleteLogin(token);
  expect(await findLogin(token)).toBeNull();
});

it("stops after too many tries and lets go after 15 minutes", () => {
  const start = 1_000_000;
  expect([1, 2, 3].map(() => allow("test", 2, start))).toEqual([true, true, false]);
  expect(allow("test", 2, start + 16 * 60_000)).toBe(true);
});

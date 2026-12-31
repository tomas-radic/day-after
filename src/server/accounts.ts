// Accounts and logins, without cookies, so that the rules can be tested.
import { createHash, randomBytes } from "node:crypto";
import { type Result, type SignUpForm, fail, ok } from "@/lib/forms";
import { Prisma } from "@/generated/prisma/client";
import { db } from "./db";
import { hashPassword, verifyPassword } from "./password";

export const LOGIN_DAYS = 60;

export async function createAccount({ email, password, ...person }: SignUpForm): Promise<Result<number>> {
  const passwordHash = await hashPassword(password);
  try {
    const { id } = await db.person.create({ data: { ...person, email, passwordHash } });
    return ok(id);
  } catch (error) {
    // P2002 = unique index. Asking first and inserting later would let two sign-ups slip through together.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return fail("error.emailTaken");
    throw error;
  }
}

// Checked when the email is unknown, so that the answer takes equally long
// and nobody can find out who has an account by measuring time.
const nobody = hashPassword(randomBytes(16).toString("hex"));

export async function checkCredentials(email: string, password: string): Promise<Result<number>> {
  const person = await db.person.findUnique({ where: { email: email.trim().toLowerCase() } });
  const matches = await verifyPassword(password, person?.passwordHash ?? (await nobody));
  return person && matches ? ok(person.id) : fail("error.credentials");
}

// The cookie holds a random token and the database only its hash,
// so a leaked database cannot be used to sign in.
const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function createLogin(personId: number, now = Date.now()): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(now + LOGIN_DAYS * 24 * 3_600_000);
  await db.$transaction([
    db.login.deleteMany({ where: { expiresAt: { lte: new Date(now) } } }),
    db.login.create({ data: { tokenHash: hashToken(token), personId, expiresAt } }),
  ]);
  return token;
}

export async function findLogin(token: string, now = Date.now()): Promise<number | null> {
  const login = await db.login.findUnique({ where: { tokenHash: hashToken(token) } });
  return login && login.expiresAt.getTime() > now ? login.personId : null;
}

export const deleteLogin = (token: string) => db.login.deleteMany({ where: { tokenHash: hashToken(token) } });

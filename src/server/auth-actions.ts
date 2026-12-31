"use server";
// Server Actions: the browser calls these functions over the network.
// Anyone can call them with anything, so each one checks its input.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { z } from "zod";
import { type Failure, type Result, check, fail, signUpForm } from "@/lib/forms";
import { type Locale, isLocale } from "@/lib/i18n";
import { checkCredentials, createAccount } from "./accounts";
import { endLogin, startLogin } from "./auth";
import { getAddress } from "./request";
import { allow, forget } from "./throttle";

export type SignInState = { email: string; error: Failure | null };

export async function signIn(_before: SignInState, form: FormData): Promise<SignInState> {
  const email = String(form.get("email") ?? "").slice(0, 200);
  const password = String(form.get("password") ?? "").slice(0, 200);
  const address = await getAddress();
  const key = `sign-in ${address} ${email.trim().toLowerCase()}`;
  if (!allow(key, 10) || !allow(`sign-in ${address}`, 50)) return { email, error: { key: "error.tooMany" } };

  const result = await checkCredentials(email, password);
  if (!result.ok) return { email, error: result.error };
  forget(key);
  await startLogin(result.value);
  redirect("/");
}

export async function signUp(input: z.input<typeof signUpForm>): Promise<Result> {
  if (!allow(`sign-up ${await getAddress()}`, 20)) return fail("error.tooMany");
  const form = check(signUpForm, input);
  if (!form.ok) return form;
  const account = await createAccount(form.value);
  if (!account.ok) return account;
  await startLogin(account.value);
  redirect("/");
}

export async function signOut() {
  await endLogin();
  redirect("/sign-in");
}

export async function setLanguage(locale: Locale) {
  if (!isLocale(locale)) return;
  (await cookies()).set("lang", locale, { path: "/", maxAge: 365 * 24 * 3600, sameSite: "lax" });
}

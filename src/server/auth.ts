import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LOGIN_DAYS, createLogin, deleteLogin, findLogin } from "./accounts";

const COOKIE = "login";

export async function startLogin(personId: number) {
  (await cookies()).set(COOKIE, await createLogin(personId), {
    httpOnly: true, // JavaScript in the page cannot read it
    secure: process.env.NODE_ENV === "production", // sent over HTTPS only
    sameSite: "lax", // not sent with requests that other sites make
    path: "/",
    maxAge: LOGIN_DAYS * 24 * 3600,
  });
}

export async function endLogin() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await deleteLogin(token);
  jar.delete(COOKIE);
}

/** cache() remembers the answer for one request, however many components ask. */
export const currentPersonId = cache(async (): Promise<number | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  return token ? findLogin(token) : null;
});

/** The signed-in person's id. Anyone else is sent to the sign-in page. */
export async function requirePersonId(): Promise<number> {
  return (await currentPersonId()) ?? redirect("/sign-in");
}

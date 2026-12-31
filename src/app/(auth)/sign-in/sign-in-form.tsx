"use client";
import Link from "next/link";
import { useActionState } from "react";
import { LanguageSwitch } from "@/components/language-switch";
import { usePreferences } from "@/components/preferences";
import { signIn } from "@/server/auth-actions";

export function SignInForm() {
  const { t, explain } = usePreferences();
  // The form posts straight to signIn(). React hands back what it returned, and whether it is still running.
  const [state, action, pending] = useActionState(signIn, { email: "", error: null });
  return (
    <form action={action}>
      <div className="head">
        <h2>{t("auth.signInTitle")}</h2>
        <LanguageSwitch />
      </div>
      <label className="f">
        <span>{t("auth.email")}</span>
        <input name="email" type="email" autoComplete="email" required defaultValue={state.email} />
      </label>
      <label className="f">
        <span>{t("auth.password")}</span>
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      <p className="err" role="alert">{state.error && explain(state.error)}</p>
      <button className="btn go" disabled={pending}>{t("auth.signIn")}</button>
      <Link className="btn bare" href="/sign-up">{t("auth.toSignUp")}</Link>
    </form>
  );
}

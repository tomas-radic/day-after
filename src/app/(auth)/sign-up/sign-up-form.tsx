"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { TextField } from "@/components/fields";
import { LanguageSwitch } from "@/components/language-switch";
import { PersonFields, emptyPerson } from "@/components/person-fields";
import { usePreferences } from "@/components/preferences";
import { type Failure, check, signUpForm } from "@/lib/forms";
import { signUp } from "@/server/auth-actions";

const accountForm = signUpForm.pick({ email: true, password: true });

/** Two steps in the browser, one request at the end, so no account is ever half finished. */
export function SignUpForm() {
  const { t, explain } = usePreferences();
  const [step, setStep] = useState<"account" | "details">("account");
  const [account, setAccount] = useState({ email: "", password: "" });
  const [person, setPerson] = useState(emptyPerson);
  const [error, setError] = useState<Failure | null>(null);
  const [pending, start] = useTransition();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (step === "account") {
      const checked = check(accountForm, account);
      if (checked.ok) setStep("details");
      else setError(checked.error);
      return;
    }
    const checked = check(signUpForm, { ...account, ...person });
    if (!checked.ok) return setError(checked.error);
    start(async () => {
      const result = await signUp(checked.value);
      // On success the server redirects and there is no result.
      if (!result || result.ok) return;
      setError(result.error);
      if (result.error.key === "error.emailTaken") setStep("account");
    });
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="head">
        <h2>{t(step === "account" ? "auth.signUpTitle" : "person.you")}</h2>
        <LanguageSwitch />
      </div>
      {step === "account" ? (
        <>
          <TextField label={t("auth.email")} type="email" autoComplete="email" value={account.email} onChange={(email) => setAccount({ ...account, email })} />
          <TextField label={t("auth.password")} type="password" autoComplete="new-password" value={account.password} onChange={(password) => setAccount({ ...account, password })} />
          <p className="soft">{t("auth.passwordHint")}</p>
        </>
      ) : (
        <>
          <p className="soft">{t("person.youHint")}</p>
          <PersonFields draft={person} onChange={setPerson} />
        </>
      )}
      <p className="err" role="alert">{error && explain(error)}</p>
      <button className="btn go" disabled={pending}>{t(step === "account" ? "auth.continue" : "auth.create")}</button>
      {step === "account"
        ? <Link className="btn bare" href="/sign-in">{t("auth.toSignIn")}</Link>
        : <button type="button" className="btn bare" onClick={() => setStep("account")}>{t("auth.back")}</button>}
    </form>
  );
}

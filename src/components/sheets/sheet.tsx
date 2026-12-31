"use client";
import { useEffect, useId, useRef, useState } from "react";
import type { Failure } from "@/lib/forms";
import { useDiary } from "../diary-context";
import { usePreferences } from "../preferences";

type SheetProps = {
  title: string;
  submitLabel: string;
  onSubmit: () => void;
  pending: boolean;
  error: Failure | null;
  /** Shown above the button, which stays in view while the form scrolls. */
  note?: React.ReactNode;
  /** Extra buttons under the main one. */
  more?: React.ReactNode;
  children: React.ReactNode;
};

/** A form that slides up from the bottom on phones and sits in the middle on bigger screens. */
export function Sheet({ title, submitLabel, onSubmit, pending, error, note, more, children }: SheetProps) {
  const { t, explain } = usePreferences();
  const { closeSheet } = useDiary();
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // A modal <dialog> keeps the keyboard inside and closes on Escape by itself.
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog ref={dialog} aria-labelledby={titleId} onCancel={closeSheet} onClick={(event) => event.target === dialog.current && closeSheet()}>
      <form className="sh" noValidate onSubmit={(event) => { event.preventDefault(); if (!pending) onSubmit(); }}>
        <header>
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="x" aria-label={t("common.close")} onClick={closeSheet}>×</button>
        </header>
        {children}
        <div className="save">
          <p className="err" role="alert">{error && explain(error)}</p>
          {note}
          <button className="btn go" aria-disabled={pending}>{submitLabel}</button>
          {more}
        </div>
      </form>
    </dialog>
  );
}

/** Asks once more before deleting something that can't be brought back. */
export function DeleteButton({ label, sure, onDelete }: { label: string; sure: string; onDelete: () => void }) {
  const { t } = usePreferences();
  const [asking, setAsking] = useState(false);
  if (!asking) return <button type="button" className="btn bare bad" onClick={() => setAsking(true)}>{label}</button>;
  return (
    <div className="sure">
      <button type="button" className="btn bad" onClick={onDelete}>{sure}</button>
      <button type="button" className="btn bare" onClick={() => setAsking(false)}>{t("common.keep")}</button>
    </div>
  );
}

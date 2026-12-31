"use client";
import { useState, useTransition } from "react";
import { unstable_rethrow } from "next/navigation";
import type { DrinkView } from "@/lib/diary";
import type { DrinksForm, Failure, Result } from "@/lib/forms";
import { addDrinks, removeDrinks } from "@/server/actions";
import { useDiary } from "./diary-context";
import { usePreferences } from "./preferences";

/** Calls a Server Action and keeps track of whether it is running and why it was refused. */
export function useRun() {
  const [pending, start] = useTransition();
  const [error, setError] = useState<Failure | null>(null);

  function run<Value>(action: () => Promise<Result<Value>>, onDone: (value: Value) => void) {
    setError(null);
    start(async () => {
      try {
        const result = await action();
        if (result.ok) onDone(result.value);
        else setError(result.error);
      } catch (problem) {
        unstable_rethrow(problem); // Next.js uses errors for redirects; let those through
        setError({ key: "error.unknown" }); // for example no connection
      }
    });
  }
  return { pending, error, setError, run };
}

/** Adding and removing drinks, with a message and a way back. */
export function useDrinkActions() {
  const { t, explain } = usePreferences();
  const { showToast } = useDiary();
  const [pending, start] = useTransition();

  function attempt<Value>(action: () => Promise<Result<Value>>, onDone?: (value: Value) => void) {
    start(async () => {
      try {
        const result = await action();
        if (result.ok) onDone?.(result.value);
        else showToast(explain(result.error));
      } catch (problem) {
        unstable_rethrow(problem);
        showToast(t("error.unknown"));
      }
    });
  }

  const copyOf = (sessionId: number, { kind, customName, ml, abv, takenAt, personId }: DrinkView): DrinksForm =>
    ({ sessionId, kind, customName, ml, abv, takenAt, people: [personId], count: 1 });

  const undoAdding = (ids: number[]) => () => attempt(() => removeDrinks(ids));

  return {
    undoAdding,
    addAnother: (sessionId: number, drink: DrinkView, name: string) =>
      attempt(() => addDrinks(copyOf(sessionId, drink)), (ids) => showToast(t("done.added", { name }), undoAdding(ids))),
    remove: (sessionId: number, drink: DrinkView, name: string) => {
      // The list still shows the drink until fresh data arrives; a quick second tap would aim at the same one.
      if (pending) return;
      attempt(() => removeDrinks([drink.id]), () =>
        showToast(t("done.removed", { name }), () => attempt(() => addDrinks(copyOf(sessionId, drink)))));
    },
  };
}

"use server";
// Server Actions for signed-in people. The work is done in people.ts and sessions.ts;
// these only check who is asking and what was sent, like thin controllers.
import { refresh } from "next/cache";
import type { z } from "zod";
import { type DrinksForm, type PersonForm, type Result, type SessionForm, check, drinksForm, fail, idForm, idsForm, personForm, sessionForm } from "@/lib/forms";
import { requirePersonId } from "./auth";
import * as people from "./people";
import * as sessions from "./sessions";

/** Checks the input, runs the change, and sends the browser fresh data when it worked. */
async function change<Schema extends z.ZodType, Value>(
  schema: Schema,
  input: unknown,
  run: (ownerId: number, data: z.output<Schema>) => Promise<Result<Value>>,
): Promise<Result<Value>> {
  const ownerId = await requirePersonId();
  const checked = check(schema, input);
  if (!checked.ok) return checked;
  const result = await run(ownerId, checked.value);
  if (result.ok) refresh();
  return result;
}

/** personId null = a new friend */
export async function savePerson(personId: number | null, input: PersonForm): Promise<Result> {
  if (personId !== null && !idForm.safeParse(personId).success) return fail("error.unknown");
  return change(personForm, input, (me, form) => (personId === null ? people.addFriend(me, form) : people.updatePerson(me, personId, form)));
}

/** Doesn't refresh: the page being shown is about the person who is now gone, so the browser leaves it first. */
export async function removeFriend(personId: number): Promise<Result> {
  const me = await requirePersonId();
  const checked = check(idForm, personId);
  return checked.ok ? people.removeFriend(me, checked.value) : checked;
}

export async function createSession(input: SessionForm): Promise<Result<number>> {
  return change(sessionForm(Date.now()), input, sessions.createSession);
}

export async function updateSession(sessionId: number, input: SessionForm): Promise<Result> {
  if (!idForm.safeParse(sessionId).success) return fail("error.unknown");
  return change(sessionForm(Date.now()), input, (me, form) => sessions.updateSession(me, sessionId, form));
}

export async function deleteSession(sessionId: number): Promise<Result> {
  return change(idForm, sessionId, sessions.deleteSession);
}

export async function addDrinks(input: DrinksForm): Promise<Result<number[]>> {
  return change(drinksForm, input, (me, form) => sessions.addDrinks(me, form, Date.now()));
}

export async function removeDrinks(drinkIds: number[]): Promise<Result> {
  return change(idsForm, drinkIds, sessions.removeDrinks);
}

// What the forms may send. The browser is not trusted: the server runs every value through these.
import { z } from "zod";
import { HOUR } from "./bac";
import { type DrinkKind, isDrinkKind } from "./drinks";
import type { PlainKey } from "./i18n";

/** Why something was refused, as a key the browser translates. */
export type Failure = { key: PlainKey } | { key: "error.hasDrinks"; name: string };
/** Either it worked and there is a value, or it didn't and there is a reason. */
export type Result<Value = undefined> = { ok: true; value: Value } | { ok: false; error: Failure };

export const ok = <Value>(value: Value): Result<Value> => ({ ok: true, value });
export const fail = (key: PlainKey): { ok: false; error: Failure } => ({ ok: false, error: { key } });

// Only accepts existing texts, so a typo in a key does not compile.
const say = (key: PlainKey) => ({ error: key });

/** Runs a schema and turns its first complaint into a Failure. */
export function check<Schema extends z.ZodType>(schema: Schema, input: unknown): Result<z.output<Schema>> {
  const parsed = schema.safeParse(input);
  if (parsed.success) return ok(parsed.data);
  const message = parsed.error.issues[0]?.message ?? "";
  // Messages come from say(); anything else means a broken request, not a mistake in a form.
  return fail(message.startsWith("error.") ? (message as PlainKey) : "error.unknown");
}

const id = z.int().positive();
const people = z.array(id).min(1, say("error.people")).max(100).transform((ids) => [...new Set(ids)]);

const whole = (min: number, max: number, key: PlainKey) => z.coerce.number(say(key)).int(say(key)).min(min, say(key)).max(max, say(key));

export const personForm = z.object({
  name: z.string().trim().min(1, say("error.name")).max(40, say("error.name")),
  birthYear: whole(1910, new Date().getUTCFullYear() - 5, "error.birthYear"),
  sex: z.enum(["female", "male"], say("error.sex")),
  heightCm: whole(120, 230, "error.height"),
  weightKg: whole(35, 250, "error.weight"),
  pace: z.enum(["slow", "average", "fast"]),
});
export type PersonForm = z.output<typeof personForm>;

export const signUpForm = personForm.extend({
  email: z.string().trim().toLowerCase().max(200, say("error.email")).pipe(z.email(say("error.email"))),
  password: z.string().min(10, say("error.password")).max(200, say("error.password")),
});
export type SignUpForm = z.output<typeof signUpForm>;

const DAY = 24 * HOUR;

/** The rules depend on the current time, so the schema is made for a given moment. */
export const sessionForm = (now: number) =>
  z.object({
    name: z.string().trim().min(1, say("error.name")).max(60, say("error.name")),
    startsAt: z.number(say("error.dates")).max(now + DAY, say("error.tooFar")).min(now - 30 * DAY, say("error.tooOld")),
    endsAt: z.number(say("error.dates")).nullable(),
    food: z.enum(["empty", "light", "full"]),
    people,
  }).superRefine(({ startsAt, endsAt }, context) => {
    const complain = (key: PlainKey) => context.addIssue({ code: "custom", message: key });
    if (endsAt === null) {
      if (startsAt > now) complain("error.openFuture");
    } else if (endsAt <= startsAt) complain("error.order");
    else if (endsAt - startsAt > 3 * DAY) complain("error.tooLong");
  });
export type SessionForm = z.output<ReturnType<typeof sessionForm>>;

const drinkValues = {
  kind: z.string().refine((kind): kind is DrinkKind => isDrinkKind(kind)),
  customName: z.string().trim().max(40).transform((name) => name || null).nullable(),
  ml: z.coerce.number(say("error.drinkValues")).int(say("error.drinkValues")).min(1, say("error.drinkValues")).max(2000, say("error.drinkValues")),
  abv: z.coerce.number(say("error.drinkValues")).min(0, say("error.drinkValues")).max(96, say("error.drinkValues")),
  takenAt: z.number(say("error.drinkTime")).nullable(),
};
export const drinksForm = z.object({ ...drinkValues, sessionId: id, people, count: z.int().min(1).max(20) });
export type DrinksForm = z.output<typeof drinksForm>;

export const idForm = id;
export const idsForm = z.array(id).min(1).max(2000);

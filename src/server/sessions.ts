import { type DrinksForm, type Result, type SessionForm, fail, ok } from "@/lib/forms";
import { isDrinkKind } from "@/lib/drinks";
import type { Diary, PersonView, SessionView } from "@/lib/diary";
import { HOUR } from "@/lib/bac";
import { db } from "./db";
import { allBelongTo, belongsTo } from "./people";

const moment = (ms: number | null) => (ms === null ? null : new Date(ms));

/** Everyone in the account and their sessions of the last 30 days. */
export async function loadDiary(ownerId: number, now: number): Promise<Diary | null> {
  const [people, sessions] = await Promise.all([
    db.person.findMany({
      where: belongsTo(ownerId),
      // Listed one by one so that emails and password hashes never leave the server.
      select: { id: true, name: true, birthYear: true, sex: true, heightCm: true, weightKg: true, pace: true },
      orderBy: { id: "asc" },
    }),
    db.drinkingSession.findMany({
      where: { ownerId, OR: [{ endsAt: null }, { endsAt: { gt: new Date(now - 30 * 24 * HOUR) } }] },
      include: { attendances: { select: { personId: true } }, drinks: { orderBy: { id: "asc" } } },
      orderBy: [{ startsAt: "asc" }, { id: "asc" }],
    }),
  ]);
  const me = people.find((person) => person.id === ownerId);
  if (!me) return null;
  const friends: PersonView[] = people.filter((person) => person !== me);

  return {
    people: [me, ...friends],
    sessions: sessions.map((session): SessionView => ({
      id: session.id,
      name: session.name,
      startsAt: session.startsAt.getTime(),
      endsAt: session.endsAt?.getTime() ?? null,
      food: session.food,
      people: session.attendances.map((attendance) => attendance.personId),
      drinks: session.drinks.map((drink) => ({
        id: drink.id,
        personId: drink.personId,
        // A kind that was later taken off the menu still has its size and strength.
        kind: isDrinkKind(drink.kind) ? drink.kind : "otherMix",
        customName: drink.customName,
        ml: drink.ml,
        abv: drink.abv,
        takenAt: drink.takenAt?.getTime() ?? null,
      })),
    })),
  };
}

export async function createSession(ownerId: number, form: SessionForm): Promise<Result<number>> {
  if (!(await allBelongTo(ownerId, form.people))) return fail("error.notFound");
  const { people, startsAt, endsAt, ...rest } = form;
  const session = await db.drinkingSession.create({
    data: {
      ...rest, ownerId, startsAt: new Date(startsAt), endsAt: moment(endsAt),
      attendances: { create: people.map((personId) => ({ personId })) },
    },
  });
  return ok(session.id);
}

export async function updateSession(ownerId: number, sessionId: number, form: SessionForm): Promise<Result> {
  if (!(await allBelongTo(ownerId, form.people))) return fail("error.notFound");
  const { people, startsAt, endsAt, ...rest } = form;

  // All or nothing: if one step fails, none of them happened.
  return db.$transaction(async (tx): Promise<Result> => {
    const session = await tx.drinkingSession.findFirst({ where: { id: sessionId, ownerId } });
    if (!session) return fail("error.notFound");

    // Unticking someone must not quietly delete what they drank.
    const drink = await tx.drink.findFirst({ where: { sessionId, personId: { notIn: people } }, include: { person: true } });
    if (drink) return { ok: false, error: { key: "error.hasDrinks", name: drink.person.name } };

    await tx.drinkingSession.update({
      where: { id: sessionId },
      data: { ...rest, startsAt: new Date(startsAt), endsAt: moment(endsAt) },
    });
    await tx.attendance.deleteMany({ where: { sessionId, personId: { notIn: people } } });
    await tx.attendance.createMany({ data: people.map((personId) => ({ sessionId, personId })), skipDuplicates: true });
    // Exact times that no longer fall into the session go back to being spread over it.
    await tx.drink.updateMany({
      where: { sessionId, OR: [{ takenAt: { lt: new Date(startsAt) } }, ...(endsAt === null ? [] : [{ takenAt: { gt: new Date(endsAt) } }])] },
      data: { takenAt: null },
    });
    return ok(undefined);
  });
}

export async function deleteSession(ownerId: number, sessionId: number): Promise<Result> {
  const { count } = await db.drinkingSession.deleteMany({ where: { id: sessionId, ownerId } });
  return count === 1 ? ok(undefined) : fail("error.notFound");
}

/** Adds the same drink for several people. Returns the new ids so that it can be undone. */
export async function addDrinks(ownerId: number, form: DrinksForm, now: number): Promise<Result<number[]>> {
  const { sessionId, people, count, takenAt, ...drink } = form;
  const session = await db.drinkingSession.findFirst({ where: { id: sessionId, ownerId } });
  if (!session || !(await allBelongTo(ownerId, people))) return fail("error.notFound");
  if (takenAt !== null && (takenAt < session.startsAt.getTime() || takenAt > (session.endsAt?.getTime() ?? now))) {
    return fail("error.drinkOutside");
  }
  const glasses = people.flatMap((personId) =>
    Array.from({ length: count }, () => ({ ...drink, sessionId, personId, takenAt: moment(takenAt) })),
  );
  const [, created] = await db.$transaction([
    db.attendance.createMany({ data: people.map((personId) => ({ sessionId, personId })), skipDuplicates: true }),
    db.drink.createManyAndReturn({ data: glasses, select: { id: true } }),
  ]);
  return ok(created.map(({ id }) => id));
}

export async function removeDrinks(ownerId: number, drinkIds: number[]): Promise<Result> {
  const { count } = await db.drink.deleteMany({ where: { id: { in: drinkIds }, session: { ownerId } } });
  return count > 0 ? ok(undefined) : fail("error.notFound");
}

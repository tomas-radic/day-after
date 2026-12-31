import { beforeEach, describe, expect, it } from "vitest";
import { HOUR } from "@/lib/bac";
import type { DrinksForm, SessionForm } from "@/lib/forms";
import { db } from "./db";
import { addFriend, removeFriend, updatePerson } from "./people";
import { addDrinks, createSession, deleteSession, loadDiary, removeDrinks, updateSession } from "./sessions";
import { body, createAccount, createFriend, emptyDatabase } from "./testing/factory";

const now = Date.UTC(2027, 0, 1, 7);
const missing = { ok: false, error: { key: "error.notFound" } };

let me: number, miro: number, stranger: number;
beforeEach(async () => {
  await emptyDatabase();
  me = (await createAccount()).id;
  miro = (await createFriend(me)).id;
  stranger = (await createAccount()).id;
});

const sessionForm = (extra: Partial<SessionForm> = {}): SessionForm => ({
  name: "Dinner", startsAt: now - 12 * HOUR, endsAt: now - 7 * HOUR, food: "full", people: [me, miro], ...extra,
});
const newSession = async (extra?: Partial<SessionForm>) => {
  const result = await createSession(me, sessionForm(extra));
  if (!result.ok) throw new Error(result.error.key);
  return result.value;
};
const beer = (sessionId: number, extra: Partial<DrinksForm> = {}): DrinksForm => ({
  sessionId, people: [me], kind: "lager12", customName: null, ml: 500, abv: 5, takenAt: null, count: 1, ...extra,
});

describe("loadDiary", () => {
  it("returns the account first, its friends, and nothing secret", async () => {
    await addDrinks(me, beer(await newSession(), { people: [me, miro], count: 2 }), now);
    const diary = (await loadDiary(me, now))!;
    expect(diary.people.map((person) => person.id)).toEqual([me, miro]);
    expect(diary.sessions[0]).toMatchObject({ name: "Dinner", startsAt: now - 12 * HOUR, people: [me, miro] });
    expect(diary.sessions[0]!.drinks).toHaveLength(4);
    expect(JSON.stringify(diary)).not.toMatch(/email|password/i);
  });

  it("shows a stranger none of it", async () => {
    await newSession();
    const diary = (await loadDiary(stranger, now))!;
    expect(diary.people.map((person) => person.id)).toEqual([stranger]);
    expect(diary.sessions).toEqual([]);
  });
});

describe("a stranger", () => {
  it("cannot change or delete anything of mine", async () => {
    const sessionId = await newSession();
    const added = await addDrinks(me, beer(sessionId), now);
    if (!added.ok) throw new Error();

    expect(await updateSession(stranger, sessionId, sessionForm({ people: [stranger] }))).toEqual(missing);
    expect(await deleteSession(stranger, sessionId)).toEqual(missing);
    expect(await addDrinks(stranger, beer(sessionId, { people: [stranger] }), now)).toEqual(missing);
    expect(await removeDrinks(stranger, added.value)).toEqual(missing);
    expect(await updatePerson(stranger, miro, body)).toEqual(missing);
    expect(await updatePerson(stranger, me, body)).toEqual(missing);
    expect(await removeFriend(stranger, miro)).toEqual(missing);
    expect(await db.drink.count()).toBe(1);
  });

  it("cannot be put into my sessions", async () => {
    expect(await createSession(me, sessionForm({ people: [me, stranger] }))).toEqual(missing);
    expect(await addDrinks(me, beer(await newSession(), { people: [stranger] }), now)).toEqual(missing);
  });
});

describe("drinks", () => {
  it("brings someone new into the session with their first drink", async () => {
    const sessionId = await newSession({ people: [me] });
    await addDrinks(me, beer(sessionId, { people: [miro] }), now);
    expect((await loadDiary(me, now))!.sessions[0]!.people.sort()).toEqual([me, miro].sort());
  });

  it("refuses an exact time outside the session", async () => {
    const sessionId = await newSession();
    expect(await addDrinks(me, beer(sessionId, { takenAt: now }), now)).toEqual({ ok: false, error: { key: "error.drinkOutside" } });
    expect(await addDrinks(me, beer(sessionId, { takenAt: now - 8 * HOUR }), now)).toMatchObject({ ok: true });
  });

  it("can be undone", async () => {
    const added = await addDrinks(me, beer(await newSession(), { count: 3 }), now);
    if (!added.ok) throw new Error();
    await removeDrinks(me, added.value);
    expect(await db.drink.count()).toBe(0);
  });

  it("cannot exist for someone who wasn't there, even in the database", async () => {
    const sessionId = await newSession({ people: [me] });
    await expect(db.drink.create({ data: { sessionId, personId: miro, kind: "lager12", ml: 500, abv: 5 } })).rejects.toThrow();
  });
});

describe("updateSession", () => {
  it("won't drop someone who has drinks", async () => {
    const sessionId = await newSession();
    await addDrinks(me, beer(sessionId, { people: [miro] }), now);
    expect(await updateSession(me, sessionId, sessionForm({ people: [me] }))).toEqual({
      ok: false, error: { key: "error.hasDrinks", name: "Miro" },
    });
  });

  it("changes time and people, and forgets exact times that no longer fit", async () => {
    const sessionId = await newSession();
    await addDrinks(me, beer(sessionId, { takenAt: now - 11 * HOUR }), now);
    await addDrinks(me, beer(sessionId, { takenAt: now - 8 * HOUR }), now);
    expect(await updateSession(me, sessionId, sessionForm({ startsAt: now - 9 * HOUR, people: [me] }))).toMatchObject({ ok: true });
    const [session] = (await loadDiary(me, now))!.sessions;
    expect(session!.people).toEqual([me]);
    expect(session!.drinks.map((drink) => drink.takenAt)).toEqual([null, now - 8 * HOUR]);
  });
});

describe("deleting", () => {
  it("a session deletes its drinks but not the people", async () => {
    const sessionId = await newSession();
    await addDrinks(me, beer(sessionId, { people: [me, miro] }), now);
    expect(await deleteSession(me, sessionId)).toMatchObject({ ok: true });
    expect([await db.drink.count(), await db.attendance.count(), await db.person.count()]).toEqual([0, 0, 3]);
  });

  it("a friend deletes only their drinks", async () => {
    await addDrinks(me, beer(await newSession(), { people: [me, miro] }), now);
    expect(await removeFriend(me, miro)).toMatchObject({ ok: true });
    expect([await db.drink.count(), await db.drinkingSession.count()]).toEqual([1, 1]);
  });

  it("never deletes the account through removeFriend", async () => {
    expect(await removeFriend(me, me)).toEqual(missing);
  });
});

it("stores friends without a way to sign in", async () => {
  await addFriend(me, { ...body, name: "Zuzka" });
  expect(await db.person.findFirst({ where: { name: "Zuzka" } })).toMatchObject({ ownerId: me, email: null, passwordHash: null });
  await expect(db.person.create({ data: { ...body, ownerId: me, email: "friend@example.com" } })).rejects.toThrow();
});

// Every function takes the signed-in person's id first and only touches what belongs to them.
import { type PersonForm, type Result, fail, ok } from "@/lib/forms";
import { db } from "./db";

/** Matches the account itself and its friends, and nobody else. */
export const belongsTo = (ownerId: number) => ({ OR: [{ id: ownerId }, { ownerId }] });

export async function addFriend(ownerId: number, form: PersonForm): Promise<Result> {
  await db.person.create({ data: { ...form, ownerId } });
  return ok(undefined);
}

export async function updatePerson(ownerId: number, personId: number, form: PersonForm): Promise<Result> {
  const { count } = await db.person.updateMany({ where: { AND: [{ id: personId }, belongsTo(ownerId)] }, data: form });
  return count === 1 ? ok(undefined) : fail("error.notFound");
}

export async function removeFriend(ownerId: number, personId: number): Promise<Result> {
  // ownerId is null on accounts, so this can never delete the account itself.
  const { count } = await db.person.deleteMany({ where: { id: personId, ownerId } });
  return count === 1 ? ok(undefined) : fail("error.notFound");
}

/** True when every id is the account itself or one of its friends. */
export async function allBelongTo(ownerId: number, personIds: number[]): Promise<boolean> {
  return (await db.person.count({ where: { AND: [{ id: { in: personIds } }, belongsTo(ownerId)] } })) === personIds.length;
}

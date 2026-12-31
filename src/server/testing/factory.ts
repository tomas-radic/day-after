import type { PersonForm } from "@/lib/forms";
import { db } from "../db";

export const body: PersonForm = { name: "Adam", birthYear: 1984, sex: "male", heightCm: 181, weightKg: 82, pace: "average" };

let n = 0;
export const createAccount = () => db.person.create({ data: { ...body, email: `person${++n}@example.com`, passwordHash: "x" } });
export const createFriend = (ownerId: number, name = "Miro") => db.person.create({ data: { ...body, name, ownerId } });
export const emptyDatabase = () => db.person.deleteMany();

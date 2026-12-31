// `npm run db:seed` creates the first account. Running it again changes nothing.
// `npm run db:seed -- --demo` also adds sample friends and last night's sessions.
import { HOUR } from "@/lib/bac";
import { type DrinkKind, specOf } from "@/lib/drinks";
import { check, signUpForm } from "@/lib/forms";
import { floorToHalfHour } from "@/lib/time";
import { createAccount } from "@/server/accounts";
import { db } from "@/server/db";

const EXAMPLE_PASSWORD = "choose-a-local-password"; // from .env.example

async function seedAccount(): Promise<number> {
  const email = (process.env.SEED_EMAIL ?? "tomas.radic@gmail.com").toLowerCase();
  const existing = await db.person.findUnique({ where: { email } });
  if (existing) {
    console.log("The account already exists, so it stays as it is.");
    return existing.id;
  }

  const password = process.env.SEED_PASSWORD ?? "";
  if (process.env.NODE_ENV === "production" && password === EXAMPLE_PASSWORD) {
    throw new Error("Set SEED_PASSWORD to a password of your own.");
  }
  // Sample measurements. Change them in the app: they decide the result.
  const form = check(signUpForm, {
    email, password, name: "Tomas", birthYear: 1985, sex: "male", heightCm: 180, weightKg: 80, pace: "average",
  });
  if (!form.ok) throw new Error(`Set SEED_PASSWORD to a password with at least 10 characters (${form.error.key}).`);
  const account = await createAccount(form.value);
  if (!account.ok) throw new Error(account.error.key);
  console.log("Account created. Sign in and set your real height, weight and birth year.");
  return account.value;
}

async function seedDemo(ownerId: number) {
  if (await db.person.count({ where: { ownerId } })) return console.log("There are friends already, so no samples were added.");

  const friend = (name: string, birthYear: number, sex: "female" | "male", heightCm: number, weightKg: number) =>
    db.person.create({ data: { ownerId, name, birthYear, sex, heightCm, weightKg } });
  const miro = await friend("Miro", 1986, "male", 178, 91);
  const zuzka = await friend("Zuzka", 1990, "female", 167, 60);
  await friend("Peter", 1979, "male", 185, 88);

  const now = floorToHalfHour(Date.now());
  const session = async (name: string, from: number, to: number, food: "light" | "full", drinks: [personId: number, kind: DrinkKind, count: number][]) => {
    const people = [...new Set(drinks.map(([personId]) => personId))];
    await db.drinkingSession.create({
      data: {
        ownerId, name, food, startsAt: new Date(now - from * HOUR), endsAt: new Date(now - to * HOUR),
        attendances: { create: people.map((personId) => ({ personId })) },
        drinks: {
          create: drinks.flatMap(([personId, kind, count]) => {
            const { ml, abv } = specOf(kind);
            return Array.from({ length: count }, () => ({ personId, kind, ml, abv }));
          }),
        },
      },
    });
  };
  await session("Dinner", 13, 9, "full", [[ownerId, "lager12", 3], [miro.id, "lager12", 4], [zuzka.id, "whiteWine", 2]]);
  await session("Bar", 9, 6, "light", [[ownerId, "lager12", 1], [ownerId, "borovicka", 2], [miro.id, "borovicka", 3]]);
  console.log("Sample friends and sessions added.");
}

try {
  const id = await seedAccount();
  if (process.argv.includes("--demo")) await seedDemo(id);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await db.$disconnect();
}

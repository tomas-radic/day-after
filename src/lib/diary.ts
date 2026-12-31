// The shape of the data that the server sends to the browser, and small questions about it.
// Times are plain numbers here, so the same objects work on both sides.
import { type Body, type Drink, type DrinkingPeriod, type Estimate, type Food, HOUR, estimate } from "./bac";
import { type DrinkKind } from "./drinks";

export type PersonView = Body & { id: number; name: string };

export type DrinkView = Drink & { id: number; personId: number; kind: DrinkKind; customName: string | null };

export type SessionView = {
  id: number;
  name: string;
  startsAt: number;
  endsAt: number | null;
  food: Food;
  /** ids of the people who were there */
  people: number[];
  drinks: DrinkView[];
};

/** Everything one account can see. The first person is the account itself. */
export type Diary = { people: [PersonView, ...PersonView[]]; sessions: SessionView[] };

const DAY = 24 * HOUR;
/** After this long, even a very high level is gone. Older sessions are left out of the calculation. */
const RELEVANT = 4 * DAY;

export const isRecent = (session: SessionView, now: number) => (session.endsAt ?? now) > now - DAY;

export function periodsOf(sessions: readonly SessionView[], personId: number, now: number): DrinkingPeriod[] {
  return sessions
    .filter((session) => (session.endsAt ?? now) > now - RELEVANT)
    .map((session) => ({ ...session, drinks: session.drinks.filter((drink) => drink.personId === personId) }))
    .filter((period) => period.drinks.length > 0);
}

export function estimateFor(person: PersonView, sessions: readonly SessionView[], now: number): Estimate {
  return estimate(person, periodsOf(sessions, person.id, now), now);
}

export type DrinkGroup = { key: string; first: DrinkView; drinks: DrinkView[] };

/** Four equal beers become one line with four strokes. */
export function groupDrinks(session: SessionView, personId: number): DrinkGroup[] {
  const groups = new Map<string, DrinkGroup>();
  for (const drink of session.drinks) {
    if (drink.personId !== personId) continue;
    const key = [drink.kind, drink.customName, drink.ml, drink.abv].join("|");
    const group = groups.get(key);
    if (group) group.drinks.push(drink);
    else groups.set(key, { key, first: drink, drinks: [drink] });
  }
  return [...groups.values()];
}

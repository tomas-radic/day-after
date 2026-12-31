import { describe, expect, it } from "vitest";
import { HOUR } from "./bac";
import { check, drinksForm, personForm, sessionForm, signUpForm } from "./forms";

const now = Date.UTC(2027, 0, 1, 7);
const adam = { name: " Adam ", birthYear: "1984", sex: "male", heightCm: "181", weightKg: "82", pace: "average" };
const error = (result: ReturnType<typeof check>) => (result.ok ? null : result.error.key);

describe("personForm", () => {
  it("cleans up what was typed", () => {
    expect(check(personForm, adam)).toMatchObject({ ok: true, value: { name: "Adam", birthYear: 1984, heightCm: 181 } });
  });
  it.each([
    [{ name: "  " }, "error.name"], [{ birthYear: "" }, "error.birthYear"], [{ sex: "" }, "error.sex"],
    [{ heightCm: "18" }, "error.height"], [{ weightKg: "abc" }, "error.weight"],
  ])("refuses %o", (change, key) => {
    expect(error(check(personForm, { ...adam, ...change }))).toBe(key);
  });
});

describe("signUpForm", () => {
  it("ignores capitals and spaces in the email", () => {
    const result = check(signUpForm, { ...adam, email: " Adam@Example.com ", password: "long enough" });
    expect(result).toMatchObject({ ok: true, value: { email: "adam@example.com" } });
  });
  it("refuses a bad email or a short password", () => {
    expect(error(check(signUpForm, { ...adam, email: "adam", password: "long enough" }))).toBe("error.email");
    expect(error(check(signUpForm, { ...adam, email: "a@example.com", password: "short" }))).toBe("error.password");
  });
});

describe("sessionForm", () => {
  const dinner = { name: "Dinner", startsAt: now - 5 * HOUR, endsAt: now - HOUR, food: "full", people: [1, 1, 2] };
  const tried = (change: object) => error(check(sessionForm(now), { ...dinner, ...change }));
  it("accepts a normal one and removes repeated people", () => {
    expect(check(sessionForm(now), dinner)).toMatchObject({ ok: true, value: { people: [1, 2] } });
    expect(tried({ endsAt: null })).toBeNull();
  });
  it.each([
    [{ endsAt: now - 5 * HOUR }, "error.order"], [{ endsAt: null, startsAt: now + HOUR }, "error.openFuture"],
    [{ startsAt: null }, "error.dates"], [{ startsAt: now + 48 * HOUR, endsAt: now + 50 * HOUR }, "error.tooFar"],
    [{ startsAt: now - 1000 * HOUR }, "error.tooOld"], [{ endsAt: now + 100 * HOUR }, "error.tooLong"], [{ people: [] }, "error.people"],
  ])("refuses %o", (change, key) => {
    expect(tried(change)).toBe(key);
  });
});

it("refuses drinks that aren't on the menu and impossible strengths", () => {
  const beer = { sessionId: 1, people: [1], kind: "lager12", customName: "", ml: 500, abv: 5, takenAt: null, count: 1 };
  expect(check(drinksForm, beer)).toMatchObject({ ok: true, value: { customName: null } });
  expect(error(check(drinksForm, { ...beer, kind: "petrol" }))).toBe("error.unknown");
  expect(error(check(drinksForm, { ...beer, abv: 120 }))).toBe("error.drinkValues");
});

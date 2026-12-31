import { expect, it } from "vitest";
import { CATEGORIES, DRINK_KINDS, isDrinkKind, kindsIn, specOf } from "./drinks";

it("has no kind in two categories", () => {
  expect(new Set(DRINK_KINDS).size).toBe(DRINK_KINDS.length);
});

it("offers each drink's usual size among its sizes", () => {
  for (const kind of DRINK_KINDS) expect(specOf(kind).sizes, kind).toContain(specOf(kind).ml);
});

it("has one drink to name yourself in every category", () => {
  for (const category of CATEGORIES) expect(kindsIn(category).filter((kind) => specOf(kind).custom)).toHaveLength(1);
});

it("recognises only kinds from the menu", () => {
  expect(isDrinkKind("lager12")).toBe(true);
  expect(isDrinkKind("toString")).toBe(false);
});

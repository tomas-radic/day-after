import { expect, it } from "vitest";
import { addDrinksLabel, decimal, isLocale, localeFromHeader, translator } from "./index";
import { en } from "./en";
import { sk } from "./sk";

const gaps = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();

it("keeps the same gaps in both languages", () => {
  for (const key of Object.keys(en) as (keyof typeof en)[]) expect(gaps(sk[key]), key).toEqual(gaps(en[key]));
});

it("fills the gaps", () => {
  expect(translator("en")("level.until", { name: "Miro", time: "14:00" })).toBe("Miro, until 14:00");
  expect(translator("sk")("level.until", { name: "Miro", time: "14:00" })).toBe("Miro, do 14:00");
});

it("checks keys and gaps when compiling", () => {
  const t = translator("en");
  // @ts-expect-error there is no such text
  expect(() => t("level.nope")).toThrow();
  // @ts-expect-error the time is missing
  t("level.until", { name: "Miro" });
  // @ts-expect-error this text has no gaps
  t("level.sober", { name: "Miro" });
});

it("uses the right Slovak plural", () => {
  expect([1, 3, 5].map((n) => addDrinksLabel("sk", n))).toEqual(["Pridať 1 nápoj", "Pridať 3 nápoje", "Pridať 5 nápojov"]);
  expect(addDrinksLabel("en", 1)).toBe("Add 1 drink");
});

it("writes numbers the local way", () => {
  expect(decimal("sk", 0.3, 2)).toBe("0,30");
  expect(decimal("en", 13.5)).toBe("13.5");
});

it("picks the language from the browser", () => {
  expect(localeFromHeader("sk-SK,sk;q=0.9,en;q=0.8")).toBe("sk");
  expect(localeFromHeader("de-DE,de;q=0.9")).toBe("en");
  expect(localeFromHeader(null)).toBe("en");
  expect(isLocale("de")).toBe(false);
});

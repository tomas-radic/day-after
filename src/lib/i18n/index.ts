import type { Category, DrinkKind } from "../drinks";
import { en } from "./en";
import { sk } from "./sk";

export const LOCALES = ["en", "sk"] as const;
export type Locale = (typeof LOCALES)[number];

export type MessageKey = keyof typeof en;
/** Every text must exist; the wording is free. */
export type Messages = Record<MessageKey, string>;

/** "{name}, until {time}" → "name" | "time" */
type Gaps<Text extends string> = Text extends `${string}{${infer Gap}}${infer Rest}` ? Gap | Gaps<Rest> : never;
/** No second argument for plain texts, a required one for texts with gaps. */
type Args<Key extends MessageKey> = [Gaps<(typeof en)[Key]>] extends [never]
  ? []
  : [values: Record<Gaps<(typeof en)[Key]>, string | number>];

export type Translate = <Key extends MessageKey>(key: Key, ...args: Args<Key>) => string;
/** Texts without gaps, which can be passed around as plain keys (errors, labels). */
export type PlainKey = { [Key in MessageKey]: Args<Key> extends [] ? Key : never }[MessageKey];

const MESSAGES: Record<Locale, Messages> = { en, sk };

export function translator(locale: Locale): Translate {
  return (key, ...args) => {
    const values = (args[0] ?? {}) as Record<string, string | number>;
    return MESSAGES[locale][key].replace(/\{(\w+)\}/g, (_, gap: string) => String(values[gap] ?? ""));
  };
}

// The compiler checks that each drink and category on the menu has a name.
export const kindKey = (kind: DrinkKind) => `kind.${kind}` as const satisfies MessageKey;
export const categoryKey = (category: Category) => `category.${category}` as const satisfies MessageKey;

const ADD_DRINKS: Record<Locale, Partial<Record<Intl.LDMLPluralRule, string>> & { other: string }> = {
  en: { one: "Add {n} drink", other: "Add {n} drinks" },
  sk: { one: "Pridať {n} nápoj", few: "Pridať {n} nápoje", other: "Pridať {n} nápojov" },
};
export function addDrinksLabel(locale: Locale, n: number): string {
  const forms = ADD_DRINKS[locale];
  return (forms[new Intl.PluralRules(locale).select(n)] ?? forms.other).replace("{n}", String(n));
}

/** 0.3 → "0.30" or "0,30" */
export function decimal(locale: Locale, value: number, digits?: number): string {
  const text = digits === undefined ? String(value) : value.toFixed(digits);
  return locale === "sk" ? text.replace(".", ",") : text;
}

export const isLocale = (value: unknown): value is Locale => LOCALES.includes(value as Locale);

/** Picks a language from the browser's Accept-Language header. Czech readers get Slovak. */
export function localeFromHeader(header: string | null): Locale {
  const first = header?.split(",")[0]?.trim().toLowerCase() ?? "";
  return first.startsWith("sk") || first.startsWith("cs") ? "sk" : "en";
}

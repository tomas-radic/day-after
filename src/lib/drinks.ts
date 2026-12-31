// The drinks menu. The database stores only the kind, for example "lager12";
// names in both languages are in src/lib/i18n.

export type Vessel = "mug" | "wine" | "flute" | "shot" | "tall" | "cup";

type DrinkSpec = {
  abv: number;
  ml: number;
  sizes: readonly number[];
  vessel: Vessel;
  colour: string;
  /** "Other beer" and the like: the person types the name. */
  custom?: true;
};

export const MENU = {
  beer: {
    lager12: { abv: 5, ml: 500, sizes: [300, 330, 500], vessel: "mug", colour: "#ffb800" },
    lager10: { abv: 4.2, ml: 500, sizes: [300, 330, 500], vessel: "mug", colour: "#ffcf4a" },
    darkLager: { abv: 4.5, ml: 500, sizes: [300, 500], vessel: "mug", colour: "#5b2c12" },
    wheatBeer: { abv: 5.2, ml: 500, sizes: [300, 500], vessel: "mug", colour: "#f7c65b" },
    ipa: { abv: 6.2, ml: 400, sizes: [300, 400, 500], vessel: "mug", colour: "#e88a1a" },
    strongBeer: { abv: 8, ml: 330, sizes: [330, 500], vessel: "mug", colour: "#b5590f" },
    radler: { abv: 2, ml: 500, sizes: [330, 500], vessel: "mug", colour: "#ffe27a" },
    otherBeer: { abv: 5, ml: 500, sizes: [300, 330, 500], vessel: "mug", colour: "#ffb800", custom: true },
  },
  wine: {
    whiteWine: { abv: 12, ml: 200, sizes: [100, 150, 200], vessel: "wine", colour: "#f3e08a" },
    redWine: { abv: 13.5, ml: 200, sizes: [100, 150, 200], vessel: "wine", colour: "#8e1230" },
    roseWine: { abv: 12, ml: 200, sizes: [100, 150, 200], vessel: "wine", colour: "#f49a9a" },
    sparklingWine: { abv: 11, ml: 100, sizes: [100, 150], vessel: "flute", colour: "#f6dd7c" },
    spritzer: { abv: 6, ml: 300, sizes: [200, 300, 500], vessel: "tall", colour: "#f5ecb4" },
    mulledWine: { abv: 10, ml: 200, sizes: [200, 300], vessel: "cup", colour: "#8e1230" },
    fortifiedWine: { abv: 19, ml: 60, sizes: [40, 60, 100], vessel: "wine", colour: "#6e2410" },
    otherWine: { abv: 12, ml: 200, sizes: [100, 150, 200], vessel: "wine", colour: "#f3e08a", custom: true },
  },
  spirits: {
    borovicka: { abv: 40, ml: 40, sizes: [20, 40, 50], vessel: "shot", colour: "#dff0f2" },
    slivovica: { abv: 52, ml: 40, sizes: [20, 40, 50], vessel: "shot", colour: "#efe9c9" },
    vodka: { abv: 40, ml: 40, sizes: [20, 40, 50], vessel: "shot", colour: "#e4eef2" },
    rum: { abv: 38, ml: 40, sizes: [20, 40, 50], vessel: "shot", colour: "#9c4a12" },
    whisky: { abv: 43, ml: 40, sizes: [20, 40, 50], vessel: "shot", colour: "#c9751a" },
    gin: { abv: 40, ml: 40, sizes: [20, 40, 50], vessel: "shot", colour: "#e4eef2" },
    herbalLiqueur: { abv: 35, ml: 40, sizes: [20, 40, 50], vessel: "shot", colour: "#4b3a14" },
    creamLiqueur: { abv: 17, ml: 40, sizes: [40, 60, 100], vessel: "shot", colour: "#d9b48c" },
    otherSpirit: { abv: 40, ml: 40, sizes: [20, 40, 50], vessel: "shot", colour: "#e4eef2", custom: true },
  },
  mixed: {
    ginTonic: { abv: 8, ml: 250, sizes: [200, 250, 300], vessel: "tall", colour: "#e6f2ee" },
    rumCola: { abv: 9, ml: 250, sizes: [200, 250, 300], vessel: "tall", colour: "#5b2c12" },
    orangeSpritz: { abv: 8, ml: 250, sizes: [200, 250, 300], vessel: "wine", colour: "#ff7a1a" },
    mojito: { abv: 10, ml: 250, sizes: [250, 300], vessel: "tall", colour: "#d5e8a8" },
    strongCocktail: { abv: 18, ml: 200, sizes: [100, 200, 300], vessel: "tall", colour: "#e0562c" },
    cider: { abv: 4.5, ml: 500, sizes: [330, 500], vessel: "tall", colour: "#f3c546" },
    otherMix: { abv: 10, ml: 250, sizes: [200, 250, 300], vessel: "tall", colour: "#ff9a3c", custom: true },
  },
  soft: {
    water: { abv: 0, ml: 300, sizes: [200, 300, 500], vessel: "tall", colour: "#cfe9f7" },
    coffee: { abv: 0, ml: 150, sizes: [40, 150, 250], vessel: "cup", colour: "#4a2411" },
    tea: { abv: 0, ml: 300, sizes: [200, 300, 500], vessel: "cup", colour: "#c4711a" },
    freeBeer: { abv: 0, ml: 500, sizes: [330, 500], vessel: "mug", colour: "#ffdc73" },
    lowBeer: { abv: 0.5, ml: 500, sizes: [330, 500], vessel: "mug", colour: "#ffdc73" },
    kofola: { abv: 0, ml: 300, sizes: [300, 500], vessel: "mug", colour: "#3b1a10" },
    cola: { abv: 0, ml: 330, sizes: [200, 330, 500], vessel: "tall", colour: "#3b1a10" },
    juice: { abv: 0, ml: 300, sizes: [200, 300], vessel: "tall", colour: "#ff9a1f" },
    energyDrink: { abv: 0, ml: 250, sizes: [250, 500], vessel: "tall", colour: "#e6e04a" },
    otherSoft: { abv: 0, ml: 300, sizes: [200, 300, 500], vessel: "tall", colour: "#cfe9f7", custom: true },
  },
} as const satisfies Record<string, Record<string, DrinkSpec>>;

export type Category = keyof typeof MENU;
/** Every key of every category: "lager12" | "lager10" | … | "otherSoft". */
export type DrinkKind = { [C in Category]: keyof (typeof MENU)[C] }[Category];

export const CATEGORIES = Object.keys(MENU) as Category[];
export const kindsIn = (category: Category) => Object.keys(MENU[category]) as DrinkKind[];
export const DRINK_KINDS = CATEGORIES.flatMap(kindsIn);

const SPECS = Object.assign({}, ...Object.values(MENU)) as Record<DrinkKind, DrinkSpec>;
export const specOf = (kind: DrinkKind): DrinkSpec => SPECS[kind];

export const isDrinkKind = (value: string): value is DrinkKind => Object.hasOwn(SPECS, value);

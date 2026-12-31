// Sample data and the drinks menu. The clock is stopped so the numbers stay the same.
const at = (d, h, m = 0) => new Date(2026, 11, d, h, m).getTime(); // day 32 = 1 January 2027
const NOW = at(32, 7, 40);
const MIN = 60e3, HOUR = 3600e3;

// [name, % alcohol, default ml, other sizes, vessel, liquid colour]
const MENU = {
  Beer: [['Lager 12°', 5, 500, [300, 330, 500], 'mug', '#ffb800'], ['Lager 10°', 4.2, 500, [300, 330, 500], 'mug', '#ffcf4a'], ['Dark lager', 4.5, 500, [300, 500], 'mug', '#5b2c12'], ['Wheat beer', 5.2, 500, [300, 500], 'mug', '#f7c65b'], ['IPA', 6.2, 400, [300, 400, 500], 'mug', '#e88a1a'], ['Strong beer', 8, 330, [330, 500], 'mug', '#b5590f'], ['Radler', 2, 500, [330, 500], 'mug', '#ffe27a'], ['Other beer', 5, 500, [300, 330, 500], 'mug', '#ffb800']],
  Wine: [['White wine', 12, 200, [100, 150, 200], 'wine', '#f3e08a'], ['Red wine', 13.5, 200, [100, 150, 200], 'wine', '#8e1230'], ['Rosé', 12, 200, [100, 150, 200], 'wine', '#f49a9a'], ['Sparkling wine', 11, 100, [100, 150], 'flute', '#f6dd7c'], ['Wine spritzer', 6, 300, [200, 300, 500], 'tall', '#f5ecb4'], ['Mulled wine', 10, 200, [200, 300], 'cup', '#8e1230'], ['Fortified wine', 19, 60, [40, 60, 100], 'wine', '#6e2410'], ['Other wine', 12, 200, [100, 150, 200], 'wine', '#f3e08a']],
  Spirits: [['Borovička', 40, 40, [20, 40, 50], 'shot', '#dff0f2'], ['Slivovica', 52, 40, [20, 40, 50], 'shot', '#efe9c9'], ['Vodka', 40, 40, [20, 40, 50], 'shot', '#e4eef2'], ['Rum', 38, 40, [20, 40, 50], 'shot', '#9c4a12'], ['Whisky', 43, 40, [20, 40, 50], 'shot', '#c9751a'], ['Gin', 40, 40, [20, 40, 50], 'shot', '#e4eef2'], ['Herbal liqueur', 35, 40, [20, 40, 50], 'shot', '#4b3a14'], ['Cream liqueur', 17, 40, [40, 60, 100], 'shot', '#d9b48c'], ['Other spirit', 40, 40, [20, 40, 50], 'shot', '#e4eef2']],
  Mixed: [['Gin and tonic', 8, 250, [200, 250, 300], 'tall', '#e6f2ee'], ['Rum and cola', 9, 250, [200, 250, 300], 'tall', '#5b2c12'], ['Orange spritz', 8, 250, [200, 250, 300], 'wine', '#ff7a1a'], ['Mojito', 10, 250, [250, 300], 'tall', '#d5e8a8'], ['Strong cocktail', 18, 200, [100, 200, 300], 'tall', '#e0562c'], ['Cider', 4.5, 500, [330, 500], 'tall', '#f3c546'], ['Other mix', 10, 250, [200, 250, 300], 'tall', '#ff9a3c']],
  'No alcohol': [['Water', 0, 300, [200, 300, 500], 'tall', '#cfe9f7'], ['Coffee', 0, 150, [40, 150, 250], 'cup', '#4a2411'], ['Tea', 0, 300, [200, 300, 500], 'cup', '#c4711a'], ['Beer 0.0', 0, 500, [330, 500], 'mug', '#ffdc73'], ['Low-alcohol beer', .5, 500, [330, 500], 'mug', '#ffdc73'], ['Kofola', 0, 300, [300, 500], 'mug', '#3b1a10'], ['Cola', 0, 330, [200, 330, 500], 'tall', '#3b1a10'], ['Juice', 0, 300, [200, 300], 'tall', '#ff9a1f'], ['Energy drink', 0, 250, [250, 500], 'tall', '#e6e04a'], ['Other soft drink', 0, 300, [200, 300, 500], 'tall', '#cfe9f7']],
};

let S = {
  view: 'home', person: 1, seq: 100,
  persons: [
    { id: 1, name: 'Adam', born: 1984, sex: 'm', height: 181, weight: 82, pace: .15 },
    { id: 2, name: 'Katka', born: 1987, sex: 'f', height: 168, weight: 62, pace: .15 },
    { id: 3, name: 'Miro', born: 1979, sex: 'm', height: 186, weight: 96, pace: .15 },
    { id: 4, name: 'Zuzka', born: 1990, sex: 'f', height: 165, weight: 58, pace: .15 },
  ],
  sessions: [
    { id: 1, name: 'Dinner at Katka’s', start: at(31, 18), end: at(31, 23), food: 'full', people: [1, 2, 3, 4] },
    { id: 2, name: 'Midnight on the square', start: at(31, 22, 30), end: at(32, 1, 30), food: 'full', people: [1, 2, 3, 4] },
    { id: 3, name: 'Morning', start: at(32, 7), end: null, food: 'empty', people: [1] },
  ],
  drinks: [],
};
// session, person, [category, name, count]
[[1, 1, ['Beer', 'Lager 12°', 4], ['Wine', 'Red wine', 1], ['No alcohol', 'Water', 2]],
 [2, 1, ['Wine', 'Sparkling wine', 2], ['Spirits', 'Borovička', 1]],
 [1, 2, ['Wine', 'White wine', 2]], [2, 2, ['Wine', 'Sparkling wine', 1]],
 [1, 3, ['Beer', 'Lager 12°', 6], ['Spirits', 'Slivovica', 2]], [2, 3, ['Spirits', 'Borovička', 2], ['Wine', 'Sparkling wine', 1]],
 [1, 4, ['No alcohol', 'Beer 0.0', 2], ['No alcohol', 'Water', 2]], [2, 4, ['No alcohol', 'Tea', 1]],
 [3, 1, ['No alcohol', 'Coffee', 1], ['No alcohol', 'Water', 1]],
].forEach(([session, person, ...list]) => list.forEach(([cat, name, n]) => {
  const m = MENU[cat].find(x => x[0] === name);
  for (let i = 0; i < n; i++) S.drinks.push({ id: S.seq++, session, person, cat, name, abv: m[1], ml: m[2], at: session === 3 ? at(32, 7, 30) : null });
}));

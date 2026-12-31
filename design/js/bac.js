// The estimate. Pure functions only: this file becomes the first TypeScript module.
const SLOW = .10;                                  // slowest usual elimination, ‰ per hour
const ABSORB = { empty: 30, light: 60, full: 90 }; // minutes until a drink is in the blood
const STEP = 5 * MIN;

const grams = d => d.ml * d.abv / 100 * .789;

// Watson formula: litres of water in the body
function bodyWater(p) {
  const age = new Date(NOW).getFullYear() - p.born;
  return p.sex === 'm' ? 2.447 - .09516 * age + .1074 * p.height + .3362 * p.weight
                       : -2.097 + .1069 * p.height + .2466 * p.weight;
}

// Drinks with no exact time are spread evenly over their session
function doses(p, state = S) {
  return state.sessions.flatMap(s => {
    const mine = state.drinks.filter(d => d.session === s.id && d.person === p.id);
    const loose = mine.filter(d => !d.at), span = (s.end ?? NOW) - s.start;
    return mine.map(d => ({ g: grams(d), len: ABSORB[s.food] * MIN,
      at: d.at ?? s.start + (loose.indexOf(d) + .5) / loose.length * span }));
  }).filter(d => d.g > 0);
}

// Level in ‰ every 5 minutes, from the first drink until nothing is left
function curve(p, pace = p.pace, state = S) {
  const ds = doses(p, state);
  if (!ds.length) return [];
  const perGram = .8 / bodyWater(p), last = Math.max(...ds.map(d => d.at + d.len));
  let t = Math.floor(Math.min(...ds.map(d => d.at)) / STEP) * STEP, v = 0;
  const out = [{ t, v }];
  while (t < last || v > 0) {
    const inGut = ds.reduce((sum, d) => sum + d.g * Math.max(0, Math.min(t + STEP, d.at + d.len) - Math.max(t, d.at)) / d.len, 0);
    v = Math.max(0, v + inGut * perGram - pace * STEP / HOUR);
    if (v < 1e-9) v = 0;
    t += STEP;
    out.push({ t, v });
  }
  return out;
}

function levelAt(c, t) {
  if (!c.length || t <= c[0].t || t >= c.at(-1).t) return 0;
  const i = Math.floor((t - c[0].t) / STEP), a = c[i], b = c[i + 1];
  return a.v + (b.v - a.v) * (t - a.t) / STEP;
}
const soberAt = c => c.length ? c.at(-1).t : 0;

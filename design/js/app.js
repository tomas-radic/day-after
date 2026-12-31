const $ = q => document.querySelector(q), app = $('#app'), sheet = $('#sheet');
const person = id => S.persons.find(p => p.id === +id), session = id => S.sessions.find(s => s.id === +id);
const fmt = v => dec(v.toFixed(2));
const half = ms => Math.floor(ms / (30 * MIN)) * 30 * MIN; // times are picked in half hours
const langs = () => `<div class="langs" role="group" aria-label="${t('Language')}">${['en', 'sk'].map(l => `<button type="button" data-act="lang" data-arg="${l}" lang="${l}" aria-pressed="${l === LANG}">${l.toUpperCase()}</button>`).join('')}</div>`;

const when = t => new Date(t).toDateString() === new Date(NOW).toDateString() ? hm(t) : `${hm(t)}, ${day(t)}`;
const local = t => { const d = new Date(t); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}T${hm(t)}`; };
const calc = (p, state) => { const avg = curve(p, p.pace, state), slow = curve(p, Math.min(SLOW, p.pace), state); return { avg, slow, now: levelAt(avg, NOW), end: soberAt(avg), late: soberAt(slow) }; };
// The highest point still to come, or null when the level is only falling
const rise = c => { const q = c.avg.filter(q => q.t > NOW).reduce((a, b) => b.v > a.v ? b : a, { v: 0 }); return q.v > c.now + .01 ? q : null; };
const isSober = c => c.end <= NOW;
const recent = pid => S.sessions.filter(s => (s.end ?? NOW) > NOW - 24 * HOUR && s.people.includes(pid));
let D = null; // what the open sheet is editing

const who = (p, small) => `<span class="who ${small ? 's' : ''}" style="--f:${Math.min(100, calc(p).now / 2 * 100)}%" aria-hidden="true">${esc(p.name[0] || '?')}</span>`;
const btn = (act, text, cls = '', arg = '') => `<button type="button" class="btn ${cls}" data-act="${act}" data-arg="${arg}">${text}</button>`;

/* ---------- screens ---------- */
function shell(body) {
  const me = S.persons[0], tab = (v, text, on) => `<button class="tab" data-act="go" data-arg="${v}" ${on ? 'aria-current="page"' : ''}>${text}</button>`;
  return `<header class="top"><button class="brand" data-act="go" data-arg="home">day-after</button>
    <nav aria-label="${t('Main')}">${tab('home', t('My level'), S.view === 'home' && S.person === 1)}${btn('drink', t('Add a drink'), 'go')}${tab('friends', t('Friends'), S.view === 'friends' || S.person !== 1)}</nav>
    ${langs()}<button data-act="person" data-arg="1" aria-label="${t('{name}, your profile', { name: esc(me.name) })}" style="order:3">${who(me)}</button></header>${body}`;
}

function home() {
  const p = person(S.person), mine = p.id === 1, c = calc(p), list = recent(p.id), sober = isSober(c);
  const rows = []; for (let h = NOW; h < c.late + HOUR && rows.length < 30; h += HOUR) rows.push(h);
  const up = rise(c), pace = dec(p.pace.toFixed(2));
  const mates = S.persons.filter(q => q.id !== p.id);
  return shell(`<main><section class="hero" aria-label="${t('Alcohol level')}">
    <div class="read"><h1><span id="cap">${esc(p.name)}, ${t('right now')}</span><button class="btn bare" id="back" data-act="now" hidden>${t('Back to now')}</button>${mine ? '' : btn('person', t('Edit {name}', { name: esc(p.name) }), 'bare', p.id)}</h1>
      <p class="level"><span id="level">${fmt(c.now)}</span><small>‰</small></p>
      <div class="until">${sober ? `<strong>${c.avg.length ? t('Sober since {t}', { t: when(c.end) }) : t('Sober')}</strong>${c.late > NOW ? `<p>${t('With a slow metabolism, some alcohol could remain until {t}.', { t: when(c.late) })}</p>` : `<p>${t('Nothing left to break down.')}</p>`}`
        : `<strong>${t('Sober around {t}', { t: when(c.end) })}</strong><p>${up ? t('Still rising, up to {v} ‰ by {t}.', { v: fmt(up.v), t: hm(up.t) }) + ' ' : ''}${t('It can take until {t} if the body breaks alcohol down slowly.', { t: when(c.late) })}</p>`}</div></div>
    <div class="chart"><svg id="glass" role="img" aria-label="${t('Level over time, peaking and falling to zero')}"></svg><input id="scrub" type="range" aria-label="${t('Look at another time')}"></div></section>
    <div class="band"><div class="inner">
      <div class="key"><span><i></i>${mine ? t('Your pace, {v} ‰ an hour', { v: pace }) : t('{name}’s pace, {v} ‰ an hour', { name: esc(p.name), v: pace })}</span><span><i class="slow"></i>${t('Slow pace, {v} ‰ an hour', { v: dec(SLOW.toFixed(2)) })}</span></div>
      <details><summary>${t('Hour by hour')}</summary><table><thead><tr><th>${t('Time')}</th><th>${t(mine ? 'Your pace' : 'Own pace')}</th><th>${t('Slow pace')}</th></tr></thead><tbody>${rows.map(h => `<tr><td>${when(h)}</td><td>${fmt(levelAt(c.avg, h))} ‰</td><td>${fmt(levelAt(c.slow, h))} ‰</td></tr>`).join('')}</tbody></table></details>
    </div></div>
    <section class="band"><div class="inner"><div class="head"><h2>${t('Last 24 hours')}</h2>${btn('session', t('New session'))}</div>
      <div class="slips">${list.map(s => slip(s, p)).join('') || `<p>${t('No sessions yet. Start one, then add drinks to it.')}</p>`}</div></div></section>
    <section class="band"><div class="inner"><div class="head"><h2>${t(mine ? 'Friends right now' : 'Everyone else')}</h2></div>
      <div class="mates">${mates.map(mate).join('')}</div>${fine()}</div></section></main>`);
}
const fine = () => `<p class="fine">${t('These are estimates from body size, drinks and time. Food, sleep, medicine and health change the real number, and coffee or water won’t lower it. Don’t use this to decide whether to drive.')}</p><p class="fine">${t('Prototype with sample people. The clock is stopped at 07:40 on Friday 1 January 2027.')}</p>`;
const mate = q => { const c = calc(q); return `<button class="mate" data-act="see" data-arg="${q.id}">${who(q)}<span><b>${isSober(c) ? t('Sober') : fmt(c.now) + ' ‰'}</b>${isSober(c) ? esc(q.name) : t('{name}, until {t}', { name: esc(q.name), t: hm(c.end) })}</span></button>`; };

function groups(s, pid) {
  const g = new Map();
  for (const d of S.drinks) if (d.session === s.id && d.person === pid) { const k = [d.name, d.ml, d.abv].join('|'); g.set(k, [...(g.get(k) || []), d]); }
  return [...g.entries()];
}
function slip(s, p) {
  const g = groups(s, p.id), edit = S.edit === s.id;
  const total = S.drinks.filter(d => d.session === s.id && d.person === p.id).reduce((a, d) => a + grams(d), 0);
  const others = s.people.filter(i => i !== p.id && person(i)).map(i => { const n = S.drinks.filter(d => d.session === s.id && d.person === i).length; return `${esc(person(i).name)} ${n}`; });
  return `<article class="slip"><header><div><h3>${esc(t(s.name))}</h3><p class="soft">${day(s.start)}, ${s.end ? t('{a} to {b}', { a: hm(s.start), b: hm(s.end) }) : t('{a} to now, still going', { a: hm(s.start) })}</p></div>${btn('edit', t(edit ? 'Done' : 'Edit'), 'bare', s.id)}</header>
    <ul>${g.map(([k, ds]) => { const d = ds[0], dry = d.abv < 1, name = esc(t(d.name)); return `<li><span><b>${name}</b><small>${d.ml} ml, ${d.abv ? dec(d.abv) + ' %' : t('no alcohol')}</small></span>${edit
      ? `<span class="step"><button data-act="less" data-arg="${ds.at(-1).id}" aria-label="${t('{name}, one less', { name })}">−</button><output>${ds.length}</output><button data-act="more" data-arg="${ds.at(-1).id}" aria-label="${t('{name}, one more', { name })}">+</button></span>` : tally(ds.length, dry)}</li>`; }).join('') || `<li>${t('Nothing on this slip yet.')}</li>`}</ul>
    <footer><p class="soft">${t('{g} g of pure alcohol', { g: Math.round(total) })}${others.length ? '<br>' + t('Also here: {list}', { list: others.join(', ') }) : ''}</p>
    <div class="acts">${btn('drink', t('Add a drink'), '', s.id)}${edit ? btn('session', t('Change time and people'), 'bare', s.id) : ''}</div></footer></article>`;
}

function friends() {
  const all = S.persons.map(p => ({ p, c: calc(p) })).sort((a, b) => Math.max(a.c.end, NOW) - Math.max(b.c.end, NOW) || a.c.now - b.c.now);
  const next = all.filter(a => !isSober(a.c)).at(-1);
  return shell(`<main><section class="intro"><div class="inner"><h1>${next ? t('Everyone is sober around {t}', { t: when(next.c.end) }) : t('Everyone is sober')}</h1>${next ? `<p style="padding-top:10px">${t('{name} is last. At a slow pace it could take until {t}.', { name: esc(next.p.name), t: when(next.c.late) })}</p>` : ''}</div></section>
    <section class="band"><div class="inner"><div class="head"><h2>${t('Sober first')}</h2>${btn('person', t('Add a friend'))}</div>
    <ul class="race">${all.map(({ p, c }) => `<li><button data-act="see" data-arg="${p.id}">${who(p)}<span><b>${esc(p.name)}</b>${isSober(c) ? (c.avg.length ? t('Sober since {t}', { t: hm(c.end) }) : t('No alcohol today')) : t('Sober around {a}, or {b} at a slow pace', { a: hm(c.end), b: hm(c.late) })}</span><span class="r"><b>${fmt(c.now)} ‰</b></span><svg data-mini="${p.id}" aria-hidden="true"></svg></button></li>`).join('')}</ul>
    <div class="ticks" id="ticks"></div><div class="key"><span><i></i>${t('Own pace')}</span><span><i class="slow" style="border:0"></i>${t('Slow pace')}</span><span><i style="width:3px;height:18px;border:0;background:var(--pen)"></i>${t('Now')}</span></div>${fine()}</div></section></main>`);
}

function mug() { // one glass, its lacing marks are the hours of the night
  const rows = [['23:00', 96], ['02:00', 196], ['05:00', 296], ['07:40', 384]];
  return `<svg viewBox="0 0 332 500" role="img" aria-label="${t('A nearly empty beer glass with the hours of the night marked down its side')}">
    <ellipse cx="150" cy="478" rx="130" ry="14" fill="#17131f" opacity=".16"/>
    <path d="M262 130H292Q314 130 314 156V318Q314 346 288 346H250" fill="none" stroke="#17131f" stroke-width="30"/><path d="M262 130H292Q314 130 314 156V318Q314 346 288 346H250" fill="none" stroke="#fff" stroke-width="20"/>
    <path d="M18 22H272L254 478H36Z" fill="#fff"/><path d="M33 388H258L254 466H37Z" fill="#ff9d00"/><path d="M200 388H258L254 466H196Z" fill="#e47f00"/>
    <path d="M32 376Q60 366 90 377T150 376T210 377T259 374L258 396Q230 402 200 395T140 397T80 395T33 397Z" fill="#fff3d0" stroke="#17131f" stroke-width="3"/>
    ${rows.slice(0, 3).map(([, y], i) => `<path d="M${22 + i * 4} ${y}q14 -7 28 0t28 0t26 1" fill="none" stroke="#ffcb2e" stroke-width="${11 - i * 2}" stroke-linecap="round"/>`).join('')}
    <path d="M18 22H272L254 478H36Z" fill="none" stroke="#17131f" stroke-width="6" stroke-linejoin="round"/>
    ${rows.map(([hour, y], i) => `<text x="${244 - i * 3}" y="${y + (i === 3 ? 52 : 9)}" text-anchor="end" font-family="Sofia Sans Extra Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="${i === 3 ? 46 : 32}" fill="#17131f">${hour}</text>`).join('')}</svg>`;
}
const door = up => `<main class="door"><div class="pic"><h1>${t('What’s left from last night?')}</h1>${mug()}</div>
  <form data-form="door"><div class="head"><h2>${t(up ? 'Create your account' : 'Sign in to day-after')}</h2>${langs()}</div>
  <label class="f"><span>${t('Email')}</span><input id="email" type="email" autocomplete="email" placeholder="${t('you@example.com')}"></label>
  <label class="f"><span>${t('Password')}</span><input id="password" type="password" autocomplete="${up ? 'new' : 'current'}-password"></label>
  <button class="btn go">${t(up ? 'Continue to your details' : 'Sign in')}</button>
  ${up ? btn('go', t('I already have an account'), 'bare', 'sign-in') : btn('go', t('Create an account'), 'bare', 'sign-up')}
  <p class="soft">${t('Prototype: leave both fields empty and continue. Nothing is sent or saved.')}</p></form></main>`;

/* ---------- sheets ---------- */
const field = (k, label, type = 'text', extra = '') => `<label class="f"><span>${t(label)}</span><input id="d-${k}" data-k="${k}" type="${type}" value="${esc(D[k] ?? '')}" ${extra}></label>`;
const HALVES = Array.from({ length: 48 }, (_, i) => two(i >> 1) + (i % 2 ? ':30' : ':00'));
const moment = (k, label) => { const [d, h] = D[k].split('T'), l = t(label); return `<fieldset class="f"><legend>${l}</legend><div class="moment"><input id="d-${k}-d" type="date" data-moment="${k}" value="${d}" aria-label="${l}, ${t('date')}"><select id="d-${k}-h" data-moment="${k}" aria-label="${l}, ${t('time')}">${HALVES.map(x => `<option ${x === h ? 'selected' : ''}>${x}</option>`).join('')}</select></div></fieldset>`; };
const radios = (k, label, opts) => `<fieldset><legend>${t(label)}</legend><div class="pills">${opts.map(([v, t]) => `<label class="pill"><input type="radio" id="d-${k}-${v}" name="${k}" data-pick="${k}" value="${v}" ${String(D[k]) === String(v) ? 'checked' : ''}>${t}</label>`).join('')}</div></fieldset>`;
const people = label => `<fieldset><legend>${t(label)}</legend><div class="pills">${S.persons.map(p => `<label class="pill"><input type="checkbox" id="d-p-${p.id}" data-who="${p.id}" ${D.people.includes(p.id) ? 'checked' : ''}>${who(p, 1)}${esc(p.name)}</label>`).join('')}</div></fieldset>`;
const sheetTop = text => `<header><h2 id="sheet-title">${text}</h2><button type="button" class="x" data-act="close" aria-label="${t('Close')}">×</button></header>`;

const SHEETS = {
  drink() {
    const m = MENU[D.cat][D.i], other = m[0].startsWith('Other'), s = session(D.session), n = D.people.length;
    return `${sheetTop(t('Add a drink'))}
      <div class="cats" role="group" aria-label="${t('Kind of drink')}">${Object.keys(MENU).map(c => `<button type="button" data-act="cat" data-arg="${c}" aria-pressed="${c === D.cat}">${t(c)}</button>`).join('')}</div>
      <div class="menu">${MENU[D.cat].map((x, i) => `<button type="button" data-act="pick" data-arg="${i}" aria-pressed="${i === D.i}">${vessel(x[4], x[5])}<span>${t(x[0])}<small>${x[1] ? dec(x[1]) + ' %' : t('no alcohol')}</small></span></button>`).join('')}</div>
      ${other ? field('name', 'What is it?', 'text', 'maxlength="40"') : ''}
      ${radios('ml', 'Size', m[3].map(v => [v, v + ' ml']))}
      <div class="row">${field('abv', 'Alcohol, %', 'number', 'min="0" max="96" step="0.1" inputmode="decimal"')}<div><span class="lab">${t('How many each')}</span><div class="step"><button type="button" data-act="count" data-arg="-1" aria-label="${t('One less')}">−</button><output>${D.n}</output><button type="button" data-act="count" data-arg="1" aria-label="${t('One more')}">+</button></div></div></div>
      ${people('Who had it')}
      ${radios('session', 'Session', [...S.sessions].reverse().map(x => [x.id, esc(t(x.name))]).concat([['new', t('New session…')]]))}
      ${radios('exact', 'When', [['', t('Spread over the session')], ['1', t('Exact time')]])}
      ${D.exact ? moment('at', 'Time') : ''}
      <div class="save"><p class="err">${D.err || ''}</p><p id="effect">${effect()}</p><button class="btn go">${n ? addDrinks(D.n * n) : t('Choose who had it')}</button></div>`;
  },
  session() {
    return `${sheetTop(t(D.id ? 'Change session' : 'New session'))}${field('name', 'Name', 'text', 'maxlength="40" placeholder="' + t('Where or what was it?') + '"')}
      <div class="row wide">${moment('start', 'From')}${D.open === '1' ? '' : moment('end', 'To')}</div>
      ${radios('open', 'Is it over?', [['0', t('Yes, it ended')], ['1', t('Still going')]])}
      ${radios('food', 'Food', [['empty', t('Empty stomach')], ['light', t('A snack')], ['full', t('A proper meal')]])}
      ${people('Who was there')}
      <div class="save"><p class="err">${D.err || ''}</p><button class="btn go">${t(D.id ? 'Save session' : 'Create session')}</button>${D.id ? btn('drop-session', t('Delete session'), 'bare bad', D.id) : ''}</div>`;
  },
  person() {
    const me = D.id === 1;
    return `${sheetTop(me ? t('Your details') : D.id ? t('Edit {name}', { name: esc(person(D.id).name) }) : t('Add a friend'))}
      <p class="soft">${t(me ? 'Your level is worked out from these.' : 'Friends don’t sign in. You keep their drinks for them.')}</p>
      <div class="row">${field('name', 'First name', 'text', 'maxlength="30"')}${field('born', 'Birth year', 'number', 'min="1910" max="2020" inputmode="numeric"')}</div>
      ${radios('sex', 'Sex, for estimating body water', [['f', t('Female')], ['m', t('Male')]])}
      <div class="row">${field('height', 'Height, cm', 'number', 'min="120" max="230" inputmode="numeric"')}${field('weight', 'Weight, kg', 'number', 'min="35" max="250" inputmode="numeric"')}</div>
      ${radios('pace', 'How fast alcohol wears off', [[.12, t('Slower')], [.15, t('Average')], [.18, t('Faster')]])}<p class="soft">${t('Not sure? Keep average.')}</p>
      <div class="save"><p class="err">${D.err || ''}</p><button class="btn go">${t(D.id ? 'Save' : 'Add friend')}</button>${me ? btn('go', t('Sign out'), 'bare', 'sign-in') : D.id ? btn('drop-person', t('Remove {name}', { name: esc(person(D.id).name) }), 'bare bad', D.id) : ''}</div>`;
  },
};
function drawSheet() {
  const y = sheet.scrollTop, id = document.activeElement?.id, act = document.activeElement?.dataset;
  const key = act?.act && `[data-act="${act.act}"][data-arg="${act.arg}"]`;
  sheet.innerHTML = `<form class="sh" data-form="${D.type}" novalidate>${SHEETS[D.type]()}</form>`;
  if (!sheet.open) sheet.showModal(); else { sheet.scrollTop = y; (id ? document.getElementById(id) : key && sheet.querySelector(key))?.focus({ preventScroll: true }); }
}
function open(d) { D = d; drawSheet(); sheet.scrollTop = 0; }

function newDrinks(seq) {
  const m = MENU[D.cat][D.i], out = [], abv = Math.max(0, Math.min(96, parseFloat(D.abv) || 0));
  for (const p of D.people) for (let i = 0; i < D.n; i++) out.push({ id: seq++, session: +D.session, person: p, cat: D.cat, name: m[0].startsWith('Other') && D.name ? D.name : m[0], abv, ml: +D.ml, at: D.exact ? new Date(D.at).getTime() : null });
  return out;
}
function effect() {
  const p = person(D.people.includes(S.person) ? S.person : D.people[0]);
  if (!p || !session(D.session)) return '';
  if (!(+D.abv)) return t('No alcohol, so the level stays the same.');
  const a = calc(p), b = calc(p, { ...S, drinks: S.drinks.concat(newDrinks(9e6)) });
  const up = rise(b);
  const gaps = { name: esc(p.name), a: fmt(a.now), b: `<b>${fmt((up || { v: b.now }).v)} ‰</b>`, t: up && hm(up.t), end: when(b.end) };
  return t(up ? '{name} climbs from {a} to {b} by {t}, sober around {end}.' : isSober(b) ? '{name} goes from {a} to {b}, sober already.' : '{name} goes from {a} to {b}, sober around {end}.', gaps);
}
function pick(i) { const m = MENU[D.cat][i]; Object.assign(D, { i, abv: m[1], ml: m[2], name: '' }); }

/* ---------- actions ---------- */
let undo = null, timer;
function toast(text, before) {
  undo = before; $('#toast').innerHTML = `<span>${esc(text)}</span>${before ? `<button data-act="undo">${t('Undo')}</button>` : ''}`;
  clearTimeout(timer); timer = setTimeout(() => $('#toast').textContent = '', 6000);
}
const saveAs = (text, change) => { const before = JSON.stringify(S); change(); sheet.close(); render(); toast(text, before); };

const ACT = {
  lang(l) { LANG = l; try { localStorage.setItem('day-after-lang', l); } catch {} $('#toast').textContent = ''; render(); document.querySelector(`[data-act=lang][data-arg=${l}]`)?.focus(); },
  go(v) { sheet.close(); S.view = v; S.person = 1; S.edit = 0; render(true); },
  see(id) { S.view = 'home'; S.person = +id; S.edit = 0; render(true); },
  now() { setTime(NOW); },
  close() { sheet.close(); },
  edit(id) { S.edit = S.edit === +id ? 0 : +id; render(); },
  drink(sid) {
    const s = session(sid) || recent(S.person).filter(x => !x.end).at(-1) || recent(S.person).at(-1);
    if (!s) return ACT.session();
    D = { type: 'drink', cat: 'Beer', n: 1, people: [S.person], session: s.id, exact: s.end ? '' : '1', at: local(half(s.end ?? NOW)) }; pick(0); open(D);
  },
  session(id) {
    const s = session(id);
    open(s ? { type: 'session', id: s.id, name: t(s.name), start: local(half(s.start)), end: local(half(s.end ?? NOW)), open: s.end ? '0' : '1', food: s.food, people: [...s.people] }
      : { type: 'session', name: '', start: local(half(NOW - 3 * HOUR)), end: local(half(NOW)), open: '0', food: 'light', people: [S.person] });
  },
  person(id) { const p = person(id); open({ type: 'person', ...(p || { name: '', born: '', sex: '', height: '', weight: '', pace: .15 }) }); },
  cat(c) { D.cat = c; pick(0); drawSheet(); },
  pick(i) { pick(+i); drawSheet(); },
  count(n) { D.n = Math.max(1, Math.min(20, D.n + +n)); drawSheet(); },
  less(id) { const d = S.drinks.find(x => x.id === +id); saveAs(t('{name} removed', { name: t(d.name) }), () => S.drinks = S.drinks.filter(x => x !== d)); },
  more(id) { const d = S.drinks.find(x => x.id === +id); saveAs(t('{name} added', { name: t(d.name) }), () => S.drinks.push({ ...d, id: S.seq++ })); },
  undo() { S = JSON.parse(undo); $('#toast').textContent = ''; render(); },
  'drop-session'(id) { saveAs(t('Session deleted'), () => { S.sessions = S.sessions.filter(s => s.id !== +id); S.drinks = S.drinks.filter(d => d.session !== +id); }); },
  'drop-person'(id) { const name = person(id).name; saveAs(t('{name} removed', { name }), () => { S.persons = S.persons.filter(p => p.id !== +id); S.drinks = S.drinks.filter(d => d.person !== +id); S.sessions.forEach(s => s.people = s.people.filter(i => i !== +id)); S.view = 'friends'; S.person = 1; }); },
};
const fail = text => { D.err = t(text); drawSheet(); };
const FORM = {
  door() { if (S.view === 'sign-up') { ACT.go('home'); ACT.person(1); } else ACT.go('home'); },
  drink() {
    if (!D.people.length) return fail('Choose at least one person.');
    if (D.exact && !Number.isFinite(new Date(D.at).getTime())) return fail('Enter the time of the drink.');
    const ds = newDrinks(S.seq), names = D.people.map(i => person(i).name).join(', ');
    saveAs(t('{n} × {drink} for {names}', { n: D.n, drink: t(ds[0].name), names }), () => { S.seq += ds.length; S.drinks.push(...ds); const s = session(D.session); s.people = [...new Set([...s.people, ...D.people])]; });
  },
  session() {
    const start = new Date(D.start).getTime(), end = D.open === '1' ? null : new Date(D.end).getTime();
    if (!Number.isFinite(start) || Number.isNaN(end)) return fail('Enter both dates.');
    if (end !== null && end <= start) return fail('The end must be after the start.');
    if (end === null && start > NOW) return fail('A session that is still going must have started already.');
    if (!D.people.length) return fail('Choose at least one person.');
    const next = { name: D.name.trim() || t('Session on {d}', { d: day(start) }), start, end, food: D.food, people: D.people }, id = D.id;
    saveAs(t(id ? 'Session saved' : 'Session created'), () => id ? Object.assign(session(id), next) : S.sessions.push({ id: S.seq++, ...next }));
  },
  person() {
    const n = { name: D.name.trim(), born: +D.born, sex: D.sex, height: +D.height, weight: +D.weight, pace: +D.pace };
    if (!n.name) return fail('Enter a name.');
    if (!(n.born >= 1910 && n.born <= 2020)) return fail('Enter a birth year, for example 1990.');
    if (!n.sex) return fail('Choose a sex. It changes how much body water is assumed.');
    if (!(n.height >= 120 && n.height <= 230)) return fail('Enter a height between 120 and 230 cm.');
    if (!(n.weight >= 35 && n.weight <= 250)) return fail('Enter a weight between 35 and 250 kg.');
    const id = D.id; saveAs(id ? t('Details saved') : t('{name} added', { name: n.name }), () => id ? Object.assign(person(id), n) : S.persons.push({ id: S.seq++, ...n }));
  },
};

/* ---------- drawing ---------- */
let glass = null, shown = null;
function setTime(at) {
  const p = person(S.person); if (!glass) return;
  const v = fmt(levelAt(shown.avg, at));
  glass.move(at); $('#level').textContent = v;
  $('#cap').textContent = `${p.name}, ${at === NOW ? t('right now') : day(at) + ' ' + hm(at)}`;
  $('#back').hidden = at === NOW; const r = $('#scrub'); r.value = at; r.setAttribute('aria-valuetext', t('{t}, {v} per mille', { t: hm(at), v }));
}
function charts() {
  const g = $('#glass');
  if (g) {
    const p = person(S.person); shown = calc(p); glass = drawGlass(g, recent(p.id), shown.avg, shown.slow);
    const r = $('#scrub'); r.min = NOW - Math.floor((NOW - glass.t0) / STEP) * STEP; r.max = glass.t1; r.step = STEP; r.style.height = glass.H + 'px'; setTime(NOW);
  }
  const minis = [...document.querySelectorAll('[data-mini]')];
  if (minis.length) {
    const cs = S.persons.map(p => calc(p)), used = cs.filter(c => c.avg.length);
    const t0 = Math.min(NOW - 6 * HOUR, ...used.map(c => c.avg[0].t)) - 30 * MIN, t1 = Math.max(NOW + 4 * HOUR, ...cs.map(c => c.late)) + HOUR;
    const max = Math.max(.6, ...cs.flatMap(c => c.slow.map(q => q.v)));
    minis.forEach(m => { const c = calc(person(m.dataset.mini)); drawMini(m, c.avg, c.slow, t0, t1, max); });
    const w = $('#ticks').clientWidth;
    $('#ticks').innerHTML = ticksFor(t0, t1, w).map(h => [(h - t0) / (t1 - t0) * 100, h]).filter(([x]) => x > 4 && x < 96).map(([x, h]) => `<span class="num" style="left:${x}%">${hm(h)}</span>`).join('');
  }
}
function render(jump) {
  const out = S.view.startsWith('sign');
  document.documentElement.lang = LANG; document.body.className = out ? '' : 'in';
  app.innerHTML = out ? door(S.view === 'sign-up') : S.view === 'friends' ? friends() : home();
  glass = null; charts();
  if (jump) scrollTo(0, 0);
  const hash = S.view === 'home' ? (S.person === 1 ? '#home' : '#person-' + S.person) : '#' + S.view;
  if (location.hash !== hash) location.hash = hash;
}
function route() {
  const h = location.hash.slice(1), m = h.match(/^person-(\d+)$/);
  const view = m && person(m[1]) ? 'home' : ['friends', 'sign-in', 'sign-up'].includes(h) ? h : 'home', id = m && person(m[1]) ? +m[1] : 1;
  if (view !== S.view || id !== S.person) { S.view = view; S.person = id; render(true); }
}

document.addEventListener('click', e => {
  if (e.target === sheet) return sheet.close();
  const b = e.target.closest('[data-act]'); if (b) ACT[b.dataset.act](b.dataset.arg);
});
document.addEventListener('submit', e => { e.preventDefault(); FORM[e.target.dataset.form](); });
document.addEventListener('input', e => {
  const x = e.target;
  if (x.id === 'scrub') return setTime(Math.abs(x.value - NOW) < STEP ? NOW : +x.value);
  const preview = () => { if ($('#effect')) $('#effect').innerHTML = effect(); };
  if (x.dataset.k) { D[x.dataset.k] = x.value; preview(); }
  if (x.dataset.moment) { const k = x.dataset.moment; D[k] = $(`#d-${k}-d`).value + 'T' + $(`#d-${k}-h`).value; preview(); }
  if (x.dataset.pick) {
    if (x.dataset.pick === 'session' && x.value === 'new') return ACT.session();
    D[x.dataset.pick] = x.value;
    if (x.dataset.pick === 'session') D.at = local(half(session(x.value).end ?? NOW));
    drawSheet();
  }
  if (x.dataset.who) { const id = +x.dataset.who; D.people = x.checked ? [...D.people, id] : D.people.filter(i => i !== id); drawSheet(); }
});
addEventListener('hashchange', route);

function start(data) {
  if (data?.S) S = data.S;
  const h = location.hash; if (h) { S.view = ''; route(); } else render();
  if (data?.D) open(data.D);
  let w = innerWidth; const watch = new ResizeObserver(() => { if (innerWidth !== w) { w = innerWidth; charts(); } }); watch.observe(document.documentElement);
}
window.claude?.hot?.snapshot(() => ({ S, D: sheet.open ? D : null }));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);

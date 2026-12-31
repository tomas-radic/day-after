// Texts are written in English in the code; SK holds the Slovak version of each one.
// {name} style gaps are filled in by t(). A missing text falls back to English.
const SK = {
  // navigation and headings
  'My level': 'Moja hladina', 'Add a drink': 'Pridať nápoj', 'Friends': 'Priatelia', 'Main': 'Hlavné menu', 'Language': 'Jazyk',
  '{name}, your profile': '{name}, tvoj profil', 'Alcohol level': 'Hladina alkoholu',
  'right now': 'práve teraz', 'Back to now': 'Späť na teraz', 'Edit {name}': 'Upraviť: {name}',
  'Sober': 'Bez alkoholu', 'Sober since {t}': 'Bez alkoholu od {t}', 'Sober around {t}': 'Vytriezvenie okolo {t}',
  'With a slow metabolism, some alcohol could remain until {t}.': 'Pri pomalom odbúravaní môže trocha alkoholu zostať do {t}.',
  'Nothing left to break down.': 'Už nie je čo odbúravať.',
  'Still rising, up to {v} ‰ by {t}.': 'Hladina ešte stúpa, do {t} až na {v} ‰.',
  'It can take until {t} if the body breaks alcohol down slowly.': 'Ak telo odbúrava alkohol pomaly, môže to trvať až do {t}.',
  'Level over time, peaking and falling to zero': 'Hladina v čase, od maxima až po nulu', 'Look at another time': 'Pozrieť iný čas', '{t}, {v} per mille': '{t}, {v} promile',
  'Your pace, {v} ‰ an hour': 'Tvoje tempo, {v} ‰ za hodinu', '{name}’s pace, {v} ‰ an hour': '{name}, tempo {v} ‰ za hodinu', 'Slow pace, {v} ‰ an hour': 'Pomalé tempo, {v} ‰ za hodinu',
  'Hour by hour': 'Hodinu po hodine', 'Time': 'Čas', 'Your pace': 'Tvoje tempo', 'Own pace': 'Vlastné tempo', 'Slow pace': 'Pomalé tempo',
  'Peak {v} at {t}': 'Maximum {v} o {t}', 'Now': 'Teraz',
  // sessions
  'Last 24 hours': 'Posledných 24 hodín', 'New session': 'Nové posedenie', 'New session…': 'Nové posedenie…',
  'No sessions yet. Start one, then add drinks to it.': 'Zatiaľ žiadne posedenie. Vytvor ho a potom doň pridaj nápoje.',
  '{a} to {b}': '{a} až {b}', '{a} to now, still going': '{a} až teraz, ešte trvá', 'Edit': 'Upraviť', 'Done': 'Hotovo',
  'no alcohol': 'bez alkoholu', '{name}, one less': '{name}, o jeden menej', '{name}, one more': '{name}, o jeden viac',
  'Nothing on this slip yet.': 'Na lístku zatiaľ nič nie je.', '{g} g of pure alcohol': '{g} g čistého alkoholu', 'Also here: {list}': 'Boli tu aj: {list}',
  'Change time and people': 'Zmeniť čas a ľudí', 'Change session': 'Upraviť posedenie', 'Name': 'Názov', 'Where or what was it?': 'Kde alebo čo to bolo?',
  'From': 'Od', 'To': 'Do', 'date': 'dátum', 'time': 'čas', 'Is it over?': 'Už sa skončilo?', 'Yes, it ended': 'Áno, skončilo', 'Still going': 'Ešte trvá',
  'Food': 'Jedlo', 'Empty stomach': 'Nalačno', 'A snack': 'Niečo malé', 'A proper meal': 'Poriadne jedlo', 'Who was there': 'Kto tam bol',
  'Save session': 'Uložiť posedenie', 'Create session': 'Vytvoriť posedenie', 'Delete session': 'Vymazať posedenie', 'Session on {d}': 'Posedenie {d}',
  // friends
  'Friends right now': 'Priatelia práve teraz', 'Everyone else': 'Ostatní', '{name}, until {t}': '{name}, do {t}',
  'Everyone is sober': 'Všetci sú triezvi', 'Everyone is sober around {t}': 'Všetci budú triezvi okolo {t}',
  '{name} is last. At a slow pace it could take until {t}.': 'Najdlhšie to potrvá: {name}. Pri pomalom tempe až do {t}.',
  'Sober first': 'Kto vytriezvie skôr', 'Add a friend': 'Pridať priateľa', 'No alcohol today': 'Nič alkoholické',
  'Sober around {a}, or {b} at a slow pace': 'Vytriezvenie okolo {a}, pri pomalom tempe {b}',
  // drink sheet
  'Kind of drink': 'Druh nápoja', 'What is it?': 'Čo to je?', 'Size': 'Objem', 'Alcohol, %': 'Alkohol, %', 'How many each': 'Koľko na osobu', 'One less': 'O jeden menej', 'One more': 'O jeden viac',
  'Who had it': 'Kto to pil', 'Session': 'Posedenie', 'When': 'Kedy', 'Spread over the session': 'Rozložiť na celé posedenie', 'Exact time': 'Presný čas', 'Choose who had it': 'Vyber, kto to pil',
  'No alcohol, so the level stays the same.': 'Bez alkoholu, hladina sa nezmení.',
  '{name} climbs from {a} to {b} by {t}, sober around {end}.': '{name}: hladina stúpne z {a} na {b} do {t}, vytriezvenie okolo {end}.',
  '{name} goes from {a} to {b}, sober around {end}.': '{name}: hladina sa zmení z {a} na {b}, vytriezvenie okolo {end}.',
  '{name} goes from {a} to {b}, sober already.': '{name}: hladina sa zmení z {a} na {b}, už bez alkoholu.',
  // person sheet
  'Your details': 'Tvoje údaje', 'Your level is worked out from these.': 'Z týchto údajov sa počíta tvoja hladina.', 'Friends don’t sign in. You keep their drinks for them.': 'Priatelia sa neprihlasujú. Nápoje im zapisuješ ty.',
  'First name': 'Meno', 'Birth year': 'Rok narodenia', 'Sex, for estimating body water': 'Pohlavie, na odhad vody v tele', 'Female': 'Žena', 'Male': 'Muž', 'Height, cm': 'Výška, cm', 'Weight, kg': 'Hmotnosť, kg',
  'How fast alcohol wears off': 'Ako rýchlo odbúravaš alkohol', 'Slower': 'Pomalšie', 'Average': 'Priemerne', 'Faster': 'Rýchlejšie', 'Not sure? Keep average.': 'Nevieš? Nechaj priemer.',
  'Save': 'Uložiť', 'Add friend': 'Pridať priateľa', 'Sign out': 'Odhlásiť sa', 'Remove {name}': 'Odstrániť: {name}', 'Close': 'Zavrieť',
  // messages
  'Undo': 'Späť', '{name} removed': 'Odstránené: {name}', '{name} added': 'Pridané: {name}', '{n} × {drink} for {names}': '{n} × {drink}: {names}',
  'Session deleted': 'Posedenie je vymazané', 'Session saved': 'Posedenie je uložené', 'Session created': 'Posedenie je vytvorené', 'Details saved': 'Údaje sú uložené',
  'Choose at least one person.': 'Vyber aspoň jedného človeka.', 'Enter the time of the drink.': 'Zadaj čas nápoja.', 'Enter both dates.': 'Zadaj oba dátumy.', 'The end must be after the start.': 'Koniec musí byť neskôr ako začiatok.',
  'A session that is still going must have started already.': 'Posedenie, ktoré ešte trvá, sa už muselo začať.', 'Enter a name.': 'Zadaj meno.', 'Enter a birth year, for example 1990.': 'Zadaj rok narodenia, napríklad 1990.',
  'Choose a sex. It changes how much body water is assumed.': 'Vyber pohlavie. Ovplyvňuje odhad množstva vody v tele.', 'Enter a height between 120 and 230 cm.': 'Zadaj výšku od 120 do 230 cm.', 'Enter a weight between 35 and 250 kg.': 'Zadaj hmotnosť od 35 do 250 kg.',
  // sign in
  'What’s left from last night?': 'Čo zostalo z včerajška?', 'Create your account': 'Vytvor si účet', 'Sign in to day-after': 'Prihlás sa do day-after', 'Email': 'E-mail', 'Password': 'Heslo', 'you@example.com': 'ty@example.com',
  'Continue to your details': 'Pokračovať na tvoje údaje', 'Sign in': 'Prihlásiť sa', 'I already have an account': 'Už mám účet', 'Create an account': 'Vytvoriť účet',
  'Prototype: leave both fields empty and continue. Nothing is sent or saved.': 'Prototyp: nechaj obe polia prázdne a pokračuj. Nič sa neposiela ani neukladá.',
  'A nearly empty beer glass with the hours of the night marked down its side': 'Takmer prázdny pivný pohár s hodinami noci vyznačenými na boku',
  // small print
  'These are estimates from body size, drinks and time. Food, sleep, medicine and health change the real number, and coffee or water won’t lower it. Don’t use this to decide whether to drive.': 'Ide o odhad podľa postavy, nápojov a času. Skutočnú hodnotu mení jedlo, spánok, lieky aj zdravie a káva ani voda ju neznížia. Nerozhoduj sa podľa toho, či môžeš šoférovať.',
  'Prototype with sample people. The clock is stopped at 07:40 on Friday 1 January 2027.': 'Prototyp s vymyslenými ľuďmi. Hodiny stoja na 07:40 v piatok 1. januára 2027.',
  // sample sessions
  'Dinner at Katka’s': 'Večera u Katky', 'Midnight on the square': 'Polnoc na námestí', 'Morning': 'Ráno',
  // drinks
  'Beer': 'Pivo', 'Wine': 'Víno', 'Spirits': 'Tvrdé', 'Mixed': 'Miešané', 'No alcohol': 'Nealko',
  'Lager 12°': 'Dvanástka', 'Lager 10°': 'Desiatka', 'Dark lager': 'Tmavé pivo', 'Wheat beer': 'Pšeničné pivo', 'Strong beer': 'Silné pivo', 'Other beer': 'Iné pivo',
  'White wine': 'Biele víno', 'Red wine': 'Červené víno', 'Rosé': 'Ružové víno', 'Sparkling wine': 'Šumivé víno', 'Wine spritzer': 'Vínny strek', 'Mulled wine': 'Varené víno', 'Fortified wine': 'Likérové víno', 'Other wine': 'Iné víno',
  'Herbal liqueur': 'Bylinný likér', 'Cream liqueur': 'Krémový likér', 'Other spirit': 'Iný destilát',
  'Gin and tonic': 'Gin s tonikom', 'Rum and cola': 'Rum s kolou', 'Orange spritz': 'Pomarančový spritz', 'Strong cocktail': 'Silný koktail', 'Other mix': 'Iný miešaný nápoj',
  'Water': 'Voda', 'Coffee': 'Káva', 'Tea': 'Čaj', 'Beer 0.0': 'Pivo 0,0', 'Low-alcohol beer': 'Nealko pivo', 'Cola': 'Kola', 'Juice': 'Džús', 'Energy drink': 'Energetický nápoj', 'Other soft drink': 'Iný nealko nápoj',
};
const ADD = { en: { one: 'Add {n} drink', other: 'Add {n} drinks' }, sk: { one: 'Pridať {n} nápoj', few: 'Pridať {n} nápoje', other: 'Pridať {n} nápojov' } };

let LANG = 'en';
try { LANG = localStorage.getItem('day-after-lang') || (/^(sk|cs)/.test(navigator.language) ? 'sk' : 'en'); } catch {}

const fill = (text, gaps = {}) => text.replace(/\{(\w+)\}/g, (_, k) => gaps[k] ?? '');
const t = (text, gaps) => fill((LANG === 'sk' && SK[text]) || text, gaps);
const addDrinks = n => fill(ADD[LANG][new Intl.PluralRules(LANG).select(n)] ?? ADD[LANG].other, { n });
const dec = n => LANG === 'sk' ? String(n).replace('.', ',') : String(n); // 0.30 or 0,30

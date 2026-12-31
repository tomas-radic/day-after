const two = n => String(n).padStart(2, '0');
const hm = t => { const d = new Date(t); return two(d.getHours()) + ':' + two(d.getMinutes()); };
const day = ms => new Date(ms).toLocaleDateString(LANG === 'sk' ? 'sk-SK' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

function ticksFor(t0, t1, w) {
  const every = [1, 2, 3, 4, 6, 12, 24].find(h => (t1 - t0) / HOUR / h <= w / 62) ?? 24, out = [];
  const d = new Date(t0); d.setMinutes(0, 0, 0);
  for (; d < t1; d.setHours(d.getHours() + 1)) if (+d >= t0 && d.getHours() % every === 0) out.push(+d);
  return out;
}
const shape = (c, x, y, close) => !c.length ? '' : c.map((q, i) => (i ? 'L' : 'M') + x(q.t).toFixed(1) + ' ' + y(q.v).toFixed(1)).join('') + (close ? 'Z' : '');

// The big one: the beer's surface is the alcohol level
function drawGlass(svg, sessions, avg, slow) {
  const W = svg.clientWidth, H = W < 700 ? 230 : 310, LANE = 28;
  const starts = sessions.map(s => s.start).concat(avg.length ? avg[0].t : []);
  const t0 = Math.min(NOW - 6 * HOUR, ...starts) - 30 * MIN;
  const t1 = Math.max(NOW + 4 * HOUR, soberAt(slow) + 1.5 * HOUR);
  const peak = avg.reduce((a, b) => b.v > a.v ? b : a, { v: 0, t: 0 });
  const top = Math.max(.6, ...slow.map(q => q.v)) * 1.02;
  const x = t => (t - t0) / (t1 - t0) * W, y = v => H - v / top * (H - 62);
  const full = H + 34 + sessions.length * LANE;
  const past = avg.filter(q => q.t <= NOW), next = avg.filter(q => q.t >= NOW - STEP);
  let o = `<g class="liquid" style="--base:${H}px"><path d="${shape(slow, x, y, 1)}" fill="var(--haze)"/><path d="${shape(slow, x, y)}" fill="none" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="3 5"/>
    <path d="${shape(avg, x, y, 1)}" fill="var(--beer)"/></g><rect y="${H}" width="${W}" height="${full - H}" fill="var(--beer)"/>`;
  for (let v = .5; v < top; v += .5) o += `<path d="M0 ${y(v)}H${W}" stroke="var(--hair)"/><text class="t-soft" x="${W - 12}" y="${y(v) - 5}" text-anchor="end">${dec(v.toFixed(1))} ‰</text>`;
  o += `<path d="M0 ${H}H${W}" stroke="var(--ink)" stroke-width="1"/><g class="liquid" style="--base:${H}px" fill="none" stroke="var(--ink)" stroke-width="2.5" stroke-linejoin="round"><path d="${shape(past, x, y)}"/><path d="${shape(next, x, y)}"/></g>`;
  if (peak.v) o += `<text x="${Math.max(12, Math.min(W - 150, x(peak.t) - 50))}" y="${y(Math.max(...slow.map(q => q.v))) - 10}" style="paint-order:stroke" stroke="var(--room)" stroke-width="5">${t('Peak {v} at {t}', { v: dec(peak.v.toFixed(2)), t: hm(peak.t) })}</text>`;
  for (const h of ticksFor(t0, t1, W)) if (x(h) > 22 && x(h) < W - 22) o += `<path d="M${x(h)} ${H}v6" stroke="var(--ink)"/><text x="${x(h)}" y="${H + 21}" text-anchor="middle">${hm(h)}</text>`;
  sessions.forEach((s, i) => {
    const a = x(s.start), b = x(s.end ?? NOW), yy = H + 32 + i * LANE, name = t(s.name), w = name.length * 7.2 + 16, right = b + w < W;
    o += `<rect x="${a}" y="${yy}" width="${Math.max(4, b - a)}" height="22" rx="4" fill="var(--paper)"/>`;
    o += b - a > w ? `<text x="${a + 8}" y="${yy + 16}">${esc(name)}</text>` : `<text x="${right ? b + 8 : a - 8}" y="${yy + 16}" text-anchor="${right ? 'start' : 'end'}">${esc(name)}</text>`;
  });
  o += `<g id="cursor"></g>`;
  svg.setAttribute('height', full); svg.setAttribute('viewBox', `0 0 ${W} ${full}`); svg.innerHTML = o;
  const cursor = svg.querySelector('#cursor');
  const move = at => {
    const label = at === NOW ? t('Now') + ' ' + hm(at) : hm(at), w = label.length * 8 + 12, cx = Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, x(at)));
    cursor.innerHTML = `<path d="M${x(at)} 22V${H}" stroke="var(--pen)" stroke-width="2"/><rect x="${cx - w / 2}" width="${w}" height="26" rx="5" fill="var(--pen)"/><text x="${cx}" y="18" text-anchor="middle" style="fill:var(--on-pen);font-weight:700">${label}</text><circle cx="${x(at)}" cy="${y(levelAt(avg, at))}" r="7" fill="var(--pen)" stroke="var(--room)" stroke-width="2"/>`;
  };
  return { t0, t1, H, move };
}

function drawMini(svg, avg, slow, t0, t1, top) {
  const W = svg.clientWidth, H = 64, x = t => (t - t0) / (t1 - t0) * W, y = v => H - v / top * (H - 8);
  svg.setAttribute('height', H); svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = `<path d="${shape(slow, x, y, 1)}" fill="var(--haze)"/><path d="${shape(avg, x, y, 1)}" fill="var(--beer)"/><path d="${shape(avg, x, y)}" fill="none" stroke="var(--ink)" stroke-width="2"/><path d="M${x(NOW)} 0V${H}" stroke="var(--pen)" stroke-width="2"/>`;
}

// Pen strokes, four and a slash, a little uneven like a waiter's
function tally(n, dry) {
  let o = '', x = 4;
  for (let i = 0; i < n; i++) {
    const j = (i * 7 % 5) - 2;
    if (i % 5 === 4) { o += `<path d="M${x - 40} ${23 + j}L${x - 1} ${5 - j}"/>`; x += 8; }
    else { o += `<path d="M${x + j * .5} ${3 + j * .7}Q${x + 1.5} 14 ${x - j * .6} ${26 + j * .6}"/>`; x += 9; }
  }
  return `<svg class="tally ${dry ? 'dry' : ''}" width="${x}" height="30" role="img" aria-label="${n}">${o}</svg>`;
}

function vessel(kind, colour) {
  const v = {
    mug: ['M7 14H22V36H7Z', 'M5 5H24V38H5ZM24 12H29Q31 12 31 14V26Q31 28 29 28H24'],
    wine: ['M9 13H25Q25 23 17 23Q9 23 9 13Z', 'M9 4H25Q28 25 17 25Q6 25 9 4ZM17 25V38M10 38H24'],
    flute: ['M13 11H21L20 25Q17 28 14 25Z', 'M12 3H22L21 26Q17 30 13 26ZM17 29V39M11 39H23'],
    shot: ['M11 22H23L22 35H12Z', 'M8 14H26L24 38H10Z'],
    tall: ['M10 13H24L23 36H11Z', 'M8 4H26L24 38H10Z'],
    cup: ['M7 19H25L23 32Q22 34 20 34H12Q10 34 9 32Z', 'M5 14H27L25 33Q24 36 21 36H11Q8 36 7 33ZM27 18H30Q32 22 30 26H26'],
  }[kind];
  return `<svg class="vessel" viewBox="0 0 34 42" aria-hidden="true"><path d="${v[0]}" fill="${colour}"/><path class="g" d="${v[1]}"/></svg>`;
}

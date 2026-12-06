// Checks site/trip.js before the site is published: run with `node tools/check_trip.mjs`.
// Every problem is listed with the day and stop it is in; the publish stops if there is one.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('../site/', import.meta.url);
const errors = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);

let T;
try {
  const ctx = { window: {} };
  vm.runInNewContext(readFileSync(new URL('trip.js', root), 'utf8'), ctx, { filename: 'site/trip.js' });
  T = ctx.window.TRIP;
} catch (e) {
  console.error(`site/trip.js does not run: ${e.message}\n(usually a missing comma, quote or bracket near the line named above)`);
  process.exit(1);
}
if (!T) { console.error('site/trip.js must set window.TRIP = { … }'); process.exit(1); }

let geo;
try { geo = JSON.parse(readFileSync(new URL('geo.json', root), 'utf8')); }
catch (e) { console.error(`site/geo.json is not valid JSON: ${e.message}`); process.exit(1); }

const COLOURS = ['tk', 'fj', 'ky', 'fl'];
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const inJapan = p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite) && p[0] > 24 && p[0] < 46 && p[1] > 122 && p[1] < 154;
const url = u => typeof u === 'string' && /^https?:\/\//.test(u);
const checkLinks = (where, l) => {
  if (l === undefined) return;
  if (!Array.isArray(l)) return err(where, 'l must be a list like [["Label","https://…"]]');
  l.forEach(x => { if (!Array.isArray(x) || typeof x[0] !== 'string' || !url(x[1])) err(where, `bad link ${JSON.stringify(x)}`); });
};
const validDate = (y, m, d) => { const t = new Date(y, m - 1, d); return t.getFullYear() === y && t.getMonth() === m - 1 && t.getDate() === d; };

for (const k of ['title', 'bases', 'days', 'flights', 'todo', 'ideas', 'apps', 'kinds', 'modes']) if (T[k] === undefined) err('trip', `missing "${k}"`);
const kinds = T.kinds || {}, modes = T.modes || {}, bases = T.bases || {};

for (const [k, b] of Object.entries(bases)) {
  const w = `hotel ${k}`;
  if (!b.n) err(w, 'missing name n');
  if (!inJapan(b.p)) err(w, `p must be [lat, lng] in Japan, got ${JSON.stringify(b.p)}`);
  if (!Number.isInteger(b.nights) || b.nights < 1) err(w, 'nights must be a whole number');
  if (!COLOURS.includes(b.c)) err(w, `c must be one of ${COLOURS}`);
}

const ids = new Set();
(T.days || []).forEach((d, i) => {
  const w = `day ${d.id || '#' + (i + 1)}`;
  if (!/^d\d{4}$/.test(d.id || '')) err(w, 'id must look like "d1228"');
  if (ids.has(d.id)) err(w, 'id used twice');
  ids.add(d.id);
  if (!validDate(d.y, d.m, d.d)) err(w, `y m d is not a real date (${d.y}-${d.m}-${d.d})`);
  if (!COLOURS.includes(d.c)) err(w, `c must be one of ${COLOURS}`);
  for (const f of ['hotel', 'start']) if (d[f] && !bases[d[f]]) err(w, `${f} "${d[f]}" is not a hotel in bases`);
  if (d.fly && !(T.flights || {})[d.fly]) err(w, `fly "${d.fly}" is not in flights`);
  for (const f of ['rise', 'set']) if (d[f] && !/^\d{2}:\d{2}$/.test(d[f])) err(w, `${f} must be "HH:MM"`);
  if (!Array.isArray(d.s)) return err(w, 's (the stops) must be a list');
  d.s.forEach((s, j) => {
    const ws = `${w}, stop ${j + 1} "${s.n || '?'}"`;
    if (!s.n) err(ws, 'missing name n');
    if (s.k && !kinds[s.k]) err(ws, `k "${s.k}" is not one of the kinds: ${Object.keys(kinds).join(' ')}`);
    if (s.p !== undefined && !inJapan(s.p)) err(ws, `p must be [lat, lng] in Japan, got ${JSON.stringify(s.p)}`);
    if (s.to) {
      if (!modes[s.to.m]) err(ws, `to.m "${s.to.m}" is not one of: ${Object.keys(modes).join(' ')}`);
      if (s.to.leg && !geo.legs[s.to.leg]) err(ws, `to.leg "${s.to.leg}" is not in geo.json (known: ${Object.keys(geo.legs).join(', ')})`);
      if (s.to.path && !(Array.isArray(T.busRoute) && T.busRoute.every(inJapan))) err(ws, 'to.path needs a valid busRoute');
    }
    checkLinks(ws, s.l);
  });
});

for (const [k, f] of Object.entries(T.flights || {})) {
  if (!Array.isArray(f.s)) { err(`flight ${k}`, 's must be a list of segments'); continue; }
  f.s.forEach((s, j) => {
    if (!Array.isArray(s) || s.length !== 8 || !/^\d{2}:\d{2}$/.test(s[2]) || !/^\d{2}:\d{2}$/.test(s[5]))
      err(`flight ${k}, segment ${j + 1}`, 'must be [from, to, "HH:MM", utc offset, day, "HH:MM", utc offset, day]');
  });
}

const todoIds = new Set();
(T.todo || []).forEach((t, i) => {
  const w = `todo ${t.id || '#' + (i + 1)}`;
  if (!t.id) err(w, 'missing id');
  if (todoIds.has(t.id)) err(w, 'id used twice');
  todoIds.add(t.id);
  if (!t.t) err(w, 'missing text t');
  if (t.o && !(Array.isArray(t.o) && validDate(...t.o))) err(w, 'o must be [year, month, day]');
  if (t.l && !url(t.l)) err(w, 'l must be a link starting with https://');
});
(T.ideas || []).forEach((d, i) => {
  const w = `idea "${d.n || '#' + (i + 1)}"`;
  if (!d.n) err(w, 'missing name n');
  if (d.p !== undefined && !inJapan(d.p)) err(w, 'p must be [lat, lng] in Japan');
  checkLinks(w, d.l);
});
(T.apps || []).forEach((a, i) => { if (!Array.isArray(a) || !a[0] || (a[2] && !url(a[2]))) err(`app #${i + 1}`, 'must be ["Name", "what for", "https://… (optional)"]'); });

if (errors.length) {
  console.error(`site/trip.js has ${errors.length} problem${errors.length > 1 ? 's' : ''}:\n- ` + errors.join('\n- '));
  process.exit(1);
}
const stops = T.days.reduce((n, d) => n + d.s.filter(s => s.p).length, 0);
console.log(`site/trip.js is fine: ${T.days.length} days, ${stops} stops on the map, ${T.todo.length} checklist items.`);

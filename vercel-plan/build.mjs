import fs from 'node:fs';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import sharp from 'sharp';
const require = createRequire(import.meta.url);
const sha = s => crypto.createHash('sha1').update(s).digest('hex');
const EXPECT = {'index.html':'5f96c1baf3c598f8ce94c054b2a1d3c1759654bb','plan.html':'0893f66ed0284e52349c1a3660fc9eafab8fbc63','app.js':'9a5575f3fb159159dcbb7dc646e01babf9038b0d','engine.js':'84d22bdb7bb2b658621cdcb5c60f873e5f8b3d47','i18n.js':'8637bc2556f9f25da893b8261638a619d3aa5c5e','plan-words.js':'7f3e7c934d5de1d09108b119f8af71889f5fb7bb','plan-data.js':'31891c74f4fe44c43ce4cf450833a0014aee599e','plan.js':'813e635f50c8d4b9faad3be7c4ae35d4f0a0e92c'};
let bad = false;
for (const [f, h] of Object.entries(EXPECT)) {
  const t = fs.readFileSync('public/' + f, 'utf8').trim();
  if (sha(t) === h) continue;
  bad = true;
  const parts = [];
  for (let i = 0; i < t.length; i += 400) parts.push(sha(t.slice(i, i + 400)).slice(0, 5));
  console.log('MISMATCH ' + f + ' length ' + t.length + '\n' + parts.join(' '));
}
if (bad) process.exit(1);

const cities = require('all-the-cities');
const alias = { 'Zürich': 'Zurich', 'Köln': 'Cologne', 'München': 'Munich', 'Wien': 'Vienna', 'Praha': 'Prague', 'Genève': 'Geneva', 'Firenze': 'Florence', 'Venezia': 'Venice', 'Napoli': 'Naples', 'Torino': 'Turin', 'Sevilla': 'Seville', 'Lisboa': 'Lisbon', 'Warszawa': 'Warsaw', 'København': 'Copenhagen', 'Bruxelles': 'Brussels', 'Frankfurt am Main': 'Frankfurt', 'Milano': 'Milan', 'Roma': 'Rome', 'Nürnberg': 'Nuremberg', 'Luzern': 'Lucerne' };
const rows = cities.filter(x => x.population >= 15000 || x.featureCode === 'PPLC')
  .map(x => [alias[x.name] || x.name, x.country, +x.loc.coordinates[1].toFixed(3), +x.loc.coordinates[0].toFixed(3), x.population])
  .sort((a, b) => b[4] - a[4]);
fs.writeFileSync('public/cities.json', '[' + rows.map(r => JSON.stringify(r)).join(',') + ']');

// towns under 15,000 people, one file per first letter, loaded only when someone searches
const fold = n => [...n.normalize('NFD')].filter(c => { const k = c.charCodeAt(0); return k < 768 || k > 879; }).join('').toLowerCase().replace(/[.'’`]/g, '').replace(/-/g, ' ');
const groups = {};
for (const x of cities) {
  if (x.population >= 15000 || x.featureCode === 'PPLC') continue;
  const c = fold(x.name)[0] || '_', k = c >= 'a' && c <= 'z' ? c : '_';
  (groups[k] = groups[k] || []).push([x.name, x.country, +x.loc.coordinates[1].toFixed(3), +x.loc.coordinates[0].toFixed(3), x.population]);
}
fs.mkdirSync('public/places', { recursive: true });
let nSmall = 0;
for (const [k, list] of Object.entries(groups)) { list.sort((a, b) => b[4] - a[4]); nSmall += list.length; fs.writeFileSync('public/places/' + k + '.json', '[' + list.map(r => JSON.stringify(r)).join(',') + ']'); }

const topo = require('topojson-client');
const world = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json', 'utf8'));
const n2a = {};
for (const c of require('world-countries')) if (c.ccn3) n2a[c.ccn3] = c.cca2;
const area = r => { let s = 0; for (let i = 0; i < r.length - 1; i++) s += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]; return Math.abs(s / 2); };
const out = {};
for (const f of topo.feature(world, world.objects.countries).features) {
  const cc = n2a[String(f.id).padStart(3, '0')];
  if (!cc) continue;
  const polys = f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : [f.geometry.coordinates];
  let rings = polys.map(p => ({ r: p[0], a: area(p[0]) })).sort((a, b) => b.a - a.a);
  const big = rings[0].a;
  rings = rings.filter((x, i) => i < 8 && (x.a > big * 0.02 || i === 0));
  if (cc === 'FR') rings = rings.filter(x => x.r[0][0] > -8 && x.r[0][0] < 12 && x.r[0][1] > 40);
  if (cc === 'NL') rings = rings.filter(x => x.r[0][1] > 40);
  out[cc] = rings.map(x => x.r.flatMap(p => [+p[0].toFixed(2), +p[1].toFixed(2)]));
}
fs.writeFileSync('public/countries.json', JSON.stringify(out));

let hi = false;
try {
  const r = await fetch('https://eoimages.gsfc.nasa.gov/images/imagerecords/73000/73801/world.topo.bathy.200409.3x21600x10800.jpg');
  if (!r.ok) throw new Error('status ' + r.status);
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.length < 5e6) throw new Error('too small');
  const grade = (w, h, q, name) => sharp(buf, { limitInputPixels: false }).resize(w, h).modulate({ brightness: 1.18, saturation: 1.2 }).sharpen().jpeg({ quality: q }).toFile('public/' + name);
  await grade(8192, 4096, 82, 'earth-8k.jpg');
  await grade(4096, 2048, 84, 'earth-4k.jpg');
  hi = true;
} catch (e) {
  console.log('High-resolution imagery not available: ' + e);
  await sharp('node_modules/three-globe/example/img/earth-blue-marble.jpg').modulate({ brightness: 1.15, saturation: 1.15 }).jpeg({ quality: 86 }).toFile('public/earth-4k.jpg');
}
fs.writeFileSync('public/tex.json', JSON.stringify({ hi }));
console.log('built: ' + rows.length + ' cities, ' + nSmall + ' towns, ' + Object.keys(out).length + ' countries, hi-res imagery ' + hi);

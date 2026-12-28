import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const cities = require('all-the-cities');
const fold = n => [...n.normalize('NFD')].filter(c => { const k = c.charCodeAt(0); return k < 768 || k > 879; }).join('').toLowerCase().replace(/[.'\u2019`]/g, '').replace(/-/g, ' ');
const out = process.argv[2]; const groups = {};
for (const x of cities) {
  if (x.population >= 15000 || x.featureCode === 'PPLC') continue;
  const c = fold(x.name)[0] || '_', k = c >= 'a' && c <= 'z' ? c : '_';
  (groups[k] = groups[k] || []).push([x.name, x.country, +x.loc.coordinates[1].toFixed(3), +x.loc.coordinates[0].toFixed(3), x.population]);
}
fs.mkdirSync(out, { recursive: true });
for (const [k, list] of Object.entries(groups)) { list.sort((a, b) => b[4] - a[4]); fs.writeFileSync(out + '/' + k + '.json', '[' + list.map(r => JSON.stringify(r)).join(',') + ']'); }
console.log(Object.keys(groups).length, 'files');

/* Your Travel Year planner: five tap questions, a year of trip ideas from a checked event list,
   swap and shuffle, and a globe video of the plans. Runs entirely in the browser. */
!function () {
'use strict';
const $ = id => document.getElementById(id);
const STATE_KEY = 'travel-year-planner-v1';
const PLANS_KEY = 'travel-year-plans-v1';      // read by the video maker's plans mode (index.html?plan)
const RECAP_KEY = 'travel-reel-v1';
const YEAR = PW.year;
const NB = String.fromCharCode(160);
const VIBES = ['fest', 'urban', 'city', 'beach', 'food', 'sport', 'nature'];
const WHO = ['solo', 'partner', 'friends', 'family'];
const COUNTS = { few: 2, some: 4, lots: 6 };
const SECOND = { tml: ['2027-07-23', '2027-07-25'], coach: ['2027-04-16', '2027-04-18'], edc: ['2027-05-21', '2027-05-23'], acl: ['2027-10-08', '2027-10-10'] };
const ISLAND = new Set(['ibiza', 'mallorca', 'tenerife', 'mykonos', 'santorini', 'reykjavik', 'iow', 'malta', 'cyprus', 'crete', 'corfu', 'sardinia', 'madeira', 'azores', 'grancanaria', 'lanzarote', 'hawaii', 'sanjuan']);
const NAM = new Set(['US', 'CA', 'MX', 'PR']);
const CONT = new Set('GB FR BE NL LU DE AT CH IT ES PT DK SE NO FI PL CZ SK HU SI HR RO BG MC'.split(' '));

const P = {
en: {
  title: 'Plan your ' + YEAR + ' trips – Your Travel Year', h1: 'Plan your ' + YEAR + ' in [five taps]',
  sub: 'Answer five quick questions and get a year of trip ideas, from festivals and carnivals to beach breaks. Then turn your plans into a globe video.',
  backMaker: 'Back to the video maker',
  q1: 'Where are you starting from?', homePh: 'Your home city',
  q2: 'How many trips?', n: { few: '1–2', some: '3–4', lots: '5 or more' },
  q3: 'Budget per trip?', b: ['Saving', 'Comfortable', 'Treat myself'],
  q4: 'What are you into?', q4hint: 'Pick up to 3',
  vibes: { fest: 'Festivals & music', urban: 'Afrobeats & urban', city: 'City breaks & nightlife', beach: 'Beach & sun', food: 'Food & culture', sport: 'Sport', nature: 'Nature & adventure' },
  q5: 'Who’s coming?', who: { solo: 'Just me', partner: 'With my partner', friends: 'With friends', family: 'Family with kids' },
  go: 'Show my trip ideas', needHome: 'Choose your home city first.',
  resH: n => n + ' trip ideas for ' + YEAR, from: h => 'Starting from ' + h + '. Swap any trip you don’t fancy.',
  shuffle: 'Shuffle all', swap: 'Swap', more: 'More info',
  st: { c: 'Dates confirmed', u: 'Usual dates, check before booking', t: 'Dates to be confirmed' },
  usually: m => 'Usually in ' + m, good: 'Good time to go',
  by: { fly: 'by plane', train: 'by train', drive: 'by car', ferry: 'by ferry' },
  nights: n => n + (n === 1 ? ' night' : ' nights'), match: l => 'Matches ' + l, and: ' and ', also: r => 'Also ' + r,
  kind: { fest: 'Festival', concerts: 'Concert series', carnival: 'Carnival', culture: 'Culture & celebration', parade: 'Parade', newyear: 'New Year', market: 'Christmas markets', f1: 'Formula 1', tennis: 'Tennis', football: 'Football', golf: 'Golf', marathon: 'Marathon', city: 'City break', food: 'Food & culture trip', beach: 'Beach break', party: 'Party island', sun: 'Winter sun', nature: 'Nature trip', ski: 'Ski trip', santa: 'Christmas magic', family: 'Family fun', nightlife: 'Nightlife city' },
  video: 'Make my plans video', editIn: 'Edit these in the video maker',
  replaceQ: 'You changed your plans in the video maker. Replace them with these ideas?', replace: 'Replace them', keep: 'Keep my changes',
  over: 'A bit over budget',
  noIdeas: 'Nothing fits all of that. Try a bigger budget or pick more interests.',
  fine: 'Event dates checked on 20 December 2026. Events can change, so check the official site before you book. Costs are a rough guide.',
},
es: {
  title: 'Planea tus viajes de ' + YEAR + ' – Your Travel Year', h1: 'Planea tu ' + YEAR + ' en [cinco toques]',
  sub: 'Responde cinco preguntas rápidas y recibe un año de ideas de viaje, desde festivales y carnavales hasta escapadas a la playa. Después convierte tus planes en un video con el globo.',
  backMaker: 'Volver al creador de videos',
  q1: '¿Desde dónde sales?', homePh: 'Tu ciudad',
  q2: '¿Cuántos viajes?', n: { few: '1–2', some: '3–4', lots: '5 o más' },
  q3: '¿Presupuesto por viaje?', b: ['Ahorrando', 'Cómodo', 'Darme un gusto'],
  q4: '¿Qué te gusta?', q4hint: 'Elige hasta 3',
  vibes: { fest: 'Festivales y música', urban: 'Afrobeats y urbano', city: 'Ciudades y vida nocturna', beach: 'Playa y sol', food: 'Comida y cultura', sport: 'Deporte', nature: 'Naturaleza y aventura' },
  q5: '¿Quién viene?', who: { solo: 'Solo yo', partner: 'Con mi pareja', friends: 'Con amigos', family: 'Familia con niños' },
  go: 'Ver mis ideas de viaje', needHome: 'Primero elige tu ciudad.',
  resH: n => n + ' ideas de viaje para ' + YEAR, from: h => 'Desde ' + h + '. Cambia cualquier viaje que no te convenza.',
  shuffle: 'Mezclar todo', swap: 'Cambiar', more: 'Más info',
  st: { c: 'Fechas confirmadas', u: 'Fechas habituales, revísalas antes de reservar', t: 'Fechas por confirmar' },
  usually: m => 'Normalmente en ' + m, good: 'Buena época para ir',
  by: { fly: 'en avión', train: 'en tren', drive: 'en auto', ferry: 'en ferry' },
  nights: n => n + (n === 1 ? ' noche' : ' noches'), match: l => 'Encaja con ' + l, and: ' y ', also: r => 'También ' + r,
  kind: { fest: 'Festival', concerts: 'Conciertos', carnival: 'Carnaval', culture: 'Cultura y fiesta', parade: 'Desfile', newyear: 'Año Nuevo', market: 'Mercados navideños', f1: 'Fórmula 1', tennis: 'Tenis', football: 'Fútbol', golf: 'Golf', marathon: 'Maratón', city: 'Escapada urbana', food: 'Viaje gastronómico', beach: 'Playa', party: 'Isla de fiesta', sun: 'Sol en invierno', nature: 'Naturaleza', ski: 'Esquí', santa: 'Magia navideña', family: 'Diversión en familia', nightlife: 'Vida nocturna' },
  video: 'Crear el video de mis planes', editIn: 'Editarlos en el creador de videos',
  replaceQ: 'Cambiaste tus planes en el creador de videos. ¿Reemplazarlos con estas ideas?', replace: 'Reemplazar', keep: 'Mantener mis cambios',
  over: 'Algo por encima del presupuesto',
  noIdeas: 'Nada encaja con todo eso. Prueba con más presupuesto o elige más intereses.',
  fine: 'Fechas de eventos revisadas el 20 de diciembre de 2026. Los eventos pueden cambiar, así que revisa el sitio oficial antes de reservar. Los costos son orientativos.',
},
fr: {
  title: 'Planifiez vos voyages ' + YEAR + ' – Your Travel Year', h1: 'Planifiez votre ' + YEAR + ' en [cinq clics]',
  sub: 'Répondez à cinq questions rapides et recevez une année d’idées de voyage, des festivals et carnavals aux escapades à la plage. Transformez ensuite vos projets en vidéo sur le globe.',
  backMaker: 'Retour au créateur de vidéo',
  q1: 'Vous partez d’où' + NB + '?', homePh: 'Votre ville',
  q2: 'Combien de voyages' + NB + '?', n: { few: '1–2', some: '3–4', lots: '5 ou plus' },
  q3: 'Budget par voyage' + NB + '?', b: ['Économique', 'Confortable', 'Je me fais plaisir'],
  q4: 'Qu’est-ce qui vous plaît' + NB + '?', q4hint: 'Jusqu’à 3 choix',
  vibes: { fest: 'Festivals et musique', urban: 'Afrobeats et urbain', city: 'Villes et vie nocturne', beach: 'Plage et soleil', food: 'Gastronomie et culture', sport: 'Sport', nature: 'Nature et aventure' },
  q5: 'Qui vient' + NB + '?', who: { solo: 'En solo', partner: 'En couple', friends: 'Entre amis', family: 'En famille avec enfants' },
  go: 'Voir mes idées de voyage', needHome: 'Choisissez d’abord votre ville.',
  resH: n => n + ' idées de voyage pour ' + YEAR, from: h => 'Au départ de ' + h + '. Changez les voyages qui ne vous tentent pas.',
  shuffle: 'Tout mélanger', swap: 'Changer', more: 'En savoir plus',
  st: { c: 'Dates confirmées', u: 'Dates habituelles, à vérifier avant de réserver', t: 'Dates à confirmer' },
  usually: m => 'Habituellement en ' + m, good: 'Bonne période pour y aller',
  by: { fly: 'en avion', train: 'en train', drive: 'en voiture', ferry: 'en ferry' },
  nights: n => n + (n === 1 ? ' nuit' : ' nuits'), match: l => 'Correspond à ' + l, and: ' et ', also: r => 'Aussi ' + r,
  kind: { fest: 'Festival', concerts: 'Série de concerts', carnival: 'Carnaval', culture: 'Culture et fête', parade: 'Défilé', newyear: 'Nouvel An', market: 'Marchés de Noël', f1: 'Formule 1', tennis: 'Tennis', football: 'Football', golf: 'Golf', marathon: 'Marathon', city: 'Escapade urbaine', food: 'Voyage gourmand', beach: 'Plage', party: 'Île de la fête', sun: 'Soleil d’hiver', nature: 'Nature', ski: 'Ski', santa: 'Magie de Noël', family: 'En famille', nightlife: 'Vie nocturne' },
  video: 'Créer la vidéo de mes projets', editIn: 'Les modifier dans le créateur de vidéo',
  replaceQ: 'Vous avez modifié vos projets dans le créateur de vidéo. Les remplacer par ces idées' + NB + '?', replace: 'Remplacer', keep: 'Garder mes modifications',
  over: 'Un peu au-dessus du budget',
  noIdeas: 'Rien ne correspond à tout cela. Essayez un budget plus large ou plus de centres d’intérêt.',
  fine: 'Dates des événements vérifiées le 20 décembre 2026. Les événements peuvent changer' + NB + ': vérifiez le site officiel avant de réserver. Les coûts sont indicatifs.',
},
de: {
  title: 'Plane deine Reisen ' + YEAR + ' – Your Travel Year', h1: 'Plane dein ' + YEAR + ' mit [fünf Klicks]',
  sub: 'Beantworte fünf kurze Fragen und bekomme ein ganzes Jahr voller Reiseideen – von Festivals und Karneval bis zum Strandurlaub. Danach machst du aus deinen Plänen ein Globus-Video.',
  backMaker: 'Zurück zum Video-Ersteller',
  q1: 'Von wo startest du?', homePh: 'Deine Heimatstadt',
  q2: 'Wie viele Reisen?', n: { few: '1–2', some: '3–4', lots: '5 oder mehr' },
  q3: 'Budget pro Reise?', b: ['Sparsam', 'Komfortabel', 'Ich gönn mir was'],
  q4: 'Worauf hast du Lust?', q4hint: 'Bis zu 3 auswählen',
  vibes: { fest: 'Festivals & Musik', urban: 'Afrobeats & Urban', city: 'Städte & Nachtleben', beach: 'Strand & Sonne', food: 'Essen & Kultur', sport: 'Sport', nature: 'Natur & Abenteuer' },
  q5: 'Wer kommt mit?', who: { solo: 'Nur ich', partner: 'Zu zweit', friends: 'Mit Freunden', family: 'Familie mit Kindern' },
  go: 'Meine Reiseideen zeigen', needHome: 'Wähle zuerst deine Heimatstadt.',
  resH: n => n + ' Reiseideen für ' + YEAR, from: h => 'Ab ' + h + '. Tausche jede Reise, die dir nicht gefällt.',
  shuffle: 'Alles neu mischen', swap: 'Tauschen', more: 'Mehr Infos',
  st: { c: 'Termine bestätigt', u: 'Übliche Termine, vor dem Buchen prüfen', t: 'Termine noch offen' },
  usually: m => 'Meist im ' + m, good: 'Gute Reisezeit',
  by: { fly: 'mit dem Flugzeug', train: 'mit dem Zug', drive: 'mit dem Auto', ferry: 'mit der Fähre' },
  nights: n => n + (n === 1 ? ' Nacht' : ' Nächte'), match: l => 'Passt zu ' + l, and: ' und ', also: r => 'Auch ' + r,
  kind: { fest: 'Festival', concerts: 'Konzertreihe', carnival: 'Karneval', culture: 'Kultur & Feiern', parade: 'Parade', newyear: 'Silvester', market: 'Weihnachtsmärkte', f1: 'Formel 1', tennis: 'Tennis', football: 'Fußball', golf: 'Golf', marathon: 'Marathon', city: 'Städtereise', food: 'Genussreise', beach: 'Strandurlaub', party: 'Partyinsel', sun: 'Wintersonne', nature: 'Naturreise', ski: 'Skiurlaub', santa: 'Weihnachtszauber', family: 'Familienspaß', nightlife: 'Nachtleben' },
  video: 'Video meiner Pläne erstellen', editIn: 'Im Video-Ersteller bearbeiten',
  replaceQ: 'Du hast deine Pläne im Video-Ersteller geändert. Durch diese Ideen ersetzen?', replace: 'Ersetzen', keep: 'Meine Änderungen behalten',
  over: 'Etwas über dem Budget',
  noIdeas: 'Dazu passt leider nichts. Versuch es mit mehr Budget oder mehr Interessen.',
  fine: 'Termine geprüft am 20. Dezember 2026. Events können sich ändern, prüfe daher vor dem Buchen die offizielle Website. Kosten sind grobe Richtwerte.',
},
};
const T = () => P[TY.lang] || P.en;
const MAIN = () => TY.L();
Reel.setLang(TY.lang);

/* ---------- small helpers ---------- */
const ICONS = {
  swap: [['s', 'M4 8h13l-3.5-3.5M20 16H7l3.5 3.5']], ext: [['s', 'M14 5h5v5M19 5l-8 8M17 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h4']],
  shuffle: [['s', 'M4 7h3.5c2 0 3 1 4.2 2.8l2.6 4.4C15.5 16 16.5 17 18.5 17H20M17.5 4.5 20 7l-2.5 2.5M4 17h3.5c1.4 0 2.3-.5 3.1-1.4M13.4 8.4C14.2 7.5 15.1 7 16.5 7M17.5 14.5 20 17l-2.5 2.5']],
  play: [['f', 'M8 5.2v13.6L19 12z']], pause: [['f', 'M7 5h3.6v14H7zm6.4 0H17v14h-3.6z']],
  moon: [['f', 'M20 14.6A8.2 8.2 0 0 1 9.4 4a8.2 8.2 0 1 0 10.6 10.6z']],
  sun: [['f', 'M12 7.6a4.4 4.4 0 1 1 0 8.8 4.4 4.4 0 0 1 0-8.8z'], ['s', 'M12 2.6v2M12 19.4v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.6 12h2M19.4 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4']],
};
function icon(name) {
  const ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
  for (const [k, d] of ICONS[name]) {
    const p = document.createElementNS(ns, 'path'); p.setAttribute('d', d);
    if (k === 's') { p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'currentColor'); p.setAttribute('stroke-width', '2.1'); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); }
    else p.setAttribute('fill', 'currentColor');
    s.append(p);
  }
  return s;
}
function el(tag, props, kids) { const e = document.createElement(tag); if (props) Object.assign(e, props); if (kids) e.append(...kids); return e; }
const fold = s => [...s.normalize('NFD')].filter(c => { const k = c.charCodeAt(0); return k < 768 || k > 879; }).join('').toLowerCase().replace(/[.'’`]/g, '').replace(/-/g, ' ');
const valid = p => !!(p && p.name && isFinite(+p.lat) && isFinite(+p.lon));
const placeText = p => p ? p.name + (p.cc ? ', ' + Reel.countryName(p.cc) : '') : '';
function seeded(seed) { let a = seed >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* dates in the visitor's language */
const D = s => new Date(s + 'T12:00:00Z');
const dayOfYear = s => { const d = D(s); return Math.round((d - Date.UTC(d.getUTCFullYear(), 0, 1, 12)) / 864e5) + 1; };
const lowerMonths = () => TY.lang === 'es' || TY.lang === 'fr';
function monthName(m, inline) { const n = MAIN().months[m - 1]; return inline && lowerMonths() ? n.toLowerCase() : n; }
function dayStr(d) { return TY.lang === 'fr' && d === 1 ? '1er' : TY.lang === 'de' ? d + '.' : String(d); }
function range(s, e) {
  const a = D(s), b = D(e || s), d1 = a.getUTCDate(), d2 = b.getUTCDate(), m1 = a.getUTCMonth() + 1, m2 = b.getUTCMonth() + 1;
  const of = TY.lang === 'es' ? ' de ' : ' ', one = (d, m) => dayStr(d) + of + monthName(m, true);
  if (!e || s === e) return one(d1, m1);
  if (m1 === m2) return dayStr(d1) + '–' + one(d2, m2);
  return one(d1, m1) + ' – ' + one(d2, m2);
}
function listJoin(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + T().and + a[a.length - 1]; }

/* money in the home currency, for the budget levels */
const sym = cc => cc === 'GB' ? '£' : cc === 'US' ? '$' : '€';
function money(cc, n) { const s = sym(cc); return s === '€' && TY.lang !== 'en' ? n + NB + '€' : s + n; }
function budgetRanges(cc) {
  const s = sym(cc), lo = s === '£' ? 300 : s === '$' ? 400 : 350, hi = s === '£' ? 800 : s === '$' ? 1000 : 900;
  const under = { en: 'under ', es: 'menos de ', fr: 'moins de ', de: 'unter ' }[TY.lang] || 'under ';
  return [under + money(cc, lo), money(cc, lo) + '–' + money(cc, hi).replace(/^[£$]/, ''), money(cc, hi) + '+'];
}

/* ---------- state ---------- */
let DATA = null, cities = [], cityNorm = null, cityIdx = null;
let state = { home: null, n: 'some', budget: 2, vibes: [], who: 'friends', picks: [], seed: 1, seen: [], wrote: '' };
try { const s = JSON.parse(localStorage.getItem(STATE_KEY) || 'null'); if (s && typeof s === 'object') state = Object.assign(state, s); } catch (e) {}
if (!valid(state.home)) {
  state.home = null;
  try { const r = JSON.parse(localStorage.getItem(RECAP_KEY) || 'null'); if (r && !r.example && valid(r.home)) state.home = r.home; } catch (e) {}
}
const save = () => { try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch (e) {} };

/* ---------- candidates ---------- */
let CANDS = [];
function travel(home, c) {
  const d = Reel.geoKm(+home.lat, +home.lon, c.lat, c.lon);
  let mode = 'fly';
  if (ISLAND.has(c.base)) mode = d < 160 ? 'ferry' : 'fly';
  else if (d < 450 && home.cc === c.cc) mode = 'drive';
  else if (d < 800 && CONT.has(home.cc) && CONT.has(c.cc)) mode = 'train';
  const h = { fly: d / 780 + 0.8, train: d / 115 + 0.3, drive: d / 75 + 0.2, ferry: d / 30 + 0.5 }[mode];
  const band = NAM.has(home.cc) !== NAM.has(c.cc) || d >= 5500 ? 3 : d < 350 ? 0 : d < 2800 ? 1 : 2;
  return { d, mode, h, band };
}
function buildCands() {
  CANDS = [];
  if (!DATA || !valid(state.home)) return;
  const add = c => {
    Object.assign(c, travel(state.home, c));
    const total = c.c + c.band;
    c.tier = total <= 2 ? 1 : total === 3 ? 2 : 3;
    c.ok = c.d >= 60;
    CANDS.push(c);
  };
  for (const e of DATA.events) {
    const month = e.s ? +e.s.slice(5, 7) : e.m;
    add({ id: e.id, base: e.id, event: true, ev: e, title: e.n, pname: e.p, cc: e.cc, lat: e.lat, lon: e.lon, month, day: e.s ? dayOfYear(e.s) : dayOfYear(YEAR + '-' + String(e.m).padStart(2, '0') + '-15'), v: e.v, c: e.c, f: e.f, k: e.k, em: e.em, st: e.st });
  }
  for (const g of DATA.trips) for (const m of g.ms) {
    add({ id: g.id + '@' + m, base: g.id, event: false, g, title: g.p, pname: g.p, cc: g.cc, lat: g.lat, lon: g.lon, month: m, day: dayOfYear(YEAR + '-' + String(m).padStart(2, '0') + '-15'), v: g.v, c: g.c, f: g.f, k: g.k, em: g.em, st: 'g' });
  }
}
const byId = id => CANDS.find(c => c.id === id);
const spot = c => c.lat.toFixed(1) + ',' + c.lon.toFixed(1);

function baseScore(c, rnd) {
  let s = 0;
  const hits = state.vibes.filter(v => c.v.includes(v));
  if (state.vibes.length) s += hits.length ? 3 + 1.5 * (hits.length - 1) : -4;
  if (c.event && hits.length) s += 0.8;
  if (c.tier > state.budget) s -= c.tier - state.budget > 1 ? 10 : 4;
  else if (c.tier < state.budget - 1) s -= 0.6;
  s -= 0.7 * c.band;
  if (state.who === 'family') { s += c.f ? 0.4 : -99; if (c.k === 'family' || c.k === 'santa') s += 1.5; }
  else { if (c.k === 'family') s -= 2.5; if (c.k === 'santa') s -= 1; }
  if (state.who === 'partner' && c.v.some(v => v === 'beach' || v === 'food' || v === 'city')) s += 0.6;
  if (state.who === 'friends' && c.v.some(v => v === 'fest' || v === 'urban' || v === 'city')) s += 0.6;
  if (state.who === 'solo' && c.v.some(v => v === 'city' || v === 'fest')) s += 0.3;
  if (c.st === 't') s -= 0.4;
  return s + rnd() * 1.8;
}
function overlaps(a, b) {
  if (!a.event || !b.event || !a.ev.s || !b.ev.s) return false;
  const a0 = dayOfYear(a.ev.s) - 2, a1 = dayOfYear(a.ev.e) + 2, b0 = dayOfYear(b.ev.s), b1 = dayOfYear(b.ev.e);
  return a0 <= b1 && b0 <= a1;
}
/* fill up to n trips around the fixed ones: best match first, spread across the year, no clashes */
function choose(n, fixed, avoid, rnd, soft) {
  const out = fixed.slice(), pool = CANDS.filter(c => c.ok && !(state.who === 'family' && !c.f));
  for (const c of pool) c._s = baseScore(c, rnd) - (soft && soft.has(c.base) ? 3 : 0);
  while (out.length < n) {
    let best = null, bs = -1e9;
    const covered = new Set();
    for (const o of out) for (const v of o.v) covered.add(v);
    const longs = out.filter(o => o.band === 3).length, overs = out.filter(o => o.tier > state.budget).length, evs = out.filter(o => o.event).length;
    for (const c of pool) {
      if (avoid.has(c.base) || out.some(o => o.base === c.base || overlaps(o, c) || overlaps(c, o))) continue;
      let s = c._s;
      for (const o of out) {
        const dm = Math.abs(o.month - c.month);
        if (dm === 0) s -= n > 4 ? 3 : 5; else if (dm === 1 || dm === 11) s -= 1.2;
        if (o.cc === c.cc) s -= 1.2;
        if (spot(o) === spot(c)) s -= 4;
      }
      if (c.band === 3 && longs >= (state.budget === 3 ? 2 : 1)) s -= 6;
      if (c.tier > state.budget && overs) s -= 5;
      if (c.event && evs >= Math.ceil(n / 2)) s -= 2.5;   // keep room for places, not only events
      for (const v of state.vibes) if (c.v.includes(v) && !covered.has(v)) { s += 1.5; break; }
      if (s > bs) { bs = s; best = c; }
    }
    if (!best || bs < -60) break;
    out.push(best);
  }
  return out;
}
const sortPicks = a => a.sort((x, y) => x.day - y.day);
function generate(fresh) {
  buildCands();
  const prev = new Set((state.picks || []).map(id => (byId(id) || {}).base).filter(Boolean));
  state.seed = (state.seed * 31 + 7) % 1000003 || 1;
  const picks = sortPicks(choose(COUNTS[state.n] || 4, [], new Set(), seeded(state.seed), fresh ? prev : null));
  state.picks = picks.map(c => c.id);
  state.seen = picks.map(c => c.base);
  save(); renderResults(); refreshVideo();
}
function swap(id) {
  const picks = state.picks.map(byId).filter(Boolean), i = picks.findIndex(c => c.id === id);
  if (i < 0) return;
  const fixed = picks.filter((c, j) => j !== i);
  state.seed = (state.seed * 31 + 11) % 1000003 || 1;
  let avoid = new Set([...state.seen, ...picks.map(c => c.base)]);
  let next = choose(fixed.length + 1, fixed, avoid, seeded(state.seed));
  if (next.length <= fixed.length) { state.seen = []; avoid = new Set(picks.map(c => c.base)); next = choose(fixed.length + 1, fixed, avoid, seeded(state.seed)); }
  const added = next[next.length - 1];
  if (!added || next.length <= fixed.length) return;
  state.seen.push(added.base);
  state.picks = sortPicks(next).map(c => c.id);
  save(); renderResults(added.id); refreshVideo();
}

/* ---------- questions ---------- */
function chip(label, small, pressed, onclick) {
  const b = el('button', { type: 'button', className: 'chip' }, [label]);
  if (small) b.append(el('small', { textContent: small }));
  b.setAttribute('aria-pressed', String(pressed)); b.onclick = onclick;
  return b;
}
function renderQuestions() {
  const L = T(), cc = state.home && state.home.cc || 'GB';
  const g = (id, kids) => { const box = $(id); box.textContent = ''; box.append(...kids); };
  g('q-n', Object.keys(COUNTS).map(k => chip(L.n[k], '', state.n === k, () => { state.n = k; save(); renderQuestions(); })));
  const r = budgetRanges(cc);
  g('q-b', [1, 2, 3].map(i => chip(L.b[i - 1], r[i - 1], state.budget === i, () => { state.budget = i; save(); renderQuestions(); })));
  g('q-v', VIBES.map(v => {
    const on = state.vibes.includes(v);
    const b = chip(L.vibes[v], '', on, () => { state.vibes = on ? state.vibes.filter(x => x !== v) : state.vibes.concat(v).slice(-3); save(); renderQuestions(); });
    return b;
  }));
  g('q-w', WHO.map(w => chip(L.who[w], '', state.who === w, () => { state.who = w; save(); renderQuestions(); })));
}

/* home city search (big cities list plus names typed in other languages) */
function searchCities(q) {
  q = fold(q.trim()); if (q.length < 2 || !cities.length) return [];
  if (!cityNorm) cityNorm = cities.map(c => fold(c[0]));
  if (!cityIdx) { cityIdx = new Map(); for (const c of cities) { const k = c[0] + '/' + c[1]; if (!cityIdx.has(k)) cityIdx.set(k, c); } }
  const exact = [], head = [], synE = [], synH = [];
  for (let i = 0; i < cities.length; i++) { const n = cityNorm[i]; if (n === q) exact.push(cities[i]); else if (head.length < 6 && n.startsWith(q)) head.push(cities[i]); }
  TY.synonyms.forEach(s => { const n = fold(s.local); if (n === q || (q.length >= 3 && n.startsWith(q))) { const c = cityIdx.get(s.en + '/' + s.cc); if (c) (n === q ? synE : synH).push([s.local, c[1], c[2], c[3], c[4]]); } });
  exact.sort((a, b) => b[4] - a[4]);
  const out = [], seen = new Set(), key = c => c[1] + (+c[2]).toFixed(2) + (+c[3]).toFixed(2), own = new Set(exact.map(key));
  const add = (c, skipOwn) => { const k = key(c); if (seen.has(k) || (skipOwn && own.has(k))) return; seen.add(k); out.push(c); };
  synE.forEach(c => add(c, true)); exact.forEach(c => add(c)); head.forEach(c => add(c)); synH.forEach(c => add(c));
  return out.slice(0, 6).map(c => ({ name: c[0], cc: c[1], lat: c[2], lon: c[3] }));
}
function homeInput() {
  const input = $('home'), wrap = input.parentNode;
  let list = null, found = [], sel = -1;
  input.value = placeText(state.home);
  const close = () => { if (list) { list.remove(); list = null; } sel = -1; };
  const choosePlace = p => { state.home = p; input.value = placeText(p); close(); save(); $('hint').hidden = true; renderQuestions(); if (state.picks.length) generate(); };
  const show = () => {
    close(); found = searchCities(input.value); if (!found.length) return;
    list = el('div', { className: 'ac-list' }); list.setAttribute('role', 'listbox');
    for (const p of found) {
      const b = el('button', { type: 'button' }, [p.name + ' ', el('small', { textContent: Reel.countryName(p.cc) })]);
      b.setAttribute('role', 'option'); b.onmousedown = e => { e.preventDefault(); choosePlace(p); }; list.append(b);
    }
    wrap.append(list);
  };
  input.addEventListener('input', () => { state.home = null; show(); });
  input.addEventListener('focus', () => { if (!state.home) show(); });
  input.addEventListener('blur', () => setTimeout(close, 150));
  input.addEventListener('keydown', e => {
    if (!list) return; const items = [...list.children];
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; items.forEach((b, j) => b.classList.toggle('on', j === sel)); }
    else if (e.key === 'Enter' && found[Math.max(0, sel)]) { e.preventDefault(); choosePlace(found[Math.max(0, sel)]); }
    else if (e.key === 'Escape') close();
  });
}

/* ---------- results ---------- */
const hoursText = h => { const m = Math.round(h * 60 / 5) * 5; if (m < 60) return '≈ ' + m + ' min'; if (h >= 10) return '≈ ' + Math.round(h) + ' h'; return '≈ ' + Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0'); };
function nightsFor(c) {
  if (!c.event) return c.g.nt + (c.band === 3 ? 2 : 0);
  const span = c.ev.s ? Math.min(4, dayOfYear(c.ev.e) - dayOfYear(c.ev.s) + 1) : 3;
  return span + (c.band >= 3 ? 2 : c.band >= 1 ? 1 : 0);
}
function whenText(c) {
  if (c.event && c.ev.s) return range(c.ev.s, c.ev.e) + (TY.lang === 'es' ? ' de ' : ' ') + YEAR;
  return MAIN().when(monthName(c.month), YEAR);
}
function card(c, fresh) {
  const L = T(), li = el('li', { className: 'card' + (fresh ? ' fresh' : '') });
  const mon = el('div', { className: 'mon', textContent: MAIN().mon[c.month - 1] });
  if (c.event && c.ev.s && c.ev.s.slice(5, 7) === c.ev.e.slice(5, 7)) mon.append(el('small', { textContent: c.ev.s === c.ev.e ? String(D(c.ev.s).getUTCDate()) : D(c.ev.s).getUTCDate() + '–' + D(c.ev.e).getUTCDate() }));
  const body = el('div');
  body.append(el('h3', { className: 'ttl' }, [el('span', { className: 'em', textContent: c.em }), c.title]));
  body.append(el('p', { className: 'where', textContent: c.event ? placeText({ name: c.pname, cc: c.cc }) : Reel.countryName(c.cc) }));
  const when = el('p', { className: 'when' });
  if (c.event && c.ev.s) { when.append(whenText(c), el('span', { className: 'badge', textContent: L.st[c.st] })); if (c.ev.x && SECOND[c.ev.x]) when.append(el('span', { className: 'badge', textContent: L.also(range(SECOND[c.ev.x][0], SECOND[c.ev.x][1])) })); }
  else if (c.event) when.append(L.usually(monthName(c.month, true)), el('span', { className: 'badge t', textContent: L.st.t }));
  else when.append(whenText(c), el('span', { className: 'badge', textContent: L.good }));
  body.append(when);
  const cost = el('span', { className: 'fact', textContent: sym(state.home.cc).repeat(c.tier) });
  cost.title = budgetRanges(state.home.cc)[c.tier - 1];
  if (c.tier > state.budget) { cost.classList.add('over'); cost.textContent += ' · ' + L.over; }
  body.append(el('div', { className: 'facts' }, [el('span', { className: 'fact', textContent: L.kind[c.k] || '' }), el('span', { className: 'fact', textContent: hoursText(c.h) + ' ' + L.by[c.mode] }), el('span', { className: 'fact', textContent: L.nights(nightsFor(c)) }), cost]));
  const hits = state.vibes.filter(v => c.v.includes(v)).map(v => L.vibes[v]);
  if (hits.length) body.append(el('p', { className: 'why', textContent: L.match(listJoin(hits)) }));
  const sw = el('button', { type: 'button', className: 'link' }, [icon('swap'), L.swap]);
  sw.onclick = () => swap(c.id);
  const q = c.event ? c.title + ' ' + YEAR : c.pname + ' ' + Reel.countryName(c.cc);
  const more = el('a', { className: 'link', href: 'https://www.google.com/search?q=' + encodeURIComponent(q), target: '_blank', rel: 'noopener' }, [L.more, icon('ext')]);
  body.append(el('div', { className: 'cardacts' }, [sw, more]));
  li.append(mon, body);
  return li;
}
function renderResults(freshId) {
  const L = T(), picks = state.picks.map(byId).filter(Boolean);
  $('res').hidden = !picks.length && !state.tried;
  if ($('res').hidden) return;
  $('resh').textContent = L.resH(picks.length);
  $('resfrom').textContent = L.from(state.home ? state.home.name : '');
  const sh = $('shuffle'); sh.textContent = ''; sh.append(icon('shuffle'), L.shuffle);
  const ol = $('cards'); ol.textContent = '';
  for (const c of picks) ol.append(card(c, c.id === freshId));
  $('empty').hidden = !!picks.length;
  $('makevideo').hidden = $('editin').hidden = !picks.length;
}

/* ---------- plans video ---------- */
let renderer = null, model = null, tNow = 0, playing = true, last = 0, recording = false, rec = null, chunks = [], loopOn = false, zoom = 0.75, loadingGlobe = null;
const unit = () => { try { const r = JSON.parse(localStorage.getItem(RECAP_KEY) || 'null'); if (r && !r.example && (r.unit === 'km' || r.unit === 'mi')) return r.unit; } catch (e) {} return state.home && (state.home.cc === 'GB' || state.home.cc === 'US') ? 'mi' : 'km'; };
function planData() {
  const L = T(), picks = state.picks.map(byId).filter(Boolean);
  return {
    home: state.home, year: YEAR, unit: unit(),
    trips: picks.map(c => ({
      title: c.title, month: c.month, when: whenText(c), day: c.day, back: c.mode,
      stops: [{ mode: c.mode, place: { name: c.pname, cc: c.cc, lat: c.lat, lon: c.lon }, note: c.em + ' ' + (c.event && c.ev.s ? range(c.ev.s, c.ev.e) : L.kind[c.k] || ''), stopover: false }],
    })),
  };
}
function refreshVideo() {
  if (!renderer || $('videoarea').hidden) return;
  model = PW.words(Reel.build(planData(), { zoom }));
  renderer.setModel(model); tNow = 0; playing = true;
  if (model) renderer.draw(0);
  updateTime();
}
const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function updateTime() {
  const end = model ? model.T_END : 0;
  $('time').textContent = mmss(tNow) + ' / ' + mmss(end);
  if (document.activeElement !== $('scrub')) $('scrub').value = end ? Math.round(tNow / end * 1000) : 0;
  const pb = $('play'), want = playing ? 'pause' : 'play';
  if (pb.dataset.icon !== want) { pb.dataset.icon = want; pb.textContent = ''; pb.append(icon(want)); }
  pb.setAttribute('aria-label', playing ? MAIN().pause : MAIN().play);
  if (recording) $('save').textContent = MAIN().recLeft(mmss(Math.max(0, end - tNow)));
}
function loop(ts) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.1, (ts - last) / 1000 || 0); last = ts;
  if (!renderer || !model || !playing) return;
  tNow += dt;
  if (tNow >= model.T_END) {
    if (recording) { tNow = model.T_END; renderer.draw(tNow); if (rec && rec.state !== 'inactive') setTimeout(() => { try { rec.stop(); } catch (e) {} }, 250); return; }
    if (tNow > model.T_END + 1.2) tNow = 0;
  }
  renderer.draw(Math.min(tNow, model.T_END)); updateTime();
}
function openVideo() {
  $('videoarea').hidden = false;
  $('videoarea').scrollIntoView({ behavior: 'smooth', block: 'start' });
  if (renderer) { refreshVideo(); return; }
  if (loadingGlobe) return;
  const veil = $('veil');
  loadingGlobe = (async () => {
    let hi = false;
    try {
      const gl = document.createElement('canvas').getContext('webgl2'); if (!gl) throw new Error('webgl2');
      hi = gl.getParameter(gl.MAX_TEXTURE_SIZE) >= 8192 && !(navigator.deviceMemory && navigator.deviceMemory < 4);
      const lose = gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
    } catch (e) { veil.textContent = MAIN().webglFail; return; }
    const tex = await fetch('tex.json').then(r => r.ok ? r.json() : null).catch(() => null);
    if (tex && tex.hi === false) hi = false;
    zoom = hi ? 0.75 : 0.5;
    try {
      const fonts = document.fonts ? Promise.all([document.fonts.load('100px Anton'), document.fonts.load('700 30px Inter'), document.fonts.load('500 30px Inter'), document.fonts.load('30px Twemoji Country Flags', '\u{1F1EC}\u{1F1E7}')]).catch(() => null) : null;
      const img = new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('image')); i.src = hi ? 'earth-8k.jpg' : 'earth-4k.jpg'; });
      const [im, countries] = await Promise.all([img, fetch('countries.json').then(r => r.json()).catch(() => ({})), fonts]);
      renderer = new Reel.Renderer($('reel'), im, countries);
    } catch (e) { veil.textContent = MAIN().globeFail; return; }
    veil.hidden = true;
    refreshVideo();
    if (!loopOn) { loopOn = true; requestAnimationFrame(loop); }
    if (window.MediaRecorder && pickType()) $('save').hidden = false;
  })();
}
function pickType() {
  if (!window.MediaRecorder) return null;
  for (const t of ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm']) if (MediaRecorder.isTypeSupported(t)) return t;
  return null;
}
function endRecording() { recording = false; $('save').disabled = false; $('lang').disabled = false; $('save').textContent = MAIN().save; playing = false; updateTime(); }
$('save').onclick = () => {
  if (recording || !model || !renderer) return;
  const type = pickType(), msg = $('savemsg');
  if (!type || !$('reel').captureStream) { msg.textContent = MAIN().noRec; return; }
  try {
    chunks = [];
    rec = new MediaRecorder($('reel').captureStream(30), { mimeType: type, videoBitsPerSecond: 12e6 });
    rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = () => {
      endRecording();
      const name = 'your-travel-year-' + YEAR + '-plans.' + (type.indexOf('mp4') >= 0 ? 'mp4' : 'webm');
      const blob = new Blob(chunks, { type: type.split(';')[0] });
      if (!blob.size) { msg.textContent = MAIN().recEmpty; return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      msg.textContent = MAIN().saved(name) + ' ' + (name.endsWith('.webm') ? MAIN().savedWebm : MAIN().savedMp4);
    };
    recording = true; $('save').disabled = true; $('lang').disabled = true; tNow = 0; playing = true; renderer.draw(0); rec.start(1000);
    msg.textContent = MAIN().recPlaying;
  } catch (e) { endRecording(); msg.textContent = MAIN().noRec2; }
};
document.addEventListener('visibilitychange', () => { if (!recording || !rec) return; try { if (document.hidden && rec.state === 'recording') rec.pause(); else if (!document.hidden && rec.state === 'paused') { last = performance.now(); rec.resume(); } } catch (e) {} });
$('play').onclick = () => { if (recording) return; playing = !playing; if (playing && model && tNow >= model.T_END) tNow = 0; updateTime(); };
$('scrub').oninput = e => { if (recording || !model) return; tNow = model.T_END * e.target.value / 1000; playing = false; renderer.draw(tNow); updateTime(); };

/* hand the plans to the video maker (its own plans list, so the trips video is never touched) */
function sendToMaker(force) {
  const data = planData(), wrote = JSON.stringify(data.trips);
  if (!force) {
    try { const cur = JSON.parse(localStorage.getItem(PLANS_KEY) || 'null'); if (cur && cur.trips && state.wrote && JSON.stringify(cur.trips) !== state.wrote && JSON.stringify(cur.trips) !== wrote) { $('confirm').hidden = false; return; } } catch (e) {}
  }
  try { localStorage.setItem(PLANS_KEY, JSON.stringify(Object.assign({ example: false }, data))); } catch (e) {}
  state.wrote = wrote; save();
  location.href = './?plan';
}

/* ---------- text, theme, language ---------- */
function applyText() {
  const L = T();
  document.title = L.title;
  document.querySelectorAll('[data-pt]').forEach(e => { e.textContent = L[e.dataset.pt]; });
  document.querySelectorAll('[data-pt-ph]').forEach(e => { e.placeholder = L[e.dataset.ptPh]; });
  document.querySelectorAll('[data-pt-aria]').forEach(e => { e.setAttribute('aria-label', L[e.dataset.ptAria]); });
  const s = L.h1, a = s.indexOf('['), b = s.indexOf(']'), h = $('h1');
  h.textContent = ''; h.append(s.slice(0, a), el('span', { className: 'nw', textContent: s.slice(a + 1, b) }), s.slice(b + 1));
}
function setTheme(dark, keep) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const b = $('theme'), label = dark ? MAIN().light : MAIN().dark;
  b.textContent = ''; b.append(icon(dark ? 'sun' : 'moon'), el('span', { className: 'tl', textContent: label }));
  b.setAttribute('aria-label', label); b.title = label;
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = dark ? '#0A1230' : '#FFFFFF';
  if (keep) { try { localStorage.setItem('travel-reel-theme', dark ? 'dark' : 'light'); } catch (e) {} }
}
$('theme').onclick = () => setTheme(document.documentElement.dataset.theme !== 'dark', true);
$('lang').onchange = e => {
  if (recording) { e.target.value = TY.lang; return; }
  TY.setLang(e.target.value, true); Reel.setLang(TY.lang); PW.apply();
  applyText(); setTheme(document.documentElement.dataset.theme === 'dark');
  $('home').value = placeText(state.home);
  $('savemsg').textContent = '';
  renderQuestions(); renderResults(); refreshVideo();
};
$('go').onclick = () => {
  if (!valid(state.home)) { const h = $('hint'); h.textContent = T().needHome; h.hidden = false; $('home').focus(); return; }
  state.tried = true; generate(false);
  $('res').scrollIntoView({ behavior: 'smooth', block: 'start' });
};
$('shuffle').onclick = () => generate(true);
$('makevideo').onclick = openVideo;
$('editin').onclick = () => sendToMaker(false);
$('replace').onclick = () => sendToMaker(true);
$('keep').onclick = () => { location.href = './?plan'; };

applyText(); setTheme(document.documentElement.dataset.theme === 'dark'); renderQuestions(); homeInput();
DATA = window.PLAN_DATA; buildCands(); renderResults();
fetch('cities.json').then(r => r.json()).then(c => { cities = c; cityNorm = cityIdx = null; }).catch(() => {});
}();

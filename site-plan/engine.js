/* Globe travel reel engine: turns a list of trips into a timed animation and draws it.
   window.Reel = { build(data, opts) -> model, Renderer } */
(function () {
'use strict';
const W = 1080, H = 1920, D = 4, VCY = 975;
const PALETTE = [[255, 92, 143], [255, 158, 41], [255, 222, 56], [107, 255, 184], [64, 230, 245], [189, 138, 255], [255, 107, 230], [158, 245, 92]];
const GOLD = [255, 181, 66], WHITE = [247, 250, 255], MUTED = [179, 194, 222], DARK = [8, 11, 23];
const MODES = { fly: { dash: null }, train: { dash: [16, 10] }, drive: { dash: null }, ferry: { dash: [1, 15] } };
/* every word the video draws, per language */
const pick = (n, one, many) => n === 1 ? one : many;
const WORDS = {
  en: { log: 'TRAVEL LOG', mine: (y, n) => 'MY ' + y + ' IN ' + n + pick(n, ' TRIP', ' TRIPS'), was: y => 'THAT WAS ' + y,
    sum: (n, c) => n + pick(n, ' TRIP, ', ' TRIPS, ') + c + pick(c, ' COUNTRY', ' COUNTRIES'), of: (k, n) => 'TRIP ' + k + ' OF ' + n,
    start: h => 'Every trip, starting from ' + h, base: h => '·  home base ' + h, total: 'TRIP TOTAL', stats: ['TRIPS', 'COUNTRIES'],
    mi: ['miles', 'MILES'], stops: n => n + pick(n, ' stop', ' stops'), ctr: n => n + ' countries', newc: n => 'NEW COUNTRY  ·  NO. ' + n,
    over: 'STOPOVER', modes: { fly: 'FLIGHT', train: 'TRAIN', drive: 'DRIVE', ferry: 'FERRY' }, months: 'JFMAMJJASOND' },
  es: { log: 'DIARIO DE VIAJE', mine: (y, n) => 'MI ' + y + ' EN ' + n + pick(n, ' VIAJE', ' VIAJES'), was: y => 'ASÍ FUE ' + y,
    sum: (n, c) => n + pick(n, ' VIAJE, ', ' VIAJES, ') + c + pick(c, ' PAÍS', ' PAÍSES'), of: (k, n) => 'VIAJE ' + k + ' DE ' + n,
    start: h => 'Todos los viajes, desde ' + h, base: h => '·  desde ' + h, total: 'EN TOTAL', stats: ['VIAJES', 'PAÍSES'],
    mi: ['millas', 'MILLAS'], stops: n => n + pick(n, ' parada', ' paradas'), ctr: n => n + ' países', newc: n => 'NUEVO PAÍS  ·  N.º ' + n,
    over: 'ESCALA', modes: { fly: 'VUELO', train: 'TREN', drive: 'AUTO', ferry: 'FERRY' }, months: 'EFMAMJJASOND' },
  fr: { log: 'CARNET DE VOYAGE', mine: (y, n) => 'MON ' + y + ' EN ' + n + pick(n, ' VOYAGE', ' VOYAGES'), was: y => 'C’ÉTAIT ' + y,
    sum: (n, c) => n + pick(n, ' VOYAGE, ', ' VOYAGES, ') + c + ' PAYS', of: (k, n) => 'VOYAGE ' + k + ' SUR ' + n,
    start: h => 'Tous les voyages, au départ de ' + h, base: h => '·  au départ de ' + h, total: 'AU TOTAL', stats: ['VOYAGES', 'PAYS'],
    mi: ['miles', 'MILES'], stops: n => n + pick(n, ' étape', ' étapes'), ctr: n => n + ' pays', newc: n => 'NOUVEAU PAYS  ·  N° ' + n,
    over: 'ESCALE', modes: { fly: 'AVION', train: 'TRAIN', drive: 'VOITURE', ferry: 'FERRY' }, months: 'JFMAMJJASOND' },
  de: { log: 'REISETAGEBUCH', mine: (y, n) => 'MEIN ' + y + ' IN ' + n + pick(n, ' REISE', ' REISEN'), was: y => 'DAS WAR ' + y,
    sum: (n, c) => n + pick(n, ' REISE, ', ' REISEN, ') + c + pick(c, ' LAND', ' LÄNDER'), of: (k, n) => 'REISE ' + k + ' VON ' + n,
    start: h => 'Alle Reisen, ab ' + h, base: h => '·  ab ' + h, total: 'INSGESAMT', stats: ['REISEN', 'LÄNDER'],
    mi: ['Meilen', 'MEILEN'], stops: n => n + pick(n, ' Station', ' Stationen'), ctr: n => n + ' Länder', newc: n => 'NEUES LAND  ·  NR. ' + n,
    over: 'ZWISCHENSTOPP', modes: { fly: 'FLUG', train: 'ZUG', drive: 'AUTO', ferry: 'FÄHRE' }, months: 'JFMAMJJASOND' },
};
let LANG = 'en';
const NBSP = String.fromCharCode(160);
function setLang(l) { LANG = WORDS[l] ? l : 'en'; regionNames = null; }
const F = {
  title: s => s.toFixed(1) + 'px Anton, Impact, Arial Narrow, sans-serif',
  bold: s => '700 ' + s.toFixed(1) + 'px Inter, system-ui, sans-serif',
  med: s => '500 ' + s.toFixed(1) + 'px Inter, system-ui, sans-serif',
  emoji: s => s.toFixed(1) + 'px Twemoji Country Flags, Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif',
};
const rgba = (c, a) => 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + Math.max(0, Math.min(1, a)).toFixed(3) + ')';
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const smooth = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const easeOut = u => { u = clamp(u); return 1 - Math.pow(1 - u, 3); };
const ease = u => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const rad = d => d * Math.PI / 180;
const unit = (lat, lon) => { const la = rad(lat), lo = rad(lon); return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)]; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const latlon = v => [Math.asin(clamp(v[1], -1, 1)) * 180 / Math.PI, Math.atan2(v[0], v[2]) * 180 / Math.PI];
function slerp(a, b, u) {
  const th = Math.acos(clamp(dot(a, b), -1, 1));
  if (th < 1e-9) return a.slice();
  const s = Math.sin(th), k1 = Math.sin((1 - u) * th) / s, k2 = Math.sin(u * th) / s;
  return [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2];
}
const q4 = x => Math.round(x * 4) / 4;
/* whole numbers with the language's thousands mark (Spanish leaves four-digit numbers ungrouped) */
function fmt(n) {
  const s = String(Math.round(Math.abs(n))), sign = n < 0 ? '-' : '';
  if (LANG === 'es' && s.length <= 4) return sign + s;
  const mark = LANG === 'en' ? ',' : LANG === 'fr' ? NBSP : '.';
  let out = '';
  for (let i = 0; i < s.length; i++) { if (i && (s.length - i) % 3 === 0) out += mark; out += s[i]; }
  return sign + out;
}
const MONTH_DAYS = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334, 365];
function flagOf(cc) {
  if (!cc || cc.length !== 2) return '';
  return String.fromCodePoint(...[...cc.toUpperCase()].map(c => 0x1F1E6 + c.charCodeAt(0) - 65));
}
let regionNames = null;
function countryName(cc) {
  try { regionNames = regionNames || new Intl.DisplayNames([LANG], { type: 'region' }); return regionNames.of(cc) || cc; } catch (e) { return cc; }
}


/* ---------------------------------------------------------------- distances
   Flights: shortest path on the WGS84 ellipsoid (Vincenty), the figure airline miles use.
   Ground legs: that distance times a typical detour factor, since roads, rails and ferry
   routes wind; intercity roads in Europe run about a quarter longer than the straight line.
   A distance the traveller typed for a leg always wins. */
const DETOUR = { fly: 1, drive: 1.24, train: 1.3, ferry: 1.1 };
function geoKm(lat1, lon1, lat2, lon2) {
  const R = Math.PI / 180, a = 6378.137, f = 1 / 298.257223563, b = a * (1 - f);
  const L = (lon2 - lon1) * R, U1 = Math.atan((1 - f) * Math.tan(lat1 * R)), U2 = Math.atan((1 - f) * Math.tan(lat2 * R));
  const sU1 = Math.sin(U1), cU1 = Math.cos(U1), sU2 = Math.sin(U2), cU2 = Math.cos(U2);
  let lam = L, it = 0, sS = 0, cS = 0, sig = 0, ca2 = 0, c2m = 0;
  for (; it < 200; it++) {
    const sl = Math.sin(lam), cl = Math.cos(lam);
    sS = Math.sqrt((cU2 * sl) * (cU2 * sl) + (cU1 * sU2 - sU1 * cU2 * cl) * (cU1 * sU2 - sU1 * cU2 * cl));
    if (sS === 0) return 0;
    cS = sU1 * sU2 + cU1 * cU2 * cl; sig = Math.atan2(sS, cS);
    const sa = cU1 * cU2 * sl / sS; ca2 = 1 - sa * sa;
    c2m = ca2 ? cS - 2 * sU1 * sU2 / ca2 : 0;
    const C = f / 16 * ca2 * (4 + f * (4 - 3 * ca2)), prev = lam;
    lam = L + (1 - C) * f * sa * (sig + C * sS * (c2m + C * cS * (-1 + 2 * c2m * c2m)));
    if (Math.abs(lam - prev) < 1e-12) break;
  }
  if (it >= 200) { // nearly antipodal: fall back to the mean-sphere distance
    const p1 = lat1 * R, p2 = lat2 * R, h = Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(L / 2) ** 2;
    return 2 * 6371.0088 * Math.asin(Math.min(1, Math.sqrt(h)));
  }
  const u2 = ca2 * (a * a - b * b) / (b * b);
  const A = 1 + u2 / 16384 * (4096 + u2 * (-768 + u2 * (320 - 175 * u2)));
  const B = u2 / 1024 * (256 + u2 * (-128 + u2 * (74 - 47 * u2)));
  const dS = B * sS * (c2m + B / 4 * (cS * (-1 + 2 * c2m * c2m) - B / 6 * c2m * (-3 + 4 * sS * sS) * (-3 + 4 * c2m * c2m)));
  return b * A * (sig - dS);
}
const legKm = (p, q, mode) => geoKm(+p.lat, +p.lon, +q.lat, +q.lon) * (DETOUR[mode] || 1);

/* ---------------------------------------------------------------- model */
function build(data, opts) {
  opts = opts || {};
  const Z = opts.zoom || 0.75;
  const km = data.unit === 'km', w = WORDS[LANG];
  const perKm = km ? 1 : 1 / 1.609344;
  const places = new Map();
  const P = pl => {
    const id = pl.name + '|' + (+pl.lat).toFixed(2) + '|' + (+pl.lon).toFixed(2);
    if (!places.has(id)) places.set(id, { id, name: pl.name, cc: (pl.cc || '').toUpperCase(), lat: +pl.lat, lon: +pl.lon, v: unit(+pl.lat, +pl.lon) });
    return places.get(id);
  };
  const valid = pl => pl && pl.name && isFinite(+pl.lat) && isFinite(+pl.lon);
  if (!valid(data.home)) return null;
  const home = P(data.home);
  const trips = [];
  for (const tr of data.trips || []) {
    const legs = [], notes = new Map();
    let from = home;
    for (const s of tr.stops || []) {
      if (!valid(s.place)) continue;
      const to = P(s.place);
      if (to.id === from.id) continue;
      legs.push({ mode: MODES[s.mode] ? s.mode : 'fly', a: from, b: to, km: +s.km > 0 ? +s.km : 0 });
      if (s.note || s.stopover) notes.set(to.id, { text: (s.note || '').trim(), stopover: !!s.stopover });
      from = to;
    }
    if (tr.back && MODES[tr.back] && from.id !== home.id) legs.push({ mode: tr.back, a: from, b: home, km: +tr.backKm > 0 ? +tr.backKm : 0 });
    if (legs.length) trips.push({ title: (tr.title || 'TRIP').toLocaleUpperCase(LANG), date: (tr.when || '').toLocaleUpperCase(LANG), day: clamp(tr.day || 180, 1, 365), legs, notes });
  }
  if (!trips.length) return null;

  // geometry + natural pace of every leg
  const LEGS = [];
  trips.forEach((trip, ti) => {
    trip.legs.forEach(l => {
      const A = l.a.v, B = l.b.v;
      const th = Math.max(1e-5, Math.acos(clamp(dot(A, B), -1, 1)));
      const fly = l.mode === 'fly';
      const n = fly ? 48 : 16;
      const ground = [], arc = [];
      let ctrl = null, lift = 0;
      if (fly) {
        const nrm = norm(cross(A, B)), mid0 = slerp(A, B, 0.5);
        const mid = norm([mid0[0] + nrm[0] * 0.11 * th, mid0[1] + nrm[1] * 0.11 * th, mid0[2] + nrm[2] * 0.11 * th]);
        ctrl = [2 * mid[0] - (A[0] + B[0]) / 2, 2 * mid[1] - (A[1] + B[1]) / 2, 2 * mid[2] - (A[2] + B[2]) / 2];
        lift = clamp(0.40 * th, 0.012, 0.24);
      }
      for (let i = 0; i <= n; i++) {
        const s = i / n;
        let g;
        if (fly) {
          const k0 = (1 - s) * (1 - s), k1 = 2 * s * (1 - s), k2 = s * s;
          g = norm([k0 * A[0] + k1 * ctrl[0] + k2 * B[0], k0 * A[1] + k1 * ctrl[1] + k2 * B[1], k0 * A[2] + k1 * ctrl[2] + k2 * B[2]]);
        } else g = norm(slerp(A, B, s));
        ground.push(g);
        const h = fly ? 1 + lift * Math.sin(Math.PI * s) : 1.0006;
        arc.push([g[0] * h, g[1] * h, g[2] * h]);
      }
      const cum = [0];
      for (let i = 1; i <= n; i++) cum.push(cum[i - 1] + Math.acos(clamp(dot(ground[i], ground[i - 1]), -1, 1)));
      const dur = fly ? clamp(q4(0.5 + th * 1.5), 0.75, 1.5) : clamp(q4(0.4 + th * 10), 0.5, 0.75);
      const rArr = (fly ? 2600 : clamp(100 / th, 3200, 5400)) * Z;
      LEGS.push({ trip: ti, mode: l.mode, a: l.a, b: l.b, th, n, ground, arc, cum, dur, dist: (l.km || legKm(l.a, l.b, l.mode)) * perKm, rArr, rMid: clamp(520 / th, 520, rArr), col: PALETTE[LEGS.length % PALETTE.length] });
    });
  });

  // timing: 0.25 s grid (120 bpm) when it fits in a minute, otherwise everything speeds up evenly
  const INTRO = 2.5, TRIP_INTRO = 0.5, TRIP_END = 0.5, OUTRO = 3.75, LIMIT = 59.5;
  let dwell = 0.25, speed = 1;
  const fixed = INTRO + OUTRO + trips.length * (TRIP_INTRO + TRIP_END);
  const variable = LEGS.reduce((s, L) => s + L.dur + dwell, 0);
  if (fixed + variable > LIMIT) speed = clamp((LIMIT - fixed) / variable, 0.45, 1);
  const snap = speed === 1;
  dwell *= speed;
  const TRIP_START = [], TRIP_LAST = [];
  let t = INTRO, dist = 0, gi = 0;
  trips.forEach((trip, ti) => {
    TRIP_START.push(t); t += TRIP_INTRO;
    for (let j = 0; j < trip.legs.length; j++, gi++) {
      const L = LEGS[gi];
      L.t0 = t; L.t1 = t + L.dur * speed; L.distBefore = dist; dist += L.dist;
      t = L.t1 + dwell;
    }
    TRIP_LAST.push(t - dwell);
    t += TRIP_END;
    if (snap) t = Math.ceil(t * 4 - 1e-9) / 4;
  });
  const T_OUT = t, T_END = T_OUT + OUTRO;

  const homeCC = home.cc;
  const countryT = new Map(), countryCol = new Map(), cityT = new Map([[home.id, -10]]);
  const tripCity = trips.map(() => new Map());
  for (const L of LEGS) {
    if (!cityT.has(L.b.id)) cityT.set(L.b.id, L.t1);
    if (!tripCity[L.trip].has(L.b.id)) tripCity[L.trip].set(L.b.id, { t: L.t1, col: L.col });
    const note = trips[L.trip].notes.get(L.b.id);
    const cc = L.b.cc;
    if (cc && cc !== homeCC && !(note && note.stopover) && !countryT.has(cc)) { countryT.set(cc, L.t1); countryCol.set(cc, L.col); }
  }
  const stamps = [...countryT.entries()].sort((a, b) => a[1] - b[1]).map(([cc, tt], i) => ({ t: tt, cc, num: i + 1, col: countryCol.get(cc), name: countryName(cc).toLocaleUpperCase(LANG) }));
  const tripLegs = trips.map((_, i) => LEGS.filter(L => L.trip === i));
  const word = km ? 'km' : w.mi[0];
  const recap = trips.map((trip, i) => {
    const stops = new Set(), ctr = new Set();
    for (const L of tripLegs[i]) {
      const note = trip.notes.get(L.b.id);
      if (L.b.id === home.id || (note && note.stopover)) continue;
      stops.add(L.b.id);
      if (L.b.cc && L.b.cc !== homeCC) ctr.add(L.b.cc);
    }
    const parts = [w.stops(stops.size)];
    if (ctr.size > 1) parts.push(w.ctr(ctr.size));
    parts.push(fmt(tripLegs[i].reduce((s, L) => s + L.dist, 0)) + ' ' + word);
    return parts.join('  ·  ');
  });
  // wide shot looks at the middle of everything visited
  let cen = [0, 0, 0];
  for (const p of places.values()) { cen[0] += p.v[0]; cen[1] += p.v[1]; cen[2] += p.v[2]; }
  let wide = Math.hypot(cen[0], cen[1], cen[2]) > 0.15 * places.size ? norm(cen) : home.v;
  const wl = latlon(wide); wide = unit(clamp(wl[0], -50, 50), wl[1]);
  // end card labels: home plus the far-flung stops that are not on top of each other
  const stayed = new Set();
  for (const L of LEGS) { const nt = trips[L.trip].notes.get(L.b.id); if (!(nt && nt.stopover)) stayed.add(L.b.id); }
  const far = [...places.values()].filter(p => p.id !== home.id && stayed.has(p.id)).sort((a, b) => dot(a.v, home.v) - dot(b.v, home.v));
  const outroLabels = [];
  for (const p of far) {
    if (outroLabels.length >= 4) break;
    if (outroLabels.every(q => dot(q.v, p.v) < Math.cos(rad(13)))) outroLabels.push(p);
  }
  return {
    home, trips, LEGS, tripLegs, TRIP_START, TRIP_LAST, T_OUT, T_END, total: dist, countryT, countryCol, cityT, tripCity,
    stamps, recap, wide, outroLabels: outroLabels.map(p => p.id), places, word, unitShort: km ? 'km' : 'mi', unitCaps: km ? 'KM' : w.mi[1], w,
    year: data.year || new Date().getFullYear(), homeCC, speed, rHome: 2600 * Z,
  };
}

function legPoint(L, arr, p) {
  const target = L.cum[L.n] * clamp(p);
  let i = 0;
  while (i < L.n - 1 && L.cum[i + 1] <= target) i++;
  const seg = L.cum[i + 1] - L.cum[i];
  const u = seg > 0 ? (target - L.cum[i]) / seg : 0;
  const a = arr[i], b = arr[i + 1];
  return { v: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], i, u };
}
function currentLeg(M, t) {
  let cur = null;
  for (const L of M.LEGS) { if (t >= L.t0) cur = L; else break; }
  return cur;
}
function cameraTarget(M, t) {
  if (t < 0.9) return { v: M.wide, R: 540 };
  if (t >= M.T_OUT) {
    const wl = latlon(M.wide);
    return { v: unit(wl[0], wl[1] + 7 * (t - M.T_OUT) / (M.T_END - M.T_OUT)), R: 520 };
  }
  const L = currentLeg(M, t);
  if (!L) return { v: M.home.v, R: M.rHome };
  const pr = (t - L.t0) / (L.t1 - L.t0);
  if (pr >= 1) return { v: L.b.v, R: L.rArr };
  const p = ease(pr);
  return { v: norm(legPoint(L, L.ground, Math.min(1, p + 0.10)).v), R: Math.exp(Math.log(L.rArr) + (Math.log(L.rMid) - Math.log(L.rArr)) * Math.sin(Math.PI * p)) };
}
function yearFrac(M, t) {
  let f = 0;
  for (let i = 0; i < M.trips.length; i++) {
    if (t < M.TRIP_START[i]) break;
    f = f + (M.trips[i].day / 365 - f) * ease((t - M.TRIP_START[i]) / 0.6);
  }
  return f;
}

class Cam {
  constructor(T, R) {
    this.R = R;
    const beta = rad(26) * smooth((R - 600) / 1200) + rad(8) * smooth((R - 2400) / 2600);
    const ll = latlon(T);
    const c = unit(clamp(ll[0] - beta * 180 / Math.PI, -85, 85), ll[1]);
    const right = norm(cross([0, 1, 0], c)), up = cross(c, right);
    this.right = right; this.up = up; this.c = c;
    this.f = R * Math.sqrt(D * D - 1);
    this.cx = W / 2;
    this.cy = VCY + this.f * Math.sin(beta) / (D - Math.cos(beta));
  }
  pt(v) {
    const X = dot(v, this.right), Y = dot(v, this.up), Zc = dot(v, this.c);
    const k = this.f / (D - Zc);
    const dz = Zc - D, a = X * X + Y * Y + dz * dz, b = 2 * D * dz, disc = b * b - 4 * a * (D * D - 1);
    let vis = true;
    if (disc > 0) { const s1 = (-b - Math.sqrt(disc)) / (2 * a); if (s1 > 0 && s1 < 0.9995) vis = false; }
    return [this.cx + X * k, this.cy - Y * k, vis];
  }
}

/* ---------------------------------------------------------------- WebGL globe */
const VS = '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS = '#version 300 es\n' + 'precision highp float; uniform sampler2D uTex; uniform vec2 uC; uniform float uR, uH; uniform mat3 uM; out vec4 o; const float D = 4.0, PI = 3.14159265358979; void main(){ vec2 p = vec2(gl_FragCoord.x, uH - gl_FragCoord.y); vec3 bg = mix(vec3(0.012,0.016,0.035), vec3(0.025,0.035,0.075), p.y/uH); float hs = fract(sin(dot(floor(p/2.5), vec2(12.9898,78.233)))*43758.5453); if (hs > 0.9990) bg += vec3(0.8,0.86,1.0)*(hs-0.9990)*700.0; vec2 d = p - uC; float rr = length(d); float glowW = uR*0.07 + 6.0; if (rr > uR + 0.5) { float e = (rr - uR)/glowW; if (e < 4.0) bg += vec3(0.37,0.65,1.0)*0.62*exp(-e*1.5); o = vec4(bg,1.0); return; } float f = uR*sqrt(D*D-1.0); float x = d.x/f, y = -d.y/f, a = x*x+y*y+1.0; float disc = max(0.0, D*D - a*(D*D-1.0)); float t = (D - sqrt(disc))/a; vec3 s = vec3(t*x, t*y, D - t); vec3 e3 = uM*s; float lat = asin(clamp(e3.y,-1.0,1.0)), lon = atan(e3.x, e3.z); vec2 uv = vec2(lon/(2.0*PI)+0.5, 0.5 - lat/PI); vec2 uvb = vec2(fract(uv.x+0.5)-0.5, uv.y); vec2 dx = abs(dFdx(uv.x)) < abs(dFdx(uvb.x)) ? dFdx(uv) : dFdx(uvb); vec2 dy = abs(dFdy(uv.x)) < abs(dFdy(uvb.x)) ? dFdy(uv) : dFdy(uvb); vec3 col = textureGrad(uTex, uv, dx*0.8, dy*0.8).rgb; float ndl = max(0.0, dot(s, vec3(-0.42,0.50,0.757))); float shade = 0.60 + 0.46*ndl; vec3 vdir = normalize(vec3(-s.x, -s.y, D - s.z)); float rim = pow(1.0 - max(0.0, dot(s, vdir)), 3.0); col = col*shade*(1.0-0.55*rim) + vec3(0.43,0.69,1.0)*rim; o = vec4(mix(bg, min(col, vec3(1.0)), clamp(uR + 0.5 - rr, 0.0, 1.0)), 1.0); }';

class Globe {
  constructor(image) {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const gl = c.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('webgl2');
    this.canvas = c; this.gl = gl;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr); this.pr = pr;
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    this.u = { C: gl.getUniformLocation(pr, 'uC'), R: gl.getUniformLocation(pr, 'uR'), H: gl.getUniformLocation(pr, 'uH'), M: gl.getUniformLocation(pr, 'uM'), T: gl.getUniformLocation(pr, 'uTex') };
    this.tex = gl.createTexture();
    this.setImage(image);
    gl.viewport(0, 0, W, H);
  }
  setImage(image) {
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const ext = gl.getExtension('EXT_texture_filter_anisotropic');
    if (ext) gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  }
  draw(cam) {
    const gl = this.gl, u = this.u;
    gl.uniform2f(u.C, cam.cx, cam.cy); gl.uniform1f(u.R, cam.R); gl.uniform1f(u.H, H); gl.uniform1i(u.T, 0);
    gl.uniformMatrix3fv(u.M, false, new Float32Array([...cam.right, ...cam.up, ...cam.c]));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}

/* ---------------------------------------------------------------- 2D drawing helpers */
function text(ctx, s, x, y, font, size, col, alpha, o) {
  o = o || {};
  if (alpha === undefined) alpha = 1;
  if (alpha <= 0.004 || !s) return 0;
  ctx.font = font(size);
  const chars = o.track ? [...s] : null;
  const width = () => chars ? chars.reduce((w, ch) => w + ctx.measureText(ch).width + o.track, 0) - o.track : ctx.measureText(s).width;
  let w = width();
  if (o.maxW && w > o.maxW) { size *= o.maxW / w; ctx.font = font(size); w = width(); }
  if (o.anchor === 'c') x -= w / 2; else if (o.anchor === 'r') x -= w;
  const run = fn => {
    if (chars) { let xx = x; for (const ch of chars) { fn(ch, xx); xx += ctx.measureText(ch).width + o.track; } } else fn(s, x);
  };
  if (o.halo) { ctx.lineJoin = 'round'; ctx.lineWidth = o.halo; ctx.strokeStyle = rgba(DARK, 0.85 * alpha); run((c, xx) => ctx.strokeText(c, xx, y)); }
  ctx.fillStyle = rgba(col, alpha); run((c, xx) => ctx.fillText(c, xx, y));
  return w;
}
function rounded(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function poly(ctx, pts) { ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); }
function glow(ctx, x, y, r, col, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
}
const PLANE = [[17, 0], [12, -3.2], [3, -3.2], [-5, -15], [-9, -15], [-4.5, -3.2], [-11, -3], [-14.5, -8], [-17, -8], [-15, 0], [-17, 8], [-14.5, 8], [-11, 3], [-4.5, 3.2], [-9, 15], [-5, 15], [3, 3.2], [12, 3.2]];
function drawPlane(ctx, x, y, ang, col, sc, shadow) {
  if (shadow) {
    ctx.save(); ctx.translate(shadow[0], shadow[1]); ctx.rotate(ang); ctx.scale(sc * 0.8, sc * 0.8);
    ctx.beginPath(); poly(ctx, PLANE); ctx.fillStyle = 'rgba(0,0,8,0.32)'; ctx.fill(); ctx.restore();
  }
  glow(ctx, x, y, 34 * sc, col, 0.6);
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(sc, sc);
  ctx.beginPath(); poly(ctx, PLANE);
  ctx.lineJoin = 'round'; ctx.lineWidth = 2.6; ctx.strokeStyle = rgba(DARK, 0.9); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
}
function drawVehicle(ctx, x, y, mode, col, flip, t, sc) {
  glow(ctx, x, y, 64 * sc, col, 0.55);
  const bob = mode !== 'ferry' ? Math.sin(t * 16) * 1.8 : 0, rock = mode === 'ferry' ? Math.sin(t * 5) * 0.09 : 0, r = 30 * sc;
  ctx.fillStyle = 'rgba(0,0,8,0.35)'; ctx.beginPath(); ctx.arc(x + 3, y + 5, r, 0, 7); ctx.fill();
  ctx.fillStyle = rgba(col, 1); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
  const dark = 'rgb(10,15,31)', c = rgba(col, 1);
  ctx.save(); ctx.translate(x, y + bob); ctx.rotate(rock); const k = 1.65 * sc; ctx.scale(flip ? -k : k, k);
  if (mode === 'drive') {
    ctx.translate(0, -0.5);
    ctx.beginPath(); poly(ctx, [[-11.5, 5], [-11.5, 0.5], [-7.5, -1], [-4.5, -6.2], [4, -6.2], [8, -1], [11.5, 0.3], [11.5, 5]]); ctx.fillStyle = dark; ctx.fill();
    ctx.beginPath(); poly(ctx, [[-3.6, -4.7], [-5.6, -1.2], [-0.7, -1.2], [-0.7, -4.7]]); poly(ctx, [[0.7, -4.7], [0.7, -1.2], [6.0, -1.2], [3.4, -4.7]]); ctx.fillStyle = c; ctx.fill();
    for (const wx of [-6.2, 6.2]) {
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(wx, 5, 3.9, 0, 7); ctx.fill();
      ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(wx, 5, 2.9, 0, 7); ctx.fill();
    }
  } else if (mode === 'ferry') {
    ctx.translate(0, 0.5);
    ctx.beginPath(); poly(ctx, [[-12.5, 1], [12.5, 1], [9, 6.5], [-10, 6.5]]); ctx.rect(-7.5, -3.6, 13, 4.6); ctx.rect(-2.5, -8.2, 4.2, 4.6); ctx.fillStyle = dark; ctx.fill();
    ctx.beginPath(); for (const wx of [-5.6, -1.9, 1.8]) ctx.rect(wx, -2.4, 2.2, 2.0); ctx.fillStyle = c; ctx.fill();
  } else {
    ctx.translate(0, -0.5);
    ctx.beginPath(); poly(ctx, [[-12, 5], [-12, -5.6], [4, -5.6], [11.5, 0.6], [11.5, 5]]); ctx.fillStyle = dark; ctx.fill();
    ctx.beginPath(); ctx.rect(-9.6, -3.6, 3.6, 3.2); ctx.rect(-4.6, -3.6, 3.6, 3.2); poly(ctx, [[0.6, -3.6], [3.6, -3.6], [7.4, -0.4], [0.6, -0.4]]); ctx.fillStyle = c; ctx.fill();
    ctx.fillStyle = dark; for (const wx of [-8, -2.5, 6]) { ctx.beginPath(); ctx.arc(wx, 6.3, 2.2, 0, 7); ctx.fill(); }
  }
  ctx.restore();
}
function drawPin(ctx, x, y, drop, alpha) {
  if (alpha <= 0) return;
  const yy = y - drop;
  ctx.fillStyle = 'rgba(0,0,0,' + (0.35 * alpha * clamp(1 - drop / 200)).toFixed(3) + ')';
  ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.4); ctx.beginPath(); ctx.arc(0, 0, 13, 0, 7); ctx.restore(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x, yy);
  ctx.bezierCurveTo(x - 6, yy - 14, x - 19, yy - 24, x - 19, yy - 38);
  ctx.arc(x, yy - 38, 19, Math.PI, 0);
  ctx.bezierCurveTo(x + 19, yy - 24, x + 6, yy - 14, x, yy); ctx.closePath();
  ctx.fillStyle = 'rgba(245,64,77,' + alpha + ')'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,' + 0.95 * alpha + ')'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,' + alpha + ')'; ctx.beginPath(); ctx.arc(x, yy - 38, 7, 0, 7); ctx.fill();
}

/* ---------------------------------------------------------------- renderer */
class Renderer {
  constructor(canvas, image, countries) {
    this.canvas = canvas; canvas.width = W; canvas.height = H;
    this.ctx = canvas.getContext('2d');
    this.globe = new Globe(image);
    this.countries = countries || {};
    this.rings = new Map();
    this.M = null; this.reset();
  }
  setModel(M) { this.M = M; this.rings.clear(); this.reset(); }
  reset() {
    this.st = { t: 0, c1: null, c2: null, r1: Math.log(500), r2: Math.log(500), alpha: new Map(), side: new Map(), col: new Map(), last: -1 };
    if (this.M) { this.st.c1 = this.M.wide.slice(); this.st.c2 = this.M.wide.slice(); }
  }
  advance(t) {
    const M = this.M;
    if (t < this.st.t - 1e-6) this.reset();
    const st = this.st, dt = 1 / 60, k = 1 - Math.exp(-dt / 0.13);
    while (st.t < t - 1e-9) {
      st.t += dt;
      const g = cameraTarget(M, st.t);
      st.c1 = norm([st.c1[0] + (g.v[0] - st.c1[0]) * k, st.c1[1] + (g.v[1] - st.c1[1]) * k, st.c1[2] + (g.v[2] - st.c1[2]) * k]);
      st.c2 = norm([st.c2[0] + (st.c1[0] - st.c2[0]) * k, st.c2[1] + (st.c1[1] - st.c2[1]) * k, st.c2[2] + (st.c1[2] - st.c2[2]) * k]);
      st.r1 += (Math.log(g.R) - st.r1) * k; st.r2 += (st.r1 - st.r2) * k;
    }
    let R = Math.exp(st.r2);
    for (const L of M.LEGS) { const d = t - L.t1; if (d >= 0 && d < 0.4) R *= 1 + 0.045 * Math.pow(Math.sin(Math.PI * d / 0.4), 2); }
    return new Cam(st.c2, R);
  }
  ringsOf(cc) {
    if (!this.rings.has(cc)) {
      const src = this.countries[cc] || [];
      this.rings.set(cc, src.map(r => { const out = []; for (let i = 0; i < r.length; i += 2) out.push(unit(r[i + 1], r[i])); return out; }));
    }
    return this.rings.get(cc);
  }
  route(cam, L, p, alpha, gl_) {
    const ctx = this.ctx, col = L.col;
    const hp = legPoint(L, L.arc, p), i = hp.i, u = hp.u;
    const pa = L.arc.map(v => cam.pt(v)), pg = L.mode === 'fly' ? L.ground.map(v => cam.pt(v)) : null;
    const tip = [pa[i][0] + (pa[i + 1][0] - pa[i][0]) * u, pa[i][1] + (pa[i + 1][1] - pa[i][1]) * u];
    const gtip = pg ? [pg[i][0] + (pg[i + 1][0] - pg[i][0]) * u, pg[i][1] + (pg[i + 1][1] - pg[i][1]) * u] : tip;
    const d = [pa[i + 1][0] - pa[i][0], pa[i + 1][1] - pa[i][1]];
    if (alpha <= 0.004) return { tip, gtip, d };
    const path = (pts, end) => {
      ctx.beginPath(); let pen = false, any = false;
      for (let j = 0; j <= i; j++) {
        if (pts[j][2]) { if (pen) ctx.lineTo(pts[j][0], pts[j][1]); else { ctx.moveTo(pts[j][0], pts[j][1]); pen = true; } any = true; } else pen = false;
      }
      if (pen) ctx.lineTo(end[0], end[1]);
      return any;
    };
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash([]);
    if (L.mode === 'fly') {
      if (path(pg, gtip)) { ctx.strokeStyle = 'rgba(0,0,8,' + (0.30 * alpha).toFixed(3) + ')'; ctx.lineWidth = 2.6; ctx.stroke(); }
      if (path(pa, tip)) {
        ctx.strokeStyle = 'rgba(0,0,8,' + (0.30 * alpha).toFixed(3) + ')'; ctx.lineWidth = 7.5 + 2 * gl_; ctx.stroke();
        if (gl_ > 0) { ctx.strokeStyle = rgba(col, 0.16 * gl_ * alpha); ctx.lineWidth = 18; ctx.stroke(); }
        ctx.strokeStyle = rgba(col, alpha); ctx.lineWidth = 4.0 + 2.2 * gl_; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.55 * alpha * (0.4 + 0.6 * gl_)).toFixed(3) + ')'; ctx.lineWidth = 1.6; ctx.stroke();
      }
    } else if (path(pa, tip)) {
      ctx.strokeStyle = 'rgba(0,0,8,' + (0.42 * alpha).toFixed(3) + ')'; ctx.lineWidth = 9.5 + 2 * gl_; ctx.stroke();
      if (gl_ > 0) { ctx.strokeStyle = rgba(col, 0.16 * gl_ * alpha); ctx.lineWidth = 20; ctx.stroke(); }
      const dash = MODES[L.mode].dash;
      if (dash) ctx.setLineDash(dash);
      ctx.strokeStyle = rgba(col, alpha); ctx.lineWidth = 4.5 + 2.0 * gl_ + (L.mode === 'ferry' ? 1.5 : 0); ctx.stroke();
      ctx.setLineDash([]);
    }
    return { tip, gtip, d };
  }
  layout(cam, t, k) {
    const M = this.M, st = this.st, ctx = this.ctx, n = M.trips.length;
    const fdt = st.last < 0 || Math.abs(t - st.last) > 0.2 ? 1 : clamp(1 - Math.exp(-Math.abs(t - st.last) / 0.09));
    st.last = t;
    const want = new Map();
    if (k >= 0 && k < n) for (const [id, o] of M.tripCity[k]) if (t >= o.t && id !== M.home.id) want.set(id, { pri: o.t, col: o.col, arr: o.t });
    if (k >= n && t >= M.T_OUT + 0.8) for (const id of M.outroLabels) want.set(id, { pri: M.cityT.get(id), col: [255, 255, 255], arr: -10 });
    const out = [], boxes = [], dots = [];
    const width = name => { ctx.font = F.bold(30); return 14 + 40 + 10 + ctx.measureText(name).width + 18; };
    const homeA = smooth((t - 1.7) / 0.4), hp = cam.pt(M.home.v);
    if (hp[2] && homeA > 0) {
      const pw = width(M.home.name), cx = clamp(hp[0], 20 + pw / 2, W - 20 - pw / 2);
      boxes.push([cx - pw / 2 - 4, hp[1] - 118, cx + pw / 2 + 4, hp[1] + 8]);
      out.push({ p: M.home, cx, cy: hp[1] - 92, pw, col: [255, 255, 255], a: homeA * clamp((hp[1] - 600) / 40) * clamp((1365 - hp[1]) / 40), arr: -10, x: hp[0], y: hp[1], side: 1 });
    }
    const ids = new Set([...want.keys()]);
    for (const [id, a] of st.alpha) if (a > 0.01) ids.add(id);
    const list = [...ids].sort((a, b) => (want.has(b) ? want.get(b).pri : -1) - (want.has(a) ? want.get(a).pri : -1));
    const hit = b => boxes.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
    for (const id of list) {
      const p = M.places.get(id), q = cam.pt(p.v), x = q[0], y = q[1], pw = width(p.name);
      let chosen = null;
      if (want.has(id) && q[2] && x > -60 && x < W + 60 && y > 600 && y < 1365) {
        st.col.set(id, want.get(id).col);
        const pref = st.side.get(id) || 1, newest = t - want.get(id).arr < 0.6;
        for (const side of [pref, -pref]) {
          const cy = side > 0 ? y - 56 : y + 56, cx = clamp(x, 16 + pw / 2, W - 16 - pw / 2);
          const box = [cx - pw / 2 - 3, cy - 28, cx + pw / 2 + 3, cy + 28];
          const crowded = dots.some(dd => Math.hypot(x - dd[0], y - dd[1]) < 46);
          if (newest || !(crowded || hit(box))) { chosen = { side, box }; break; }
        }
      }
      if (chosen) { st.side.set(id, chosen.side); boxes.push(chosen.box); dots.push([x, y]); }
      let a = st.alpha.get(id) || 0;
      a += ((chosen ? 1 : 0) - a) * fdt;
      st.alpha.set(id, a);
      if (a > 0.01 && q[2]) {
        const side = st.side.get(id) || 1;
        out.push({ p, cx: clamp(x, 16 + pw / 2, W - 16 - pw / 2), cy: side > 0 ? y - 56 : y + 56, pw, col: st.col.get(id) || [255, 255, 255],
          a: a * clamp((y - 600) / 40) * clamp((1365 - y) / 40), arr: want.has(id) ? want.get(id).arr : -10, x, y, side });
      }
    }
    return out;
  }
  draw(t) {
    const M = this.M, ctx = this.ctx;
    if (!M) return;
    t = clamp(t, 0, M.T_END);
    const cam = this.advance(t), n = M.trips.length;
    let k = -1;
    for (let i = 0; i < n; i++) if (t >= M.TRIP_START[i]) k = i;
    const outro = t >= M.T_OUT;
    if (outro) k = n;
    const kStart = k < 0 ? 0 : (outro ? M.T_OUT : M.TRIP_START[k]);
    const labels = this.layout(cam, t, k);
    this.globe.draw(cam);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    ctx.drawImage(this.globe.canvas, 0, 0);
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';

    // countries visited so far light up
    const lit = [[M.homeCC, -10, [255, 255, 255]]];
    for (const [cc, ct] of M.countryT) lit.push([cc, ct, M.countryCol.get(cc)]);
    for (const [cc, ct, col] of lit) {
      if (!cc || t < ct) continue;
      let a = easeOut((t - ct) / 0.5); const flash = 1 - clamp((t - ct) / 1.5);
      if (ct < 0) a *= smooth((t - 1.6) / 0.6);
      if (a <= 0.004) continue;
      for (const ring of this.ringsOf(cc)) {
        let ok = true, minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9; const pts = [];
        for (const v of ring) { const q = cam.pt(v); if (!q[2]) { ok = false; break; } pts.push(q); if (q[0] < minx) minx = q[0]; if (q[0] > maxx) maxx = q[0]; if (q[1] < miny) miny = q[1]; if (q[1] > maxy) maxy = q[1]; }
        if (!ok || maxx < -300 || minx > W + 300 || maxy < -300 || miny > H + 300) continue;
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath();
        ctx.fillStyle = rgba(col, (0.10 + 0.22 * flash) * a); ctx.fill();
        ctx.strokeStyle = rgba(col.map(c => Math.round(127 + c / 2)), (0.55 + 0.45 * flash) * a); ctx.lineWidth = 1.8 + 2.6 * flash; ctx.lineJoin = 'round'; ctx.stroke();
      }
    }

    // intro: every route flashes past
    if (t < 2.0) {
      const fade = 1 - smooth((t - 1.3) / 0.6), step = Math.min(0.028, 1.0 / M.LEGS.length);
      M.LEGS.forEach((L, gi) => { const u = ease((t - 0.08 - gi * step) / 0.5); if (u > 0) this.route(cam, L, u, 0.95 * fade, 0.7); });
    }
    // routes
    let cur = null;
    const dim = outro ? smooth((t - M.T_OUT) / 0.8) : 0;
    for (const L of M.LEGS) {
      if (t < L.t0) break;
      const p = ease((t - L.t0) / (L.t1 - L.t0));
      let alpha = 1, gl_ = 1;
      if (L.trip !== k) {
        const next = L.trip + 1 < n ? M.TRIP_START[L.trip + 1] : M.T_OUT, f = smooth((t - next) / 0.5);
        alpha = (1 - 0.4 * f) * (1 - 0.55 * dim); gl_ = 1 - f;
      }
      cur = Object.assign({ L, p }, this.route(cam, L, p, alpha, gl_));
    }
    const stag = Math.min(0.18, 1.5 / n);
    if (outro) for (let i = 0; i < n; i++) { const u = ease((t - (M.T_OUT + 0.7 + i * stag)) / 0.7); if (u > 0) for (const L of M.tripLegs[i]) this.route(cam, L, u, 1, 0.8); }

    // arrival rings and city dots
    for (const L of M.LEGS) {
      const d = t - L.t1;
      if (d >= 0 && d < 0.7) {
        const q = cam.pt(L.b.v);
        if (q[2]) {
          const u = d / 0.7;
          ctx.strokeStyle = rgba(L.col, 0.9 * (1 - u)); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(q[0], q[1], 10 + 58 * easeOut(u), 0, 7); ctx.stroke();
          ctx.strokeStyle = 'rgba(255,255,255,' + (0.7 * (1 - u)).toFixed(3) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(q[0], q[1], 6 + 34 * easeOut(u), 0, 7); ctx.stroke();
        }
      }
    }
    const zoomed = clamp((cam.R - 600) / 1500);
    for (const p of M.places.values()) {
      const ct = M.cityT.get(p.id);
      if (p.id === M.home.id || ct === undefined || t < ct) continue;
      const q = cam.pt(p.v);
      if (!q[2] || q[0] < -30 || q[0] > W + 30 || q[1] < -30 || q[1] > H + 30) continue;
      const r = (4 + 3.5 * zoomed) * (0.6 + 0.4 * easeOut((t - ct) / 0.25));
      ctx.fillStyle = rgba(DARK, 0.9); ctx.beginPath(); ctx.arc(q[0], q[1], r + 2.5, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, 7); ctx.fill();
    }
    // home pin
    const hp = cam.pt(M.home.v);
    if (hp[2]) {
      const d = t - 1.5; let drop = 0;
      if (d < 0.6) { const u = clamp(d / 0.6); drop = u < 0.62 ? 260 * (1 - easeOut(u * 1.6)) : 22 * Math.sin(Math.PI * (u - 0.62) / 0.38) * (1 - u); }
      for (const L of M.LEGS) { const dh = t - L.t1; if (L.b.id === M.home.id && dh >= 0 && dh < 0.4) drop = 26 * Math.sin(Math.PI * dh / 0.4); }
      const s = 0.75 + 0.45 * zoomed;
      ctx.save(); ctx.translate(hp[0], hp[1]); ctx.scale(s, s); ctx.translate(-hp[0], -hp[1]);
      drawPin(ctx, hp[0], hp[1], drop, clamp((t - 1.5) / 0.15)); ctx.restore();
    }
    // the traveller
    if (cur && !outro && cur.L.trip === k && cur.p > 0 && cur.p < 1) {
      if (cur.L.mode === 'fly') drawPlane(ctx, cur.tip[0], cur.tip[1], Math.atan2(cur.d[1], cur.d[0]), cur.L.col, 1.9 + 0.5 * Math.sin(Math.PI * cur.p), cur.gtip);
      else drawVehicle(ctx, cur.tip[0], cur.tip[1], cur.L.mode, cur.L.col, cur.d[0] < 0, t, 1.15);
    }
    // city labels: flag + name on a tinted pill
    for (const lb of labels) {
      if (lb.a <= 0.01) continue;
      const d = t - lb.arr, pop = d >= 0 && d < 0.3 ? 1 + 0.25 * Math.sin(Math.PI * clamp(d / 0.3)) : 1, a = lb.a;
      ctx.save(); ctx.translate(lb.x, lb.y); ctx.scale(pop, pop); ctx.translate(-lb.x, -lb.y);
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.7 * a).toFixed(3) + ')'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(lb.x, lb.y - 9 * lb.side); ctx.lineTo(lb.x, lb.cy + 26 * lb.side); ctx.stroke();
      rounded(ctx, lb.cx - lb.pw / 2, lb.cy - 26, lb.pw, 52, 16);
      ctx.fillStyle = 'rgba(8,13,26,' + (0.78 * a).toFixed(3) + ')'; ctx.fill();
      ctx.fillStyle = rgba(lb.col, 0.30 * a); ctx.fill();
      ctx.strokeStyle = rgba(lb.col, 0.95 * a); ctx.lineWidth = 2.2; ctx.stroke();
      ctx.globalAlpha = a; ctx.font = F.emoji(30); ctx.fillStyle = '#fff';
      ctx.fillText(flagOf(lb.p.cc) || '\u{1F4CD}', lb.cx - lb.pw / 2 + 12, lb.cy + 11); ctx.globalAlpha = 1;
      text(ctx, lb.p.name, lb.cx - lb.pw / 2 + 64, lb.cy + 11, F.bold, 30, WHITE, a);
      const note = k >= 0 && k < n && lb.arr > 0 ? M.trips[k].notes.get(lb.p.id) : null;
      if (note) {
        let nxt = 1e9; for (const L of M.tripLegs[k]) if (L.t1 > lb.arr + 1e-6 && L.t1 < nxt) nxt = L.t1;
        const na = a * (1 - smooth((t - nxt) / 0.3)), ny = lb.side > 0 ? lb.y + 48 : lb.y - 34;
        if (note.stopover) {
          ctx.font = F.bold(19); const s = M.w.over, tw = [...s].reduce((w, c) => w + ctx.measureText(c).width + 3, 0) - 3;
          rounded(ctx, lb.x - tw / 2 - 12, ny - 23, tw + 24, 32, 16);
          ctx.fillStyle = 'rgba(8,13,26,' + (0.85 * na).toFixed(3) + ')'; ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,' + (0.7 * na).toFixed(3) + ')'; ctx.lineWidth = 1.6; ctx.stroke();
          text(ctx, s, lb.x - tw / 2, ny, F.bold, 19, WHITE, na, { track: 3 });
        } else if (note.text) {
          const bounce = Math.abs(Math.sin(d * 7.5)) * 22 * Math.exp(-1.5 * d);
          text(ctx, note.text, lb.x, ny - bounce, F.bold, 27, [255, 230, 115], na, { anchor: 'c', halo: 7, maxW: 620 });
        }
      }
      ctx.restore();
    }

    // scrims, then everything that sits on top
    let g = ctx.createLinearGradient(0, 0, 0, 660);
    g.addColorStop(0, 'rgba(3,5,13,0.97)'); g.addColorStop(0.8, 'rgba(3,5,13,0.86)'); g.addColorStop(1, 'rgba(3,5,13,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 660);
    g = ctx.createLinearGradient(0, 1290, 0, H);
    g.addColorStop(0, 'rgba(3,5,13,0)'); g.addColorStop(0.28, 'rgba(3,5,13,0.84)'); g.addColorStop(1, 'rgba(3,5,13,0.97)');
    ctx.fillStyle = g; ctx.fillRect(0, 1290, W, H - 1290);

    for (const s of M.stamps) this.stamp(s, t);

    const header = (kk, alpha, dy) => {
      let kick, date = '', title;
      if (kk < 0) { kick = M.w.log; title = M.w.mine(M.year, n); }
      else if (kk >= n) { kick = M.w.was(M.year); title = M.w.sum(n, M.countryT.size); }
      else { kick = M.w.of(kk + 1, n); date = M.trips[kk].date; title = M.trips[kk].title; }
      const w = text(ctx, kick, 90, 296 + dy, F.bold, 28, GOLD, alpha, { track: 5 });
      if (date) { text(ctx, '·', 90 + w + 16, 296 + dy, F.bold, 28, MUTED, alpha); text(ctx, date, 90 + w + 42, 296 + dy, F.bold, 28, WHITE, alpha, { track: 5, maxW: W - 90 - (90 + w + 42) }); }
      text(ctx, title, 88, 410 + dy, F.title, 100, WHITE, alpha, { maxW: 900 });
    };
    const dt = t - kStart;
    if (k >= 0 && dt < 0.22) header(k - 1, 1 - dt / 0.22, -14 * ease(dt / 0.22));
    const aIn = k < 0 ? 1 : easeOut((dt - 0.14) / 0.4);
    header(k, aIn, k < 0 ? 0 : 22 * (1 - aIn));

    const SUBY = 468;
    if (outro) {
      const a = smooth((t - M.T_OUT - 0.4) / 0.5), full = fmt(M.total) + ' ' + M.word;
      text(ctx, fmt(M.total * ease((t - M.T_OUT - 0.7) / 1.9)) + ' ' + M.word, 92, SUBY, F.bold, 32, WHITE, a);
      ctx.font = F.bold(32); const w = ctx.measureText(full).width;
      text(ctx, M.w.base(M.home.name), 92 + w + 18, SUBY, F.med, 32, MUTED, a, { maxW: W - 90 - (92 + w + 18) });
    } else if (k < 0) {
      text(ctx, M.w.start(M.home.name), 92, SUBY, F.med, 32, MUTED, 1, { maxW: 900 });
    } else if (cur && cur.L.trip === k) {
      const L = cur.L, rec = clamp((t - M.TRIP_LAST[k] - 0.05) / 0.15), a = easeOut((t - L.t0) / 0.18) * (1 - rec);
      if (a > 0.003) {
        const dash = MODES[L.mode].dash;
        ctx.strokeStyle = rgba(L.col, a); ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.setLineDash(dash ? [dash[0] * 0.6, dash[1] * 0.75] : []);
        ctx.beginPath(); ctx.moveTo(94, SUBY - 11); ctx.lineTo(140, SUBY - 11); ctx.stroke(); ctx.setLineDash([]);
        const w = text(ctx, M.w.modes[L.mode], 158, SUBY, F.bold, 28, L.col, a, { track: 3.5 });
        text(ctx, L.a.name + '  →  ' + L.b.name, 158 + w + 22, SUBY, F.med, 31, WHITE, a, { maxW: W - 90 - (158 + w + 22) });
      }
      if (rec > 0) { const w = text(ctx, M.w.total, 92, SUBY, F.bold, 28, GOLD, rec, { track: 3.5 }); text(ctx, M.recap[k], 92 + w + 22, SUBY, F.med, 31, WHITE, rec, { maxW: W - 90 - (92 + w + 22) }); }
    }
    this.timeline(t, smooth((t - 1.3) / 0.6), k);

    // counters, with each leg's distance flying into the total
    let distNow = 0, lastLeg = -9;
    for (const L of M.LEGS) { if (t >= L.t0) distNow = L.distBefore + L.dist * ease((t - L.t0) / (L.t1 - L.t0)); if (t >= L.t1) lastLeg = L.t1; }
    let nc = 0, lastC = -9;
    for (const ct of M.countryT.values()) if (t >= ct) { nc++; if (ct > lastC) lastC = ct; }
    const cols = [[M.w.stats[0], String(clamp(k + 1, 0, n)), k >= 0 && k < n ? kStart : -9], [M.w.stats[1], String(nc), lastC], [M.unitCaps, fmt(Math.round(distNow)), lastLeg]];
    const ca = smooth((t - 1.5) / 0.6), xs = [150, 430, 730];
    cols.forEach((c, i) => {
      const dc = t - c[2], f = 1 - clamp(dc / 0.7), col = WHITE.map((w, j) => Math.round(w + (GOLD[j] - w) * f));
      const bump = dc >= 0 && dc < 0.3 ? 1 + 0.22 * Math.sin(Math.PI * dc / 0.3) : 1;
      text(ctx, c[1], xs[i], 1470, F.title, 78 * bump, col, ca);
      text(ctx, c[0], xs[i] + 2, 1512, F.bold, 22, MUTED, ca, { track: 4 });
    });
    if (!outro) for (const L of M.LEGS) {
      const dl = t - L.t1;
      if (dl >= 0 && dl < 0.9) {
        const u = dl / 0.9, a = clamp(dl / 0.08) * (1 - smooth((u - 0.55) / 0.45)), sc = dl < 0.25 ? 1 + 0.3 * Math.sin(Math.PI * clamp(dl / 0.25)) : 1;
        text(ctx, '+' + fmt(L.dist) + ' ' + M.unitShort, 732, 1378 - 26 * easeOut(u), F.title, 50 * sc, L.col, a, { halo: 7 });
      }
    }
  }
  stamp(s, t) {
    const ctx = this.ctx, dt = t - s.t, life = 1.15;
    if (dt < 0 || dt > life) return;
    for (let i = 0; i < 22; i++) {
      const ang = 2 * Math.PI * i / 22 + s.num * 0.7 + (i % 3) * 0.21, sp = 330 + 170 * ((i * 37 + s.num * 11) % 7) / 6;
      const px = W / 2 + Math.cos(ang) * sp * dt * (1 - 0.35 * dt), py = 1205 + Math.sin(ang) * sp * dt * 0.8 - 120 * dt + 520 * dt * dt;
      ctx.save(); ctx.translate(px, py); ctx.rotate(ang * 3 + dt * 9);
      ctx.fillStyle = rgba(PALETTE[(i + s.num) % PALETTE.length], clamp(dt / 0.05) * (1 - clamp((dt - 0.55) / 0.5))); ctx.fillRect(-7, -4, 14, 8); ctx.restore();
    }
    const sc = 1.7 - 0.7 * easeOut(dt / 0.16) + 0.05 * Math.sin(Math.PI * clamp((dt - 0.16) / 0.2));
    const a = clamp(dt / 0.07) * (1 - clamp((dt - (life - 0.25)) / 0.25));
    let size = 62; ctx.font = F.title(size); let w = ctx.measureText(s.name).width;
    if (w > 400) { size *= 400 / w; w = 400; }
    const fw = 74, inner = fw + 16 + w, bw = Math.max(inner, 300) + 70, bh = 142;
    ctx.save(); ctx.translate(W / 2, 1205); ctx.rotate(-0.09); ctx.scale(sc, sc);
    rounded(ctx, -bw / 2, -bh / 2, bw, bh, 18); ctx.fillStyle = 'rgba(5,9,20,' + (0.9 * a).toFixed(3) + ')'; ctx.fill();
    ctx.strokeStyle = rgba(s.col, a); ctx.lineWidth = 5; ctx.stroke();
    rounded(ctx, -bw / 2 + 9, -bh / 2 + 9, bw - 18, bh - 18, 10); ctx.strokeStyle = rgba(s.col, 0.55 * a); ctx.lineWidth = 1.6; ctx.stroke();
    text(ctx, this.M.w.newc(s.num), 0, -30, F.bold, 20, s.col, a, { anchor: 'c', track: 3 });
    ctx.globalAlpha = a; ctx.font = F.emoji(58); ctx.fillStyle = '#fff'; ctx.fillText(flagOf(s.cc), -inner / 2, 40); ctx.globalAlpha = 1;
    text(ctx, s.name, -inner / 2 + fw + 16, 41, F.title, size, WHITE, a);
    ctx.restore();
  }
  timeline(t, alpha, k) {
    if (alpha <= 0.003) return;
    const M = this.M, ctx = this.ctx, x0 = 92, x1 = 988, y = 528, f = yearFrac(M, t);
    ctx.lineCap = 'round'; ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.2 * alpha).toFixed(3) + ')'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
    if (f > 0) { ctx.strokeStyle = rgba(GOLD, alpha); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + (x1 - x0) * f, y); ctx.stroke(); }
    let cm = 0; for (let i = 0; i < 12; i++) if (MONTH_DAYS[i] / 365 <= f + 1e-9) cm = i;
    for (let i = 0; i < 12; i++) {
      const xa = x0 + (x1 - x0) * MONTH_DAYS[i] / 365, xb = x0 + (x1 - x0) * MONTH_DAYS[i + 1] / 365, on = i === cm && f > 0;
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.3 * alpha).toFixed(3) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xa, y + 7); ctx.lineTo(xa, y + 13); ctx.stroke();
      text(ctx, M.w.months[i], (xa + xb) / 2, y + 31, F.bold, 19, on ? WHITE : MUTED, alpha * (on ? 1 : 0.65), { anchor: 'c' });
    }
    const n = M.trips.length, stag = Math.min(0.18, 1.5 / n);
    M.trips.forEach((trip, i) => {
      const x = x0 + (x1 - x0) * trip.day / 365;
      if (t >= M.TRIP_START[i] + 0.45) {
        const pt = t >= M.T_OUT ? t - (M.T_OUT + 0.7 + i * stag) : t - (M.TRIP_START[i] + 0.45);
        if (pt >= 0 && pt < 0.5) { const u = pt / 0.5; ctx.strokeStyle = rgba(GOLD, 0.8 * (1 - u) * alpha); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, 7 + 16 * easeOut(u), 0, 7); ctx.stroke(); }
        ctx.fillStyle = rgba(DARK, alpha); ctx.beginPath(); ctx.arc(x, y, 8.5, 0, 7); ctx.fill();
        ctx.fillStyle = rgba(GOLD, alpha); ctx.beginPath(); ctx.arc(x, y, 6.5, 0, 7); ctx.fill();
        if (i === k) { ctx.fillStyle = 'rgba(255,255,255,' + alpha + ')'; ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fill(); }
      } else {
        ctx.fillStyle = rgba(DARK, alpha); ctx.beginPath(); ctx.arc(x, y, 6.5, 0, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.45 * alpha).toFixed(3) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.stroke();
      }
    });
  }
}

window.Reel = { build, Renderer, W, H, countryName, flagOf, geoKm, legKm, DETOUR, setLang, fmt, LANGS: Object.keys(WORDS) };
})();

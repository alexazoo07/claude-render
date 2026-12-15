// "¿Y si los IDIOMAS fueran PAÍSES?" — gira por idiomas CON NARRACIÓN (El Faraón, ElevenLabs).
// Cada parada = un idioma: sus países salen con bandera, se FUSIONAN en un solo color (el nuevo país-idioma)
// y la tarjeta da hablantes, países, superficie y población. Los tiempos salen de la duración de cada frase (idiomas_vo.ts).
// Datos: research/idiomas.md (Ethnologue 2026) · superficie Banco Mundial (AG.SRF.TOTL.K2) · población Banco Mundial 2024.
import { Video, type Mood } from '../engine/builder';
import type { ThumbV } from '../engine/Thumb';
import { C } from '../engine/theme';
import { geoBox, nameOf, BY_ID, bboxOf } from '../engine/world';
import { WORLD, FULL, FR } from '../engine/tour';
import { VO } from './idiomas_vo';
import { HAB_DATA } from './habitantes';

// ---------- datos ----------
const AREA: Record<string, number> = {}; // miles de km²
'US:9832 CA:9985 GB:244 IE:70 AU:7741 NZ:268 NG:924 GH:239 ZA:1219 UG:242 ZM:753 ZW:391 MW:118 BW:582 NA:825 LR:111 SL:72 GM:11 SS:659 JM:11 BS:14 BZ:23 GY:215 TT:5 PG:463 SG:1 LS:30 SZ:17 FJ:18 SB:29 VU:12 SC:0.5 MU:2 KI:1 NR:0 PW:0.5 FM:0.7 MH:0.2 TO:0.7 WS:3 BB:0.4 AG:0.4 DM:0.8 GD:0.3 KN:0.3 LC:0.6 VC:0.4 CN:9563 TW:36 HK:1 MO:0 IN:3287 MX:1964 GT:109 HN:112 SV:21 NI:130 CR:51 PA:75 CU:110 DO:49 PR:9 CO:1142 VE:912 EC:256 PE:1285 BO:1099 CL:756 AR:2780 PY:407 UY:176 ES:506 GQ:28 SA:2150 YE:528 OM:310 AE:71 QA:12 BH:1 KW:18 IQ:435 SY:185 JO:89 LB:10 PS:6 EG:1001 SD:1879 LY:1760 TN:164 DZ:2382 MA:447 EH:266 MR:1031 FR:549 LU:3 MC:0 SN:197 ML:1240 BF:274 NE:1267 GN:246 CI:322 TG:57 BJ:115 CM:476 CF:623 TD:1284 CG:342 GA:268 CD:2345 BI:28 DJ:23 MG:587 KM:2 HT:28 BR:8516 PT:92 AO:1247 MZ:799 GW:36 ST:1 CV:4 TL:15 RU:17125 BY:208 KZ:2725 KG:200 BD:148 ID:1914 MY:331 BN:6 PK:796 DE:358 AT:84 CH:41 LI:0.2 JP:378 TZ:947 KE:580 TR:785 CY-N:3 VN:331 KR:100 KP:121 IR:1745 AF:653 TJ:141 IT:302 SM:0 VA:0 TH:513 PH:300 NL:42 BE:31 SR:164 HR:57 BA:51 RS:88 ME:14 RO:238 MD:34 GR:132 CY:9'
  .split(' ').forEach((s) => { const [k, x] = s.split(':'); AREA[k] = +x; });
const POP: Record<string, number> = { ...HAB_DATA.P, TW: 23.4, EH: 0.6, 'CY-N': 0.4, PR: 3.2, HK: 7.5, MO: 0.7 };

type Cat = 'giant' | 'huge' | 'big' | 'small';
type Lang = {
  k: string; name: string; nation: string; color: string; spk: number; nat?: number; main: string;
  ids: string[]; terr?: string[]; at?: [number, number]; cam?: [number, number, number, number]; pad?: number; fact?: string;
};
const L = (k: string, name: string, nation: string, color: string, spk: number, main: string, ids: string, o: Partial<Lang> = {}): Lang =>
  ({ k, name, nation, color, spk, main, ids: ids.split(' '), ...o });

// spk = hablantes totales (L1+L2), millones, Ethnologue 2026
const LANGS: Record<string, Lang> = Object.fromEntries([
  L('el', 'Griego', 'GRECOLANDIA', '#5DADE2', 13, 'GR', 'GR CY', { fact: '¡3.400 años de escritura!', cam: geoBox(19, 33.5, 35.5, 42.5), pad: 0 }),
  L('sh', 'Serbocroata', 'BALCANIA', '#B07AA1', 0, 'RS', 'HR BA RS ME', { cam: geoBox(13, 41.5, 23.5, 46.8), pad: 0, fact: '¡Se entienden sin traductor!' }),
  L('ro', 'Rumano', 'RUMANÍA GRANDE', '#EDC948', 22, 'RO', 'RO MD', { fact: '¡Un idioma latino en el Este!', cam: geoBox(19.5, 43, 31, 49), pad: 0, }),
  L('nl', 'Neerlandés', 'NEERLANDIA', '#FF9DA7', 30, 'NL', 'NL BE SR', { fact: '¡Es la madre del afrikáans!', terr: ['AW', 'CW', 'SX'], cam: geoBox(-62, -2, 12, 56), pad: 0 }),
  L('it', 'Italiano', 'ITALOFONÍA', '#59A14F', 66, 'IT', 'IT SM VA', { fact: '¡Oficial en el Vaticano!', cam: geoBox(5, 36, 19.5, 47.5), pad: 0 }),
  L('th', 'Tailandés', 'TAILANDIA', '#9C755F', 71, 'TH', 'TH', { fact: '¡Su alfabeto tiene 44 consonantes!', pad: 0.25 }),
  L('ko', 'Coreano', 'COREA UNIDA', '#4E79A7', 82, 'KR', 'KR KP', { fact: '¡Su alfabeto se creó en 1443!', cam: geoBox(123, 33, 131.5, 43), pad: 0 }),
  L('fa', 'Persa', 'GRAN PERSIA', '#B5651D', 82, 'IR', 'IR AF TJ', { fact: '¡Se llama farsi, dari o tayiko!', cam: geoBox(43, 24, 76, 41.5), pad: 0 }),
  L('tr', 'Turco', 'TURCOLANDIA', '#C0392B', 94, 'TR', 'TR CY-N', { fact: '¡Alfabeto latino desde 1928!', cam: geoBox(25, 34, 45.5, 43), pad: 0 }),
  L('sw', 'Suajili', 'SUAJILIA', '#7BC043', 95, 'TZ', 'TZ KE', { fact: '¡Solo ~4 M lo tienen de nativo!', cam: geoBox(28, -12.5, 43, 5.5), pad: 0 }),
  L('tl', 'Tagalo', 'TAGALIA', '#76B7B2', 87, 'PH', 'PH', { fact: '¡Es la base del filipino oficial!', pad: 0.15 }),
  L('vi', 'Vietnamita', 'VIETLANDIA', '#F39C12', 97, 'VN', 'VN', { fact: '¡Alfabeto latino y 6 tonos!', pad: 0.15 }),
  L('ja', 'Japonés', 'NIPONIA', '#FF5D8F', 126, 'JP', 'JP', { fact: '¡Usa 3 sistemas de escritura!', pad: 0.1 }),
  L('de', 'Alemán', 'GERMANIA', '#F4D35E', 133, 'DE', 'DE AT CH LI', { fact: '¡133 M de hablantes!', cam: geoBox(5, 45.5, 17.5, 55.2), pad: 0 }),
  L('ur', 'Urdu', 'URDULANDIA', '#5C9E3A', 246, 'PK', 'PK', { fact: '¡Se escribe de derecha a izquierda!', pad: 0.2 }),
  L('ru', 'Ruso', 'RUSOFONÍA', '#8E5BD8', 210, 'RU', 'RU BY KZ KG', { fact: '¡Idioma oficial de la ISS!', at: [3000, 560] as [number, number], pad: 0.05 }),
  L('ms', 'Indonesio-malayo', 'MALAYONESIA', '#D96CBA', 255, 'ID', 'ID MY BN', { fact: '¡Más hablantes L2 que nativos!', pad: 0.05 }),
  L('pt', 'Portugués', 'LUSOFONÍA', '#FF8FAB', 269, 'BR', 'BR PT AO MZ GW ST CV TL', { fact: '¡Oficial en 4 continentes!', cam: geoBox(-75, -35, 42, 43), pad: 0 }),
  L('bn', 'Bengalí', 'BENGALANDIA', '#00A3A3', 274, 'BD', 'BD', { fact: '¡Inspiró un Día Mundial de la ONU!', pad: 0.35 }),
  L('fr', 'Francés', 'FRANCOFONÍA', '#3D6BFD', 334, 'CD', 'FR LU MC SN ML BF NE GN CI TG BJ CM CF TD CG GA CD BI DJ MG KM HT', { fact: '¡Oficial en 26 países!', terr: ['PM', 'WF', 'MF', 'BL', 'PF', 'NC', 'TF'], cam: geoBox(-20, -27, 52, 52), pad: 0 }),
  L('ar', 'Árabe', 'GRAN ARABIA', '#2EC4B6', 335, 'SA', 'SA YE OM AE QA BH KW IQ SY JO LB PS EG SD LY TN DZ MA EH MR', { fact: '¡No es lengua materna de nadie!', cam: geoBox(-18, 10, 60, 38), pad: 0 }),
  L('es', 'Español', 'HISPANIA', '#35B864', 561, 'MX', 'MX GT HN SV NI CR PA CU DO PR CO VE EC PE BO CL AR PY UY ES GQ', { fact: '¡2.ª lengua con más nativos!', cam: geoBox(-118, -56, 12, 44), pad: 0 }),
  L('hi', 'Hindi', 'HINDILANDIA', '#FF8A3D', 611, 'IN', 'IN', { fact: '¡Hablado, se entiende con el urdu!', terr: ['IN-SG'], pad: 0.1 }),
  L('zh', 'Chino mandarín', 'MANDARINIA', '#FFC83D', 1183, 'CN', 'CN TW', { fact: '¡988 M de hablantes nativos!', terr: ['HK', 'MO'], pad: 0.08 }),
  L('en', 'Inglés', 'ANGLOLANDIA', '#E8453C', 1493, 'US', 'US CA GB IE AU NZ NG GH ZA UG ZM ZW MW BW NA LR SL GM SS JM BS BZ GY TT PG SG LS SZ FJ SB VU SC MU KI NR PW FM MH TO WS BB AG DM GD KN LC VC',
    { terr: ['MP', 'VI', 'GU', 'AS', 'IO', 'SH', 'PN', 'AI', 'KY', 'BM', 'VG', 'TC', 'MS', 'JE', 'GG', 'IM', 'NU', 'CK', 'HM', 'NF'], cam: geoBox(-160, -47, 179, 70), pad: 0 }),
].map((l) => [l.k, l]));

const catOf = (spk: number): Cat => (spk < 80 ? 'small' : spk >= 1000 ? 'giant' : spk >= 250 ? 'huge' : spk >= 80 ? 'big' : 'small');
const CAT: Record<Cat, { color: string; chip: string; range: string; led: string; mood: Mood }> = {
  giant: { color: C.no, chip: '+1.000 M', range: 'Más de 1.000 millones', led: '+1.000', mood: 'proud' },
  huge: { color: C.purple, chip: '250-1.000 M', range: 'De 250 a 1.000 millones', led: '250+', mood: 'proud' },
  big: { color: C.orange, chip: '80-250 M', range: 'De 80 a 250 millones', led: '80+', mood: 'happy' },
  small: { color: C.teal, chip: 'menos de 80 M', range: 'Menos de 80 millones', led: '-80', mood: 'cool' },
};
const GREY = '#AEB6C2';
const fmtN = (x: number) => Math.round(x).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const dec1 = (x: number) => x.toFixed(1).replace('.', ',');
const mkm = (k: number) => (k >= 1000 ? `${dec1(k / 1000)} M km²` : `${fmtN(k)}.000 km²`);
const mpop = (m: number) => (m >= 100 ? `${fmtN(m)} M` : `${dec1(m)} M`);
const sumA = (l: Lang) => l.ids.reduce((s, i) => s + (AREA[i] ?? 0), 0);
const sumP = (l: Lang) => l.ids.reduce((s, i) => s + (POP[i] ?? 0), 0);
const REAL = Object.keys(AREA).filter((k) => k.length === 2);
const rankA = (a: number) => REAL.filter((k) => AREA[k] > a).length + 1;
const rankP = (p: number) => Object.values(HAB_DATA.P).filter((x) => x > p).length + 1;

// ---------- vídeo ----------
const SPEED = 1; // las frases ya llegan aceleradas ×1,18
const d = (k: string) => (VO[k] ?? 4) * SPEED;
const v = new Video('idiomas', '¿Y si los IDIOMAS fueran PAÍSES?').setFps(60);
const say = (t: number, k: string) => { v.vo(t, `vo/idiomas/${k}`, d(k)); return t + d(k); };

const S = { T: 0, s: 0 };
const blk = (len: number) => { const a = S.T; S.T += len; return a; };
const reg = (name: string) => { v.region(S.s, S.T, name); S.s = S.T; };

// contadores del HUD
const TOTAL = 196;
let nL = 0, nC = 0, nA = 0, nP = 0, uni = 0, solo = 0;
const ledL = [{ t: 0, v: 0 }], ledC = [{ t: 0, v: 0 }], ledA = [{ t: 0, v: 0 }], ledP = [{ t: 0, v: 0 }];
const vs = [{ t: 0, l: 0, r: 0 }];
const rows: { t: number; flag: string; name: string; pill: string; color: string }[] = [];
const seen: Record<Cat, string[]> = { giant: [], huge: [], big: [], small: [] };
const done: Lang[] = [];
const count = (t: number, langs: number, ids: string[], joined: boolean) => {
  nL += langs; nC += ids.length;
  nA += ids.reduce((s, i) => s + (AREA[i] ?? 0), 0) / 1000; nP += ids.reduce((s, i) => s + (POP[i] ?? 0), 0);
  ledL.push({ t, v: nL }); ledC.push({ t, v: nC }); ledA.push({ t, v: Math.round(nA) }); ledP.push({ t, v: Math.round(nP) });
  if (joined) uni += ids.length; else solo += ids.length;
  vs.push({ t, l: uni, r: solo });
};

/** Parada de un idioma. split = frase en dos partes con redoble en medio (los 4 grandes). */
function lang(k: string, o: { split?: boolean; bubble?: [string, string]; climax?: boolean; extra?: string; minLen?: number } = {}) {
  const l = LANGS[k], cat = catOf(l.spk), K = CAT[cat];
  const multi = l.ids.length > 1;
  const a = sumA(l), p = sumP(l), ra = rankA(a), rp = rankP(p);
  const lead = 0.45;
  let len: number, tc: number;
  if (o.split) { len = lead + d(`${k}_a`) + 0.25 + 2.4 + d(`${k}_b`) + 2.2; }
  else len = Math.max(o.minLen ?? 11, lead + d(k) + 2.0);
  if (o.climax) len += 4;
  const t = blk(len), e = t + len;
  if (o.split) { say(t + lead, `${k}_a`); tc = t + lead + d(`${k}_a`) + 0.25 + 2.4; v.suspense(tc, o.climax ? 0.95 : 0.8); say(tc + 0.35, `${k}_b`); }
  else { say(t + lead, k); tc = t + lead + Math.min(3.2, d(k) * 0.42); }
  const far = !!o.climax || l.ids.length > 15;
  v.cam(t - (far ? 0.6 : 0.35), l.cam ?? l.ids, { dur: far ? 2.0 : 1.6, ...FR, pad: l.pad ?? 0.2 });
  // 1) los países salen con su bandera, uno a uno
  const flagEnd = Math.min(tc - 0.4, t + 0.6 + 2.6);
  const step = l.ids.length > 1 ? Math.min(0.35, (flagEnd - (t + 0.6)) / l.ids.length) : 0;
  l.ids.forEach((id, i) => {
    const ti = t + 0.6 + i * step;
    v.flag(ti, [id], 0.25);
    if (i < 8 || i % 3 === 0) v.s2(ti, 'pop', 0.35);
    if (BY_ID[id] && l.ids.length <= 6) v.face(ti + 0.1, tc, id, 'wow', { scale: 0.62 });
  });
  v.rope(t + 0.25, e - 0.15, l.main, '#FFFFFF', l.at);
  v.fx(t + 0.6, 'pulse', { id: l.main, at: l.at, color: '#FFFFFF' });
  // 2) FUSIÓN: todos pasan al color del idioma
  v.fill(tc, [...l.ids, ...(l.terr ?? [])], l.color, 0.45);
  l.ids.forEach((id) => v.fx(tc + 0.05, 'pulse', { id, color: l.color }));
  v.flash(tc, '#FFFFFF'); v.s2(tc + 0.02, 'whoosh', 0.35);
  v.face(tc + 0.05, e + 0.1, l.main, o.climax ? 'proud' : K.mood, { scale: o.climax ? 1.25 : 1.0, at: l.at });
  v.tag(tc + 0.05, e - 0.1, l.main, l.nation, l.at);
  v.face(e + 0.1, 9999, l.main, 'dots', { scale: 0.6, at: l.at });
  // 3) tarjeta con datos que rotan
  v.info(t + 0.6, e - 0.2, {
    flag: l.main, name: l.nation, tag: `IDIOMA: ${l.name.toUpperCase()}`, chip: K.chip, chipColor: K.color, chipAt: tc, hideTitle: true,
    label: 'HABLANTES', labelColor: K.color, title: l.spk ? `${fmtN(l.spk)} M de hablantes` : '4 países, 1 idioma',
    texts: [
      multi ? `${l.ids.length} países se unen en uno` : 'Un solo país lo habla',
      `Superficie: ${mkm(a)} · sería el n.º ${ra}`,
      `Población: ${mpop(p)} · sería el n.º ${rp}`,
      ...(o.extra ? [o.extra] : l.fact ? [l.fact] : []),
    ],
  });
  v.ribbon(tc, o.climax ? tc + 5 : Math.min(e - 0.4, tc + 4.2), l.spk ? `¡${fmtN(l.spk)} M!` : '¡4 PAÍSES EN 1!', l.color, multi ? `${l.ids.length} países en uno` : 'de hablantes', '★');
  v.heroMood(t + 0.9, 'wow'); v.heroMood(tc + 0.1, o.climax ? 'shocked' : 'happy');
  if (o.bubble) v.bubble(tc + 1.4, e - 0.3, o.bubble[0], o.bubble[1], { side: o.bubble[0] === 'hero' ? 'right' : 'left', at: o.bubble[0] === l.main ? l.at : undefined });
  rows.push({ t: tc + 0.15, flag: l.main, name: l.name, pill: l.spk ? `${fmtN(l.spk)} M` : '4 en 1', color: l.color });
  count(tc, 1, l.ids, multi); seen[cat].push(l.main); done.push(l);
  return { t, e, tc };
}

/** Grupo de países que se quedan solos (idioma propio). */
function rest(k: string, title: string, items: [string, string][], box: [number, number, number, number], bubble: string, extraIds: string[] = []) {
  const len = Math.max(9.5, 0.45 + d(k) + 1.6), t = blk(len), e = t + len;
  say(t + 0.45, k);
  const ids = items.map((x) => x[0]);
  v.cam(t - 0.35, box, { dur: 1.6, ...FR, pad: 0.02 });
  ids.forEach((id, i) => v.fill(t + 0.6 + i * 0.12, [id], GREY, 0.3));
  if (extraIds.length) v.fill(t + 0.6, extraIds, GREY, 0.3);
  v.crowd(t + 0.9, 9999, ids, 'dots', 0.5, 0.03);
  v.group(t + 0.5, e - 0.2, title, items.slice(0, 10).map(([id, lg]) => ({ flag: id, name: `${nameOf(id)} · ${lg}`, color: GREY })));
  v.s2(t + 0.6, 'whoosh', 0.35);
  v.heroMood(t + 0.8, 'cool');
  v.bubble(t + 1.6, e - 0.4, 'hero', bubble, { side: 'right' });
  items.forEach(([id, lg], i) => rows.push({ t: t + 1.2 + i * 0.2, flag: id, name: lg, pill: 'va solo', color: GREY }));
  count(t + 1.2, items.length, ids, false);
}

function section(k: string, color: string, text: string, sub: string) {
  const len = Math.max(4.5, 0.4 + d(k) + 0.6), t = blk(len);
  say(t + 0.4, k);
  v.cam(t - 0.3, WORLD, { dur: 1.7, ...FR, pad: 0 });
  v.ribbon(t + 0.3, t + len - 0.2, text, color, sub, '★');
  v.s2(t + 0.15, 'riser', 0.35);
  v.heroMood(t + 0.4, 'shocked');
  return t;
}

/** Curiosidad o pregunta narrada: cámara a una zona, cifra gigante y bocadillo. */
function curio(k: string, box: [number, number, number, number] | 'world', big: string, sub: string, color: string, o: { ids?: string[]; mood?: Mood; bubble?: string } = {}) {
  const len = Math.max(8, 0.4 + d(k) + 1.6), t = blk(len), e = t + len;
  say(t + 0.4, k);
  v.cam(t - 0.35, box === 'world' ? WORLD : box, { dur: 1.6, ...FR, pad: 0.02 });
  (o.ids ?? []).forEach((id, i) => { v.fx(t + 0.6 + i * 0.15, 'pulse', { id, color }); v.face(t + 0.7, e, id, o.mood ?? 'shocked', { scale: 0.9 }); });
  v.big(t + 0.9, e - 0.3, big, sub, color);
  v.s2(t + 0.9, 'boom', 0.25); v.shake(t + 0.92, 7);
  v.heroMood(t + 0.6, o.mood ?? 'shocked');
  if (o.bubble) v.bubble(t + 1.6, e - 0.4, 'hero', o.bubble, { side: 'right' });
}
// =================== GANCHO (narrado) ===================
v.hero(0.1, 9999, 'talk', { obj: 'talk', x: 240, y: 320, size: 320, label: 'LOS IDIOMAS', mood: 'wow' });
v.cam(0, WORLD, { dur: 0, ...FULL });
{
  const t0 = 0.25; const e1 = say(t0, 'h1');
  // relámpago: el mundo se pinta por idiomas a toda velocidad y vuelve al crema
  const MONT = ['es', 'en', 'ar', 'ru', 'fr', 'pt', 'zh', 'hi'];
  MONT.forEach((k, i) => { const l = LANGS[k], ti = t0 + 0.3 + i * Math.max(0.35, (e1 - t0 - 0.6) / MONT.length); v.fill(ti, [...l.ids, ...(l.terr ?? [])], l.color, 0.2); v.s2(ti, 'pop', 0.3); });
  v.big(t0 + 0.4, e1 + 0.1, '+7.000', 'idiomas vivos en el mundo', C.gold);
  v.heroMood(t0 + 0.5, 'shocked');
  // h2: España + México + Argentina, las dos Coreas, y una pregunta
  const t2 = e1 + 0.3; const e2 = say(t2, 'h2');
  const all = Object.values(LANGS).flatMap((l) => [...l.ids, ...(l.terr ?? [])]);
  v.fill(t2, all, C.land, 0.35);
  const q = (e2 - t2) / 3;
  v.cam(t2, geoBox(-118, -56, 12, 44), { dur: 0.9, ...FULL, pad: 0.04 });
  ['ES', 'MX', 'AR'].forEach((id, i) => { v.flag(t2 + 0.3 + i * 0.25, [id], 0.2); v.face(t2 + 0.35 + i * 0.25, t2 + q, id, 'love', { scale: 0.9 }); v.s2(t2 + 0.3 + i * 0.25, 'pop', 0.4); });
  v.fill(t2 + q - 0.4, ['ES', 'MX', 'AR'], C.yes, 0.3);
  v.cam(t2 + q - 0.3, geoBox(118, 30, 136, 45), { dur: 0.8, ...FULL, pad: 0.02 });
  ['KR', 'KP'].forEach((id, i) => { v.flag(t2 + q + 0.2 + i * 0.25, [id], 0.2); v.face(t2 + q + 0.3, t2 + 2 * q, id, i ? 'shocked' : 'love', { scale: 1.0 }); });
  v.fill(t2 + 2 * q - 0.4, ['KR', 'KP'], '#4E79A7', 0.3); v.s2(t2 + 2 * q - 0.4, 'boom', 0.3); v.shake(t2 + 2 * q - 0.38, 8);
  v.cam(t2 + 2 * q - 0.2, WORLD, { dur: 1.0, ...FULL });
  v.fill(t2 + 2 * q, ['ES', 'MX', 'AR', 'KR', 'KP'], C.land, 0.3);
  v.big(t2 + 2 * q + 0.2, e2 + 0.1, '¿?', 'el país más grande de la historia', C.no);
  v.heroMood(t2 + 2 * q + 0.2, 'terror');
  const t3 = e2 + 0.2;
  v.title2(t3, t3 + 2.6, ['¿Y si los', '*IDIOMAS*', 'fueran *PAÍSES*?'], [C.gold, C.gold, C.yes], [
    { text: 'Ethnologue 2026', color: C.teal }, { text: 'idioma por idioma', color: C.purple },
  ]);
  v.s2(t3 + 2.2, 'riser', 0.35);
  S.T = t3 + 2.7;
}
// reglas + leyenda
{
  const t = blk(Math.max(5, 0.3 + d('r1') + 0.4)); say(t + 0.3, 'r1');
  v.big(t + 0.3, S.T - 0.2, 'REGLA', 'cada país se une a su idioma oficial más usado', C.gold);
  v.heroMood(t + 0.4, 'happy');
}
{
  const t = blk(Math.max(4.5, 0.3 + d('lg') + 0.4)); say(t + 0.3, 'lg');
  v.legend(t + 0.2, S.T - 0.1, 'HABLANTES EN EL MUNDO', (Object.keys(CAT) as Cat[]).reverse().map((c) => ({ color: CAT[c].color, label: CAT[c].led, desc: CAT[c].range })));
  v.bubble(t + 0.6, S.T - 0.2, 'hero', '¿Cuál será el más grande?', { side: 'right' });
  S.s = S.T;
}
const HUD0 = S.T;

// =================== 1) PEQUEÑOS ===================
section('s1', C.teal, 'IDIOMAS PEQUEÑOS', 'menos de 80 millones de hablantes');
S.s = S.T;
rest('g1', 'VAN SOLOS · NORTE DE EUROPA', [['SE', 'sueco'], ['NO', 'noruego'], ['DK', 'danés'], ['FI', 'finés'], ['IS', 'islandés'], ['EE', 'estonio'], ['LV', 'letón'], ['LT', 'lituano']], geoBox(-25, 53, 33, 71.5), '¡Cada uno con lo suyo!', ['GL', 'FO', 'AX']);
lang('el', { bubble: ['GR', '¡Chipre, ven aquí!'] });
lang('sh', { bubble: ['RS', '¡Casi el mismo idioma!'] });
lang('ro', { bubble: ['MD', '¡Hablamos igual!'] });
lang('nl', { bubble: ['NL', '¡Surinam es de los nuestros!'] });
v.subscribe(S.T - 6, S.T - 1);
rest('g2', 'VAN SOLOS · EUROPA', [['PL', 'polaco'], ['UA', 'ucraniano'], ['CZ', 'checo'], ['SK', 'eslovaco'], ['HU', 'húngaro'], ['SI', 'esloveno'], ['BG', 'búlgaro'], ['MK', 'macedonio'], ['AL', 'albanés'], ['XK', 'albanés'], ['MT', 'maltés'], ['AD', 'catalán']], geoBox(-3, 34, 41, 55.5), '¡El húngaro no se parece a nada!');
lang('it', { bubble: ['IT', '¡Mamma mia, qué grande!'] });
lang('th', { bubble: ['TH', '¡Sawadee!'] });
reg('Idiomas pequeños');
rest('g3', 'VAN SOLOS · ASIA', [['MN', 'mongol'], ['UZ', 'uzbeko'], ['TM', 'turcomano'], ['AZ', 'azerí'], ['GE', 'georgiano'], ['AM', 'armenio'], ['IL', 'hebreo'], ['NP', 'nepalí'], ['BT', 'dzongkha'], ['LK', 'cingalés'], ['MV', 'dhivehi'], ['MM', 'birmano'], ['LA', 'lao'], ['KH', 'jemer']], geoBox(32, 0, 120, 52), '¡El georgiano tiene alfabeto propio!');
rest('g4', 'VAN SOLOS · ÁFRICA', [['ET', 'amhárico'], ['ER', 'tigriña'], ['SO', 'somalí'], ['RW', 'kinyarwanda']], geoBox(26, -5, 52, 19), '¡El amhárico: escritura propia!', ['SO-SL']);
curio('c1', geoBox(128, -14, 158, 0), '~840', 'idiomas en Papúa Nueva Guinea', C.gold, { ids: ['PG'], bubble: '¡El récord mundial!' });
reg('Los que van solos');

// =================== 2) GRANDES ===================
section('s2', C.orange, 'IDIOMAS GRANDES', 'de 80 a 250 millones');
S.s = S.T;
lang('ko', { bubble: ['KP', '¿Juntos? ¿En serio?'] });
lang('fa', { bubble: ['AF', '¡Somos primos!'] });
lang('tl', { bubble: ['PH', '¡Mabuhay!'] });
lang('tr', { bubble: ['TR', '¡Merhaba!'] });
lang('sw', { bubble: ['KE', '¡Jambo!'] });
lang('vi', { bubble: ['VN', '¡Xin chào!'] });
v.subscribe(S.T - 6, S.T - 1);
lang('ja', { bubble: ['JP', '¡Konnichiwa!'] });
lang('de', { bubble: ['AT', '¡Wir sind Germania!'] });
lang('ru', { bubble: ['KZ', '¡Yo también hablo ruso!'] });
lang('ur', { bubble: ['PK', '¡Más de lo que crees!'] });
reg('Idiomas grandes');

// =================== 3) ENORMES ===================
section('s3', C.purple, 'IDIOMAS ENORMES', 'de 250 a 1.000 millones');
S.s = S.T;
lang('ms', { bubble: ['MY', '¡Casi el mismo idioma!'] });
curio('c4', geoBox(94, -11, 141, 7), '~700', 'idiomas en Indonesia', C.gold, { ids: ['ID'], mood: 'wow', bubble: '¡Y uno los une a todos!' });
lang('pt', { bubble: ['AO', '¡Olá, Brasil!'] });
lang('bn', { bubble: ['BD', '¡Somos muchísimos!'] });
lang('fr', { bubble: ['FR', '¡Mi país está en África!'] });
curio('q1', 'world', '¿ÁRABE o ESPAÑOL?', '¿cuál sería más grande?', C.gold, { mood: 'worried', bubble: '¡Comenta tu respuesta!' });
lang('ar', { bubble: ['EG', '¡Marhaban!'] });
lang('es', { split: true, bubble: ['MX', '¡Órale, qué grandes!'] });
lang('hi', { split: true, bubble: ['IN', '¡Namaste!'] });
reg('Idiomas enormes');
v.subscribe(S.T - 7, S.T - 0.5, true);

curio('c2', 'world', '44 %', 'de los idiomas, en peligro de desaparecer', C.no, { mood: 'cry', bubble: '¡Más de 3.000 idiomas!' });
// =================== 4) GIGANTES ===================
section('s4', C.no, '¡LOS GIGANTES!', 'más de 1.000 millones de hablantes');
S.s = S.T;
lang('zh', { split: true, bubble: ['CN', '¡Somos los más nativos!'] });
{ const r = lang('en', { split: true, climax: true, bubble: ['hero', '¡El doble que Rusia!'] });
  v.shake(r.tc + 0.05, 18); v.fx(r.tc + 0.1, 'confetti'); v.s2(r.tc + 0.3, 'crowd_roar', 0.3);
  ['GB', 'CA', 'AU', 'NG', 'ZA', 'NZ', 'IE', 'GH'].forEach((id, i) => v.face(r.tc + 0.3 + i * 0.12, r.e + 0.1, id, 'happy', { scale: 0.7 }));
}
reg('Los gigantes');

// =================== NUEVO MAPA DEL MUNDO + RANKING ===================
{
  const len = Math.max(18, 0.4 + d('f1') + 0.8), t = blk(len), e = t + len;
  say(t + 0.4, 'f1');
  v.region(t, e, 'El nuevo mapa');
  v.cam(t - 0.4, WORLD, { dur: 2.0, ...FULL });
  // barrido por continentes y vuelta al mundo
  v.cam(t + 6.0, geoBox(-130, -56, -30, 60), { dur: 1.8, ...FULL, pad: 0 });
  v.cam(t + 9.0, geoBox(-20, -36, 65, 62), { dur: 1.8, ...FULL, pad: 0 });
  v.cam(t + 12.0, geoBox(60, -12, 150, 58), { dur: 1.8, ...FULL, pad: 0 });
  v.cam(t + 15.0, WORLD, { dur: 1.8, ...FULL });
  v.bubble(t + 6.6, t + 8.8, 'hero', '¡América habla 3 idiomas!', { side: 'right' });
  v.bubble(t + 9.6, t + 11.8, 'hero', '¡África: francés, inglés y árabe!', { side: 'right' });
  v.bubble(t + 12.6, t + 14.8, 'hero', '¡Asia, la más variada!', { side: 'right' });
  done.forEach((l, i) => { if (['en','zh','hi','es','ar','fr','pt','ru','ms','bn','ur','fa','sw','de'].includes(l.k)) v.tag(t + 0.6 + i * 0.08, e - 0.2, l.main, l.name.toUpperCase(), l.at); });
  v.fx(t + 0.5, 'confetti'); v.heroMood(t + 0.5, 'wow');
}
{
  const len = Math.max(14, 0.4 + d('f2') + 1.0), t = blk(len), e = t + len;
  say(t + 0.4, 'f2');
  const top = [...done].sort((a, b) => sumA(b) - sumA(a)).slice(0, 8);
  v.cam(t - 0.3, WORLD, { dur: 1.6, ...FR, pad: 0 });
  v.board(t + 0.3, e - 0.2, 'LOS PAÍSES-IDIOMA MÁS GRANDES', top.map((l, i) => ({ t: t + 0.6 + i * Math.min(0.7, (d('f2') - 0.5) / 8), flag: l.main, name: l.name, value: sumA(l) / 1000, dec: 1, unit: 'M km²' })), false);
  v.heroMood(t + 0.4, 'proud');
}
// tablero final por categorías
{
  const t = blk(13);
  v.region(t, t + 13, 'Resultado final');
  v.results(t + 0.4, t + 12.7, 'PAÍSES-IDIOMA', (Object.keys(CAT) as Cat[]).map((c) => ({ label: CAT[c].range.toUpperCase(), color: CAT[c].color, ids: seen[c], count: seen[c].length })), 'hablantes · Ethnologue 2026');
  v.s2(t + 1.0, 'crowd_roar', 0.2);
  v.bubble(t + 1.5, t + 6.5, 'hero', '¡Hay 7.159 idiomas vivos!', { side: 'right' });
  v.bubble(t + 7, t + 12.5, 'hero', '¿Cuál es tu idioma?', { side: 'right' });
}
// cierre
{
  const len = Math.max(5, 0.3 + d('o1') + 1.2), t = blk(len);
  say(t + 0.3, 'o1');
  v.outro(t, S.T - 0.3, '¿A qué país-idioma pertenecerías? ¡Comenta!');
  v.heroMood(t + 0.2, 'happy');
}
export const IDI_DUR = Math.ceil(S.T * 10) / 10;
const DUR = IDI_DUR;
v.soundtrack(DUR, ['pixel_peeker_polka', 'life_of_riley', 'carefree', 'wallpaper'], 0.28);
v.versusBar({ t0: HUD0, t1: DUR, left: 'SE UNEN', right: 'VAN SOLOS', lc: C.yes, rc: GREY, steps: vs.map((x) => ({ ...x, t: Math.max(x.t, HUD0) })) });
v.led({ t0: HUD0, t1: DUR, cells: [
  { label: 'IDIOMAS', color: C.gold, steps: ledL, digits: 2 },
  { label: 'PAÍSES', color: C.yes, steps: ledC, digits: 3 },
  { label: 'M KM²', color: C.teal, steps: ledA, digits: 3 },
  { label: 'M HAB.', color: C.purple, steps: ledP, digits: 4 },
] });
v.list(HUD0 + 3, DUR, rows.sort((a, b) => a.t - b.t), 6);
void TOTAL; void bboxOf;

export const idiomas = v.end(DUR, 'Ethnologue 2025 (hablantes) · Banco Mundial (superficie y población)');
export const IDI_DATA = { LANGS, sumA, sumP, rankA, rankP, CAT, catOf };

// ---------- 5 miniaturas ----------
export const idiomasThumbs: ThumbV[] = [
  { layout: 'hero', top: '¿Y SI LOS IDIOMAS', bottom: '*FUERAN PAÍSES?*', accent: '#FFD23F', bg: { kind: 'map', view: geoBox(-130, -40, 150, 65), flags: ['US', 'GB', 'MX', 'ES', 'AR', 'CN', 'IN', 'BR', 'FR', 'RU', 'SA'], faces: ['US', 'MX', 'CN'] }, hero: { kind: 'object', name: 'talk' as never, mood: 'shocked', glow: '#FFD23F' }, x: 640, y: 380, size: 460, rays: true },
  { layout: 'versus', top: '¿QUIÉN ES *MÁS GRANDE*?', accent: '#FFD23F', left: { hero: { kind: 'country', id: 'MX', mood: 'proud', glow: '#35E06F' }, bg: { kind: 'sea' }, label: 'ESPAÑOL', labelColor: '#35E06F' }, right: { hero: { kind: 'country', id: 'US', mood: 'evil', glow: '#FF3B30' }, bg: { kind: 'dark' }, label: 'INGLÉS', labelColor: '#FF4B3E' }, size: 470 },
  { layout: 'number', top: '¡EL ESPAÑOL SERÍA', big: '21', bigColor: '#35E06F', accent: '#35E06F', bottom: '*PAÍSES EN UNO!*', bg: { kind: 'dark' }, hero: { kind: 'country', id: 'ES', mood: 'shocked', glow: '#35E06F' }, size: 400 },
  { layout: 'hero', top: 'EL PAÍS MÁS GRANDE', bottom: '*DE LA HISTORIA*', accent: '#FF4B3E', bg: { kind: 'fire' }, hero: { kind: 'object', name: 'question', mood: 'terror', glow: '#FF3B30' }, x: 640, y: 370, size: 480, rays: true },
  { layout: 'grid', top: '¿A QUÉ IDIOMA', bottom: '*PERTENECERÍAS?*', accent: '#FFD23F', bg: { kind: 'sea' }, grid: { ids: ['ES', 'MX', 'US', 'BR', 'FR', 'CN'], moods: ['love', 'proud', 'evil', 'happy', 'shocked', 'cool'] } },
];

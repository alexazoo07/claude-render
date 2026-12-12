import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame} from 'remotion';
import {WORLD} from '../v5/WorldLayer5';
import {Fonts} from '../fonts';
import {FlagPreload} from '../v2/Preload';
import iso from '../iso3flag.json';
import SCR from './script3.json';
import VO from './vo3.json';
import WT from './wt3.json';
import {Silver, Water, Sink, VENP, Star4, YEL} from './VideoNom';
import {INK, F1, F2, clamp, easeOut, popT, FontsF, MapClean, FaceN, Mood, Flg, BigWord, NameTag} from './VideoNom2';
import {FxIce, FxBirds, FxEquator, FxShips, FxEmber, FxFish, FxGold, FxLake, FxTrees, FxMoon, FxCrops, FxSunday, FxTreasure, FxRabbits, Crown, Bicorne, Headdress, Cape, Shades, rnd} from './fx';

// ¿Y si cada pais fuera lo que dice su NOMBRE? — video completo (estilo limpio)
const FPS = 60;
const FLAG = iso as Record<string, string>;
type Ln = {id: string; who: string; text: string};
type Wd = {w: string; s: number; e: number};
const vo = VO as Record<string, number>;
const wt = WT as Record<string, Wd[]>;

// ---------- secciones ----------
type Sec = {k: string; n: string; ids: string[]; chip: string; sub: string; big: [string, string]; rev: [string, string]; fx: string; tr: [string, string]; spk: Record<string, string>; extra?: string[]};
const S: Sec[] = [
	{k: 'ARG', n: 'Argentina', ids: ['a1', 'a2', 'a3', 'a4', 'a5'], chip: 'PLATA', sub: 'Del latín «argentum»', big: ['PLATA', '«ARGENTUM» EN LATÍN'], rev: ['a1', 'plata'], fx: 'silver', tr: ['a1', 'plata'], spk: {a3: 'ARG', a4: 'CHL'}, extra: ['URY']},
	{k: 'CHL', n: 'Chile', ids: ['c1', 'c2', 'c3', 'c4', 'c5'], chip: 'FRÍO', sub: 'Del quechua «chiri» (o del aimara «chilli»)', big: ['FRÍO', '«CHIRI» EN QUECHUA'], rev: ['c2', 'frío'], fx: 'ice', tr: ['c3', 'cubito'], spk: {c4: 'CHL', c5: 'ARG'}},
	{k: 'URY', n: 'Uruguay', ids: ['u1', 'u2', 'u3', 'u4'], chip: 'PÁJAROS PINTADOS', sub: 'Del guaraní (según Zorrilla de San Martín)', big: ['PÁJAROS', '«RÍO DE LOS PÁJAROS PINTADOS»'], rev: ['u2', 'pájaros'], fx: 'birds', tr: ['u3', 'lleno'], spk: {u4: 'URY'}, extra: ['ARG']},
	{k: 'PRY', n: 'Paraguay', ids: ['p1', 'p2', 'p3', 'p4', 'p5'], chip: 'RÍO CORONADO', sub: 'Del guaraní (según Ruiz de Montoya)', big: ['CORONA', '«RÍO CORONADO»'], rev: ['p2', 'coronado'], fx: 'crown', tr: ['p3', 'merece'], spk: {p4: 'PRY', p5: 'BRA'}},
	{k: 'BOL', n: 'Bolivia', ids: ['b1', 'b2', 'b3', 'b4'], chip: 'BOLÍVAR', sub: 'Por Simón Bolívar, el Libertador', big: ['BOLÍVAR', 'EL LIBERTADOR'], rev: ['b1', 'simón'], fx: 'bolivar', tr: ['b3', 'mismísimo'], spk: {b4: 'BOL'}},
	{k: 'PER', n: 'Perú', ids: ['e1', 'e2', 'e3', 'e4'], chip: 'BIRÚ', sub: 'Por Birú, un cacique de Panamá', big: ['BIRÚ', 'UN CACIQUE DE PANAMÁ'], rev: ['e2', 'vir'], fx: 'move', tr: ['e3', 'estaría'], spk: {e4: 'PER'}},
	{k: 'ECU', n: 'Ecuador', ids: ['q1', 'q2', 'q3', 'q4'], chip: 'LÍNEA DEL ECUADOR', sub: 'Lo cruza la línea del ecuador', big: ['0°', 'LA LÍNEA DEL ECUADOR'], rev: ['q1', 'línea'], fx: 'equator', tr: ['q3', 'línea'], spk: {q4: 'ECU'}},
	{k: 'COL', n: 'Colombia', ids: ['o1', 'o2', 'o3', 'o4'], chip: 'COLÓN', sub: 'En honor a Cristóbal Colón', big: ['COLÓN', '¡Y NUNCA LA PISÓ!'], rev: ['o1', 'colón'], fx: 'ships', tr: ['o3', 'carabelas'], spk: {o4: 'COL'}},
	{k: 'VEN', n: 'Venezuela', ids: ['v1', 'v2', 'v3', 'v4'], chip: 'PEQUEÑA VENECIA', sub: 'Expedición de Alonso de Ojeda, 1499', big: ['VENECIA', '«PEQUEÑA VENECIA»'], rev: ['v2', 'venezuela'], fx: 'water', tr: ['v1', 'aldeas'], spk: {v3: 'VEN', v4: 'COL'}},
	{k: 'BRA', n: 'Brasil', ids: ['r1', 'r2', 'r3', 'r4', 'r5', 'cta'], chip: 'BRASA', sub: 'Por el palo brasil, de madera roja', big: ['BRASA', 'EL PALO BRASIL'], rev: ['r1', 'brasa'], fx: 'ember', tr: ['r3', 'brasa'], spk: {r4: 'BRA', r5: 'VEN'}},
	{k: 'PAN', n: 'Panamá', ids: ['n1', 'n2', 'n3'], chip: 'PECES Y MARIPOSAS', sub: 'Según la versión más popular', big: ['PECES', 'Y MARIPOSAS'], rev: ['n1', 'peces'], fx: 'fish', tr: ['n2', 'peces'], spk: {n3: 'PAN'}},
	{k: 'CRI', n: 'Costa Rica', ids: ['k1', 'k2', 'k3', 'k4'], chip: 'COSTA RICA', sub: 'Por Colón, en 1502', big: ['ORO', '«ESTA COSTA ES RICA»'], rev: ['k1', 'pensó'], fx: 'gold', tr: ['k2', 'oro'], spk: {k3: 'CRI', k4: 'ARG'}},
	{k: 'NIC', n: 'Nicaragua', ids: ['i1', 'i2', 'i3'], chip: 'NICARAO + AGUA', sub: 'El cacique Nicarao y sus lagos', big: ['NICARAO', '+ AGUA'], rev: ['i1', 'cacique'], fx: 'lake', tr: ['i2', 'cacique'], spk: {i3: 'NIC'}},
	{k: 'HND', n: 'Honduras', ids: ['d1', 'd2', 'd3', 'd4'], chip: 'PROFUNDIDADES', sub: 'Por una frase de Colón, 1502', big: ['PROFUNDIDADES', '«...DE ESTAS HONDURAS»'], rev: ['d2', 'profundidades'], fx: 'sink', tr: ['d3', 'hund'], spk: {d4: 'HND'}},
	{k: 'SLV', n: 'El Salvador', ids: ['s1', 's2', 's3', 's4'], chip: 'EL SALVADOR', sub: 'En honor al «Salvador del Mundo»', big: ['¡AL RESCATE!', 'EL SALVADOR'], rev: ['s1', 'salvador'], fx: 'rescue', tr: ['s2', 'tranquilo'], spk: {s2: 'SLV', s4: 'HND'}},
	{k: 'GTM', n: 'Guatemala', ids: ['g1', 'g2', 'g3'], chip: 'MUCHOS ÁRBOLES', sub: 'Del náhuatl «Quauhtlemallan»', big: ['ÁRBOLES', '«LUGAR DE MUCHOS ÁRBOLES»'], rev: ['g1', 'árboles'], fx: 'trees', tr: ['g2', 'selva'], spk: {g3: 'GTM'}},
	{k: 'MEX', n: 'México', ids: ['m1', 'm2', 'm3', 'm4'], chip: 'OMBLIGO DE LA LUNA', sub: 'Del náhuatl (una de las teorías)', big: ['LUNA', '«EN EL OMBLIGO DE LA LUNA»'], rev: ['m1', 'ombligo'], fx: 'moon', tr: ['m3', 'centro'], spk: {m4: 'MEX'}},
	{k: 'CUB', n: 'Cuba', ids: ['x1', 'x2', 'x3', 'x4'], chip: 'TIERRA FÉRTIL', sub: 'Del taíno', big: ['TIERRA', 'FÉRTIL'], rev: ['x2', 'fértil'], fx: 'crops', tr: ['x3', 'granja'], spk: {x4: 'CUB'}},
	{k: 'DOM', n: 'Rep. Dominicana', ids: ['y1', 'y2', 'y3'], chip: 'DOMINGO', sub: 'Por Santo Domingo de Guzmán', big: ['DOMINGO', 'TODOS LOS DÍAS'], rev: ['y1', 'domingo'], fx: 'sunday', tr: ['y2', 'domingo'], spk: {y3: 'DOM'}},
	{k: 'PRI', n: 'Puerto Rico', ids: ['w1', 'w2', 'w3', 'w4'], chip: 'PUERTO RICO', sub: 'La isla y la ciudad cambiaron de nombre', big: ['TESOROS', 'UN PUERTO RICO'], rev: ['w2', 'intercambiaron'], fx: 'treasure', tr: ['w3', 'puerto'], spk: {w4: 'PRI'}},
	{k: 'ESP', n: 'España', ids: ['z1', 'z2', 'z3', 'z4', 'z5', 'z6'], chip: 'TIERRA DE CONEJOS', sub: 'Del fenicio (según una teoría)', big: ['CONEJOS', '«TIERRA DE DAMANES»'], rev: ['z3', 'conejos'], fx: 'rabbits', tr: ['z4', 'nombre'], spk: {z5: 'ESP', z6: 'ARG'}},
];

// ---------- linea de tiempo ----------
const SECGAP = 1.3, HOLD = 1.4;
const firstOf = new Set(S.map((s) => s.ids[0]));
const lastOf = new Set(S.map((s) => s.ids[s.ids.length - 1]));
const GAP: Record<string, number> = {h1: 0.6, h2: 0.25, h3: 0.25, h4: 0.25, h5: 0.35, cta: 0.5, end: 1.0, s2: 0.6, d4: 0.2, z5: 0.4};
export const T: Record<string, {st: number; en: number; who: string; text: string}> = {};
let cur = 0;
for (const l of SCR as Ln[]) {
	cur += (firstOf.has(l.id) ? SECGAP : GAP[l.id] ?? 0.28) * FPS;
	const d = (vo[l.id] ?? 2) * FPS;
	T[l.id] = {st: Math.round(cur), en: Math.round(cur + d), who: l.who, text: l.text};
	cur += d;
	if (lastOf.has(l.id)) cur += HOLD * FPS;
}
export const NOM3_TOTAL = Math.round(cur + 3.5 * FPS);
const st = (id: string) => T[id].st;
const en = (id: string) => T[id].en;
const norm = (s: string) => s.toLowerCase().replace(/[^a-záéíóúñü0-9]/g, '');
const wAt = (id: string, w: string, fb = 0.5) => {
	const ws = wt[id] || [];
	const x = ws.find((q) => norm(q.w).startsWith(norm(w)));
	return Math.round(st(id) + (x ? Math.max(0, x.s) : fb * (en(id) - st(id)) / FPS) * FPS);
};
const SST = S.map((s) => st(s.ids[0]) - Math.round(SECGAP * FPS));
const SEN = S.map((s, i) => (i + 1 < S.length ? SST[i + 1] : st('end') - 30));

// ---------- camara ----------
type C = {x: number; y: number; z: number};
const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const fit = (ks: string[], pad = 1, dx = 0): C => {
	let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
	for (const k of ks) { const b = WORLD[k].b; x0 = Math.min(x0, b[0][0]); y0 = Math.min(y0, b[0][1]); x1 = Math.max(x1, b[1][0]); y1 = Math.max(y1, b[1][1]); }
	const z = clamp(Math.min((1920 * 0.42) / (x1 - x0), (1080 * 0.5) / (y1 - y0)) * pad, 0.9, 9);
	return {x: (x0 + x1) / 2 + dx / z, y: (y0 + y1) / 2 + 20 / z, z};
};
const CAMS: Record<string, C> = {
	ARG: {x: 1255, y: 1430, z: 2.15}, CHL: {x: 1225, y: 1390, z: 2.0}, URY: fit(['URY'], 0.62), PRY: fit(['PRY'], 0.75), BOL: fit(['BOL'], 0.85),
	PER: fit(['PER'], 0.85), ECU: fit(['ECU'], 0.6), COL: fit(['COL'], 0.75), VEN: {x: 1195, y: 935, z: 4.0}, BRA: fit(['BRA'], 0.95),
	PAN: fit(['PAN'], 0.55), CRI: fit(['CRI'], 0.6), NIC: fit(['NIC'], 0.7), HND: fit(['HND'], 0.75), SLV: fit(['GTM', 'HND', 'SLV'], 0.85),
	GTM: fit(['GTM'], 0.75), MEX: fit(['MEX'], 0.95), CUB: fit(['CUB'], 0.9), DOM: fit(['DOM'], 0.6), PRI: fit(['PRI', 'DOM'], 0.75), ESP: fit(['ESP'], 0.8),
};
type K = {t: number; c: C; d?: number};
const keys: K[] = [
	{t: 0, c: {x: 1180, y: 1110, z: 0.95}},
	{t: 20, c: {x: 1200, y: 1160, z: 1.05}, d: 200},
	{t: st('h2') - 10, c: {x: 1262, y: 1440, z: 1.85}, d: 60},
	{t: st('h3') - 10, c: {x: 1205, y: 915, z: 2.9}, d: 60},
	{t: st('h4') - 10, c: {x: 1003, y: 822, z: 8.5}, d: 60},
	{t: st('h5') - 5, c: {x: 1150, y: 1120, z: 1.05}, d: 70},
];
S.forEach((s, i) => keys.push({t: SST[i], c: CAMS[s.k], d: s.k === 'ESP' ? 150 : 85}));
// extras de camara
keys.push({t: st('a2') + 40, c: {x: 1270, y: 1400, z: 2.45}, d: 300});
keys.push({t: st('e3') - 20, c: fit(['PER', 'PAN', 'COL'], 0.9), d: 70});
keys.push({t: st('q3') - 10, c: {x: 1700, y: 1000, z: 0.62}, d: 80});
keys.push({t: st('q4') - 10, c: CAMS.ECU, d: 70});
keys.push({t: st('r5') - 10, c: fit(['BRA', 'VEN'], 0.95), d: 60});
keys.push({t: st('end') - 40, c: {x: 1350, y: 980, z: 0.82}, d: 110});
keys.sort((a, b) => a.t - b.t);
const camAt = (f: number): C => {
	let c = {...keys[0].c};
	for (let i = 1; i < keys.length; i++) {
		const k = keys[i];
		if (f < k.t) break;
		const p = ease(Math.min(1, (f - k.t) / (k.d ?? 70)));
		c = {x: c.x + (k.c.x - c.x) * p, y: c.y + (k.c.y - c.y) * p, z: Math.exp(Math.log(c.z) + (Math.log(k.c.z) - Math.log(c.z)) * p)};
	}
	c.z *= 1 + 0.012 * Math.sin(f / 240) + 0.015 * ((f % 1200) / 1200);
	return c;
};
const toS = (c: C, x: number, y: number) => [960 + (x - c.x) * c.z, 540 + (y - c.y) * c.z];

// posicion de la cara de cada pais (centro "bueno")
const FP: Record<string, [number, number]> = {ARG: [1262, 1395], CHL: [1192, 1300], URY: [1352, 1402], PRY: [1300, 1275], BOL: [1240, 1200], PER: [1110, 1110], ECU: [1083, 1018], COL: [1128, 975], VEN: [1215, 915], BRA: [1390, 1120], PAN: [1065, 896], CRI: [1022, 880], NIC: [1012, 838], HND: [1003, 815], SLV: [977, 830], GTM: [962, 800], MEX: [870, 690], CUB: [1080, 730], DOM: [1182, 768], PRI: [1219, 775], ESP: [1888, 505]};
const faceR = (k: string, c: C, mul = 1) => { const b = WORLD[k].b; return clamp(Math.min(b[1][0] - b[0][0], b[1][1] - b[0][1]) * c.z * 0.3 * mul, 56, 130); };

// ---------- HUD ----------
const HUD: React.FC<{f: number; show: number; idx: number}> = ({f, show, idx}) => {
	if (show <= 0) return null;
	const rv = S.map((s) => wAt(s.rev[0], s.rev[1], 0.5));
	const done = rv.filter((r) => f >= r).length;
	const cur = S[idx];
	return (
		<>
			<div style={{position: 'absolute', top: 22 - (1 - show) * 140, left: 960 - 440, width: 880, height: 92, background: INK, borderRadius: 26, border: '4px solid #fff', boxShadow: '0 10px 0 rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', padding: '0 22px', gap: 16}}>
				<svg width={64} height={64} viewBox="0 0 100 100"><rect x="8" y="20" width="84" height="60" rx="12" fill={YEL} stroke={INK} strokeWidth="6" /><text x="50" y="62" textAnchor="middle" fontFamily="Lilita" fontSize="34" fill={INK}>ABC</text><circle cx="80" cy="22" r="14" fill="#ee4646" stroke={INK} strokeWidth="5" /><text x="80" y="30" textAnchor="middle" fontFamily="Lilita" fontSize="22" fill="#fff">?</text></svg>
				<div style={{flex: 1}}>
					<div style={{display: 'flex', justifyContent: 'space-between', fontFamily: F1, color: '#fff', fontSize: 26, letterSpacing: 1}}>
						<span>¿QUÉ SIGNIFICA SU NOMBRE?</span><span style={{color: YEL}}>{done} / {S.length}</span>
					</div>
					<div style={{marginTop: 8, height: 22, borderRadius: 11, background: '#3a4766', overflow: 'hidden', display: 'flex', border: '2px solid #0b1328'}}>
						<div style={{width: `${(done / S.length) * 100}%`, background: `linear-gradient(90deg, ${YEL}, #ff8c2e)`}} />
					</div>
				</div>
			</div>
			<div style={{position: 'absolute', right: 24 - (1 - show) * 500, top: 150, width: 360}}>
				{S.slice(idx, idx + 6).map((s, j) => {
					const isCur = j === 0, dec = isCur && f >= rv[idx];
					const slide = (1 - easeOut((f - SST[idx]) / 18)) * 66;
					return (
						<div key={s.k} style={{height: 58, marginBottom: 8, transform: `translateY(${slide}px)`, opacity: 1 - j * 0.13, display: 'flex', alignItems: 'center', gap: 12, padding: '0 12px', background: isCur ? '#fff' : 'rgba(20,33,61,0.88)', borderRadius: 16, border: `3px solid ${isCur ? (dec ? YEL : '#9fb3d9') : 'rgba(255,255,255,0.25)'}`}}>
							<Flg k={s.k} w={52} />
							<div style={{flex: 1, fontFamily: F1, fontSize: s.n.length > 11 ? 19 : 24, color: isCur ? INK : '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{s.n.toUpperCase()}</div>
							{dec ? <div style={{fontFamily: F1, fontSize: s.chip.length > 12 ? 13 : s.chip.length > 8 ? 16 : 21, color: INK, background: YEL, borderRadius: 10, padding: '2px 8px', whiteSpace: 'nowrap', transform: `scale(${popT(f, rv[idx], 18)})`}}>{s.chip}</div> : <div style={{fontFamily: F1, fontSize: 22, color: isCur ? '#999' : '#8a95b0'}}>···</div>}
						</div>
					);
				})}
			</div>
			{f >= rv[idx] - 2 && (() => {
				const u = easeOut((f - rv[idx]) / 15) * show;
				return (
					<div style={{position: 'absolute', left: 26, bottom: 30 - (1 - u) * 60, opacity: u, maxWidth: 1180, background: INK, border: `5px solid ${YEL}`, borderRadius: 24, padding: '12px 18px', display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 10px 0 rgba(0,0,0,0.3)'}}>
						<Flg k={cur.k} w={88} />
						<div style={{minWidth: 0, marginRight: 10}}>
							<div style={{fontFamily: F1, fontSize: 36, color: '#fff', whiteSpace: 'nowrap'}}>{cur.n.toUpperCase()}</div>
							<div style={{fontFamily: F2, fontWeight: 600, fontSize: 22, color: '#c7d2ea', marginTop: 2, whiteSpace: 'nowrap'}}>{cur.sub}</div>
						</div>
						<div style={{fontFamily: F1, fontSize: 25, color: '#c7d2ea'}}>SIGNIFICA</div>
						<div style={{fontFamily: F1, fontSize: cur.chip.length > 14 ? 34 : 44, color: INK, background: YEL, borderRadius: 16, padding: '4px 18px', whiteSpace: 'nowrap', border: '3px solid #c79a00', transform: `scale(${popT(f, rv[idx], 18)})`}}>{cur.chip}</div>
					</div>
				);
			})()}
		</>
	);
};

// bocadillo (pantalla); si el q habla no se ve, sale en una medalla con su bandera
const Bubble: React.FC<{f: number; id: string; x: number; y: number; r: number}> = ({f, id, x, y, r}) => {
	const a = st(id), b = en(id);
	if (f < a - 3 || f > b + 14) return null;
	const words = T[id].text.replace(/\[[^\]]*\]\s*/g, '').split(' ');
	const shown = Math.ceil(words.length * clamp((f - a) / ((b - a) * 0.85) + 0.05));
	const u = popT(f, a - 3, 18) * (1 - clamp((f - b) / 12));
	const bw = 520;
	const right = x + r + 40 + bw < 1500;
	const bx = right ? x + r + 26 : x - r - 26 - bw;
	const by = clamp(y - r - 150, 130, 640);
	return (
		<div style={{position: 'absolute', left: clamp(bx, 20, 1500 - bw), top: by, width: bw, transform: `scale(${clamp(u)})`, transformOrigin: right ? 'left bottom' : 'right bottom'}}>
			<div style={{background: '#fff', border: `5px solid ${INK}`, borderRadius: 28, padding: '16px 22px', boxShadow: '0 8px 0 rgba(0,0,0,0.3)', fontFamily: F2, fontWeight: 700, fontSize: 34, lineHeight: 1.18, color: INK}}>
				<span>{words.slice(0, shown).join(' ')}</span><span style={{opacity: 0}}> {words.slice(shown).join(' ')}</span>
			</div>
			<svg width={60} height={40} style={{position: 'absolute', bottom: -34, [right ? 'left' : 'right']: 30} as React.CSSProperties}><path d={right ? 'M0 0 L18 36 L40 0 Z' : 'M20 0 L42 36 L60 0 Z'} fill="#fff" stroke={INK} strokeWidth={5} /></svg>
		</div>
	);
};

const LAT = ['MEX', 'GTM', 'SLV', 'HND', 'NIC', 'CRI', 'PAN', 'CUB', 'DOM', 'PRI', 'COL', 'VEN', 'ECU', 'PER', 'BOL', 'CHL', 'ARG', 'PRY', 'URY', 'BRA'];
const HOOKN: [string, string, number, number, number][] = [
	['ARG', 'ARGENTINA', 1268, 1450, 34], ['BRA', 'BRASIL', 1385, 1120, 40], ['VEN', 'VENEZUELA', 1213, 905, 24], ['COL', 'COLOMBIA', 1135, 965, 26],
	['PER', 'PERÚ', 1115, 1120, 26], ['CHL', 'CHILE', 1180, 1340, 0], ['BOL', 'BOLIVIA', 1236, 1205, 22], ['MEX', 'MÉXICO', 860, 690, 34], ['HND', 'HONDURAS', 1005, 812, 0],
];

export const VideoNom3: React.FC = () => {
	const f = useCurrentFrame();
	const cam = camAt(f);
	const inHook = f < SST[0];
	const si = inHook ? -1 : Math.max(0, SST.findIndex((s, i) => f >= s && f < (SST[i + 1] ?? 1e9)));
	const sec = si >= 0 ? S[si] : null;
	const isEnd = f >= st('end') - 40;
	// ---- hook (igual q la prueba) ----
	const tPlata = wAt('h2', 'plata'), tAgua = wAt('h3', 'agua'), tHund = wAt('h4', 'hund');
	// ---- banderas: hook todas, luego las ya vistas ----
	const flags: Record<string, number> = {};
	if (inHook || isEnd) LAT.concat(isEnd ? ['ESP'] : []).forEach((k) => { flags[k] = isEnd ? clamp((f - st('end') + 40) / 30) : 1; });
	S.forEach((s, i) => { if (si > i) flags[s.k] = 1; });
	if (sec) Object.values(sec.spk).concat(sec.extra || []).forEach((k) => { if (k !== sec.k) flags[k] = 1; });
	// ---- efecto del pais actual ----
	const tr = sec ? (sec.tr[0] === 's2' ? st('s2') : wAt(sec.tr[0], sec.tr[1], 0.5)) : 0;
	const u = f - tr;
	const secEnd = si >= 0 ? SEN[si] : 0;
	const fxT = sec ? clamp((f - tr + 6) / 16) * clamp((secEnd + 30 - f) / 20) : 0;
	const lift: {k: string; p: number; dx?: number; dy?: number; sc?: number}[] = [];
	if (sec && !isEnd) {
		const p = clamp((f - SST[si]) / 18);
		let dx = 0, dy = 0, sc = 1;
		if (sec.k === 'PER' && f >= tr) { const m = ease(clamp(u / 70)) * clamp((secEnd - 10 - f) / 40 + 1); dx = -48 * m; dy = -200 * m; sc = 1 - 0.45 * m; }
		if (sec.k === 'SLV') { const m = ease(clamp((f - st('s2')) / 50)) * (1 - ease(clamp((f - st('s4')) / 60))); dx = 12 * m; dy = -8 * m; }
		lift.push({k: sec.k, p, dx, dy, sc});
	}
	if (sec?.k === 'SLV') lift.unshift({k: 'HND', p: 1});
	// sink de honduras: baja en su seccion y sube cuando la rescata el salvador
	const dSink = wAt('d3', 'hund', 0.4);
	const pSinkS = f >= dSink && f < st('s2') + 20 ? clamp((f - dSink) / 50) : f >= st('s2') + 20 && f < SEN[S.findIndex((s) => s.k === 'SLV')] ? 1 - clamp((f - st('s2') - 20) / 90) : 0;
	const sinkHook = f >= tHund - 6 && f < st('h5') + 20 ? Math.min(1, (f - tHund + 6) / 16) * Math.min(1, (st('h5') + 20 - f) / 14) : 0;
	const pHook = f >= tHund && f < st('h5') + 20 ? Math.min(1, (f - tHund) / 50) : 0;
	const sinkT = Math.max(sinkHook, pSinkS > 0 ? clamp((f - dSink + 6) / 16) * (pSinkS > 0.02 ? 1 : pSinkS * 50) : 0);
	const sinkP = sinkHook > 0 ? pHook : pSinkS;
	// silver / agua (hook + sus secciones)
	const aPlata = wAt('a1', 'plata');
	const silverT = Math.max(f >= tPlata - 4 && f < st('h3') ? Math.min(1, (f - tPlata + 4) / 14) * Math.min(1, (st('h3') - f) / 10) : 0, sec?.k === 'ARG' ? clamp((f - aPlata + 4) / 18) : 0);
	const shine = f >= st('a3') - 6 && f < en('a4') + 20 ? Math.min(1, (f - st('a3') + 6) / 12) * Math.min(1, (en('a4') + 20 - f) / 15) : f >= tPlata && f < st('h3') ? 0.6 : 0;
	const vHouses = wAt('v1', 'aldeas');
	const waterT = Math.max(f >= tAgua - 4 && f < st('h4') ? Math.min(1, (f - tAgua + 4) / 14) * Math.min(1, (st('h4') - f) / 10) : 0, sec?.k === 'VEN' ? clamp((f - vHouses + 30) / 30) * clamp((secEnd + 30 - f) / 20) : 0, sec?.k === 'BRA' && f >= st('r5') ? 0.0 : 0);
	const hs = VENP.map((_, i) => (f < st('h4') && f >= tAgua ? tAgua + 6 + i * 3 : vHouses + 6 + i * 7));
	const fx = sec?.fx;
	// ---- caras ----
	const talk = (id: string) => (f >= st(id) && f < en(id) ? 0.45 + 0.45 * Math.sin(f / 2.4) : 0);
	type FS = {k: string; x: number; y: number; r: number; mood: Mood; open?: number; acc?: string};
	const faces: FS[] = [];
	if (inHook) {
		HOOKN.forEach(([k, , x, y, r]) => {
			if (!r) return;
			let mood: Mood = 'curious';
			if (k === 'ARG' && f >= tPlata && f < st('h3')) mood = 'love';
			if (k === 'BRA' && f >= tPlata && f < st('h3')) mood = 'shock';
			if (k === 'VEN' && f >= tAgua && f < st('h4')) mood = 'shock';
			if (k === 'COL' && f >= tAgua && f < st('h4')) mood = 'sad';
			faces.push({k, x, y, r: r * 1.5 * cam.z, mood});
		});
		if (f >= st('h4') - 10 && f < st('h5') + 20) faces.push({k: 'HND', x: 1005, y: 818 + 6 * pHook, r: 17 * cam.z * (1 - 0.45 * pHook), mood: 'shock'});
	} else if (sec && !isEnd) {
		const after = f >= tr;
		const main = sec.k;
		const speakers = Object.entries(sec.spk);
		const curSpk = speakers.find(([id]) => f >= st(id) - 3 && f < en(id) + 10);
		const moodMain: Mood = (() => {
			if (main === 'CHL' && after) return 'sad';
			if (main === 'HND' && after) return 'shock';
			if (main === 'COL' && f >= st('o4') - 5) return 'angry';
			if (main === 'PER' && after) return 'shock';
			if (main === 'BRA' && f >= st('r4') - 5 && f < en('r5')) return 'shock';
			if (main === 'ARG' && f >= wAt('a5', 'nunca', 0.4)) return 'sad';
			if (main === 'ESP' && f >= st('z5') - 5 && f < en('z5') + 10) return 'shock';
			return after ? 'happy' : 'curious';
		})();
		const acc = main === 'PRY' && after ? 'crown' : main === 'BOL' && after ? 'bicorne' : main === 'NIC' && after ? 'headdress' : main === 'SLV' && f >= st('s2') ? 'cape' : main === 'DOM' && after ? 'shades' : undefined;
		let [mx, my] = FP[main];
		const lf = lift.find((l) => l.k === main);
		if (lf) { mx += lf.dx || 0; my += lf.dy || 0; }
		const rMain = faceR(main, cam, main === 'BRA' ? 0.55 : main === 'MEX' ? 0.6 : main === 'CHL' ? 1.6 : main === 'ARG' ? 1.25 : main === 'PER' ? 0.8 : ['SLV', 'PRI', 'DOM', 'CRI', 'PAN'].includes(main) ? 1.5 : 1) * (lf?.sc ?? 1);
		faces.push({k: main, x: mx, y: main === 'HND' ? my + 6 * sinkP : my, r: rMain * (main === 'HND' ? 1 - 0.45 * sinkP : 1), mood: moodMain, open: curSpk && curSpk[1] === main ? talk(curSpk[0]) : 0, acc});
		const others = new Set<string>([...speakers.map(([, k]) => k), ...(sec.extra || [])]);
		others.delete(main);
		for (const k of others) {
			const id = speakers.find(([, kk]) => kk === k)?.[0];
			const m: Mood = k === 'CHL' && main === 'ARG' ? (f >= st('a3') - 10 && f < en('a4') + 30 ? 'angry' : 'curious') : k === 'ARG' && main === 'CHL' ? 'happy' : k === 'BRA' && main === 'PRY' ? 'happy' : k === 'VEN' ? 'happy' : k === 'HND' && main === 'SLV' ? (f >= st('s4') - 10 ? 'happy' : 'shock') : k === 'ARG' ? (main === 'CRI' ? 'angry' : 'happy') : k === 'COL' ? (f >= st('v4') - 10 ? 'angry' : 'sad') : 'curious';
			const [ox, oy] = FP[k];
			const rr = faceR(k, cam, k === 'BRA' ? 0.4 : k === 'ARG' ? 0.6 : k === 'CHL' ? 1.4 : 0.85);
			faces.push({k, x: ox, y: k === 'HND' ? oy + 6 * sinkP : oy, r: Math.max(44, Math.min(rr, rMain * 0.85)), mood: m, open: id ? talk(id) : 0});
		}
	}
	const faceIn = inHook ? popT(f, 24, 24) : sec ? popT(f, SST[si] + 10, 22) : 0;
	const scr = faces.map((q) => { const [x, y] = toS(cam, q.x, q.y); return {...q, sx: x, sy: y}; });
	// los q hablan fuera de pantalla -> medalla
	const badge = (k: string) => { const q = scr.find((s) => s.k === k); return !q || q.sx < 60 || q.sx > 1500 || q.sy < 120 || q.sy > 1000; };
	// ---- titulos del hook ----
	const hookTitle = popT(f, st('h1'), 22) * (1 - clamp((f - st('h2') + 8) / 10));
	const hook2 = popT(f, st('h5') + 8, 22) * (1 - clamp((f - SST[0] - 4) / 10));
	const hudShow = easeOut(clamp((f - SST[0]) / 25)) * (1 - easeOut(clamp((f - st('end') + 40) / 25)));
	const flash = Math.max(0, 1 - Math.abs(f - tPlata) / 8) * 0.45 + (sec?.k === 'ARG' ? Math.max(0, 1 - Math.abs(f - aPlata) / 8) * 0.55 : 0);
	const big = sec ? (() => { const a = wAt(sec.rev[0], sec.rev[1], 0.5); return {a, b: a + 150}; })() : null;
	return (
		<AbsoluteFill style={{background: '#0d3f73', overflow: 'hidden'}}>
			<Fonts />
			<FontsF />
			<FlagPreload flags={Object.values(FLAG)} />
			<MapClean cam={cam} f={f} flags={flags} lift={lift}>
				<Silver f={f} t={silverT} shine={shine} />
				<Water f={f} t={waterT} hs={hs} boat={waterT * (f > vHouses ? 1 : 0)} />
				<Sink f={f} t={sinkT} p={sinkP} />
				{fx === 'ice' && <FxIce f={f} t={fxT} />}
				{fx === 'birds' && <FxBirds f={f} t={fxT} u={u} />}
				{fx === 'equator' && <FxEquator f={f} t={clamp((f - wAt('q1', 'línea', 0.6) + 6) / 16) * clamp((secEnd + 30 - f) / 20)} split={clamp((f - st('q2')) / 30)} />}
				{fx === 'ships' && <FxShips f={f} t={fxT} />}
				{fx === 'ember' && <FxEmber f={f} t={fxT} />}
				{fx === 'fish' && <FxFish f={f} t={fxT} u={u} />}
				{fx === 'gold' && <FxGold f={f} t={fxT} u={u} />}
				{fx === 'lake' && <FxLake f={f} t={fxT} />}
				{fx === 'trees' && <FxTrees u={u} t={fxT} />}
				{fx === 'moon' && <FxMoon f={f} t={fxT} />}
				{fx === 'crops' && <FxCrops u={u} t={fxT} />}
				{fx === 'sunday' && <FxSunday f={f} u={u} t={fxT} />}
				{fx === 'treasure' && <FxTreasure f={f} u={u} t={fxT} />}
				{fx === 'rabbits' && <FxRabbits f={f} u={u} t={fxT} />}
				{fx === 'crown' && fxT > 0 && <path d={WORLD.PRY.d} fill="none" stroke="#FFD23F" strokeWidth={3} opacity={fxT * (0.6 + 0.3 * Math.sin(f / 10))} />}
				{fx === 'move' && f >= tr && fxT > 0 && <path d={`M${FP.PER[0]} ${FP.PER[1]} Q1020 1000 ${FP.PAN[0]} ${FP.PAN[1] + 10}`} fill="none" stroke="#fff" strokeWidth={2} strokeDasharray="6 5" opacity={fxT * 0.8} />}
			</MapClean>
			{/* luna en el cielo pa mexico */}
			{fx === 'moon' && fxT > 0 && (() => { const p = popT(f, tr, 30); return <div style={{position: 'absolute', left: 1180, top: 190, width: 220, height: 220, borderRadius: '50%', background: 'radial-gradient(circle at 38% 35%, #fffdf2, #dcd6c3 60%, #a9a28c)', boxShadow: '0 0 80px 30px rgba(255,250,220,0.45)', transform: `scale(${p})`, opacity: fxT}} />; })()}
			{/* caras */}
			<svg width={1920} height={1080} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				{scr.map((q, i) => {
					const shiver = q.k === 'CHL' && fx === 'ice' && f >= tr ? Math.sin(f * 1.7) * 3 : 0;
					const x = q.sx + shiver, y = q.sy, r = q.r * faceIn;
					if (r <= 1) return null;
					return (
						<g key={q.k}>
							{q.acc === 'cape' && <Cape x={x} y={y + r * 0.1} s={r * 1.3} wave={Math.sin(f / 6)} />}
							<FaceN x={x} y={y} r={r} mood={q.mood} open={q.open} f={f} seed={i + 3} />
							{q.acc === 'crown' && <Crown x={x} y={y - r * 0.95} s={r * 1.15 * popT(f, tr, 20)} r={-8} />}
							{q.acc === 'bicorne' && <Bicorne x={x} y={y - r * 0.85} s={r * 1.4 * popT(f, tr, 20)} r={-6} />}
							{q.acc === 'headdress' && <Headdress x={x} y={y - r * 0.75} s={r * 1.2 * popT(f, tr, 20)} />}
							{q.acc === 'shades' && <Shades x={x} y={y - r * 0.12} s={r * 1.05 * popT(f, tr, 18)} />}
						</g>
					);
				})}
			</svg>
			{/* medallas de los q hablan desde fuera */}
			{sec && Object.entries(sec.spk).map(([id, k]) => {
				if (!badge(k) || f < st(id) - 10 || f > en(id) + 20) return null;
				const p = popT(f, st(id) - 10, 18) * (1 - clamp((f - en(id) - 8) / 12));
				const x = 1380, y = 760, R = 70;
				return (
					<div key={id} style={{position: 'absolute', left: x - R, top: y - R, width: R * 2, height: R * 2, transform: `scale(${p})`}}>
						<div style={{position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', border: `6px solid #fff`, boxShadow: '0 8px 0 rgba(0,0,0,0.3)'}}><img src={staticFile(`flags/${FLAG[k]}.svg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></div>
						<svg width={R * 2} height={R * 2} style={{position: 'absolute', inset: 0, overflow: 'visible'}}><FaceN x={R} y={R + 4} r={R * 0.62} mood={k === 'ARG' ? (sec.k === 'CRI' ? 'angry' : 'happy') : 'happy'} open={f >= st(id) && f < en(id) ? 0.45 + 0.45 * Math.sin(f / 2.4) : 0} f={f} seed={7} /></svg>
					</div>
				);
			})}
			{/* etiquetas del hook */}
			{inHook && HOOKN.map(([k, n, x, y, r], i) => {
				const [sx, sy] = toS(cam, x, y);
				const s = (f < st('h2') - 6 ? popT(f, 30 + i * 4, 16) : f >= st('h5') ? popT(f, st('h5') + i * 4, 16) : 0) * 0.85;
				return <NameTag key={k} x={sx} y={sy + (r ? r * 1.5 * cam.z + 22 : 0)} t={n} s={s} />;
			})}
			{[[hookTitle, '¿Y SI CADA PAÍS FUERA', 'LO QUE DICE SU NOMBRE?'], [hook2, 'LATINOAMÉRICA', 'SEGÚN SU NOMBRE']].map(([p, a, b], i) => (p as number) > 0 && (
				<div key={i} style={{position: 'absolute', left: 0, right: 0, top: 40, display: 'flex', justifyContent: 'center', transform: `scale(${clamp(p as number, 0, 1.2)})`, transformOrigin: '50% 0'}}>
					<div style={{background: INK, border: '5px solid #fff', borderRadius: 30, padding: '14px 40px', boxShadow: '0 10px 0 rgba(0,0,0,0.3)', textAlign: 'center'}}>
						<div style={{fontFamily: F1, fontSize: 58, color: '#fff', lineHeight: 1.05}}>{a}</div>
						<div style={{fontFamily: F1, fontSize: 66, color: YEL, lineHeight: 1.05}}>{b}</div>
					</div>
				</div>
			))}
			{/* palabras gigantes del hook */}
			<BigWord f={f} a={tPlata} b={st('h3') - 6} l1="PLATA" x={560} y={320} />
			<BigWord f={f} a={tAgua} b={st('h4') - 6} l1="AGUA" x={620} y={330} />
			<BigWord f={f} a={tHund} b={st('h5') - 4} l1="¡SE HUNDE!" x={560} y={620} />
			{/* palabra gigante de cada pais */}
			{sec && big && <BigWord f={f} a={big.a} b={big.b} l1={sec.big[0]} l2={sec.big[1] || undefined} x={520} y={230} />}
			{/* extras de argentina (rio y sierra) */}
			{sec?.k === 'ARG' && f >= wAt('a2', 'río', 0.5) && f < st('a3') && (() => { const [rx, ry] = toS(cam, 1340, 1392); return <NameTag x={rx + 120} y={ry} t="RÍO DE LA PLATA" s={popT(f, wAt('a2', 'río', 0.5), 16)} />; })()}
			{sec?.k === 'ARG' && f >= wAt('a2', 'sierra', 0.3) - 4 && f < en('a5') + 10 && (() => {
				const p = popT(f, wAt('a2', 'sierra', 0.3) - 4, 18) * clamp((en('a5') + 10 - f) / 12);
				const q = f >= wAt('a5', 'nunca', 0.4) ? popT(f, wAt('a5', 'nunca', 0.4), 16) : 0;
				return (
					<div style={{position: 'absolute', left: 520, top: 690, transform: `translate(-50%,-50%) scale(${p})`}}>
						<svg width={300} height={220} viewBox="0 0 230 170" style={{overflow: 'visible'}}>
							<ellipse cx={115} cy={162} rx={110} ry={10} fill="#000" opacity={0.25} />
							<path d="M10 160 L80 40 L115 90 L150 20 L220 160Z" fill="#C9D1DB" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
							<path d="M80 40 L98 70 L88 64 L76 78 L66 64Z M150 20 L172 58 L158 52 L146 68 L134 54Z" fill="#fff" />
							{[[60, 120], [120, 130], [170, 110], [100, 100]].map(([x, y], i) => <Star4 key={i} x={x} y={y} s={9 + 4 * Math.sin(f / 9 + i)} o={0.9} />)}
							{q > 0 && <g transform={`translate(205 40) scale(${q})`}><circle r={30} fill="#ee4646" stroke={INK} strokeWidth={6} /><text y={15} textAnchor="middle" fontFamily="Lilita" fontSize={46} fill="#fff">?</text></g>}
						</svg>
						<div style={{textAlign: 'center', marginTop: -6}}><span style={{background: INK, color: '#fff', fontFamily: F1, fontSize: 26, padding: '4px 16px', borderRadius: 16}}>LA «SIERRA DE LA PLATA»</span></div>
					</div>
				);
			})()}
			{/* etiquetas utiles */}
			{sec?.k === 'PER' && f >= tr && (() => { const [px, py] = toS(cam, FP.PAN[0], FP.PAN[1] - 22); return <NameTag x={px} y={py} t="PANAMÁ" s={popT(f, tr + 30, 16) * clamp((secEnd - f) / 15)} />; })()}
			{sec?.k === 'ECU' && f >= wAt('q2', 'norte', 0.3) && f < st('q3') && (() => {
				const [ax, ay] = toS(cam, 1150, 985), [bx, by] = toS(cam, 1150, 1018);
				return <><NameTag x={ax + 70} y={ay - 20} t="↑ NORTE" s={popT(f, wAt('q2', 'norte', 0.3), 16)} /><NameTag x={bx + 70} y={by + 20} t="↓ SUR" s={popT(f, wAt('q2', 'sur', 0.7), 16)} /></>;
			})()}
			{sec?.k === 'COL' && f >= wAt('o2', 'venezuela', 0.2) && f < st('o3') && (() => {
				const pl: [string, number, number, string][] = [['VEN', 1215, 905, 'VENEZUELA ✓'], ['PAN', 1065, 896, 'PANAMÁ ✓'], ['COL', 1128, 975, 'COLOMBIA ✗']];
				return pl.map(([k, x, y, t], i) => { const [sx, sy] = toS(cam, x, y); return <NameTag key={k} x={sx} y={sy + 40} t={t} s={popT(f, wAt('o2', ['venezuela', 'panamá', 'colombia'][i], 0.3 + i * 0.3), 16)} />; });
			})()}
			{flash > 0 && <AbsoluteFill style={{background: '#fff', opacity: flash}} />}
			{/* boton suscribete */}
			{f >= st('cta') - 5 && f < en('cta') + 40 && (() => {
				const p = popT(f, st('cta') - 5, 20) * (1 - clamp((f - en('cta') - 25) / 15));
				const clicked = f > st('cta') + (en('cta') - st('cta')) * 0.45;
				return (
					<div style={{position: 'absolute', left: 960, top: 700, transform: `translate(-50%,-50%) scale(${p})`, display: 'flex', alignItems: 'center', gap: 18, background: clicked ? '#3a3a3a' : '#e62117', color: '#fff', fontFamily: F1, fontSize: 58, padding: '16px 44px', borderRadius: 24, border: '6px solid #fff', boxShadow: '0 10px 0 rgba(0,0,0,0.35)'}}>
						{clicked ? 'SUSCRITO ✓' : 'SUSCRÍBETE'}
						<svg width={56} height={56} viewBox="0 0 100 100"><path d="M50 12 Q28 12 26 40 V60 L16 74 H84 L74 60 V40 Q72 12 50 12Z M40 80 Q50 94 60 80" fill="#fff" stroke={INK} strokeWidth={5} /></svg>
					</div>
				);
			})()}
			<HUD f={f} show={hudShow} idx={Math.max(0, si)} />
			{/* bocadillos */}
			{sec && Object.entries(sec.spk).map(([id, k]) => {
				if (badge(k)) return <Bubble key={id} f={f} id={id} x={1380} y={760} r={70} />;
				const q = scr.find((s) => s.k === k)!;
				return <Bubble key={id} f={f} id={id} x={q.sx} y={q.sy} r={q.r} />;
			})}
			{/* final */}
			{isEnd && (() => {
				const p = popT(f, st('end'), 22);
				return (
					<div style={{position: 'absolute', left: 0, right: 0, top: 60, display: 'flex', justifyContent: 'center', transform: `scale(${p})`, transformOrigin: '50% 0'}}>
						<div style={{background: INK, border: '5px solid #fff', borderRadius: 30, padding: '16px 46px', boxShadow: '0 10px 0 rgba(0,0,0,0.3)', textAlign: 'center'}}>
							<div style={{fontFamily: F1, fontSize: 70, color: YEL, lineHeight: 1.05}}>¿Y TU PAÍS?</div>
							<div style={{fontFamily: F2, fontWeight: 700, fontSize: 34, color: '#fff', marginTop: 6}}>Déjalo en los comentarios 👇</div>
						</div>
					</div>
				);
			})()}
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 75% at 50% 50%, rgba(0,0,0,0) 62%, rgba(2,14,40,0.35) 100%)', pointerEvents: 'none'}} />
		</AbsoluteFill>
	);
};

// cues pa la mezcla
export const nom3Cues = () => {
	const sfx: [number, string, number][] = [];
	for (const id of Object.keys(T)) sfx.push([T[id].st, 'VO:' + id, 1]);
	sfx.push([wAt('h2', 'plata'), 'glass', 0.5], [wAt('h3', 'agua'), 'drop', 0.6], [wAt('h4', 'hund'), 'boom', 0.45], [st('h1'), 'riser', 0.35]);
	S.forEach((s, i) => {
		sfx.push([SST[i] + 4, 'whoosh_1', 0.3]);
		const rv = wAt(s.rev[0], s.rev[1], 0.5);
		sfx.push([rv, 'pop_2', 0.55]);
		const tr = s.tr[0] === 's2' ? st('s2') : wAt(s.tr[0], s.tr[1], 0.5);
		const snd: Record<string, string> = {silver: 'glass', ice: 'glass', birds: 'tick', crown: 'glass', bolivar: 'pop_3', move: 'riser', equator: 'tick', ships: 'drop', water: 'drop', ember: 'boom', fish: 'drop', gold: 'glass', lake: 'drop', sink: 'boom', rescue: 'riser', trees: 'pop_1', moon: 'glass', crops: 'pop_1', sunday: 'pop_3', treasure: 'glass', rabbits: 'pop_4'};
		sfx.push([tr, snd[s.fx] || 'pop_1', 0.45]);
		for (const id of Object.keys(s.spk)) sfx.push([st(id) - 4, 'pop_4', 0.4]);
	});
	sfx.push([st('cta') + Math.round((en('cta') - st('cta')) * 0.45), 'select', 0.6]);
	const mus: [number, string][] = [[0, 'Carefree'], [SST[9], 'Fluffing_a_Duck'], [SST[17], 'Carefree']];
	return {total: NOM3_TOTAL, music: mus, sfx};
};

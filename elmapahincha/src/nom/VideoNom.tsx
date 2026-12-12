import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, interpolate} from 'remotion';
import {Atlas, Fill, FaceSpec, FaceMood, INK} from '../v12/Atlas';
import {WORLD} from '../v5/WorldLayer5';
import {Fonts, LILITA, RUBIK} from '../fonts';
import {FlagPreload} from '../v2/Preload';
import iso from '../iso3flag.json';
import SCR from './script.json';
import VO from './vo.json';
import WT from './wt.json';

// ¿y si cada pais fuera lo q dice su nombre? — prueba 1 min
export const FPS = 60;
const FLAG = iso as Record<string, string>;
export const YEL = '#FFD23F';
type Ln = {id: string; who: string; text: string};
type Wd = {w: string; s: number; e: number};
const vo = VO as Record<string, number>;
const wt = WT as Record<string, Wd[]>;

// ---------- linea de tiempo ----------
const GAP: Record<string, number> = {h1: 0.6, h2: 0.25, h3: 0.25, h4: 0.25, h5: 0.35, a1: 0.9, a3: 0.25, a4: 0.15, a5: 0.3, v1: 1.0, v3: 0.3, v4: 0.15};
export const T: Record<string, {st: number; en: number; who: string; text: string}> = {};
let cur = 0;
for (const l of SCR as Ln[]) {
	cur += (GAP[l.id] ?? 0.2) * FPS;
	const d = (vo[l.id] ?? 2) * FPS;
	T[l.id] = {st: Math.round(cur), en: Math.round(cur + d), who: l.who, text: l.text};
	cur += d;
}
export const NOM_TOTAL = Math.round(cur + 1.2 * FPS);
export const st = (id: string) => T[id].st;
export const en = (id: string) => T[id].en;
// tiempo (frame) en q se dice una palabra de una linea
export const wAt = (id: string, w: string, fb = 0.5) => {
	const ws = wt[id] || [];
	const x = ws.find((q) => q.w.toLowerCase().replace(/[^a-záéíóúñü0-9]/g, '').startsWith(w));
	return Math.round(st(id) + (x ? x.s : fb * (en(id) - st(id)) / FPS) * FPS);
};

// ---------- camara suave ----------
export type K = {t: number; x: number; y: number; z: number; d?: number};
export const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
export const camAt = (keys: K[], f: number) => {
	let c = {x: keys[0].x, y: keys[0].y, z: keys[0].z};
	for (let i = 1; i < keys.length; i++) {
		const k = keys[i];
		if (f < k.t) break;
		const p = ease(Math.min(1, (f - k.t) / (k.d ?? 70)));
		c = {x: c.x + (k.x - c.x) * p, y: c.y + (k.y - c.y) * p, z: Math.exp(Math.log(c.z) + (Math.log(k.z) - Math.log(c.z)) * p)};
	}
	// zoom lento siempre, q nunca este quieto
	c.z *= 1 + 0.012 * Math.sin(f / 240) + f * 0.00001;
	return c;
};
export const toS = (c: {x: number; y: number; z: number}, x: number, y: number) => [960 + (x - c.x) * c.z, 540 + (y - c.y) * c.z];

// ---------- helpers ----------
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const pop = (f: number, at: number, d = 14) => {
	const p = Math.min(1, Math.max(0, (f - at) / d));
	return p <= 0 ? 0 : 1 + Math.sin(p * Math.PI) * 0.18 * (1 - p) - (1 - p) * 0.4 * (1 - p);
};
export const fade = (f: number, a: number, b: number, d = 12) => Math.min(Math.max(0, (f - a) / d), Math.max(0, (b - f) / d), 1);
const Txt: React.FC<{children: React.ReactNode; s: number; c?: string; style?: React.CSSProperties}> = ({children, s, c = '#fff', style}) => (
	<span style={{fontFamily: LILITA, fontSize: s, color: c, WebkitTextStroke: `${s * 0.13}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${s * 0.07}px 0 ${INK}`, lineHeight: 1.02, whiteSpace: 'nowrap', ...style}}>{children}</span>
);

// ---------- subtitulos palabra a palabra ----------
const KEYW = ['argentina', 'argentum', 'argéntum', 'plata', 'plata.', 'venezuela', 'venecia', 'agua', 'honduras', 'mar', 'latinoamérica', 'río', 'maracaibo', 'nombre', 'sierra', 'nunca', 'pequeña', 'caribe', 'sur'];
const Captions: React.FC<{f: number}> = ({f}) => {
	const id = Object.keys(T).find((k) => T[k].who === 'N' && f >= T[k].st - 4 && f < T[k].en + 10);
	if (!id) return null;
	const ws = wt[id] || [];
	const t = (f - T[id].st) / FPS;
	// trozos de max 3 palabras / 20 letras
	const ch: Wd[][] = [];
	let c: Wd[] = [];
	for (const w of ws) {
		const len = c.reduce((a, q) => a + q.w.length + 1, 0);
		if (c.length && (c.length >= 3 || len + w.w.length > 20 || /[.,?!…:]$/.test(c[c.length - 1].w))) { ch.push(c); c = []; }
		c.push(w);
	}
	if (c.length) ch.push(c);
	const k = ch.findIndex((q, i) => t < (ch[i + 1]?.[0].s ?? 1e9));
	const cc = ch[Math.max(0, k)];
	if (!cc) return null;
	const a0 = cc[0].s;
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 900, display: 'flex', justifyContent: 'center', gap: 22}}>
			{cc.map((w, i) => {
				const on = t >= w.s - 0.03;
				const key = KEYW.includes(w.w.toLowerCase().replace(/[¿¡.,…:!?«»]/g, ''));
				const sc = interpolate(t - w.s, [-0.05, 0.05, 0.2], [0.85, 1.12, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
				return <span key={i} style={{display: 'inline-block', transform: `scale(${on ? sc : 0.85})`, opacity: on ? 1 : t >= a0 - 0.05 ? 0.0 : 0}}><Txt s={76} c={key ? YEL : '#fff'}>{w.w.toUpperCase()}</Txt></span>;
			})}
		</div>
	);
};

// ---------- titulo de arriba ----------
const TopTitle: React.FC<{f: number; a: number; b: number; l1: string; l2?: string; small?: string; mini?: boolean}> = ({f, a, b, l1, l2, small}) => {
	const p = pop(f, a, 16) * fade(f, a, b, 10);
	if (p <= 0) return null;
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 36, textAlign: 'center', transform: `scale(${p})`, transformOrigin: '50% 0%'}}>
			<div><Txt s={84}>{l1}</Txt></div>
			{l2 && <div style={{marginTop: -4}}><Txt s={92} c={YEL}>{l2}</Txt></div>}
			{small && <div style={{marginTop: 2}}><Txt s={40}>{small}</Txt></div>}
		</div>
	);
};

// ---------- bocadillo ----------
const Bubble: React.FC<{f: number; id: string; x: number; y: number; side?: 1 | -1}> = ({f, id, x, y, side = 1}) => {
	const a = st(id) - 4, b = en(id) + 14;
	const p = pop(f, a, 12) * fade(f, a, b, 8);
	if (p <= 0) return null;
	const text = T[id].text.replace(/\[[^\]]*\]\s*/g, '');
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(${side > 0 ? '-20%' : '-80%'}, -100%) scale(${p})`, transformOrigin: side > 0 ? '20% 100%' : '80% 100%'}}>
			<div style={{background: '#fff', border: `6px solid ${INK}`, borderRadius: 28, padding: '16px 26px', maxWidth: 520, fontFamily: RUBIK, fontWeight: 800, fontSize: 38, lineHeight: 1.12, color: INK, textAlign: 'center', textTransform: 'uppercase', boxShadow: '0 8px 0 rgba(0,0,0,0.3)'}}>{text}</div>
			<svg width={60} height={40} style={{position: 'absolute', left: side > 0 ? '20%' : '80%', bottom: -34, marginLeft: -30}}><path d="M10 0 L50 0 L30 36Z" fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><rect x={8} y={-6} width={44} height={9} fill="#fff" /></svg>
		</div>
	);
};

// ---------- efectos en coordenadas de mundo ----------
export const ARGP: [number, number][] = [[1250, 1300], [1305, 1335], [1282, 1395], [1242, 1450], [1268, 1505], [1232, 1560], [1250, 1612], [1325, 1365], [1222, 1345], [1290, 1450], [1215, 1500]];
export const VENP: [number, number][] = [[1178, 882], [1212, 902], [1245, 888], [1168, 925], [1200, 945], [1252, 932], [1232, 966], [1155, 900], [1268, 908], [1192, 868], [1222, 925]];
export const Star4: React.FC<{x: number; y: number; s: number; o: number}> = ({x, y, s, o}) => (
	<path d={`M${x} ${y - s} Q${x + s * 0.12} ${y - s * 0.12} ${x + s} ${y} Q${x + s * 0.12} ${y + s * 0.12} ${x} ${y + s} Q${x - s * 0.12} ${y + s * 0.12} ${x - s} ${y} Q${x - s * 0.12} ${y - s * 0.12} ${x} ${y - s}Z`} fill="#fff" opacity={o} />
);
export const Silver: React.FC<{f: number; t: number; shine: number}> = ({f, t, shine}) => {
	if (t <= 0) return null;
	const A = WORLD.ARG, b = A.b;
	const sx = b[0][0] - 120 + ((f * 2.2) % 420);
	return (
		<g>
			<defs>
				<linearGradient id="slv" gradientUnits="userSpaceOnUse" x1={b[0][0]} y1={b[0][1]} x2={b[1][0] + 40} y2={b[1][1]}>
					<stop offset="0" stopColor="#F2F5F9" /><stop offset="0.18" stopColor="#7D8897" /><stop offset="0.36" stopColor="#FFFFFF" /><stop offset="0.52" stopColor="#6A7483" />
					<stop offset="0.7" stopColor="#E3E8EE" /><stop offset="0.86" stopColor="#8B95A3" /><stop offset="1" stopColor="#DDE3EA" />
				</linearGradient>
				<clipPath id="argc"><path d={A.d} /></clipPath>
				<radialGradient id="glw"><stop offset="0" stopColor="#fff" stopOpacity={0.8} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></radialGradient>
			</defs>
			{shine > 0 && (
				<g opacity={shine * 0.85} transform={`translate(${A.c[0]} ${A.c[1]}) rotate(${f * 0.25})`}>
					{Array.from({length: 14}, (_, i) => <path key={i} d={`M0 0 L${Math.cos(i * 0.449) * 600} ${Math.sin(i * 0.449) * 600} L${Math.cos(i * 0.449 + 0.12) * 600} ${Math.sin(i * 0.449 + 0.12) * 600}Z`} fill="#fff" opacity={0.35} />)}
					<circle r={220} fill="url(#glw)" />
				</g>
			)}
			<g opacity={t}>
				<path d={A.d} fill="url(#slv)" />
				<image href={staticFile('tex/relief.jpg')} x={0} y={20} width={3830} height={1720} preserveAspectRatio="none" clipPath="url(#argc)" style={{mixBlendMode: 'multiply'}} opacity={0.8} />
				<g clipPath="url(#argc)"><rect x={sx} y={b[0][1] - 50} width={40} height={500} fill="#fff" opacity={0.55} transform={`rotate(-25 ${sx} ${b[0][1]})`} /></g>
				<path d={A.d} fill="none" stroke="#fff" strokeWidth={2.2} opacity={0.7} /><path d={A.d} fill="none" stroke="#3D4652" strokeWidth={1} />
			</g>
			{ARGP.map(([x, y], i) => {
				const ph = (f / 26 + rnd(i) * 6) % 3;
				const o = ph < 1 ? Math.sin(ph * Math.PI) : 0;
				return <Star4 key={i} x={x} y={y} s={(7 + rnd(i + 9) * 8) * (0.6 + o * 0.5)} o={o * t} />;
			})}
		</g>
	);
};
export const House: React.FC<{x: number; y: number; s: number; o: number}> = ({x, y, s, o}) => (
	<g transform={`translate(${x} ${y}) scale(${s / 20})`} opacity={o}>
		<path d="M-7 4 V14 M-2 4 V14 M3 4 V14 M8 4 V14" stroke="#5A3A22" strokeWidth={1.6} />
		<rect x={-9} y={-4} width={18} height={9} fill="#C68A4E" stroke={INK} strokeWidth={1.2} />
		<path d="M-11 -4 L0 -12 L11 -4Z" fill="#C0392B" stroke={INK} strokeWidth={1.2} strokeLinejoin="round" />
		<rect x={-2} y={-1} width={4} height={6} fill="#5A3A22" />
		<path d="M-12 14 q3 -2 6 0 t6 0 t6 0 t6 0" stroke="#fff" strokeWidth={1.1} fill="none" opacity={0.8} />
	</g>
);
export const Water: React.FC<{f: number; t: number; hs: number[]; boat: number}> = ({f, t, hs, boat}) => {
	if (t <= 0) return null;
	const V = WORLD.VEN, b = V.b;
	const bx = b[0][0] + 20 + ((f * 0.35) % 110);
	return (
		<g>
			<defs>
				<clipPath id="venc"><path d={V.d} /></clipPath>
				<linearGradient id="wat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#62C8FF" /><stop offset="1" stopColor="#1C6FD0" /></linearGradient>
			</defs>
			<g clipPath="url(#venc)" opacity={t}>
				<rect x={b[0][0] - 5} y={b[0][1] - 5} width={160} height={160} fill="url(#wat)" />
				{Array.from({length: 16}, (_, i) => {
					const y = b[0][1] + i * 9 + Math.sin(f / 20 + i) * 1.5;
					return <path key={i} d={`M${b[0][0] - 20 + ((f * 0.4 + i * 13) % 18)} ${y} q4 -2.5 8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0`} stroke="#fff" strokeWidth={1.1} fill="none" opacity={0.45} />;
				})}
			</g>
			{VENP.map(([x, y], i) => <House key={i} x={x} y={y} s={13 * pop(f, hs[i] ?? 1e9, 10)} o={Math.min(1, Math.max(0, (f - (hs[i] ?? 1e9)) / 6))} />)}
			{boat > 0 && (
				<g transform={`translate(${bx} ${b[0][1] + 75}) scale(0.9)`} opacity={boat}>
					<path d="M-14 0 Q0 6 14 0 L16 -4 Q0 2 -16 -4Z" fill="#111" stroke="#fff" strokeWidth={0.6} />
					<path d="M5 -3 L9 -14" stroke="#7A4A22" strokeWidth={1.2} /><circle cx={0} cy={-7} r={2.6} fill="#2a2a2a" /><path d="M0 -4.5 V-1" stroke="#2a2a2a" strokeWidth={2} />
				</g>
			)}
		</g>
	);
};
export const Sink: React.FC<{f: number; t: number; p: number}> = ({f, t, p}) => {
	if (t <= 0) return null;
	const H = WORLD.HND;
	const [cx, cy] = H.c;
	const sc = 1 - 0.55 * p;
	const b = H.b;
	return (
		<g>
			<defs>
				<radialGradient id="abyss" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#010714" /><stop offset="0.55" stopColor="#06306B" /><stop offset="1" stopColor="#1C5FA8" stopOpacity={0} /></radialGradient>
				<clipPath id="hndc"><path d={H.d} /></clipPath>
			</defs>
			{/* remolino en el mar */}
			<g opacity={t}>
				<circle cx={cx} cy={cy + 2} r={48} fill="url(#abyss)" />
				<g transform={`translate(${cx} ${cy + 2}) rotate(${f * 4})`} fill="none" stroke="#9FE3FF" strokeWidth={1.3} strokeLinecap="round" opacity={0.75}>
					{[10, 18, 26, 34, 42].map((r, i) => <path key={i} d={`M${r} 0 A${r} ${r * 0.75} 0 0 1 ${-r * 0.7} ${r * 0.55}`} transform={`rotate(${i * 67})`} />)}
				</g>
			</g>
			{/* el pais se va pa abajo */}
			<path d={H.d} fill="#03142E" opacity={t * 0.9} />
			<g transform={`translate(${cx} ${cy + 6 * p}) scale(${sc}) translate(${-cx} ${-cy})`} opacity={1 - 0.5 * p}>
				<image href={staticFile('flags/hn.svg')} x={b[0][0]} y={b[0][1]} width={b[1][0] - b[0][0]} height={b[1][1] - b[0][1]} preserveAspectRatio="none" clipPath="url(#hndc)" />
				<path d={H.d} fill="none" stroke={INK} strokeWidth={0.8} />
			</g>
			{Array.from({length: 12}, (_, i) => {
				const ph = ((f + i * 17) % 70) / 70;
				return <circle key={i} cx={cx - 30 + rnd(i) * 60} cy={cy + 12 - ph * 34} r={1 + rnd(i + 3) * 1.8} fill="none" stroke="#fff" strokeWidth={0.6} opacity={t * (1 - ph)} />;
			})}
		</g>
	);
};

// ---------- composicion ----------
const LAT = ['MEX', 'GTM', 'SLV', 'HND', 'NIC', 'CRI', 'PAN', 'CUB', 'DOM', 'HTI', 'PRI', 'COL', 'VEN', 'ECU', 'PER', 'BOL', 'CHL', 'ARG', 'PRY', 'URY', 'BRA', 'GUY', 'SUR', 'BLZ', 'JAM', 'TTO'];
const NAMES: [string, string, number, number][] = [['ARG', 'ARGENTINA', 1268, 1440], ['BRA', 'BRASIL', 1380, 1110], ['VEN', 'VENEZUELA', 1213, 905], ['COL', 'COLOMBIA', 1135, 955], ['PER', 'PERÚ', 1115, 1120], ['CHL', 'CHILE', 1185, 1330], ['BOL', 'BOLIVIA', 1236, 1205], ['ECU', 'ECUADOR', 1075, 1015], ['PRY', 'PARAGUAY', 1310, 1290], ['URY', 'URUGUAY', 1352, 1405], ['MEX', 'MÉXICO', 860, 700], ['HND', 'HONDURAS', 1005, 812]];

export const VideoNom: React.FC = () => {
	const f = useCurrentFrame();
	// momentos clave
	const tPlata = wAt('h2', 'plata');
	const tAgua = wAt('h3', 'agua');
	const tHund = wAt('h4', 'hund');
	const aPlata = wAt('a1', 'plata');
	const vHouses = wAt('v1', 'aldeas');
	const keys: K[] = [
		{t: 0, x: 1180, y: 1140, z: 0.92},
		{t: 20, x: 1200, y: 1180, z: 1.02, d: 200},
		{t: st('h2') - 10, x: 1262, y: 1440, z: 1.85, d: 60},
		{t: st('h3') - 10, x: 1205, y: 915, z: 2.9, d: 60},
		{t: st('h4') - 10, x: 1003, y: 822, z: 8.5, d: 60},
		{t: st('h5') - 5, x: 1150, y: 1120, z: 1.05, d: 70},
		{t: st('a1') - 30, x: 1270, y: 1430, z: 2.15, d: 90},
		{t: st('a2') + 40, x: 1295, y: 1395, z: 2.5, d: 300},
		{t: st('a4') - 25, x: 1245, y: 1420, z: 2.25, d: 50},
		{t: st('v1') - 40, x: 1190, y: 930, z: 4.2, d: 100},
		{t: st('v4') - 25, x: 1170, y: 935, z: 3.6, d: 50},
	];
	const cam = camAt(keys, f);
	// fills: banderas en latam (y el resto beige)
	const fills: Record<string, Fill> = {};
	Object.keys(FLAG).forEach((k) => { if (WORLD[k]) fills[k] = {flag: FLAG[k]}; });
	const focus = f >= st('a1') - 30 && f < st('v1') - 30 ? 'ARG' : f >= st('v1') - 30 ? 'VEN' : null;
	if (focus) fills[focus] = {...fills[focus], lift: 1};
	// caras
	const talk = (id: string) => (f >= st(id) && f < en(id) ? 0.5 + 0.5 * Math.sin(f / 2.6) : 0);
	const pS = f >= tHund && f < st('h5') + 20 ? Math.min(1, (f - tHund) / 50) : 0;
	const faces: Record<string, FaceSpec> = {};
	const mood = (k: string): FaceMood => {
		if (k === 'ARG') return f >= tPlata && f < st('h3') ? 'love' : f >= st('a3') && f < st('a5') ? 'happy' : f >= aPlata && f < st('v1') ? 'happy' : 'neutral';
		if (k === 'CHL') return f >= st('a3') - 10 && f < en('a4') + 30 ? 'angry' : 'neutral';
		if (k === 'VEN') return f >= tAgua && f < st('h4') ? 'shock' : f >= st('v2') ? 'happy' : f >= vHouses ? 'shock' : 'neutral';
		if (k === 'COL') return f >= st('v4') - 10 ? 'angry' : f >= vHouses + 40 ? 'worried' : 'neutral';
		if (k === 'HND') return f >= st('h4') && f < st('h5') + 30 ? 'panic' : 'neutral';
		if (k === 'BRA') return f >= tPlata && f < st('h3') ? 'shock' : 'neutral';
		return (['neutral', 'happy', 'smug', 'neutral', 'worried'] as FaceMood[])[(k.charCodeAt(0) + k.charCodeAt(2)) % 5];
	};
	LAT.forEach((k, i) => { if (WORLD[k]) faces[k] = {mood: mood(k), dx: k === 'CHL' ? -6 : 0, dy: k === 'CHL' ? -60 : k === 'HND' ? 6 * pS : 0, size: k === 'ARG' || k === 'VEN' ? 1.15 : k === 'CHL' ? 0.55 : k === 'HND' ? 0.95 * (1 - 0.45 * pS) : 0.95, max: 200, look: [0.3 * Math.sin(f / 90 + i), 0.15 * Math.cos(f / 70 + i)], talk: k === 'ARG' ? talk('a3') : k === 'CHL' ? talk('a4') : k === 'VEN' ? talk('v3') : k === 'COL' ? talk('v4') : 0, blink: ((f + i * 37) % 200) < 6 ? 1 : 0}; });
	// transformaciones
	const silverT = Math.max(f >= tPlata - 4 && f < st('h3') ? Math.min(1, (f - tPlata + 4) / 14) * Math.min(1, (st('h3') - f) / 10) : 0, f >= aPlata - 4 ? Math.min(1, (f - aPlata + 4) / 18) : 0);
	const shine = f >= st('a3') - 6 && f < en('a4') + 20 ? Math.min(1, (f - st('a3') + 6) / 12) * Math.min(1, (en('a4') + 20 - f) / 15) : f >= tPlata && f < st('h3') ? 0.6 : 0;
	const waterT = Math.max(f >= tAgua - 4 && f < st('h4') ? Math.min(1, (f - tAgua + 4) / 14) * Math.min(1, (st('h4') - f) / 10) : 0, f >= vHouses - 30 ? Math.min(1, (f - vHouses + 30) / 30) : 0);
	const hs = VENP.map((_, i) => (f < st('h4') && f >= tAgua ? tAgua + 6 + i * 3 : vHouses + 6 + i * 7));
	const sinkT = f >= tHund - 6 && f < st('h5') + 20 ? Math.min(1, (f - tHund + 6) / 16) * Math.min(1, (st('h5') + 20 - f) / 14) : 0;
	const top = (
		<>
			<Silver f={f} t={silverT} shine={shine} />
			<Water f={f} t={waterT} hs={hs} boat={waterT * (f > vHouses ? 1 : 0)} />
			<Sink f={f} t={sinkT} p={Math.min(1, Math.max(0, (f - tHund) / 50))} />
		</>
	);
	// nombres en el hook
	const namesOn = f < st('h2') - 6 ? 1 : f >= st('h5') && f < st('a1') - 30 ? 1 : 0;
	const [axS, ayS] = toS(cam, WORLD.ARG.c[0] + 10, WORLD.ARG.c[1] - 70);
	const [cxS, cyS] = toS(cam, WORLD.CHL.c[0] - 10, 1300);
	const [vxS, vyS] = toS(cam, WORLD.VEN.c[0] + 15, WORLD.VEN.c[1] - 25);
	const [kxS, kyS] = toS(cam, WORLD.COL.c[0], WORLD.COL.c[1] - 20);
	const flash = Math.max(0, 1 - Math.abs(f - tPlata) / 8) * 0.5 + Math.max(0, 1 - Math.abs(f - aPlata) / 8) * 0.6;
	return (
		<AbsoluteFill style={{background: '#1C5FA8', overflow: 'hidden'}}>
			<Fonts />
			<FlagPreload flags={Object.values(FLAG)} />
			<Atlas cam={cam} fills={fills} faces={faces}>{top}</Atlas>
			{namesOn > 0 && NAMES.map(([k, n, x, y], i) => {
				const [sx, sy] = toS(cam, x, y + 26);
				const p = pop(f, (f < st('h2') ? 30 : st('h5')) + i * 4, 12);
				return <div key={k} style={{position: 'absolute', left: sx, top: sy, transform: `translate(-50%,-50%) scale(${p * 0.9})`}}><Txt s={30}>{n}</Txt></div>;
			})}
			{/* titulos */}
			<TopTitle f={f} a={st('h1')} b={st('h2') - 4} l1="¿Y SI CADA PAÍS FUERA" l2="LO QUE DICE SU NOMBRE?" />
			<TopTitle f={f} a={st('h5') + 10} b={st('a1') - 20} l1="LATINOAMÉRICA" l2="SEGÚN SU NOMBRE" />
			<TopTitle f={f} a={wAt('a1', 'argéntum', 0.6) - 6} b={en('a5') + 20} l1="ARGENTUM" l2="= PLATA" small="(LATÍN)" />
			<TopTitle f={f} a={wAt('v2', 'venezuela', 0.5) - 6} b={NOM_TOTAL + 99} l1="VENEZUELA =" l2="«PEQUEÑA VENECIA»" small="(AÑO 1499)" />
			{/* rio de la plata */}
			{f >= wAt('a2', 'río', 0.5) && f < st('a3') && (() => {
				const [rx, ry] = toS(cam, 1345, 1395);
				const p = pop(f, wAt('a2', 'río', 0.5), 12);
				return <div style={{position: 'absolute', left: rx, top: ry, transform: `translate(-10%,-50%) scale(${p})`}}><div style={{background: '#fff', border: `5px solid ${INK}`, borderRadius: 18, padding: '6px 16px', fontFamily: RUBIK, fontWeight: 800, fontSize: 30, color: INK}}>RÍO DE LA PLATA</div></div>;
			})()}
			{/* sierra de plata con interrogante */}
			{f >= wAt('a2', 'sierra', 0.3) - 4 && f < en('a5') + 10 && (() => {
				const [mx, my] = [1600, 740];
				const p = pop(f, wAt('a2', 'sierra', 0.3) - 4, 14) * fade(f, 0, en('a5') + 10, 12);
				const q = f >= wAt('a5', 'nunca', 0.4) ? pop(f, wAt('a5', 'nunca', 0.4), 12) : 0;
				return (
					<div style={{position: 'absolute', left: mx, top: my, transform: `translate(-50%,-80%) scale(${p * 1.45})`}}>
						<svg width={230} height={170} viewBox="0 0 230 170" style={{overflow: 'visible'}}>
							<path d="M10 160 L80 40 L115 90 L150 20 L220 160Z" fill="#C9D1DB" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
							<path d="M80 40 L98 70 L88 64 L76 78 L66 64Z M150 20 L172 58 L158 52 L146 68 L134 54Z" fill="#fff" />
							{[[60, 120], [120, 130], [170, 110], [100, 100]].map(([x, y], i) => <Star4 key={i} x={x} y={y} s={9 + 4 * Math.sin(f / 9 + i)} o={0.9} />)}
							{q > 0 && <text x={200} y={40} fontFamily="Lilita" fontSize={90} fill={YEL} stroke={INK} strokeWidth={8} paintOrder="stroke" transform={`scale(${q})`} style={{transformOrigin: '200px 40px'}}>?</text>}
						</svg>
					</div>
				);
			})()}
			{/* flash blanco al volverse plata */}
			{flash > 0 && <AbsoluteFill style={{background: '#fff', opacity: flash}} />}
			{/* bocadillos */}
			<Bubble f={f} id="a3" x={axS} y={ayS} />
			<Bubble f={f} id="a4" x={cxS} y={cyS} side={-1} />
			<Bubble f={f} id="v3" x={vxS + 150} y={vyS + 120} />
			<Bubble f={f} id="v4" x={kxS} y={kyS + 20} side={-1} />
			{/* sin subtitulos (Jordi no los quiere en el largo) */}
			{/* vineta */}
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 70% at 50% 50%, rgba(0,0,0,0) 60%, rgba(2,14,40,0.45) 100%)', pointerEvents: 'none'}} />
		</AbsoluteFill>
	);
};

// cues pal mezclador
export const nomCues = () => {
	const sfx: [number, string, number][] = [];
	for (const id of Object.keys(T)) sfx.push([T[id].st, 'VO:' + id, 1]);
	sfx.push([wAt('h2', 'plata'), 'glass', 0.5], [wAt('h3', 'agua'), 'drop', 0.6], [wAt('h4', 'hund'), 'boom', 0.45]);
	sfx.push([st('h1'), 'riser', 0.35], [wAt('a1', 'plata'), 'glass', 0.55], [wAt('a2', 'río', 0.5), 'pop_2', 0.5], [wAt('a2', 'sierra', 0.3), 'pop_3', 0.5]);
	sfx.push([st('a3') - 4, 'pop_1', 0.5], [st('a4') - 4, 'pop_4', 0.5], [st('v3') - 4, 'pop_1', 0.5], [st('v4') - 4, 'pop_4', 0.5], [wAt('v1', 'aldeas'), 'drop', 0.5]);
	for (let i = 0; i < 6; i++) sfx.push([wAt('v1', 'aldeas') + 6 + i * 14, 'tick', 0.35]);
	return {total: NOM_TOTAL, music: [[0, 'Carefree']], sfx};
};

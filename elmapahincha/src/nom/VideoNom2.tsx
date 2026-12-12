import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {WORLD} from '../v5/WorldLayer5';
import {Fonts, LILITA} from '../fonts';
import {FlagPreload} from '../v2/Preload';
import iso from '../iso3flag.json';
import {T, NOM_TOTAL, st, en, wAt, K, camAt, toS, rnd, pop, fade, Silver, Water, Sink, VENP, Star4, YEL} from './VideoNom';

// v2: estilo limpio = motor del mapa hincha (relieve, banderas, transformaciones)
// + estilo pais-por-pais (mar liso con reticula, tierra clara, pais activo levantado, HUD navy)
const FLAG = iso as Record<string, string>;
export const INK = '#14213d';
export const F1 = LILITA;
export const F2 = "'FredokaX', 'Arial Rounded MT Bold', sans-serif";
const W = 1920, H = 1080;
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const back = (u: number) => { u = clamp(u); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
export const easeOut = (u: number) => 1 - Math.pow(1 - clamp(u), 3);
export const popT = (f: number, a: number, d = 20) => (f < a ? 0 : back((f - a) / d));

export const FontsF: React.FC = () => {
	const [h] = useState(() => delayRender('fredoka', {timeoutInMilliseconds: 20000}));
	useEffect(() => {
		const d: any = document;
		const fin = () => continueRender(h);
		Promise.all([d.fonts.load("700 40px 'FredokaX'"), d.fonts.load("600 40px 'FredokaX'")]).then(fin, fin);
	}, [h]);
	return <style>{`
@font-face{font-family:'FredokaX';src:url(${staticFile('fonts/fredoka700.woff2')}) format('woff2');font-weight:700;font-display:block}
@font-face{font-family:'FredokaX';src:url(${staticFile('fonts/fredoka700-ext.woff2')}) format('woff2');font-weight:700;unicode-range:U+0100-024F}
@font-face{font-family:'FredokaX';src:url(${staticFile('fonts/fredoka600.woff2')}) format('woff2');font-weight:600;font-display:block}`}</style>;
};

// ---------- mapa limpio ----------
const KEYS = Object.keys(WORLD);
type Cam = {x: number; y: number; z: number};
export const MapClean: React.FC<{cam: Cam; f: number; flags: Record<string, number>; lift?: {k: string; p: number; dx?: number; dy?: number; sc?: number}[]; children?: React.ReactNode}> = ({cam, f, flags, lift = [], children}) => {
	const {x, y, z} = cam;
	const lw = Math.max(0.3, 1.1 / z);
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
			<defs>
				<radialGradient id="sea" cx="50%" cy="45%" r="75%"><stop offset="0" stopColor="#2a8fd0" /><stop offset="0.6" stopColor="#1a6aa8" /><stop offset="1" stopColor="#0d3f73" /></radialGradient>
				<pattern id="wv" width={168} height={42} patternUnits="userSpaceOnUse" patternTransform={`translate(${(f * 0.15) % 168} 0)`}>
					<image href={staticFile('tex/waves.png')} width={168} height={42} />
				</pattern>
				<clipPath id="land">{KEYS.map((k) => <path key={k} d={WORLD[k].d} />)}</clipPath>
				<filter id="lsh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx={0} dy={6 / z} stdDeviation={9 / z} floodColor="#000" floodOpacity={0.45} /></filter>
				{Object.keys(flags).concat(lift.map((l) => l.k)).map((k) => WORLD[k] && <clipPath key={k} id={`c_${k}`}><path d={WORLD[k].d} /></clipPath>)}
			</defs>
			<rect width={W} height={H} fill="url(#sea)" />
			<g transform={`translate(${W / 2 - x * z} ${H / 2 - y * z}) scale(${z})`}>
				<rect x={-200} y={-100} width={4300} height={2000} fill="url(#wv)" opacity={0.09} />
				<g stroke="#fff" strokeOpacity={0.07} strokeWidth={1.2 / z}>
					{Array.from({length: 20}, (_, i) => <line key={'x' + i} x1={i * 228} y1={-50} x2={i * 228} y2={1900} />)}
					{Array.from({length: 10}, (_, i) => <line key={'y' + i} x1={-50} y1={i * 223} x2={4300} y2={i * 223} />)}
				</g>
				{/* sombra de la tierra */}
				<g transform={`translate(${2 / z} ${4 / z})`} fill="rgba(0,20,50,0.35)">{KEYS.map((k) => <path key={k} d={WORLD[k].d} />)}</g>
				<g fill="#E9EDF2">{KEYS.map((k) => <path key={k} d={WORLD[k].d} />)}</g>
				{/* banderas de los paises ya vistos */}
				{Object.entries(flags).map(([k, a]) => a > 0 && WORLD[k] && FLAG[k] && (
					<image key={k} href={staticFile(`flags/${FLAG[k]}.svg`)} x={WORLD[k].b[0][0]} y={WORLD[k].b[0][1]} width={WORLD[k].b[1][0] - WORLD[k].b[0][0]} height={WORLD[k].b[1][1] - WORLD[k].b[0][1]} preserveAspectRatio="none" clipPath={`url(#c_${k})`} opacity={a} />
				))}
				{/* relieve suave por encima de todo */}
				<image href={staticFile('tex/relief.jpg')} x={0} y={20} width={3830} height={1720} preserveAspectRatio="none" clipPath="url(#land)" style={{mixBlendMode: 'multiply'}} opacity={0.42} />
				<g fill="none" stroke="rgba(40,55,80,0.55)" strokeWidth={lw} strokeLinejoin="round">{KEYS.map((k) => <path key={k} d={WORLD[k].d} />)}</g>
				{/* pais activo levantado */}
				{lift.map(({k, p, dx = 0, dy = 0, sc: s0 = 1}) => {
					const g = WORLD[k];
					if (!g || p <= 0) return null;
					const sc = s0 * (1 + 0.18 * (1 - p) * (p < 1 ? 1 : 0));
					const [cx, cy] = g.c;
					return (
						<g key={k} transform={`translate(${cx + dx} ${cy + dy}) scale(${sc}) translate(${-cx} ${-cy})`} opacity={clamp(p * 2)}>
							<path d={g.d} fill="#fff" filter="url(#lsh)" />
							<image href={staticFile(`flags/${FLAG[k]}.svg`)} x={g.b[0][0]} y={g.b[0][1]} width={g.b[1][0] - g.b[0][0]} height={g.b[1][1] - g.b[0][1]} preserveAspectRatio="none" clipPath={`url(#c_${k})`} />
							<image href={staticFile('tex/relief.jpg')} x={0} y={20} width={3830} height={1720} preserveAspectRatio="none" clipPath={`url(#c_${k})`} style={{mixBlendMode: 'multiply'}} opacity={0.5} />
							<path d={g.d} fill="none" stroke="#fff" strokeWidth={3.2 / z} strokeLinejoin="round" />
						</g>
					);
				})}
				{children}
			</g>
		</svg>
	);
};

// ---------- caras (port del drawFace del motor pais por pais) ----------
export type Mood = 'curious' | 'happy' | 'sad' | 'angry' | 'shock' | 'love';
export const FaceN: React.FC<{x: number; y: number; r: number; mood: Mood; open?: number; f: number; seed: number; look?: number}> = ({x, y, r, mood, open = 0, f, seed, look}) => {
	const t = f / 60;
	const hs = rnd(seed);
	const blink = ((t + hs * 3) % 3.2) < 0.12;
	const ex = r * 0.42, ey = -r * 0.12, ew = r * (mood === 'shock' ? 0.37 : 0.33), eh = r * (mood === 'shock' ? 0.47 : 0.4);
	const lk = look ?? Math.sin(t * 1.3 + seed) * 0.25;
	const lw = Math.max(2, r * 0.07);
	const my = r * 0.45, mw = r * 0.36;
	const by = ey - eh - r * 0.12;
	return (
		<g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth={lw} strokeLinejoin="round" strokeLinecap="round">
			{[-1, 1].map((sx) => (
				<g key={sx}>
					<ellipse cx={sx * ex} cy={ey} rx={ew} ry={blink ? eh * 0.12 : eh} fill="#fff" />
					{!blink && mood !== 'love' && <>
						<circle cx={sx * ex + lk * ew * 0.6} cy={ey + eh * 0.12} r={ew * (mood === 'shock' ? 0.38 : 0.55)} fill={INK} stroke="none" />
						<circle cx={sx * ex + lk * ew * 0.6 - ew * 0.18} cy={ey - eh * 0.08} r={ew * 0.18} fill="#fff" stroke="none" />
					</>}
					{!blink && mood === 'love' && <path d={`M${sx * ex} ${ey + eh * 0.45} l${-ew * 0.55} ${-eh * 0.45} a${ew * 0.28} ${ew * 0.28} 0 0 1 ${ew * 0.55} ${-eh * 0.3} a${ew * 0.28} ${ew * 0.28} 0 0 1 ${ew * 0.55} ${eh * 0.3}z`} fill="#ee4646" stroke="none" />}
					{mood === 'angry' && <path d={`M${sx * (ex + ew)} ${by - r * 0.08} L${sx * (ex - ew * 0.6)} ${by + r * 0.1}`} fill="none" />}
					{mood === 'sad' && <path d={`M${sx * (ex + ew)} ${by + r * 0.1} L${sx * (ex - ew * 0.6)} ${by - r * 0.06}`} fill="none" />}
					{(mood === 'happy' || mood === 'love') && <path d={`M${sx * (ex + ew * 0.9)} ${by + r * 0.02} Q${sx * ex} ${by - r * 0.12} ${sx * (ex - ew * 0.9)} ${by + r * 0.02}`} fill="none" />}
					{mood === 'shock' && <path d={`M${sx * (ex + ew * 0.8)} ${by - r * 0.06} Q${sx * ex} ${by - r * 0.18} ${sx * (ex - ew * 0.8)} ${by - r * 0.06}`} fill="none" />}
					{mood === 'curious' && <path d={`M${sx * (ex + ew * 0.8)} ${by} L${sx * (ex - ew * 0.8)} ${by - r * 0.03}`} fill="none" />}
				</g>
			))}
			{open > 0.08 || mood === 'shock' ? (() => {
				const o = mood === 'shock' ? Math.max(open, 0.55) : open;
				const oh = r * (0.08 + 0.32 * o);
				return <g><ellipse cx={0} cy={my} rx={mw * (0.7 + 0.3 * o) * (mood === 'shock' ? 0.7 : 1)} ry={oh} fill="#5a1020" /><ellipse cx={0} cy={my + oh * 0.55} rx={mw * 0.45} ry={oh * 0.35} fill="#ff7a8a" stroke="none" /></g>;
			})() : mood === 'happy' || mood === 'love' ? (
				<path d={`M${-mw} ${my - r * 0.05} Q0 ${my + r * 0.32} ${mw} ${my - r * 0.05}Z`} fill="#5a1020" />
			) : mood === 'sad' || mood === 'angry' ? (
				<path d={`M${-mw * 0.75} ${my + r * 0.1} Q0 ${my - r * 0.1} ${mw * 0.75} ${my + r * 0.1}`} fill="none" />
			) : (
				<circle cx={0} cy={my} r={r * 0.1} fill="#5a1020" />
			)}
			{mood === 'sad' && <ellipse cx={ex + ew * 0.4} cy={ey + eh * 1.3 + ((t * 0.8) % 1) * r * 0.3} rx={r * 0.07} ry={r * 0.11} fill="#7fd0ff" stroke="none" />}
			{[-1, 1].map((sx) => <ellipse key={'m' + sx} cx={sx * r * 0.72} cy={r * 0.3} rx={r * 0.14} ry={r * 0.09} fill="#ff6b8a" opacity={0.35} stroke="none" />)}
		</g>
	);
};

// ---------- HUD estilo pais por pais ----------
const ORDER: [string, string, string, string][] = [
	// iso3, nombre, significado (chip), origen (subtitulo)
	['ARG', 'Argentina', 'PLATA', 'Del latín «argentum»'],
	['VEN', 'Venezuela', 'PEQUEÑA VENECIA', 'Expedición de Alonso de Ojeda, 1499'],
	['COL', 'Colombia', '', ''], ['ECU', 'Ecuador', '', ''], ['PER', 'Perú', '', ''], ['BOL', 'Bolivia', '', ''],
	['CHL', 'Chile', '', ''], ['PRY', 'Paraguay', '', ''], ['URY', 'Uruguay', '', ''], ['BRA', 'Brasil', '', ''],
	['PAN', 'Panamá', '', ''], ['CRI', 'Costa Rica', '', ''], ['NIC', 'Nicaragua', '', ''], ['HND', 'Honduras', '', ''],
	['SLV', 'El Salvador', '', ''], ['GTM', 'Guatemala', '', ''], ['MEX', 'México', '', ''], ['CUB', 'Cuba', '', ''],
	['DOM', 'Rep. Dominicana', '', ''], ['PRI', 'Puerto Rico', '', ''], ['ESP', 'España', '', ''],
];
export const Flg: React.FC<{k: string; w: number; style?: React.CSSProperties}> = ({k, w, style}) => (
	<img src={staticFile(`flags/${FLAG[k]}.svg`)} style={{width: w, height: w * 0.72, objectFit: 'cover', borderRadius: 6, border: `3px solid ${INK}`, flexShrink: 0, ...style}} />
);
const HUD: React.FC<{f: number; show: number; idx: number; reveal: number[]}> = ({f, show, idx, reveal}) => {
	if (show <= 0) return null;
	const done = reveal.filter((r) => f >= r).length;
	const cur = ORDER[idx];
	return (
		<>
			{/* pastilla de arriba */}
			<div style={{position: 'absolute', top: 22 - (1 - show) * 140, left: 960 - 440, width: 880, height: 92, background: INK, borderRadius: 26, border: '4px solid #fff', boxShadow: '0 10px 0 rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', padding: '0 22px', gap: 16}}>
				<svg width={64} height={64} viewBox="0 0 100 100"><rect x="8" y="20" width="84" height="60" rx="12" fill="#ffd23f" stroke={INK} strokeWidth="6" /><text x="50" y="62" textAnchor="middle" fontFamily="Lilita" fontSize="34" fill={INK}>ABC</text><circle cx="80" cy="22" r="14" fill="#ee4646" stroke={INK} strokeWidth="5" /><text x="80" y="30" textAnchor="middle" fontFamily="Lilita" fontSize="22" fill="#fff">?</text></svg>
				<div style={{flex: 1}}>
					<div style={{display: 'flex', justifyContent: 'space-between', fontFamily: F1, color: '#fff', fontSize: 26, letterSpacing: 1}}>
						<span>¿QUÉ SIGNIFICA SU NOMBRE?</span><span style={{color: YEL}}>{done} / {ORDER.length}</span>
					</div>
					<div style={{marginTop: 8, height: 22, borderRadius: 11, background: '#3a4766', overflow: 'hidden', display: 'flex', border: '2px solid #0b1328'}}>
						<div style={{width: `${(done / ORDER.length) * 100}%`, background: `linear-gradient(90deg, ${YEL}, #ff8c2e)`}} />
					</div>
				</div>
			</div>
			{/* lista de la derecha */}
			<div style={{position: 'absolute', right: 24 - (1 - show) * 500, top: 150, width: 360}}>
				{ORDER.slice(idx, idx + 6).map(([k, n, m], j) => {
					const isCur = j === 0, dec = isCur && f >= reveal[idx];
					return (
						<div key={k} style={{height: 58, marginBottom: 8, opacity: 1 - j * 0.13, display: 'flex', alignItems: 'center', gap: 12, padding: '0 12px', background: isCur ? '#fff' : 'rgba(20,33,61,0.88)', borderRadius: 16, border: `3px solid ${isCur ? (dec ? YEL : '#9fb3d9') : 'rgba(255,255,255,0.25)'}`}}>
							<Flg k={k} w={52} />
							<div style={{flex: 1, fontFamily: F1, fontSize: 24, color: isCur ? INK : '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{n.toUpperCase()}</div>
							{dec ? <div style={{fontFamily: F1, fontSize: m.length > 9 ? 15 : 21, color: INK, background: YEL, borderRadius: 10, padding: '2px 10px', whiteSpace: 'nowrap', transform: `scale(${popT(f, reveal[idx], 18)})`}}>{m}</div> : <div style={{fontFamily: F1, fontSize: 22, color: isCur ? '#999' : '#8a95b0'}}>···</div>}
						</div>
					);
				})}
			</div>
			{/* tarjeta de abajo con el significado */}
			{cur && f >= reveal[idx] - 2 && (() => {
				const u = easeOut((f - reveal[idx]) / 15) * show;
				return (
					<div style={{position: 'absolute', left: 26, bottom: 30 - (1 - u) * 60, opacity: u, width: 1000, background: INK, border: `5px solid ${YEL}`, borderRadius: 24, padding: '12px 18px', display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 10px 0 rgba(0,0,0,0.3)'}}>
						<Flg k={cur[0]} w={88} />
						<div style={{flex: 1, minWidth: 0}}>
							<div style={{fontFamily: F1, fontSize: 36, color: '#fff', whiteSpace: 'nowrap'}}>{cur[1].toUpperCase()}</div>
							<div style={{fontFamily: F2, fontWeight: 600, fontSize: 23, color: '#c7d2ea', marginTop: 2, whiteSpace: 'nowrap'}}>{cur[3]}</div>
						</div>
						<div style={{fontFamily: F1, fontSize: 25, color: '#c7d2ea'}}>SIGNIFICA</div>
						<div style={{fontFamily: F1, fontSize: 44, color: INK, background: YEL, borderRadius: 16, padding: '4px 18px', whiteSpace: 'nowrap', border: '3px solid #c79a00', transform: `scale(${popT(f, reveal[idx], 18)})`}}>{cur[2]}</div>
					</div>
				);
			})()}
		</>
	);
};

// ---------- palabra gigante al revelar ----------
export const BigWord: React.FC<{f: number; a: number; b: number; l1: string; l2?: string; x?: number; y?: number}> = ({f, a, b, l1, l2, x = 360, y = 330}) => {
	if (f < a || f > b + 15) return null;
	const u = popT(f, a, 22) * (1 - clamp((f - b) / 15));
	const sh = f - a < 18 ? Math.sin((f - a) * 1.6) * 10 * (1 - (f - a) / 18) : 0;
	return (
		<div style={{position: 'absolute', left: x - 330, width: 660, top: y, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `translateX(${sh}px) scale(${clamp(u, 0, 1.25)}) rotate(-4deg)`, opacity: clamp(u * 3)}}>
			<div style={{fontFamily: F1, fontSize: 150, lineHeight: 1, color: YEL, WebkitTextStroke: '10px #0b1328', paintOrder: 'stroke fill', textShadow: '0 12px 0 rgba(0,0,0,0.45)', letterSpacing: 2, whiteSpace: 'nowrap'}}>{l1}</div>
			{l2 && <div style={{marginTop: 8, fontFamily: F1, fontSize: 50, color: '#fff', background: '#ee4646', border: '5px solid #0b1328', borderRadius: 18, padding: '2px 26px', boxShadow: '0 8px 0 rgba(0,0,0,0.35)', whiteSpace: 'nowrap'}}>{l2}</div>}
		</div>
	);
};

// ---------- bocadillo estilo pais por pais (escribe palabra a palabra) ----------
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
		<div style={{position: 'absolute', left: clamp(bx, 20, 1900 - bw), top: by, width: bw, transform: `scale(${clamp(u)})`, transformOrigin: right ? 'left bottom' : 'right bottom'}}>
			<div style={{background: '#fff', border: `5px solid ${INK}`, borderRadius: 28, padding: '16px 22px', boxShadow: '0 8px 0 rgba(0,0,0,0.3)', fontFamily: F2, fontWeight: 700, fontSize: 34, lineHeight: 1.18, color: INK}}>
				<span>{words.slice(0, shown).join(' ')}</span><span style={{opacity: 0}}> {words.slice(shown).join(' ')}</span>
			</div>
			<svg width={60} height={40} style={{position: 'absolute', bottom: -34, [right ? 'left' : 'right']: 30} as React.CSSProperties}><path d={right ? 'M0 0 L18 36 L40 0 Z' : 'M20 0 L42 36 L60 0 Z'} fill="#fff" stroke={INK} strokeWidth={5} /></svg>
		</div>
	);
};

// etiqueta de nombre tipo pastilla
export const NameTag: React.FC<{x: number; y: number; t: string; s: number}> = ({x, y, t, s}) => s <= 0 ? null : (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, background: INK, color: '#fff', fontFamily: F1, fontSize: 26, padding: '4px 16px', borderRadius: 20, whiteSpace: 'nowrap', boxShadow: '0 5px 0 rgba(0,0,0,0.3)'}}>{t}</div>
);

// ---------- composicion ----------
const LAT = ['MEX', 'GTM', 'SLV', 'HND', 'NIC', 'CRI', 'PAN', 'CUB', 'DOM', 'PRI', 'COL', 'VEN', 'ECU', 'PER', 'BOL', 'CHL', 'ARG', 'PRY', 'URY', 'BRA'];
const HOOKN: [string, string, number, number, number][] = [
	// iso, nombre, x, y (mundo), radio cara
	['ARG', 'ARGENTINA', 1268, 1450, 34], ['BRA', 'BRASIL', 1385, 1120, 40], ['VEN', 'VENEZUELA', 1213, 905, 24], ['COL', 'COLOMBIA', 1135, 965, 26],
	['PER', 'PERÚ', 1115, 1120, 26], ['CHL', 'CHILE', 1180, 1340, 0], ['BOL', 'BOLIVIA', 1236, 1205, 22], ['MEX', 'MÉXICO', 860, 690, 34], ['HND', 'HONDURAS', 1005, 812, 0],
];

export const VideoNom2: React.FC = () => {
	const f = useCurrentFrame();
	const tPlata = wAt('h2', 'plata');
	const tAgua = wAt('h3', 'agua');
	const tHund = wAt('h4', 'hund');
	const aPlata = wAt('a1', 'plata');
	const vHouses = wAt('v1', 'aldeas');
	const keys: K[] = [
		{t: 0, x: 1180, y: 1110, z: 0.95},
		{t: 20, x: 1200, y: 1160, z: 1.05, d: 200},
		{t: st('h2') - 10, x: 1262, y: 1440, z: 1.85, d: 60},
		{t: st('h3') - 10, x: 1205, y: 915, z: 2.9, d: 60},
		{t: st('h4') - 10, x: 1003, y: 822, z: 8.5, d: 60},
		{t: st('h5') - 5, x: 1150, y: 1120, z: 1.05, d: 70},
		{t: st('a1') - 30, x: 1255, y: 1430, z: 2.15, d: 90},
		{t: st('a2') + 40, x: 1270, y: 1400, z: 2.45, d: 300},
		{t: st('a4') - 25, x: 1245, y: 1420, z: 2.25, d: 50},
		{t: st('v1') - 40, x: 1195, y: 935, z: 4.0, d: 100},
		{t: st('v4') - 25, x: 1175, y: 935, z: 3.6, d: 50},
	];
	const cam = camAt(keys, f);
	const inHook = f < st('a1') - 30;
	// banderas: en el hook todas las de latam; luego solo las ya vistas + vecinos q hablan
	const flags: Record<string, number> = {};
	if (inHook) LAT.forEach((k) => { flags[k] = 1; });
	else {
		flags.CHL = 1; flags.URY = 1; flags.BRA = 1; flags.PRY = 1; flags.BOL = 1; flags.COL = 1; flags.GUY = 1;
		if (f >= st('v1') - 40) flags.ARG = 1;
	}
	const focus = !inHook ? (f < st('v1') - 40 ? 'ARG' : 'VEN') : null;
	const liftAt = focus === 'ARG' ? st('a1') - 30 : st('v1') - 40;
	const lift = focus ? [{k: focus, p: clamp((f - liftAt) / 18)}] : [];
	// transformaciones
	const silverT = Math.max(f >= tPlata - 4 && f < st('h3') ? Math.min(1, (f - tPlata + 4) / 14) * Math.min(1, (st('h3') - f) / 10) : 0, f >= aPlata - 4 ? Math.min(1, (f - aPlata + 4) / 18) : 0);
	const shine = f >= st('a3') - 6 && f < en('a4') + 20 ? Math.min(1, (f - st('a3') + 6) / 12) * Math.min(1, (en('a4') + 20 - f) / 15) : f >= tPlata && f < st('h3') ? 0.6 : 0;
	const waterT = Math.max(f >= tAgua - 4 && f < st('h4') ? Math.min(1, (f - tAgua + 4) / 14) * Math.min(1, (st('h4') - f) / 10) : 0, f >= vHouses - 30 ? Math.min(1, (f - vHouses + 30) / 30) : 0);
	const hs = VENP.map((_, i) => (f < st('h4') && f >= tAgua ? tAgua + 6 + i * 3 : vHouses + 6 + i * 7));
	const sinkT = f >= tHund - 6 && f < st('h5') + 20 ? Math.min(1, (f - tHund + 6) / 16) * Math.min(1, (st('h5') + 20 - f) / 14) : 0;
	const pS = f >= tHund && f < st('h5') + 20 ? Math.min(1, (f - tHund) / 50) : 0;
	// caras: solo el pais activo y los q reaccionan (limpio)
	const talk = (id: string) => (f >= st(id) && f < en(id) ? 0.45 + 0.45 * Math.sin(f / 2.4) : 0);
	type FS = {k: string; x: number; y: number; r: number; mood: Mood; open?: number};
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
		if (f >= st('h4') - 10 && f < st('h5') + 20) faces.push({k: 'HND', x: 1005, y: 818 + 6 * pS, r: 17 * cam.z * (1 - 0.45 * pS), mood: 'shock'});
	} else if (focus === 'ARG') {
		const m: Mood = f >= st('a3') && f < st('a5') ? 'happy' : f >= aPlata ? 'happy' : 'curious';
		faces.push({k: 'ARG', x: 1262, y: 1395, r: Math.min(130, 58 * cam.z), mood: f >= wAt('a5', 'nunca', 0.4) ? 'sad' : m, open: talk('a3')});
		faces.push({k: 'CHL', x: 1190, y: 1290, r: Math.min(75, 28 * cam.z), mood: f >= st('a3') - 10 && f < en('a4') + 30 ? 'angry' : 'curious', open: talk('a4')});
		faces.push({k: 'URY', x: 1352, y: 1402, r: Math.min(55, 18 * cam.z), mood: f >= aPlata ? 'shock' : 'curious'});
	} else {
		faces.push({k: 'VEN', x: 1215, y: 915, r: Math.min(135, 34 * cam.z), mood: f >= st('v2') ? 'happy' : f >= vHouses ? 'shock' : 'curious', open: talk('v3')});
		faces.push({k: 'COL', x: 1128, y: 975, r: Math.min(120, 30 * cam.z), mood: f >= st('v4') - 10 ? 'angry' : f >= vHouses + 40 ? 'sad' : 'curious', open: talk('v4')});
	}
	// el pop de las caras cuando entran
	const faceIn = inHook ? popT(f, 24, 24) : popT(f, liftAt + 10, 22);
	const scr = faces.map((q) => { const [x, y] = toS(cam, q.x, q.y); return {...q, sx: x, sy: y}; });
	const fc = (k: string) => scr.find((q) => q.k === k);
	const hookTitle = popT(f, st('h1'), 22) * (1 - clamp((f - st('h2') + 8) / 10));
	const hook2 = popT(f, st('h5') + 8, 22) * (1 - clamp((f - st('a1') + 34) / 10));
	const hudShow = easeOut(clamp((f - (st('a1') - 30)) / 25));
	const idx = f < st('v1') - 40 ? 0 : 1;
	const reveal = [aPlata, wAt('v2', 'venezuela', 0.5)];
	const flash = Math.max(0, 1 - Math.abs(f - tPlata) / 8) * 0.45 + Math.max(0, 1 - Math.abs(f - aPlata) / 8) * 0.55;
	return (
		<AbsoluteFill style={{background: '#0d3f73', overflow: 'hidden'}}>
			<Fonts />
			<FontsF />
			<FlagPreload flags={Object.values(FLAG)} />
			<MapClean cam={cam} f={f} flags={flags} lift={lift}>
				<Silver f={f} t={silverT} shine={shine} />
				<Water f={f} t={waterT} hs={hs} boat={waterT * (f > vHouses ? 1 : 0)} />
				<Sink f={f} t={sinkT} p={pS} />
			</MapClean>
			{/* caras */}
			<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				{scr.map((q, i) => <FaceN key={q.k} x={q.sx} y={q.sy} r={q.r * faceIn} mood={q.mood} open={q.open} f={f} seed={i + 3} />)}
			</svg>
			{/* etiquetas del hook */}
			{inHook && HOOKN.map(([k, n, x, y, r], i) => {
				const [sx, sy] = toS(cam, x, y);
				const s = (f < st('h2') - 6 ? popT(f, 30 + i * 4, 16) : f >= st('h5') ? popT(f, st('h5') + i * 4, 16) : 0) * 0.85;
				return <NameTag key={k} x={sx} y={sy + (r ? r * cam.z + 22 : 0)} t={n} s={s} />;
			})}
			{/* titulo del hook: pastilla navy */}
			{hookTitle > 0 && (
				<div style={{position: 'absolute', left: 0, right: 0, top: 40, display: 'flex', justifyContent: 'center', transform: `scale(${clamp(hookTitle, 0, 1.2)})`, transformOrigin: '50% 0'}}>
					<div style={{background: INK, border: '5px solid #fff', borderRadius: 30, padding: '14px 40px', boxShadow: '0 10px 0 rgba(0,0,0,0.3)', textAlign: 'center'}}>
						<div style={{fontFamily: F1, fontSize: 58, color: '#fff', lineHeight: 1.05}}>¿Y SI CADA PAÍS FUERA</div>
						<div style={{fontFamily: F1, fontSize: 66, color: YEL, lineHeight: 1.05}}>LO QUE DICE SU NOMBRE?</div>
					</div>
				</div>
			)}
			{hook2 > 0 && (
				<div style={{position: 'absolute', left: 0, right: 0, top: 40, display: 'flex', justifyContent: 'center', transform: `scale(${clamp(hook2, 0, 1.2)})`, transformOrigin: '50% 0'}}>
					<div style={{background: INK, border: '5px solid #fff', borderRadius: 30, padding: '14px 40px', boxShadow: '0 10px 0 rgba(0,0,0,0.3)', textAlign: 'center'}}>
						<div style={{fontFamily: F1, fontSize: 58, color: '#fff', lineHeight: 1.05}}>LATINOAMÉRICA</div>
						<div style={{fontFamily: F1, fontSize: 66, color: YEL, lineHeight: 1.05}}>SEGÚN SU NOMBRE</div>
					</div>
				</div>
			)}
			{/* palabras gigantes */}
			<BigWord f={f} a={tPlata} b={st('h3') - 6} l1="PLATA" x={560} y={320} />
			<BigWord f={f} a={tAgua} b={st('h4') - 6} l1="AGUA" x={620} y={330} />
			<BigWord f={f} a={tHund} b={st('h5') - 4} l1="¡SE HUNDE!" x={560} y={620} />
			<BigWord f={f} a={aPlata} b={aPlata + 150} l1="PLATA" l2="«ARGENTUM» EN LATÍN" x={520} y={250} />
			<BigWord f={f} a={reveal[1]} b={reveal[1] + 150} l1="VENECIA" l2="«PEQUEÑA VENECIA»" x={520} y={200} />
			{/* rio de la plata y sierra */}
			{f >= wAt('a2', 'río', 0.5) && f < st('a3') && (() => {
				const [rx, ry] = toS(cam, 1340, 1392);
				return <NameTag x={rx + 120} y={ry} t="RÍO DE LA PLATA" s={popT(f, wAt('a2', 'río', 0.5), 16)} />;
			})()}
			{f >= wAt('a2', 'sierra', 0.3) - 4 && f < en('a5') + 10 && (() => {
				const p = popT(f, wAt('a2', 'sierra', 0.3) - 4, 18) * fade(f, 0, en('a5') + 10, 12);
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
			{flash > 0 && <AbsoluteFill style={{background: '#fff', opacity: flash}} />}
			<HUD f={f} show={hudShow} idx={idx} reveal={reveal} />
			{/* bocadillos */}
			{(['a3', 'a4', 'v3', 'v4'] as const).map((id) => {
				const k = {a3: 'ARG', a4: 'CHL', v3: 'VEN', v4: 'COL'}[id];
				const q = fc(k);
				return q ? <Bubble key={id} f={f} id={id} x={q.sx} y={q.sy} r={q.r} /> : null;
			})}
			{/* vineta suave */}
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 75% at 50% 50%, rgba(0,0,0,0) 62%, rgba(2,14,40,0.35) 100%)', pointerEvents: 'none'}} />
		</AbsoluteFill>
	);
};
export {NOM_TOTAL};

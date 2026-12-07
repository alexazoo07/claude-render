// "¿Qué pasaría si Argentina y Brasil fueran un solo país?" · El Mapa Hincha, story video with special scenes
import React, {useId} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Fonts, LILITA, RUBIK} from '../fonts';
import {Atlas, Face12, FaceMood, Fill, BEIGE, INK, toScreen} from '../v12/Atlas';
import {WORLD, WCam} from '../v5/WorldLayer5';
import {FlagCover} from '../flagCover';
import SCRIPT from './script.json';
import VO from './vo.json';
import ISO from '../iso3flag.json';

export const FPS = 60;
export const F = (s: number) => Math.round(s * FPS);
const vd = (id: string) => (VO as Record<string, number>)[id] ?? 2.0;
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
export const easeInOut = (t: number) => { const x = clamp01(t); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const backOut = (t: number) => { const x = clamp01(t), c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const flagOf = (k: string) => (ISO as Record<string, string>)[k];
export const CREAM = '#FFF7E6', YEL = '#FFD23F', CEL = '#74ACDF', GRN = '#009C3B', BYEL = '#FFDF00', RED = '#E2453C';

// ------------------------------------------------------------------ timeline
type Who = 'N' | 'ARG' | 'BRA' | 'URY' | 'CAN' | 'RUS' | 'FRA' | 'ECU' | 'PAK' | 'ITA' | 'ESP';
export type Line = {id: string; who: Who; text: string; at: number; dur: number};
export type Seg = {t: string; st: number; len: number; lines: Line[]};
const SCR = SCRIPT as unknown as [string, [string, Who, string][]][];
// scenes included in the build (in order)
export const BUILD = ['hook', 'boda', 'nombre', 'bandera'];
// lead-in before the first line of a scene, pause after given lines, tail after the last line (seconds)
const PRE: Record<string, number> = {hook: 0.7, boda: 0.9, nombre: 0.7, bandera: 0.8};
const GAP: Record<string, number> = {h1: 0.25, h2: 0.2, h3: 0.35, h4: 3.0, h5: 0.3, b1: 0.6, b5: 0.35, b6: 2.2, n3: 0.4, n4: 3.6, n5: 0.5, n7: 0.6, f1: 1.0, f2: 0.9};
const TAIL: Record<string, number> = {hook: 2.6, boda: 0.4, nombre: 0.3, bandera: 1.2};
export const SEGS: Seg[] = [];
let T = 0;
for (const [t, ls] of SCR) {
	if (!BUILD.includes(t)) continue;
	let a = PRE[t] ?? 0.5;
	const lines: Line[] = [];
	for (const [id, who, text] of ls) {
		lines.push({id, who, text, at: a, dur: vd(id)});
		a += vd(id) + (GAP[id] ?? 0.28);
	}
	const len = F(a + (TAIL[t] ?? 0.6));
	SEGS.push({t, st: T, len, lines});
	T += len;
}
export const TOTAL = T;
const segAt = (f: number) => {
	let lo = 0, hi = SEGS.length - 1;
	while (lo < hi) { const m = (lo + hi + 1) >> 1; if (SEGS[m].st <= f) lo = m; else hi = m - 1; }
	return lo;
};
export const segOf = (t: string) => SEGS.find((s) => s.t === t)!;
// absolute frame where a line starts / ends
export const LS = (id: string) => { for (const s of SEGS) { const l = s.lines.find((q) => q.id === id); if (l) return s.st + F(l.at); } return 1e9; };
export const LE = (id: string) => LS(id) + F(vd(id));
export const lineAt = (f: number) => { const s = SEGS[segAt(f)]; return s.lines.find((l) => f >= s.st + F(l.at) && f < s.st + F(l.at + l.dur)); };
export const talkOf = (f: number, who: Who) => {
	const l = lineAt(f);
	if (!l || l.who !== who) return 0;
	const u = f - LS(l.id);
	if (u > F(l.dur) - 4) return 0;
	return 0.5 + 0.5 * Math.sin(u * 0.9) * Math.sin(u * 0.37 + 1);
};
export const blinkAt = (f: number, seed: number) => { const p = (f + seed * 53) % 170; return p < 6 ? Math.sin((p / 6) * Math.PI) : 0; };
// merge moment (frames): during the pause after h4
export const MERGE0 = LE('h4') + F(0.15), MERGE1 = MERGE0 + F(2.4);
const FLASH = MERGE0 + F(1.05);

// ------------------------------------------------------------------ camera
const box = (k: string) => { const b = WORLD[k].b; return {x0: b[0][0], y0: b[0][1], x1: b[1][0], y1: b[1][1], cx: (b[0][0] + b[1][0]) / 2, cy: (b[0][1] + b[1][1]) / 2}; };
const SA: WCam = {x: 1338, y: 1290, z: 1.18};
const camTarget = (f: number): WCam => {
	const s = SEGS[segAt(f)], u = (f - s.st) / FPS;
	if (s.t === 'hook') {
		if (f < MERGE0) return {x: SA.x, y: SA.y + 10, z: 1.22 + 0.012 * u};
		if (f < MERGE1) return {x: SA.x, y: SA.y, z: 1.38};
		return {x: SA.x - 30, y: SA.y, z: 1.05};
	}
	if (s.t === 'boda') return {x: 1352, y: 1392, z: u < 1.2 ? 2.2 : 3.4};
	if (s.t === 'nombre') return {x: 1240, y: 1210, z: 0.95};
	if (s.t === 'bandera') return {x: 1338, y: 1290, z: 1.0};
	return SA;
};
const CAM: WCam[] = [];
{
	let x1 = SA.x, y1 = SA.y, z1 = Math.log(SA.z);
	let x2 = x1, y2 = y1, z2 = z1;
	const a = 0.06;
	for (let f = 0; f < TOTAL; f++) {
		const tg = camTarget(Math.min(TOTAL - 1, f + F(0.25)));
		const drift = Math.sin(f / 240) * 0.02;
		x1 += (tg.x + Math.sin(f / 310) * 14 - x1) * a; y1 += (tg.y + Math.cos(f / 270) * 10 - y1) * a; z1 += (Math.log(tg.z) + drift - z1) * a;
		x2 += (x1 - x2) * a; y2 += (y1 - y2) * a; z2 += (z1 - z2) * a;
		CAM.push({x: x2, y: y2, z: Math.exp(z2)});
	}
}
export const camAt = (f: number) => CAM[Math.max(0, Math.min(TOTAL - 1, f))];

// ------------------------------------------------------------------ audio cues
export const abrCues = () => {
	const sfx: [number, string, number][] = [];
	for (const s of SEGS) {
		for (const l of s.lines) sfx.push([s.st + F(l.at), 'VO:' + l.id, 1]);
		if (s.st > 0) sfx.push([s.st - 6, 'sfx3/whhigh', 0.3]);
	}
	// hook
	sfx.push([F(0.2), 'sfx3/deephit', 0.45]);
	sfx.push([LS('h1') + F(0.6), 'sfx3/crack', 0.35]);
	sfx.push([LS('h2') + F(0.3), 'sfx3/bpop', 0.5]);
	sfx.push([LS('h3') + F(0.3), 'sfx3/bpop', 0.5]);
	sfx.push([LS('h4') + F(0.5), 'sfx3/qmark', 0.45]);
	sfx.push([MERGE0, 'riser', 0.45]);
	sfx.push([FLASH - 4, 'sfx3/boomimp', 0.6]);
	sfx.push([FLASH + 6, 'sfx3/twinkle', 0.45]);
	sfx.push([FLASH + 10, 'sfx3/clap', 0.3]);
	sfx.push([LS('h5') + F(0.2), 'sfx3/uipop', 0.45]);
	for (let j = 0; j < 8; j++) sfx.push([LS('h5') + F(vd('h5') * 0.55) + j * 7, 'sfx3/mpop', 0.3]);
	sfx.push([LS('h6') + F(0.4), 'sfx3/boing', 0.4]);
	sfx.push([LE('h6') + F(0.35), 'sfx3/impact', 0.5]);
	// boda
	sfx.push([LS('b1') + F(1.0), 'sfx3/appear', 0.4]);
	sfx.push([LS('b2') + F(0.5), 'sfx3/uipop', 0.35]);
	sfx.push([LS('b6') + F(vd('b6') - 0.5), 'sfx3/donebell', 0.55]);
	sfx.push([LE('b6') + F(0.05), 'sfx3/heart', 0.5]);
	sfx.push([LE('b6') + F(0.15), 'sfx3/clap', 0.45]);
	// nombre
	sfx.push([LS('n1') + F(0.3), 'sfx3/appear', 0.35]);
	sfx.push([LS('n2') + F(0.2), 'sfx3/uipop', 0.4]);
	sfx.push([LS('n3') + F(0.2), 'sfx3/uipop', 0.4]);
	for (let j = 0; j < VOTES.length; j++) sfx.push([VOTE0 + j * VSTEP + VFLY, 'sfx3/spop', 0.35]);
	sfx.push([LS('n5') + F(vd('n5') * 0.7), 'sfx3/trumpet', 0.5]);
	sfx.push([LS('n6') + F(0.1), 'sfx3/wrong', 0.35]);
	// bandera
	sfx.push([LS('f1') + F(0.2), 'sfx3/swish', 0.4]);
	sfx.push([LS('f1') + F(vd('f1') * 0.6), 'sfx3/bpop', 0.45]);
	sfx.push([LS('f2') + F(0.3), 'sfx3/bpop', 0.45]);
	sfx.push([LS('f2') + F(vd('f2') * 0.72), 'sfx3/twinkle', 0.45]);
	sfx.push([LS('f3') + F(0.2), 'sfx3/heart', 0.35]);
	const st = (t: string) => segOf(t).st;
	return {total: TOTAL, sfx, music: [[0, 'm_tense'], [MERGE1 - F(0.5), 'Hyperfun'], [st('boda'), 'Carefree'], [st('nombre'), 'Monkeys_Spinning_Monkeys']]};
};

// ------------------------------------------------------------------ the Brasentina flag (300 x 200 box)
export const FlagBS: React.FC<{x?: number; y?: number; w?: number; h?: number; p?: [number, number, number, number]; spin?: number}> = ({x = 0, y = 0, w = 300, h = 200, p = [1, 1, 1, 1], spin = 0}) => {
	const sx = w / 300, sy = h / 200;
	const r = 46;
	return (
		<g transform={`translate(${x} ${y}) scale(${sx} ${sy})`}>
			<rect width={300} height={200} fill={GRN} opacity={p[0]} transform={`translate(0 0) scale(${p[0] > 0 ? 1 : 0} 1)`} />
			<g transform={`translate(150 100) scale(${p[1]}) translate(-150 -100)`} opacity={Math.min(1, p[1] * 3)}>
				<path d="M150 17 L283 100 L150 183 L17 100 Z" fill={BYEL} />
			</g>
			<g transform={`translate(150 100) scale(${p[2]})`} opacity={Math.min(1, p[2] * 3)}>
				<clipPath id="bscirc"><circle r={r} /></clipPath>
				<g clipPath="url(#bscirc)">
					<rect x={-r} y={-r} width={2 * r} height={2 * r} fill={CEL} />
					<rect x={-r} y={-r / 3} width={2 * r} height={(2 * r) / 3} fill="#fff" />
				</g>
				<circle r={r} fill="none" stroke="#0B3D91" strokeWidth={2.5} />
			</g>
			<g transform={`translate(150 100) scale(${p[3]}) rotate(${spin})`} opacity={Math.min(1, p[3] * 3)}>
				{Array.from({length: 16}).map((_, i) => (
					<path key={i} d={i % 2 ? 'M-2 -11 L0 -21 L2 -11 Z' : 'M-2.4 -11 Q2 -16 0 -22 Q-2 -16 2.4 -11 Z'} fill="#F6B40E" stroke="#85340A" strokeWidth={0.6} transform={`rotate(${i * 22.5})`} />
				))}
				<circle r={11} fill="#F6B40E" stroke="#85340A" strokeWidth={1} />
				<circle cx={-3.5} cy={-2} r={1.2} fill="#85340A" /><circle cx={3.5} cy={-2} r={1.2} fill="#85340A" />
				<path d="M-4 4 Q0 7 4 4" stroke="#85340A" strokeWidth={1} fill="none" />
			</g>
		</g>
	);
};

// ------------------------------------------------------------------ map layer: the two countries / the merged country
const ARGB = box('ARG'), BRAB = box('BRA');
const UNI = {x0: BRAB.x0, y0: BRAB.y0, x1: BRAB.x1, y1: ARGB.y1};
const UCX = (UNI.x0 + UNI.x1) / 2, UCY = (UNI.y0 + UNI.y1) / 2;
type CountryLook = {mood: FaceMood; talk?: number; look?: [number, number]; blink?: number; fx?: number; fy?: number};
const FaceAt: React.FC<{x: number; y: number; px: number; z: number; fl: CountryLook; pop?: number}> = ({x, y, px, z, fl, pop = 1}) => {
	const sz = (px / 2 / z) * pop;
	return <g transform={`translate(${x} ${y}) scale(${sz / 100}) translate(-100 -100)`}><Face12 mood={fl.mood} talk={fl.talk} look={fl.look} blink={fl.blink} /></g>;
};
const REL = {x: 0, y: 20, w: 3830, h: 1720};
const Pair: React.FC<{f: number; z: number; arg: CountryLook; bra: CountryLook; lift: number; merge: number; shake: number; mface: CountryLook; mpop: number}> = ({f, z, arg, bra, lift, merge, shake, mface, mpop}) => {
	const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
	const sepOp = merge < 0.5 ? 1 : 0, merOp = merge >= 0.5 ? 1 : 0;
	const pull = easeInOut(Math.min(1, merge * 2.2)) * 7;
	const sh = shake ? Math.sin(f * 1.9) * shake * 2.2 : 0;
	const dirx = BRAB.cx - ARGB.cx, diry = BRAB.cy - ARGB.cy, dl = Math.hypot(dirx, diry);
	const L = lift;
	const one = (k: 'ARG' | 'BRA', ox: number, oy: number) => {
		const [cx, cy] = WORLD[k].c;
		const tr = `translate(${ox + sh} ${oy - 4 * L / z}) translate(${cx} ${cy}) scale(${1 + 0.035 * L}) translate(${-cx} ${-cy})`;
		const b = box(k);
		return (
			<g key={k}>
				<path d={WORLD[k].d} fill="#06142A" opacity={0.35 * L} transform={`translate(${ox + 4 / z} ${oy + 8 * L / z})`} />
				<g transform={tr}>
					<path d={WORLD[k].d} fill="none" stroke="#fff" strokeWidth={7 / z} strokeLinejoin="round" opacity={L} />
					<clipPath id={`c${uid}${k}`}><path d={WORLD[k].d} /></clipPath>
					<g clipPath={`url(#c${uid}${k})`}><FlagCover flag={flagOf(k)} x={b.x0 - 2} y={b.y0 - 2} w={b.x1 - b.x0 + 4} h={b.y1 - b.y0 + 4} /></g>
					<image href={staticFile('tex/relief.jpg')} x={REL.x} y={REL.y} width={REL.w} height={REL.h} preserveAspectRatio="none" clipPath={`url(#c${uid}${k})`} style={{mixBlendMode: 'multiply'}} />
					<path d={WORLD[k].d} fill="none" stroke={INK} strokeWidth={2.6 / z} strokeLinejoin="round" />
				</g>
			</g>
		);
	};
	const fh = UNI.y1 - UNI.y0, fw = fh * 1.5;
	return (
		<g>
			{sepOp > 0 && (
				<g>
					{one('ARG', (dirx / dl) * pull, (diry / dl) * pull)}
					{one('BRA', -(dirx / dl) * pull * 0.4, -(diry / dl) * pull * 0.4)}
					<FaceAt x={1268 + (dirx / dl) * pull + sh} y={1395 + (diry / dl) * pull} px={170} z={z} fl={arg} />
					<FaceAt x={1395 + sh} y={1110} px={210} z={z} fl={bra} />
				</g>
			)}
			{merOp > 0 && (
				<g transform={`translate(${UCX} ${UCY}) scale(${(1 + 0.035 * L) * mpop}) translate(${-UCX} ${-UCY - 4 * L / z})`}>
					<g transform={`translate(${4 / z} ${12 * L / z})`} opacity={0.35 * L}>{['ARG', 'BRA'].map((k) => <path key={k} d={WORLD[k].d} fill="#06142A" />)}</g>
					<g fill="none" stroke="#fff" strokeWidth={9 / z} strokeLinejoin="round" opacity={L}>{['ARG', 'BRA'].map((k) => <path key={k} d={WORLD[k].d} />)}</g>
					<g fill="none" stroke={INK} strokeWidth={5.2 / z} strokeLinejoin="round">{['ARG', 'BRA'].map((k) => <path key={k} d={WORLD[k].d} />)}</g>
					<clipPath id={`u${uid}`}>{['ARG', 'BRA'].map((k) => <path key={k} d={WORLD[k].d} />)}</clipPath>
					<g clipPath={`url(#u${uid})`}>
						<rect x={UNI.x0 - 5} y={UNI.y0 - 5} width={UNI.x1 - UNI.x0 + 10} height={fh + 10} fill={GRN} />
						<FlagBS x={UCX - fw / 2} y={UNI.y0} w={fw} h={fh} spin={f * 0.3} />
						<image href={staticFile('tex/relief.jpg')} x={REL.x} y={REL.y} width={REL.w} height={REL.h} preserveAspectRatio="none" style={{mixBlendMode: 'multiply'}} opacity={0.85} />
						{/* the old border, fading away */}
						<path d={WORLD.ARG.d} fill="none" stroke={INK} strokeWidth={2.6 / z} strokeDasharray={`${6 / z} ${5 / z}`} opacity={Math.max(0, 1 - (merge - 0.5) * 3) * 0.8} />
					</g>
					<FaceAt x={1350} y={1160} px={250} z={z} fl={mface} />
				</g>
			)}
		</g>
	);
};

// ------------------------------------------------------------------ UI pieces
export const BallI: React.FC<{k: string; d: number; mood?: FaceMood; talk?: number; look?: [number, number]; blink?: number; flagSrc?: string}> = ({k, d, mood = 'neutral', talk = 0, look, blink, flagSrc}) => (
	<div style={{position: 'relative', width: d, height: d, flexShrink: 0}}>
		<div style={{position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', border: `${Math.max(3, d / 22)}px solid ${INK}`, boxShadow: `0 ${d / 16}px 0 rgba(0,0,0,0.35)`}}>
			{k === 'BSA' ? (
				<svg viewBox="45 0 210 200" preserveAspectRatio="xMidYMid slice" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}><FlagBS /></svg>
			) : (
				<Img src={staticFile(`flags/${flagSrc ?? flagOf(k)}.svg`)} style={{position: 'absolute', left: '-25%', top: 0, width: '150%', height: '100%', objectFit: 'cover'}} />
			)}
			<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.35), rgba(255,255,255,0) 45%, rgba(0,0,0,0.18) 100%)'}} />
		</div>
		<svg viewBox="0 0 200 200" style={{position: 'absolute', left: d * 0.14, top: d * 0.12, width: d * 0.72, height: d * 0.72}}><Face12 mood={mood} talk={talk} look={look} blink={blink} noBlush /></svg>
	</div>
);
export const Bubble: React.FC<{x: number; y: number; text: string; u: number; dur: number; side?: 'l' | 'r'; size?: number}> = ({x, y, text, u, dur, side, size = 36}) => {
	const pIn = backOut(u / 10), pOut = easeInOut((u - F(dur) - 8) / 10);
	if (pOut >= 1 || u < 0) return null;
	const chars = Math.ceil(text.length * clamp01(u / (F(dur) * 0.9)));
	const sd = side ?? (x < 960 ? 'r' : 'l');
	return (
		<div style={{position: 'absolute', left: sd === 'r' ? x : x, top: y, transform: `translate(${sd === 'r' ? -10 : -90}%, -100%) scale(${pIn * (1 - pOut)})`, transformOrigin: sd === 'r' ? '10% 100%' : '90% 100%', zIndex: 5}}>
			<div style={{position: 'relative', maxWidth: 560, padding: '14px 22px', borderRadius: 22, background: '#fff', border: `5px solid ${INK}`, boxShadow: '0 7px 0 rgba(0,0,0,0.3)', fontFamily: LILITA, fontSize: size, lineHeight: 1.12, color: INK, width: 'max-content'}}>
				<span>{text.slice(0, chars)}</span><span style={{opacity: 0}}>{text.slice(chars)}</span>
				<svg width={44} height={30} style={{position: 'absolute', [sd === 'r' ? 'left' : 'right']: 22, bottom: -27}}><path d={sd === 'r' ? 'M2 0 L4 28 L36 0' : 'M42 0 L40 28 L8 0'} fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><rect x={4} y={-6} width={36} height={8} fill="#fff" /></svg>
			</div>
		</div>
	);
};
export const Chip: React.FC<{children: React.ReactNode; p: number; bg?: string; col?: string; size?: number; rot?: number; style?: React.CSSProperties}> = ({children, p, bg = CREAM, col = INK, size = 40, rot = 0, style}) => (
	<div style={{position: 'absolute', transform: `translate(-50%, -50%) scale(${p}) rotate(${rot}deg)`, padding: `${size * 0.18}px ${size * 0.5}px`, borderRadius: size * 0.45, background: bg, border: `5px solid ${INK}`, boxShadow: '0 7px 0 rgba(0,0,0,0.35)', fontFamily: LILITA, fontSize: size, color: col, whiteSpace: 'nowrap', lineHeight: 1.05, display: 'flex', alignItems: 'center', gap: size * 0.3, ...style}}>{children}</div>
);
export const Title: React.FC<{text: React.ReactNode; size: number; p?: number; style?: React.CSSProperties}> = ({text, size, p = 1, style}) => (
	<div style={{position: 'absolute', left: 0, right: 0, textAlign: 'center', fontFamily: LILITA, fontSize: size, lineHeight: 1.04, color: '#fff', WebkitTextStroke: `${Math.round(size / 13)}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${Math.round(size / 12)}px 0 ${INK}, 0 ${Math.round(size / 6)}px 22px rgba(0,0,0,0.4)`, transform: `scale(${p})`, ...style}}>{text}</div>
);
export const Star: React.FC<{d: number; col?: string}> = ({d, col = YEL}) => (
	<svg width={d} height={d} viewBox="-50 -50 100 100" style={{display: 'block', overflow: 'visible'}}>
		<path d="M0 -46 L13 -15 L46 -14 L20 7 L29 40 L0 21 L-29 40 L-20 7 L-46 -14 L-13 -15 Z" fill={col} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
	</svg>
);
export const Trophy: React.FC<{d: number}> = ({d}) => (
	<svg width={d} height={d * 1.25} viewBox="0 0 80 100" style={{display: 'block', overflow: 'visible'}}>
		<path d="M18 8 H62 V30 Q62 56 40 60 Q18 56 18 30 Z" fill="#FFC93C" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
		<path d="M18 14 Q2 14 6 30 Q10 42 22 42 M62 14 Q78 14 74 30 Q70 42 58 42" fill="none" stroke={INK} strokeWidth={5} />
		<path d="M34 60 H46 V74 H34 Z" fill="#E0A21C" stroke={INK} strokeWidth={5} />
		<path d="M22 76 H58 V92 H22 Z" fill="#7A4A12" stroke={INK} strokeWidth={5} />
		<path d="M27 16 Q26 34 34 46" stroke="#FFF1B8" strokeWidth={5} fill="none" strokeLinecap="round" />
	</svg>
);
const Jersey: React.FC<{d: number; num?: string}> = ({d, num = '10'}) => (
	<svg width={d} height={d} viewBox="0 0 100 100" style={{display: 'block', overflow: 'visible'}}>
		<clipPath id="jcl"><path d="M30 8 L42 4 Q50 12 58 4 L70 8 L94 26 L82 42 L74 36 L74 94 L26 94 L26 36 L18 42 L6 26 Z" /></clipPath>
		<g clipPath="url(#jcl)">
			<rect width={100} height={100} fill="#fff" />
			{[30, 50, 70].map((x) => <rect key={x} x={x - 5} y={0} width={10} height={100} fill={CEL} />)}
		</g>
		<path d="M30 8 L42 4 Q50 12 58 4 L70 8 L94 26 L82 42 L74 36 L74 94 L26 94 L26 36 L18 42 L6 26 Z" fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
		<text x={50} y={72} textAnchor="middle" fontFamily={LILITA} fontSize={34} fill={INK} stroke="#fff" strokeWidth={5} paintOrder="stroke">{num}</text>
	</svg>
);
const Armband: React.FC<{d: number}> = ({d}) => (
	<svg width={d} height={d * 0.6} viewBox="0 0 100 60" style={{display: 'block', overflow: 'visible'}}>
		<rect x={4} y={8} width={92} height={44} rx={12} fill={YEL} stroke={INK} strokeWidth={6} />
		<text x={50} y={45} textAnchor="middle" fontFamily={LILITA} fontSize={40} fill={INK}>C</text>
	</svg>
);
const QMark: React.FC<{d: number}> = ({d}) => (
	<div style={{width: d, height: d, borderRadius: '50%', background: '#E63946', border: `${d * 0.07}px solid ${INK}`, boxShadow: `0 ${d * 0.07}px 0 rgba(0,0,0,0.35)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: LILITA, fontSize: d * 0.68, color: '#fff', WebkitTextStroke: `${d * 0.04}px ${INK}`, paintOrder: 'stroke fill'}}>?</div>
);
// burst of confetti (screen space)
export const Confetti: React.FC<{u: number; x: number; y: number; n?: number; seed?: number; spread?: number}> = ({u, x, y, n = 70, seed = 1, spread = 1}) => {
	if (u < 0 || u > 170) return null;
	const cols = ['#E2453C', YEL, '#3BA3FF', '#2ECC71', '#FF5FA2', '#fff', CEL];
	return (
		<svg width={1920} height={1080} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
			{Array.from({length: n}).map((_, j) => {
				const a = (j / n) * Math.PI * 2 + Math.sin(j * 7.1 + seed) * 0.4;
				const sp = (9 + (Math.sin(j * 13.7 + seed) * 0.5 + 0.5) * 14) * spread;
				const t = u;
				const px = x + Math.cos(a) * sp * t * 0.9;
				const py = y + Math.sin(a) * sp * t * 0.75 + 0.045 * t * t;
				const o = clamp01(1 - (t - 110) / 60);
				return <rect key={j} x={px} y={py} width={14} height={22} rx={3} fill={cols[j % cols.length]} stroke={INK} strokeWidth={2.5} opacity={o} transform={`rotate(${t * 6 + j * 37} ${px + 7} ${py + 11})`} />;
			})}
		</svg>
	);
};
export const Hearts: React.FC<{u: number; x: number; y: number; n?: number}> = ({u, x, y, n = 12}) => {
	if (u < 0 || u > 200) return null;
	return (
		<>
			{Array.from({length: n}).map((_, j) => {
				const t = u - j * 6;
				if (t < 0) return null;
				const px = x + Math.sin(j * 2.3) * 260 + Math.sin(t / 14 + j) * 24;
				const py = y - t * 3.2 - (j % 3) * 30;
				const o = clamp01(1 - (t - 80) / 40);
				return <div key={j} style={{position: 'absolute', left: px, top: py, transform: `translate(-50%,-50%) scale(${backOut(t / 12) * (0.7 + (j % 3) * 0.2)})`, opacity: o, fontSize: 0}}>
					<svg width={64} height={58} viewBox="0 0 64 58"><path d="M32 54 C10 38 2 26 6 14 C10 3 26 2 32 14 C38 2 54 3 58 14 C62 26 54 38 32 54 Z" fill="#FF4F7B" stroke={INK} strokeWidth={5} strokeLinejoin="round" /></svg>
				</div>;
			})}
		</>
	);
};
export const Panel: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
	<div style={{position: 'absolute', background: CREAM, border: `6px solid ${INK}`, borderRadius: 26, boxShadow: '0 10px 0 rgba(0,0,0,0.35)', ...style}}>{children}</div>
);
export const Stamp: React.FC<{text: string; col: string; p: number; rot?: number; size?: number}> = ({text, col, p, rot = -8, size = 60}) => (
	<div style={{transform: `scale(${p}) rotate(${rot}deg)`, padding: '6px 22px', borderRadius: 14, background: col, border: `5px solid ${INK}`, fontFamily: LILITA, fontSize: size, color: '#fff', textShadow: `0 3px 0 ${INK}`, boxShadow: '0 7px 0 rgba(0,0,0,0.35)', whiteSpace: 'nowrap'}}>{text}</div>
);
const at = (f: number, id: string, d = 0) => f - LS(id) - F(d);

// ------------------------------------------------------------------ scene: HOOK
const HookUI: React.FC<{f: number; cam: WCam}> = ({f, cam}) => {
	const [ax, ay] = toScreen(cam, 1268, 1395), [bx, by] = toScreen(cam, 1395, 1110);
	const out: React.ReactNode[] = [];
	const u1 = at(f, 'h1');
	if (f < MERGE0) {
		// rivalry chip + crackling bolt between them
		const p = backOut(u1 / 12) * (1 - easeInOut((f - LS('h4')) / 12));
		out.push(<div key="riv" style={{position: 'absolute', left: 960, top: 120}}><Chip p={p} bg={INK} col="#fff" size={44}><span style={{color: CEL}}>ARGENTINA</span><span style={{color: YEL}}>VS</span><span style={{color: '#54D17A'}}>BRASIL</span></Chip></div>);
		const mx = (ax + bx) / 2 + 30, my = (ay + by) / 2 + 10;
		const jit = Math.sin(f * 0.7) * 6;
		if (u1 > 20) out.push(
			<svg key="bolt" width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: p}}>
				<path d={`M${mx - 40} ${my - 120 + jit} L${mx + 10} ${my - 30} L${mx - 25} ${my - 20} L${mx + 30} ${my + 90 - jit}`} fill="none" stroke={INK} strokeWidth={22} strokeLinejoin="round" />
				<path d={`M${mx - 40} ${my - 120 + jit} L${mx + 10} ${my - 30} L${mx - 25} ${my - 20} L${mx + 30} ${my + 90 - jit}`} fill="none" stroke={YEL} strokeWidth={11} strokeLinejoin="round" />
			</svg>,
		);
		const l2 = at(f, 'h2'), l3 = at(f, 'h3');
		if (l2 > 0) out.push(<div key="jer" style={{position: 'absolute', left: ax - 300, top: ay - 60, transform: `translate(-50%,-50%) scale(${backOut(l2 / 12)}) rotate(${-8 + Math.sin(f / 20) * 4}deg)`}}><Jersey d={170} /></div>);
		if (l2 > 0) out.push(<Bubble key="b2" x={ax - 60} y={ay - 110} text="¡Messi es el mejor de la historia, che!" u={l2} dur={vd('h2')} side="l" />);
		if (l3 > 0) out.push(
			<div key="tro" style={{position: 'absolute', left: bx + 330, top: by + 110, transform: `translate(-50%,-50%) scale(${backOut(l3 / 12)})`, display: 'flex', gap: 6}}>
				{[0, 1, 2].map((j) => <div key={j} style={{transform: `translateY(${Math.sin(f / 9 + j) * 6}px) scale(${backOut((l3 - j * 6) / 10)})`}}><Trophy d={80} /></div>)}
			</div>,
		);
		if (l3 > 0) out.push(<Bubble key="b3" x={bx + 140} y={by - 40} text="¡Pelé ganó tres Mundiales, hermano!" u={l3} dur={vd('h3')} side="r" />);
		const l4 = at(f, 'h4');
		if (l4 > F(0.4)) {
			[[ax - 120, ay - 200, -12], [bx + 160, by - 230, 10], [(ax + bx) / 2 + 220, (ay + by) / 2 - 40, 4]].forEach(([x, y, r], j) => {
				out.push(<div key={'q' + j} style={{position: 'absolute', left: x, top: y + Math.sin(f / 12 + j) * 8, transform: `translate(-50%,-50%) scale(${backOut((l4 - F(0.4) - j * 8) / 12)}) rotate(${r}deg)`}}><QMark d={90} /></div>);
			});
		}
	}
	// merge flash + shockwave + confetti
	const fu = f - FLASH;
	if (fu > -10 && fu < 30) out.push(<AbsoluteFill key="fl" style={{background: '#fff', opacity: fu < 0 ? (fu + 10) / 10 : clamp01(1 - fu / 30)}} />);
	if (fu >= 0 && fu < 60) {
		const [cx, cy] = toScreen(cam, 1350, 1250);
		out.push(<div key="ring" style={{position: 'absolute', left: cx, top: cy, width: 40, height: 40, borderRadius: '50%', border: `${10 * (1 - fu / 60)}px solid #fff`, transform: `translate(-50%,-50%) scale(${1 + fu * 0.6})`, opacity: 1 - fu / 60}} />);
	}
	if (fu >= 0) out.push(<Confetti key="conf" u={fu} x={960} y={500} n={90} seed={3} />);
	// big facts
	const l5 = at(f, 'h5');
	const outP = 1 - easeInOut((f - LS('h6') - F(vd('h6') + 0.3)) / 14);
	if (l5 > 0) {
		out.push(<div key="c1" style={{position: 'absolute', left: 470, top: 300}}><Chip p={backOut(l5 / 12) * outP} bg={CREAM} size={50} rot={-4}><span style={{fontSize: 70, color: '#1F7A39'}}>2º</span><span>PAÍS MÁS GRANDE<br />DEL MUNDO</span></Chip></div>);
		const sp = F(vd('h5') * 0.55);
		out.push(
			<div key="stars" style={{position: 'absolute', left: 1450, top: 330, transform: `translate(-50%,-50%) scale(${outP})`, display: 'grid', gridTemplateColumns: 'repeat(4, 96px)', gap: 8}}>
				{Array.from({length: 8}).map((_, j) => <div key={j} style={{transform: `scale(${backOut((l5 - sp - j * 7) / 10)}) rotate(${Math.sin(f / 15 + j) * 8}deg)`}}><Star d={92} /></div>)}
			</div>,
		);
		if (l5 > sp) out.push(<div key="st8" style={{position: 'absolute', left: 1450, top: 470}}><Chip p={backOut((l5 - sp - 56) / 12) * outP} bg={YEL} size={40}>8 MUNDIALES</Chip></div>);
	}
	const l6 = at(f, 'h6');
	if (l6 > 0) {
		const pp = backOut(l6 / 12) * outP;
		const sw = Math.sin(l6 / 9) * 22;
		out.push(
			<div key="cap" style={{position: 'absolute', left: 960, top: 830, transform: `translate(-50%,-50%) scale(${pp})`, display: 'flex', alignItems: 'center', gap: 26}}>
				<div style={{transform: `translateX(${-sw}px)`}}><BallI k="ARG" d={130} mood="angry" look={[0.6, 0]} blink={blinkAt(f, 1)} /></div>
				<div style={{transform: `translateX(${sw}px) rotate(${sw * 0.6}deg)`}}><Armband d={150} /></div>
				<div style={{transform: `translateX(${sw}px)`}}><BallI k="BRA" d={130} mood="angry" look={[-0.6, 0]} blink={blinkAt(f, 2)} /></div>
			</div>,
		);
	}
	// title card
	const tu = f - (LE('h6') + F(0.3));
	if (tu > 0) {
		const p = backOut(tu / 14);
		out.push(<AbsoluteFill key="dim" style={{background: 'rgba(6,16,31,0.35)', opacity: clamp01(tu / 10)}} />);
		out.push(<Title key="t1" text={<>¿Y SI <span style={{color: CEL}}>ARGENTINA</span> Y <span style={{color: '#5BD37E'}}>BRASIL</span></>} size={104} p={p} style={{top: 360}} />);
		out.push(<Title key="t2" text={<>FUERAN <span style={{color: YEL}}>UN SOLO PAÍS</span>?</>} size={124} p={backOut((tu - 8) / 14)} style={{top: 500}} />);
	}
	return <>{out}</>;
};

// ------------------------------------------------------------------ scene: BODA (Uruguay marries them)
const Arch: React.FC<{p: number; f: number}> = ({p, f}) => (
	<svg width={980} height={760} viewBox="0 0 980 760" style={{position: 'absolute', left: 470, top: 120, transform: `translateY(${(1 - p) * 900}px)`}}>
		<path d="M110 760 V330 Q110 60 490 60 Q870 60 870 330 V760" fill="none" stroke={INK} strokeWidth={68} />
		<path d="M110 760 V330 Q110 60 490 60 Q870 60 870 330 V760" fill="none" stroke="#FFFFFF" strokeWidth={48} />
		{Array.from({length: 22}).map((_, i) => {
			const t = i / 21, a = Math.PI * (1 - t);
			const x = 490 + Math.cos(a) * 380, y = i < 2 || i > 19 ? 330 + (i < 2 ? (2 - i) : (i - 19)) * 140 : 330 - Math.sin(a) * 270;
			const c = ['#FF7FA8', '#FFD23F', '#FFFFFF', '#FF9F43'][i % 4];
			return <g key={i} transform={`translate(${x} ${y}) rotate(${f * 0.5 + i * 30})`}>
				{[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx={0} cy={-13} rx={10} ry={15} fill={c} stroke={INK} strokeWidth={4} transform={`rotate(${r})`} />)}
				<circle r={8} fill={YEL} stroke={INK} strokeWidth={4} />
			</g>;
		})}
		<path d="M260 760 L340 500 H640 L720 760 Z" fill="#C8102E" stroke={INK} strokeWidth={8} opacity={0.9} />
		<path d="M300 760 L360 540 H620 L680 760" fill="none" stroke={YEL} strokeWidth={6} strokeDasharray="14 12" />
	</svg>
);
const BodaUI: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const u = f - s.st;
	const p = easeOut((u - F(1.0)) / 26) * (1 - easeInOut((u - s.len + 18) / 18));
	if (p <= 0) return null;
	const tk = (w: Who) => talkOf(f, w);
	const ub6 = f - LE('b6');
	const yes = ub6 > 0;
	const look = (w: Who): [number, number] => {
		const l = lineAt(f);
		if (!l) return [Math.sin(f / 40) * 0.3, 0];
		if (l.who === w) return [0, 0.1];
		if (l.who === 'URY') return w === 'ARG' ? [0.6, -0.2] : [-0.6, -0.2];
		if (l.who === 'ARG') return [-0.7, 0];
		if (l.who === 'BRA') return [0.7, 0];
		return [0, 0];
	};
	const hop = (w: Who) => (tk(w) > 0 ? -Math.abs(Math.sin(f / 7)) * 10 : 0) + (yes ? -Math.abs(Math.sin(ub6 / 6)) * 30 * clamp01(1 - ub6 / 120) : 0);
	const bmood: FaceMood = yes ? 'love' : f > LS('b5') ? 'smug' : 'happy';
	const amood: FaceMood = yes ? 'love' : f > LS('b3') && f < LE('b3') + 30 ? 'worried' : f > LS('b2') + 40 ? 'shock' : 'happy';
	const out: React.ReactNode[] = [];
	out.push(<Arch key="arch" p={p} f={f} />);
	// priest Uruguay behind a lectern
	out.push(
		<div key="ury" style={{position: 'absolute', left: 960, top: 395 + hop('URY'), transform: `translate(-50%,-50%) translateY(${(1 - p) * 700}px)`}}>
			<BallI k="URY" d={190} mood={yes ? 'happy' : 'neutral'} talk={tk('URY')} look={look('URY')} blink={blinkAt(f, 5)} />
		</div>,
	);
	out.push(
		<svg key="lect" width={260} height={170} viewBox="0 0 260 170" style={{position: 'absolute', left: 830, top: 470, transform: `translateY(${(1 - p) * 700}px)`}}>
			<path d="M20 30 H240 L210 170 H50 Z" fill="#8B5A2B" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
			<path d="M60 10 H200 L220 40 H40 Z" fill="#fff" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
			<path d="M130 12 V40" stroke={INK} strokeWidth={5} />
			<path d="M118 82 H142 M130 70 V110" stroke={YEL} strokeWidth={9} strokeLinecap="round" />
		</svg>,
	);
	const bow = (col: string) => (
		<svg width={80} height={44} viewBox="0 0 80 44" style={{position: 'absolute', left: '50%', bottom: -14, transform: 'translateX(-50%)'}}>
			<path d="M40 22 L6 4 V40 Z M40 22 L74 4 V40 Z" fill={col} stroke={INK} strokeWidth={5} strokeLinejoin="round" /><circle cx={40} cy={22} r={9} fill={col} stroke={INK} strokeWidth={5} />
		</svg>
	);
	out.push(
		<div key="arg" style={{position: 'absolute', left: 650, top: 690 + hop('ARG'), transform: `translate(-50%,-50%) translateX(${(1 - p) * -900}px) rotate(${yes ? Math.sin(ub6 / 8) * 6 : 0}deg)`}}>
			<BallI k="ARG" d={250} mood={amood} talk={tk('ARG')} look={look('ARG')} blink={blinkAt(f, 1)} />
			{bow(INK)}
		</div>,
	);
	out.push(
		<div key="bra" style={{position: 'absolute', left: 1270, top: 690 + hop('BRA'), transform: `translate(-50%,-50%) translateX(${(1 - p) * 900}px) rotate(${yes ? -Math.sin(ub6 / 8) * 6 : 0}deg)`}}>
			<BallI k="BRA" d={250} mood={bmood} talk={tk('BRA')} look={look('BRA')} blink={blinkAt(f, 2)} />
			{bow(INK)}
		</div>,
	);
	// bubbles
	const bub = (id: string, x: number, y: number, side: 'l' | 'r') => {
		const l = s.lines.find((q) => q.id === id)!;
		return <Bubble key={'bb' + id} x={x} y={y} text={l.text} u={f - LS(id)} dur={l.dur} side={side} size={34} />;
	};
	out.push(bub('b2', 900, 270, 'l'), bub('b4', 1020, 270, 'r'), bub('b6', 960, 270, 'r'), bub('b3', 600, 540, 'r'), bub('b5', 1320, 540, 'l'));
	// Libertadores fact
	const ub2 = at(f, 'b2', 0.9);
	if (ub2 > 0 && f < LE('b3') + 30) {
		const pp = backOut(ub2 / 12) * (1 - easeInOut((f - LE('b3') - 10) / 18));
		out.push(
			<div key="lib" style={{position: 'absolute', left: 1640, top: 300}}>
				<Chip p={pp} size={34} rot={-3} style={{flexDirection: 'column', gap: 6, padding: '14px 26px'}}>
					<span style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 20, color: '#6B6255'}}>COPAS LIBERTADORES (2026)</span>
					<span style={{display: 'flex', alignItems: 'center', gap: 14}}><BallI k="BRA" d={54} mood="smug" /><span style={{fontSize: 56, color: '#1F7A39'}}>26</span><span style={{fontSize: 40}}>-</span><span style={{fontSize: 56, color: '#3576B8'}}>25</span><BallI k="ARG" d={54} mood="sad" /></span>
				</Chip>
			</div>,
		);
	}
	// stars fact
	const ub5 = at(f, 'b5', 0.6);
	if (ub5 > 0 && f < LE('b5') + 30) {
		const pp = backOut(ub5 / 12) * (1 - easeInOut((f - LE('b5') - 10) / 14));
		out.push(
			<div key="st" style={{position: 'absolute', left: 1600, top: 300, transform: `translate(-50%,-50%) scale(${pp})`, display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center'}}>
				<div style={{display: 'flex', gap: 4}}>{[0, 1, 2, 3, 4].map((j) => <div key={j} style={{transform: `scale(${backOut((ub5 - j * 5) / 10)})`}}><Star d={58} /></div>)}<BallI k="BRA" d={58} mood="cool" /></div>
				<div style={{display: 'flex', gap: 4}}>{[0, 1, 2].map((j) => <div key={j} style={{transform: `scale(${backOut((ub5 - 20 - j * 5) / 10)})`}}><Star d={58} /></div>)}<BallI k="ARG" d={58} mood="worried" /></div>
			</div>,
		);
	}
	// rings & the "yes"
	if (yes) {
		out.push(<div key="rings" style={{position: 'absolute', left: 960, top: 640, transform: `translate(-50%,-50%) scale(${backOut(ub6 / 12)})`}}>
			<svg width={200} height={120} viewBox="0 0 200 120"><circle cx={75} cy={62} r={40} fill="none" stroke={INK} strokeWidth={20} /><circle cx={75} cy={62} r={40} fill="none" stroke={YEL} strokeWidth={11} /><circle cx={125} cy={62} r={40} fill="none" stroke={INK} strokeWidth={20} /><circle cx={125} cy={62} r={40} fill="none" stroke={YEL} strokeWidth={11} /><path d="M100 10 l5 -10 l5 10 l-5 8 Z" fill="#BDEBFF" stroke={INK} strokeWidth={3} /></svg>
		</div>);
		out.push(<div key="st2" style={{position: 'absolute', left: 960, top: 150}}><div style={{transform: 'translate(-50%,-50%)'}}><Stamp text="¡UN SOLO PAÍS!" col="#E2453C" p={backOut((ub6 - 6) / 12)} size={66} /></div></div>);
		out.push(<Hearts key="h" u={ub6} x={960} y={760} n={16} />);
		out.push(<Confetti key="c" u={ub6} x={960} y={400} n={80} seed={7} />);
	}
	return <>{out}</>;
};

// ------------------------------------------------------------------ scene: NOMBRE (vote)
const OPTS = [
	{t: 'ARGENBRASIL', c: CEL},
	{t: 'BRASENTINA', c: '#5BD37E'},
	{t: 'BRARGENTINA', c: YEL},
	{t: 'REPÚBLICA DEL ASADO', c: '#FF9F6B'},
];
const VOTERS = ['URY', 'PRY', 'CHL', 'BOL', 'PER', 'COL', 'VEN', 'ECU'];
const VOTES = [1, 0, 1, 3, 1, 2, 1, 0]; // option index voted by each neighbour
const VOTE0 = LS('n4') + F(vd('n4') + 0.2), VSTEP = 20, VFLY = 22;
const NombreUI: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const u = f - s.st;
	const pin = backOut((u - 6) / 16) * (1 - easeInOut((u - s.len + 16) / 16));
	const counts = [0, 0, 0, 0];
	VOTES.forEach((o, j) => { if (f >= VOTE0 + j * VSTEP + VFLY) counts[o]++; });
	const win = f >= LS('n5') + F(vd('n5') * 0.7);
	const out: React.ReactNode[] = [];
	out.push(<Title key="t" text={<>¿CÓMO SE <span style={{color: YEL}}>LLAMA</span>?</>} size={92} p={pin} style={{top: 40}} />);
	const hl = (j: number) => (j === 0 && f >= LS('n2') && f < LE('n2') + 20 ? 1 : j === 1 && f >= LS('n3') && f < LE('n3') + 20 ? 1 : 0);
	OPTS.forEach((o, j) => {
		const x = 620 + (j % 2) * 680, y = 420 + Math.floor(j / 2) * 200;
		const pc = backOut((u - 14 - j * 6) / 14) * (1 - easeInOut((u - s.len + 16) / 16));
		const isWin = win && j === 1;
		const sc = 1 + 0.08 * hl(j) + (isWin ? 0.12 * backOut((f - LS('n5') - F(vd('n5') * 0.7)) / 12) : 0);
		const dim = win && !isWin ? 0.45 : 1;
		out.push(
			<div key={'o' + j} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${pc * sc})`, opacity: dim}}>
				<div style={{width: 600, padding: '16px 22px 14px', background: CREAM, border: `6px solid ${INK}`, borderRadius: 24, boxShadow: `0 8px 0 rgba(0,0,0,0.35), inset 0 -12px 0 ${o.c}`}}>
					<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
						<span style={{fontFamily: LILITA, fontSize: j === 3 ? 44 : 54, color: INK}}>{o.t}</span>
						<span style={{fontFamily: LILITA, fontSize: 54, color: INK, minWidth: 50, textAlign: 'right'}}>{counts[j]}</span>
					</div>
					<div style={{display: 'flex', gap: 6, height: 34, marginTop: 6, marginBottom: 10}}>
						{Array.from({length: counts[j]}).map((_, q) => <div key={q} style={{width: 64, borderRadius: 8, background: o.c, border: `4px solid ${INK}`}} />)}
					</div>
				</div>
				{isWin && <div style={{position: 'absolute', right: -30, bottom: -50}}><Stamp text="¡GANA!" col="#E2453C" p={backOut((f - LS('n5') - F(vd('n5') * 0.7) - 6) / 12)} rot={10} size={50} /></div>}
			</div>,
		);
	});
	// the two proposers
	const ua = at(f, 'n2'), ub = at(f, 'n3');
	const amood: FaceMood = f >= LS('n6') ? 'angry' : 'happy', bmood: FaceMood = f >= LS('n5') ? 'smug' : 'happy';
	const pp = backOut((u - 20) / 14) * (1 - easeInOut((u - s.len + 16) / 16));
	out.push(<div key="ba" style={{position: 'absolute', left: 150, top: 440 + (talkOf(f, 'ARG') > 0 ? -Math.abs(Math.sin(f / 7)) * 10 : 0), transform: `translate(-50%,-50%) scale(${pp})`}}><BallI k="ARG" d={170} mood={amood} talk={talkOf(f, 'ARG')} look={[0.6, 0]} blink={blinkAt(f, 1)} /></div>);
	out.push(<div key="bb" style={{position: 'absolute', left: 1770, top: 440 + (talkOf(f, 'BRA') > 0 ? -Math.abs(Math.sin(f / 7)) * 10 : 0), transform: `translate(-50%,-50%) scale(${pp})`}}><BallI k="BRA" d={170} mood={bmood} talk={talkOf(f, 'BRA')} look={[-0.6, 0]} blink={blinkAt(f, 2)} /></div>);
	if (ua > 0) out.push(<Bubble key="q2" x={150} y={330} text="Argenbrasil. Suena bien, ¿no?" u={ua} dur={vd('n2')} side="r" />);
	if (ub > 0) out.push(<Bubble key="q3" x={1770} y={330} text="¡Nada disso! ¡Brasentina!" u={ub} dur={vd('n3')} side="l" />);
	const u6 = at(f, 'n6'), u7 = at(f, 'n7');
	if (u6 > 0) out.push(<Bubble key="q6" x={150} y={330} text="¡Pero si la A va antes que la B!" u={u6} dur={vd('n6')} side="r" />);
	if (u7 > 0) out.push(<Bubble key="q7" x={1770} y={330} text="Detalles, hermano." u={u7} dur={vd('n7')} side="l" />);
	// voters row + flying ballots
	const vp = easeOut((f - LS('n4')) / 18) * (1 - easeInOut((u - s.len + 16) / 16));
	VOTERS.forEach((k, j) => {
		const x = 330 + j * 180, y = 900;
		const tv = f - (VOTE0 + j * VSTEP);
		const jump = tv > -8 && tv < 14 ? -Math.sin(((tv + 8) / 22) * Math.PI) * 30 : 0;
		out.push(<div key={'v' + k} style={{position: 'absolute', left: x, top: y + jump + (1 - vp) * 300, transform: 'translate(-50%,-50%)'}}><BallI k={k} d={120} mood={tv > 0 && tv < 60 ? 'happy' : 'neutral'} look={[0, -0.6]} blink={blinkAt(f, j + 3)} /></div>);
		if (tv > 0 && tv < VFLY) {
			const o = VOTES[j];
			const tx = 620 + (o % 2) * 680 + 180, ty = 420 + Math.floor(o / 2) * 200;
			const t = easeInOut(tv / VFLY);
			const px = lerp(x, tx, t), py = lerp(y - 60, ty, t) - Math.sin(t * Math.PI) * 180;
			out.push(<div key={'p' + k} style={{position: 'absolute', left: px, top: py, transform: `translate(-50%,-50%) rotate(${tv * 25}deg)`, width: 46, height: 58, background: '#fff', border: `4px solid ${INK}`, borderRadius: 6}}><div style={{margin: '10px 8px', height: 5, background: '#999'}} /><div style={{margin: '0 8px', height: 5, background: '#999'}} /></div>);
		}
	});
	if (win) out.push(<Confetti key="c" u={f - LS('n5') - F(vd('n5') * 0.7)} x={1300} y={420} n={70} seed={11} />);
	return <>{out}</>;
};

// ------------------------------------------------------------------ scene: BANDERA (flag assembly)
const BanderaUI: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const u = f - s.st;
	const pin = easeOut((u - 4) / 18);
	const p0 = easeOut((f - LS('f1') - 6) / 24);
	const p1 = backOut((f - LS('f1') - F(vd('f1') * 0.6)) / 18);
	const p2 = backOut((f - LS('f2') - F(0.3)) / 18);
	const p3 = backOut((f - LS('f2') - F(vd('f2') * 0.72)) / 22);
	const spin = (1 - clamp01((f - LS('f2') - F(vd('f2') * 0.72)) / 50)) * 360 + f * 0.2;
	const wave = (x: number) => Math.sin(f / 14 + x / 70) * 10;
	const W = 900, H = 600;
	const out: React.ReactNode[] = [];
	out.push(<AbsoluteFill key="dim" style={{background: 'rgba(6,16,31,0.35)', opacity: pin}} />);
	out.push(<Title key="t" text={<>LA <span style={{color: YEL}}>BANDERA</span></>} size={96} p={backOut((u - 4) / 16)} style={{top: 40}} />);
	// flag on a pole
	out.push(
		<div key="flag" style={{position: 'absolute', left: 960 - W / 2 + 40, top: 210, transform: `scale(${pin})`, transformOrigin: '0% 50%'}}>
			<svg width={W + 120} height={H + 260} viewBox={`-80 -30 ${W + 120} ${H + 260}`} style={{overflow: 'visible'}}>
				<rect x={-58} y={-20} width={22} height={H + 240} rx={8} fill="#B9BFC8" stroke={INK} strokeWidth={8} />
				<circle cx={-47} cy={-26} r={20} fill={YEL} stroke={INK} strokeWidth={7} />
				<defs><clipPath id="fwave"><path d={`M0 ${wave(0)} ${Array.from({length: 21}).map((_, i) => `L${(i * W) / 20} ${wave((i * W) / 20)}`).join(' ')} L${W} ${H + wave(W)} ${Array.from({length: 21}).map((_, i) => `L${W - (i * W) / 20} ${H + wave(W - (i * W) / 20)}`).join(' ')} Z`} /></clipPath></defs>
				<g clipPath="url(#fwave)">
					<rect x={0} y={-30} width={W} height={H + 60} fill="#fff" />
					<g transform={`translate(0 ${wave(W / 2) * 0.5})`}><FlagBS w={W} h={H} p={[p0, p1, p2, p3]} spin={spin} /></g>
					{Array.from({length: 6}).map((_, i) => <rect key={i} x={(i * W) / 6} y={-30} width={W / 12} height={H + 60} fill="#000" opacity={0.06 + 0.04 * Math.sin(f / 14 + i)} />)}
				</g>
				<path d={`M0 ${wave(0)} ${Array.from({length: 21}).map((_, i) => `L${(i * W) / 20} ${wave((i * W) / 20)}`).join(' ')} L${W} ${H + wave(W)} ${Array.from({length: 21}).map((_, i) => `L${W - (i * W) / 20} ${H + wave(W - (i * W) / 20)}`).join(' ')} Z`} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
			</svg>
		</div>,
	);
	// labels pointing at the parts
	const lab = (txt: string, p: number, x: number, y: number, col: string) => <div key={txt} style={{position: 'absolute', left: x, top: y}}><Chip p={p} bg={col} col="#fff" size={34} style={{textShadow: `0 3px 0 ${INK}`}}>{txt}</Chip></div>;
	out.push(lab('VERDE Y AMARILLO 🇧🇷'.replace('🇧🇷', ''), backOut((f - LS('f1') - F(vd('f1') * 0.6) - 10) / 12) * (1 - easeInOut((f - LE('f3')) / 12)), 1730, 420, '#1F9E4A'));
	out.push(lab('CELESTE Y BLANCO', backOut((f - LS('f2') - F(0.5)) / 12) * (1 - easeInOut((f - LE('f3')) / 12)), 1730, 560, '#3576B8'));
	out.push(lab('SOL DE MAYO', backOut((f - LS('f2') - F(vd('f2') * 0.72) - 10) / 12) * (1 - easeInOut((f - LE('f3')) / 12)), 1730, 700, '#E0A21C'));
	// Argentina approves
	const u3 = at(f, 'f3');
	if (u3 > -20) {
		const pp = backOut((u3 + 20) / 14);
		out.push(<div key="arg" style={{position: 'absolute', left: 230, top: 760, transform: `translate(-50%,-50%) scale(${pp})`}}><BallI k="ARG" d={200} mood={u3 > 10 ? 'love' : 'neutral'} talk={talkOf(f, 'ARG')} look={[0.6, -0.2]} blink={blinkAt(f, 1)} /></div>);
		if (u3 > 0) out.push(<Bubble key="b" x={260} y={630} text="Bueno... la verdad, quedó linda." u={u3} dur={vd('f3')} side="r" />);
		if (u3 > 10) out.push(<Hearts key="h" u={u3 - 10} x={230} y={700} n={6} />);
	}
	return <>{out}</>;
};

// ------------------------------------------------------------------ main
export const VideoAbr: React.FC = () => {
	const f = useCurrentFrame();
	const si = segAt(f);
	const s = SEGS[si];
	const cam = camAt(f);
	// map state
	const fills: Record<string, Fill> = {ARG: {color: BEIGE}, BRA: {color: BEIGE}};
	let merge = f < MERGE0 ? 0 : clamp01((f - MERGE0) / (MERGE1 - MERGE0));
	if (f >= FLASH) merge = Math.max(merge, 0.5);
	const lift = 1;
	const shake = f >= MERGE0 && f < FLASH ? clamp01((f - MERGE0) / 40) : 0;
	const pre = f < MERGE0;
	const argMood: FaceMood = pre ? (f >= LS('h4') ? 'shock' : 'angry') : 'shock';
	const braMood: FaceMood = pre ? (f >= LS('h4') ? 'shock' : 'angry') : 'shock';
	const arg = {mood: argMood, talk: talkOf(f, 'ARG'), look: (f >= LS('h4') ? [0, -0.4] : [0.7, -0.5]) as [number, number], blink: blinkAt(f, 1)};
	const bra = {mood: braMood, talk: talkOf(f, 'BRA'), look: (f >= LS('h4') ? [0, -0.4] : [-0.7, 0.5]) as [number, number], blink: blinkAt(f, 2)};
	const mu = f - FLASH;
	const mface = {mood: (mu < 50 ? 'shock' : 'happy') as FaceMood, look: [Math.sin(f / 50) * 0.4, Math.cos(f / 70) * 0.2] as [number, number], blink: blinkAt(f, 3)};
	const mpop = mu >= 0 && mu < 30 ? 1 + 0.12 * Math.sin((mu / 30) * Math.PI) : 1;
	// neighbours get faces in some scenes
	const faces: Record<string, any> = {};
	if (s.t === 'boda') { fills.URY = {color: BEIGE, flag: flagOf('URY'), lift: 1}; }
	const dark = s.t === 'nombre' ? 0.42 : s.t === 'boda' ? 0.38 : 0;
	let ui: React.ReactNode = null;
	if (s.t === 'hook') ui = <HookUI f={f} cam={cam} />;
	if (s.t === 'boda') ui = <BodaUI f={f} s={s} />;
	if (s.t === 'nombre') ui = <NombreUI f={f} s={s} />;
	if (s.t === 'bandera') ui = <BanderaUI f={f} s={s} />;
	return (
		<AbsoluteFill style={{background: '#2A72BA'}}>
			<Fonts />
			<div style={{position: 'absolute', inset: 0, filter: s.t === 'nombre' || s.t === 'boda' ? 'blur(3px)' : undefined}}>
				<Atlas cam={cam} fills={fills} faces={faces} dark={dark}>
					<Pair f={f} z={cam.z} arg={arg} bra={bra} lift={lift} merge={merge} shake={shake} mface={mface} mpop={mpop} />
				</Atlas>
			</div>
			{ui}
		</AbsoluteFill>
	);
};

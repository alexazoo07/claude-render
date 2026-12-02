// "¿Cuánto cobra un futbolista en cada país?" · El Mapa Hincha map style, with quiz / special scenes
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Fonts, LILITA, RUBIK} from '../fonts';
import {Atlas, Face12, FaceMood, Fill, FaceSpec, BEIGE, INK, toScreen} from '../v12/Atlas';
import {WORLD, WCam, isTiny} from '../v5/WorldLayer5';
import SEQJ from './seq.json';
import VO from './vo.json';
import ISO from '../iso3flag.json';

export const FPS = 60;
const F = (s: number) => Math.round(s * FPS);
const vd = (id: string) => (VO as Record<string, number>)[id] ?? 1.4;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const easeInOut = (t: number) => { const x = clamp01(t); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const backOut = (t: number) => { const x = clamp01(t), c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const fmt = (n: number) => Math.round(n).toLocaleString('de-DE');

type St = 'r' | 'y' | 'g' | 'o';
type CC = {k: string; es: string; gbp: number; eur: number; val: string; st: St; xs: number; n?: string; fact?: string; line?: string; mood?: FaceMood};
type Item = {t: string; i?: number; a?: CC; b?: CC; line?: string; mood?: FaceMood; who?: string; n?: number; extra?: number} & Partial<CC>;
const SEQ = SEQJ as unknown as Item[];
const flagOf = (k: string) => (ISO as Record<string, string>)[k];
export const COL: Record<St, string> = {r: '#E2453C', y: '#F2C230', g: '#46B95E', o: '#F49A00'};
const TXT: Record<St, string> = {r: '#B3241B', y: '#8A6A00', g: '#1F7A39', o: '#A25A00'};
const TIERS: St[] = ['r', 'y', 'g', 'o'];
const TLAB: Record<St, string> = {r: '< 5.000 €', y: '5-20 MIL €', g: '20-100 MIL €', o: '> 100.000 €'};
const CREAM = '#FFF7E6';
const GREENBILL = '#5DBB63';
const moodOf = (s: St): FaceMood => (s === 'o' ? 'cool' : s === 'g' ? 'happy' : s === 'y' ? 'neutral' : 'sad');
const hx = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * clamp01(t)).toString(16).padStart(2, '0')).join(''); };
const CR7_PER_S = 300e6 / 1.12 / (365 * 24 * 3600); // Forbes 2026: $300M a year -> EUR per second

// countries in video order (quiz pairs included) for the queue and counters
const ORDER: CC[] = [];
for (const it of SEQ) { if (it.t === 'c') ORDER.push(it as unknown as CC); if (it.t === 'q') ORDER.push(it.a!, it.b!); }
export const N = ORDER.length;
const ALL: Record<string, CC> = Object.fromEntries(ORDER.map((c) => [c.k, c]));

const mainBox = (k: string) => {
	const W = WORLD[k];
	const boxes = W.pb && W.pb.length ? W.pb : [[W.b[0][0], W.b[0][1], W.b[1][0], W.b[1][1]]];
	let best = boxes[0], ba = -1;
	for (const q of boxes) { const a = (q[2] - q[0]) * (q[3] - q[1]); if (a > ba) { ba = a; best = q; } }
	const [x0, y0, x1, y1] = best;
	return {x0, y0, x1, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0};
};
const BOX = Object.fromEntries(ORDER.map((c) => [c.k, mainBox(c.k)]));
const tiny = (k: string) => Math.max(BOX[k].w, BOX[k].h) < 9 || isTiny(k);

// ------------------------------------------------------------------ timeline
type Say = {id: string; at: number; who: 'n' | 'c'};
export type Seg = {t: string; it: Item; st: number; len: number; say: Say[]; rev?: number; pad?: number; tick?: number};
export const SEGS: Seg[] = [];
let T = 0;
const REVS: {k: string; f: number}[] = [];
{
	let prevWorld = true;
	let prev = {x: 1915, y: 860};
	SEQ.forEach((it) => {
		const say: Say[] = [];
		if (it.t === 'c') {
			const c = it as unknown as CC;
			const b = BOX[c.k];
			const jump = Math.hypot(b.cx - prev.x, b.cy - prev.y);
			const pad = prevWorld ? 1.0 : jump > 900 ? 0.95 : jump > 450 ? 0.45 : 0.15;
			let a = pad + 0.12;
			say.push({id: 'n_' + c.k, at: a, who: 'n'});
			const nameFrac = (c.es.length + (c.k === 'EST' ? 24 : 1)) / Math.max(8, c.n!.length);
			const rev = a + Math.min(c.k === 'EST' ? 2.4 : c.k === 'ENG' ? 2.2 : 1.0, vd('n_' + c.k) * nameFrac + 0.3);
			a += vd('n_' + c.k) + 0.15;
			if (c.line) { say.push({id: 'c_' + c.k, at: a + 0.05, who: 'c'}); a += vd('c_' + c.k) + 0.2; }
			const len = Math.max(pad + 3.4, a + 1.1);
			SEGS.push({t: 'c', it, st: T, len: F(len), say, rev, pad});
			REVS.push({k: c.k, f: T + F(rev)});
			T += F(len);
			prev = {x: b.cx, y: b.cy};
			prevWorld = false;
			return;
		}
		if (it.t === 'q') {
			const i = it.i!;
			let a = 0.5;
			say.push({id: `q${i}a`, at: a, who: 'n'});
			a += vd(`q${i}a`) + 0.15;
			const tick = a; // 3-2-1
			a += 3.0;
			const rev = a;
			say.push({id: `q${i}b`, at: a + 0.25, who: 'n'});
			a += 0.25 + vd(`q${i}b`) + 0.2;
			if (it.line) { say.push({id: `q${i}c`, at: a, who: 'c'}); a += vd(`q${i}c`) + 0.25; }
			if (it.extra) { say.push({id: `q${i}d`, at: a, who: 'n'}); a += vd(`q${i}d`) + 0.25; }
			const len = a + 0.6;
			SEGS.push({t: 'q', it, st: T, len: F(len), say, rev, tick});
			REVS.push({k: it.a!.k, f: T + F(rev)}, {k: it.b!.k, f: T + F(rev)});
			T += F(len);
			prevWorld = true;
			return;
		}
		// special scenes: narrator lines one after another
		let a = it.t === 'intro' ? 0.6 : 0.45;
		for (let j = 1; j <= it.n!; j++) {
			const id = `${it.t}${j}`;
			say.push({id, at: a, who: 'n'});
			a += vd(id) + (it.t === 'intro' && j === 1 ? 0.5 : it.t === 'end' && j === 2 ? 3.6 : 0.35);
		}
		const tail = it.t === 'end' ? 5.0 : it.t === 'intro' ? 0.9 : it.t.startsWith('cr') ? 0.6 : 1.3;
		SEGS.push({t: it.t, it, st: T, len: F(a + tail), say});
		T += F(a + tail);
		prevWorld = true;
	});
}
export const TOTAL = T;
REVS.sort((p, q) => p.f - q.f);
const segAt = (f: number) => {
	let lo = 0, hi = SEGS.length - 1;
	while (lo < hi) { const m = (lo + hi + 1) >> 1; if (SEGS[m].st <= f) lo = m; else hi = m - 1; }
	return lo;
};
const sayAt = (s: Seg, id: string) => F(s.say.find((q) => q.id === id)?.at ?? 0);
const CR7_T0 = F(0.6);
const cr7At = (f: number) => Math.max(0, (f - CR7_T0) / FPS) * CR7_PER_S;

// ------------------------------------------------------------------ camera
const WORLDCAM: WCam = {x: 1915, y: 880, z: 0.52};
const fitCam = (k: string): WCam => {
	const b = BOX[k];
	const w = Math.max(b.w, 18), h = Math.max(b.h, 18);
	let z = Math.min(900 / w, 520 / h);
	z = Math.max(0.95, Math.min(tiny(k) ? 7 : 5.5, z));
	if (k === 'RUS') z = 0.9;
	if (k === 'USA' || k === 'CAN') z = Math.min(z, 1.2);
	return {x: b.cx + 10 / z, y: b.cy + 10 / z, z};
};
const target = (f: number): WCam => {
	const si = segAt(f);
	const s = SEGS[si];
	if (s.t !== 'c') return WORLDCAM;
	const k = (s.it as unknown as CC).k;
	const tc = fitCam(k);
	const prevS = SEGS[si - 1];
	if (s.pad && s.pad > 0.5 && f - s.st < F(s.pad * 0.5) && prevS && prevS.t === 'c') {
		const p = fitCam((prevS.it as unknown as CC).k);
		return {x: (p.x + tc.x) / 2, y: (p.y + tc.y) / 2, z: Math.min(0.8, Math.min(p.z, tc.z) * 0.5)};
	}
	return tc;
};
const CAM: WCam[] = [];
{
	const lead = F(0.3);
	let x1 = WORLDCAM.x, y1 = WORLDCAM.y, z1 = Math.log(WORLDCAM.z);
	let x2 = x1, y2 = y1, z2 = z1;
	let cx = x1, cy = y1, cz = z1;
	const a = 0.08;
	for (let f = 0; f < TOTAL; f++) {
		const tg = target(Math.min(TOTAL - 1, f + lead));
		const s = SEGS[segAt(f)];
		const sec = (f - s.st) / FPS;
		const drift = s.t === 'c' ? Math.min(0.22, 0.03 * sec) : 0.025 * sec;
		const sway = s.t === 'c' ? 0 : Math.sin(f / 300) * 60;
		x1 += (tg.x + sway - x1) * a; y1 += (tg.y - y1) * a; z1 += (Math.log(tg.z) + drift - z1) * a;
		x2 += (x1 - x2) * a; y2 += (y1 - y2) * a; z2 += (z1 - z2) * a;
		const ez = Math.exp(cz);
		const dx = (x2 - cx) * ez, dy = (y2 - cy) * ez, d = Math.hypot(dx, dy), MAXP = 64;
		if (d > MAXP) { cx += ((x2 - cx) * MAXP) / d; cy += ((y2 - cy) * MAXP) / d; } else { cx = x2; cy = y2; }
		const dz = z2 - cz, MAXZ = 0.028;
		cz += Math.max(-MAXZ, Math.min(MAXZ, dz));
		CAM.push({x: cx, y: cy, z: Math.exp(cz)});
	}
}
export const camAt = (f: number) => CAM[Math.max(0, Math.min(TOTAL - 1, f))];

// ------------------------------------------------------------------ audio cues
export const salCues = () => {
	const sfx: [number, string, number][] = [];
	for (const s of SEGS) {
		for (const q of s.say) sfx.push([s.st + F(q.at), 'VO:' + q.id, 1]);
		if (s.t === 'c') {
			const c = s.it as unknown as CC;
			const r0 = s.st + F(s.rev!);
			if (c.st === 'o') { sfx.push([r0, 'sfx3/cash', 0.6]); sfx.push([r0 + 8, 'sfx2/k_handleCoins', 0.55]); }
			if (c.st === 'g') { sfx.push([r0, 'sfx2/UIClick_CasualPopsConfirm_01', 0.45]); sfx.push([r0 + 6, 'sfx2/k_handleCoins', 0.35]); }
			if (c.st === 'y') sfx.push([r0, 'sfx3/bpop', 0.5]);
			if (c.st === 'r') sfx.push([r0, 'sfx2/k_twoTone1', 0.9]);
			if (s.pad && s.pad > 0.5) sfx.push([s.st, 'up', 0.18]);
			if (c.k === 'ENG') { sfx.push([r0 - F(2.0), 'drumroll', 0.35]); sfx.push([r0, 'sfx3/trumpet', 0.45]); }
		}
		if (s.t === 'q') {
			sfx.push([s.st, 'sfx3/whhigh', 0.35]);
			for (let j = 0; j < 3; j++) sfx.push([s.st + F(s.tick! + j * 1.0), 'tick', 0.6]);
			const tie = s.it.a!.eur === s.it.b!.eur;
			sfx.push([s.st + F(s.rev!), tie ? 'sfx3/boing' : 'sfx3/trumpet', 0.5]);
			sfx.push([s.st + F(s.rev!) + 4, 'sfx3/cash', 0.35]);
		}
		if (s.t === 'fifpro') for (let j = 0; j < 10; j++) sfx.push([s.st + F(1.2) + j * 9, 'sfx3/mpop', 0.18]);
		if (s.t === 'stairs') { const a2 = sayAt(s, 'stairs2'); [F(0.6), a2, a2 + F(vd('stairs2') * 0.55)].forEach((x) => sfx.push([s.st + x, 'sfx3/bpop', 0.5])); }
		if (s.t === 'scale') { sfx.push([s.st + F(0.6), 'sfx3/deephit', 0.5]); sfx.push([s.st + sayAt(s, 'scale2'), 'sfx3/deephit', 0.45]); for (let j = 0; j < 14; j++) sfx.push([s.st + F(1.0) + j * 7, 'sfx2/k_chipsCollide1', 0.2]); }
		if (s.t === 'women') sfx.push([s.st + F(0.5), 'sfx3/twinkle', 0.4]);
		if (s.t === 'intro') { sfx.push([s.st + F(0.6), 'sfx3/cash', 0.55]); sfx.push([s.st + sayAt(s, 'intro3'), 'sfx3/whhigh', 0.4]); }
		if (s.t === 'end') { sfx.push([s.st + sayAt(s, 'end3') - F(0.4), 'sfx3/trumpet', 0.4]); sfx.push([s.st + sayAt(s, 'end2') + F(vd('end2') + 0.4), 'sfx3/cash', 0.5]); }
	}
	const qa = SEGS.findIndex((s) => s.t === 'stairs');
	return {total: TOTAL, sfx, music: [[0, 'm_tense'], [SEGS[1].st, 'Hyperfun'], [SEGS[qa].st, 'm_happy'], [SEGS[SEGS.length - 4].st, 'm_triumph']]};
};

// ------------------------------------------------------------------ small pieces
const FlagI: React.FC<{k: string; w: number; r?: number}> = ({k, w, r = 5}) => (
	<Img src={staticFile(`flags/${flagOf(k)}.svg`)} style={{width: w, height: w * 0.66, objectFit: 'cover', borderRadius: r, border: `${Math.max(2, w / 20)}px solid ${INK}`, display: 'block', flexShrink: 0}} />
);
const BallI: React.FC<{k: string; d: number; mood?: FaceMood; talk?: number; look?: [number, number]; blink?: number; ring?: string}> = ({k, d, mood = 'neutral', talk = 0, look, blink, ring}) => (
	<div style={{position: 'relative', width: d, height: d, flexShrink: 0}}>
		<div style={{position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', border: `${Math.max(3, d / 22)}px solid ${ring ?? INK}`, boxShadow: `0 ${d / 16}px 0 rgba(0,0,0,0.35)`}}>
			<Img src={staticFile(`flags/${flagOf(k)}.svg`)} style={{position: 'absolute', left: '-25%', top: 0, width: '150%', height: '100%', objectFit: 'cover'}} />
			<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.35), rgba(255,255,255,0) 45%, rgba(0,0,0,0.18) 100%)'}} />
		</div>
		<svg viewBox="0 0 200 200" style={{position: 'absolute', left: d * 0.14, top: d * 0.12, width: d * 0.72, height: d * 0.72}}><Face12 mood={mood} talk={talk} look={look} blink={blink} noBlush /></svg>
	</div>
);
const talkAt = (f: number, s0: number, dur: number) => {
	const u = f - s0;
	if (u < 0 || u > F(dur) - 4) return 0;
	return 0.5 + 0.5 * Math.sin(u * 0.9) * Math.sin(u * 0.37 + 1);
};
const blinkAt = (f: number, seed: number) => { const p = (f + seed * 53) % 170; return p < 6 ? Math.sin((p / 6) * Math.PI) : 0; };
const Outline: React.CSSProperties = {WebkitTextStroke: `4px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 6px 0 ${INK}`};
// banknote
const Bill: React.FC<{w: number; rot?: number; col?: string}> = ({w, rot = 0, col = GREENBILL}) => (
	<svg width={w} height={w * 0.5} viewBox="0 0 120 60" style={{transform: `rotate(${rot}deg)`, display: 'block', overflow: 'visible'}}>
		<rect x={2} y={2} width={116} height={56} rx={7} fill={col} stroke={INK} strokeWidth={4} />
		<rect x={10} y={9} width={100} height={42} rx={5} fill="none" stroke="#2E7D35" strokeWidth={2.5} />
		<circle cx={60} cy={30} r={15} fill="#BFE8B4" stroke="#2E7D35" strokeWidth={2.5} />
		<text x={60} y={38} textAnchor="middle" fontFamily={LILITA} fontSize={22} fill="#1F5E24">€</text>
	</svg>
);
// coin
const Coin: React.FC<{d: number; spin?: number}> = ({d, spin = 0}) => (
	<svg width={d} height={d} viewBox="-50 -50 100 100" style={{display: 'block'}}>
		<g transform={`scale(${Math.max(0.15, Math.abs(Math.cos(spin)))} 1)`}>
			<circle r={45} fill="#FFC93C" stroke={INK} strokeWidth={7} />
			<circle r={32} fill="none" stroke="#C98A00" strokeWidth={5} />
			<text y={16} textAnchor="middle" fontFamily={LILITA} fontSize={44} fill="#A06A00">€</text>
		</g>
	</svg>
);
// worker icon = one Argentine average salary (RIPTE)
const Worker: React.FC<{d: number; on?: number}> = ({d, on = 1}) => (
	<svg width={d} height={d * 1.2} viewBox="0 0 50 60" style={{display: 'block', opacity: 0.25 + 0.75 * on}}>
		<circle cx={25} cy={15} r={11} fill="#FFD9B0" stroke={INK} strokeWidth={4} />
		<path d="M6 58 C6 36 44 36 44 58Z" fill="#fff" stroke={INK} strokeWidth={4} />
		<path d="M13 41 L13 58 M22 38 L22 58 M31 38 L31 58 M38 42 L38 58" stroke="#75AADB" strokeWidth={5} />
		<path d="M6 58 C6 36 44 36 44 58Z" fill="none" stroke={INK} strokeWidth={4} />
	</svg>
);
// falling money particles
const MoneyRain: React.FC<{f: number; f0: number; n?: number; dur?: number; seed?: number}> = ({f, f0, n = 26, dur = 110, seed = 1}) => {
	const u = f - f0;
	if (u < 0 || u > dur + 80) return null;
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{Array.from({length: n}).map((_, j) => {
				const r = Math.sin(j * 91.7 + seed * 13) * 0.5 + 0.5, r2 = Math.sin(j * 37.3 + seed) * 0.5 + 0.5;
				const st = j * (dur / n) * 0.6;
				const t = (u - st) / 80;
				if (t < 0 || t > 1.2) return null;
				const x = 80 + r * 1760 + Math.sin(t * 6 + j) * 40;
				const y = -80 + t * 1250;
				return <div key={j} style={{position: 'absolute', left: x, top: y}}>{j % 3 === 0 ? <Coin d={46} spin={t * 9 + j} /> : <Bill w={92} rot={Math.sin(t * 5 + j) * 40 + r2 * 60} />}</div>;
			})}
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------ HUD
const TopBar: React.FC<{f: number; n: number; counts: Record<St, number>}> = ({f, n, counts}) => {
	const p = easeOut(f / 20);
	return (
		<div style={{position: 'absolute', left: 1000, top: 22, width: 760, transform: `translate(-50%, ${(1 - p) * -140}px)`}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 14, background: INK, border: `4px solid ${INK}`, borderRadius: 20, padding: '10px 20px 12px', boxShadow: '0 8px 0 rgba(0,0,0,0.35)'}}>
				<Coin d={46} spin={f / 12} />
				<div style={{flex: 1}}>
					<div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'space-between'}}>
						<span style={{fontFamily: LILITA, fontSize: 30, color: CREAM, letterSpacing: 0.5}}>¿CUÁNTO COBRA UN FUTBOLISTA?</span>
						<span style={{fontFamily: LILITA, fontSize: 30, color: '#FFD23F'}}>{n}<span style={{color: '#9DA3B0', fontSize: 22}}> / {N}</span></span>
					</div>
					<div style={{display: 'flex', height: 12, borderRadius: 6, overflow: 'hidden', background: '#3A3D48', marginTop: 6}}>
						{TIERS.map((s) => <div key={s} style={{width: `${(counts[s] / N) * 100}%`, background: COL[s]}} />)}
					</div>
				</div>
			</div>
		</div>
	);
};
// Cristiano running counter (top-left)
const CR7Box: React.FC<{f: number; p: number; big?: number}> = ({f, p, big = 0}) => {
	const v = cr7At(f);
	const s = 1 + big * 1.25;
	const x = 26 + 165 + big * (960 - 191), y = 22 + 45 + big * (400 - 67);
	return (
		<div style={{position: 'absolute', left: x, top: y, width: 330, boxSizing: 'border-box', transform: `translate(-50%, -50%) scale(${s * p})`, display: 'flex', alignItems: 'center', gap: 12, padding: '8px 16px 8px 10px', background: CREAM, border: `4px solid ${INK}`, borderRadius: 18, boxShadow: '0 7px 0 rgba(0,0,0,0.35)'}}>
			<div style={{position: 'relative'}}>
				<BallI k="PRT" d={62} mood="cool" blink={blinkAt(f, 7)} />
				<div style={{position: 'absolute', left: -6, bottom: -8, padding: '0 6px', borderRadius: 7, background: INK, color: '#FFD23F', fontFamily: LILITA, fontSize: 18}}>CR7</div>
			</div>
			<div style={{display: 'flex', flexDirection: 'column'}}>
				<span style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 14, color: '#5A5244', letterSpacing: 0.4}}>CRISTIANO YA HA GANADO</span>
				<span style={{fontFamily: LILITA, fontSize: 38, lineHeight: 1, color: '#1F7A39', minWidth: 150}}>{fmt(v)} €</span>
			</div>
		</div>
	);
};
const Counters: React.FC<{f: number; counts: Record<St, number>; bump: Record<St, number>}> = ({f, counts, bump}) => {
	const p = easeOut((f - 6) / 20);
	return (
		<div style={{position: 'absolute', left: 26, bottom: 26, display: 'flex', gap: 10, transform: `translateY(${(1 - p) * 200}px)`}}>
			{TIERS.map((s) => (
				<div key={s} style={{width: 102, height: 104, borderRadius: 16, background: CREAM, border: `5px solid ${INK}`, boxShadow: `0 7px 0 rgba(0,0,0,0.35), inset 0 -10px 0 ${COL[s]}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + 0.16 * bump[s]})`}}>
					<span style={{fontFamily: LILITA, fontSize: 50, lineHeight: 1, color: TXT[s]}}>{counts[s]}</span>
					<span style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 13, color: '#5A5244', marginTop: 2, marginBottom: 8, whiteSpace: 'nowrap'}}>{TLAB[s]}</span>
				</div>
			))}
		</div>
	);
};
const Queue: React.FC<{f: number; i: number; prog: number; revealedK: Set<string>}> = ({f, i, prog, revealedK}) => {
	const p = easeOut((f - 10) / 20);
	const rows = [] as React.ReactNode[];
	const H = 56;
	for (let j = i - 1; j <= i + 6; j++) {
		if (j < 0 || j >= N) continue;
		const c = ORDER[j];
		const y = (j - i) * H - prog * H + H;
		const cur = j === i;
		const op = clamp01(1 - Math.max(0, y - 5 * H) / H) * clamp01((y + H * 0.6) / (H * 0.6));
		const rv = revealedK.has(c.k);
		rows.push(
			<div key={j} style={{position: 'absolute', left: 0, top: y, width: 330, height: H - 8, opacity: op, display: 'flex', alignItems: 'center', gap: 10, padding: '0 12px', borderRadius: 12, background: cur ? CREAM : 'rgba(21,22,28,0.78)', border: `3px solid ${cur ? INK : 'rgba(255,255,255,0.15)'}`, boxShadow: cur ? '0 5px 0 rgba(0,0,0,0.35)' : undefined}}>
				<FlagI k={c.k} w={42} r={4} />
				<span style={{flex: 1, fontFamily: LILITA, fontSize: 23, color: cur ? INK : '#E9E4D8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{c.es.toUpperCase()}</span>
				{rv ? <span style={{fontFamily: LILITA, fontSize: 19, color: cur ? TXT[c.st] : COL[c.st], whiteSpace: 'nowrap'}}>{c.val}</span> : <span style={{fontFamily: LILITA, fontSize: 22, color: '#9DA3B0'}}>?</span>}
			</div>,
		);
	}
	return <div style={{position: 'absolute', right: 24, top: 120, width: 330, height: 6 * H, transform: `translateX(${(1 - p) * 420}px)`}}>{rows}</div>;
};
const countUp = (v: number, r: number, final: string, dur = 40) => {
	const p = easeOut(r / dur);
	if (p >= 1) return final;
	return fmt(v * p > 1000 ? Math.round((v * p) / 100) * 100 : Math.round((v * p) / 10) * 10) + ' €';
};
const Card: React.FC<{f: number; c: CC; u: number; revealed: number}> = ({f, c, u, revealed}) => {
	const p = easeOut((f - 10) / 20);
	const pop = backOut(u / 12);
	const bp = backOut(revealed / 10);
	return (
		<div style={{position: 'absolute', left: 1010, bottom: 26, width: 900, transform: `translate(-50%, ${(1 - p) * 220}px)`}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 18, background: CREAM, border: `5px solid ${INK}`, borderRadius: 20, padding: '12px 18px', boxShadow: '0 8px 0 rgba(0,0,0,0.35)'}}>
				<div style={{transform: `scale(${0.6 + 0.4 * pop})`}}><FlagI k={c.k} w={86} r={6} /></div>
				<div style={{flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0}}>
					<span style={{fontFamily: LILITA, fontSize: 40, lineHeight: 1, color: INK, whiteSpace: 'nowrap'}}>{c.es.toUpperCase()}</span>
					<span style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 21, color: '#5A5244', marginTop: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', opacity: clamp01(revealed / 8)}}>{c.fact}</span>
				</div>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
					<div style={{padding: '6px 16px', minWidth: 220, textAlign: 'center', borderRadius: 14, background: revealed > 0 ? COL[c.st] : '#D9D2C2', border: `4px solid ${INK}`, fontFamily: LILITA, fontSize: 40, color: revealed > 0 && c.st !== 'y' ? '#fff' : INK, transform: `scale(${revealed > 0 ? bp : 1}) rotate(${revealed > 0 ? -2 : 0}deg)`, whiteSpace: 'nowrap', textShadow: revealed > 0 && c.st !== 'y' ? `0 2px 0 ${INK}` : undefined}}>
						{revealed > 0 ? countUp(c.eur, revealed, c.val) : '· · · €'}
					</div>
					<span style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 15, color: '#5A5244', marginTop: 3}}>AL MES</span>
				</div>
			</div>
		</div>
	);
};
// left object: pile of banknotes + Spanish-salary meter
const billsOf = (e: number) => Math.max(1, Math.min(11, Math.round(1 + 10 * Math.log(e / 600) / Math.log(350000 / 600))));
const MoneyStack: React.FC<{f: number; c: CC; u: number; rv: number}> = ({f, c, u, rv}) => {
	const pIn = easeOut((u - 8) / 18);
	const nb = billsOf(c.eur);
	const shown = rv > 0 ? Math.min(nb, Math.floor(rv / 2.2)) : 0;
	const xs = c.xs;
	const icons = Math.min(10, Math.max(1, Math.round(Math.min(xs, 10))));
	const meter = clamp01((rv - 10) / 30);
	return (
		<div style={{position: 'absolute', left: 30, top: 150, width: 260, transform: `translateX(${(1 - pIn) * -340}px)`}}>
			<div style={{position: 'relative', height: 470, display: 'flex', flexDirection: 'column-reverse', alignItems: 'center'}}>
				{Array.from({length: shown}).map((_, j) => {
					const age = rv - j * 2.2;
					const drop = 1 - easeOut(age / 8);
					const off = Math.sin(j * 2.1) * 12;
					return <div key={j} style={{marginTop: -50, transform: `translate(${off}px, ${-drop * 240}px) rotate(${Math.sin(j * 1.7) * 6}deg)`, opacity: clamp01(age / 3)}}><Bill w={170} /></div>;
				})}
				<div style={{position: 'absolute', bottom: -8, width: 220, height: 18, borderRadius: '50%', background: 'rgba(0,0,0,0.3)', zIndex: -1}} />
			</div>
			<div style={{marginTop: 22, background: CREAM, border: `4px solid ${INK}`, borderRadius: 16, padding: '8px 10px 10px', boxShadow: '0 6px 0 rgba(0,0,0,0.3)', opacity: clamp01((rv - 6) / 10)}}>
				<div style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 14, color: '#5A5244', textAlign: 'center'}}>= SUELDOS MEDIOS EN ARGENTINA</div>
				<div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 2, marginTop: 4, minHeight: 34}}>
					{xs < 1 ? <Worker d={30} on={0.2} /> : Array.from({length: icons}).map((_, j) => <Worker key={j} d={22} on={clamp01(meter * icons - j)} />)}
				</div>
				<div style={{fontFamily: LILITA, fontSize: 36, textAlign: 'center', color: xs < 1 ? '#B3241B' : '#1F7A39', lineHeight: 1}}>× {(xs * meter).toFixed(1).replace('.', ',')}</div>
			</div>
		</div>
	);
};
// speech bubble with typewriter text
const Bubble: React.FC<{x: number; y: number; text: string; u: number; dur: number}> = ({x, y, text, u, dur}) => {
	const pIn = backOut(u / 10), pOut = easeInOut((u - F(dur) - 6) / 10);
	if (pOut >= 1 || u < 0) return null;
	const chars = Math.ceil(text.length * clamp01(u / (F(dur) * 0.92)));
	const side = x < 1000 ? 'r' : 'l';
	const cx = Math.max(340, Math.min(1500, x)), cy = Math.max(300, Math.min(780, y));
	return (
		<div style={{position: 'absolute', left: side === 'r' ? cx + 30 : cx - 30, top: cy - 40, transform: `translate(${side === 'r' ? 0 : -100}%, -100%) scale(${pIn * (1 - pOut)})`, transformOrigin: side === 'r' ? '0% 100%' : '100% 100%', zIndex: 5}}>
			<div style={{position: 'relative', maxWidth: 560, padding: '14px 22px', borderRadius: 22, background: '#fff', border: `5px solid ${INK}`, boxShadow: '0 7px 0 rgba(0,0,0,0.3)', fontFamily: LILITA, fontSize: 36, lineHeight: 1.12, color: INK}}>
				<span>{text.slice(0, chars)}</span><span style={{opacity: 0}}>{text.slice(chars)}</span>
				<svg width={44} height={30} style={{position: 'absolute', [side === 'r' ? 'left' : 'right']: 18, bottom: -27}}><path d={side === 'r' ? 'M2 0 L4 28 L36 0' : 'M42 0 L40 28 L8 0'} fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><rect x={4} y={-6} width={36} height={8} fill="#fff" /></svg>
			</div>
		</div>
	);
};
const NameTag: React.FC<{x: number; y: number; text: string; p: number}> = ({x, y, text, p}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -100%) scale(${p})`, transformOrigin: '50% 100%', padding: '6px 16px', borderRadius: 12, background: INK, border: '3px solid #fff', fontFamily: LILITA, fontSize: 30, color: '#fff', whiteSpace: 'nowrap', boxShadow: '0 5px 0 rgba(0,0,0,0.3)'}}>{text.toUpperCase()}</div>
);
const Panel: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
	<div style={{background: CREAM, border: `6px solid ${INK}`, borderRadius: 26, boxShadow: '0 10px 0 rgba(0,0,0,0.35)', ...style}}>{children}</div>
);
const Stamp: React.FC<{text: string; col: string; p: number; rot?: number; size?: number}> = ({text, col, p, rot = -8, size = 60}) => (
	<div style={{transform: `scale(${p}) rotate(${rot}deg)`, padding: '6px 22px', borderRadius: 14, background: col, border: `5px solid ${INK}`, fontFamily: LILITA, fontSize: size, color: '#fff', textShadow: `0 3px 0 ${INK}`, boxShadow: '0 7px 0 rgba(0,0,0,0.35)', whiteSpace: 'nowrap'}}>{text}</div>
);

// ------------------------------------------------------------------ scenes
const Intro: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const u = f - s.st;
	const out = easeInOut((u - s.len + 24) / 24);
	const a2 = sayAt(s, 'intro2'), a3 = sayAt(s, 'intro3');
	const smi = backOut((u - a2 - F(1.6)) / 14) * (1 - easeInOut((u - a3) / 14));
	const a4 = sayAt(s, 'intro4');
	const ps = backOut((u - F(2.2)) / 14) * (1 - easeInOut((u - a2 + 10) / 14));
	const tz = backOut((u - a4 - F(1.2)) / 14);
	const titleUp = easeInOut((u - a4) / 20);
	return (
		<AbsoluteFill style={{opacity: 1 - out}}>
			<MoneyRain f={f} f0={s.st + F(0.5)} n={30} dur={F(3.2)} />
			{/* the "minimum wage" chip during line 2 */}
			<div style={{position: 'absolute', left: 960, top: 560, transform: `translate(-50%, -50%) scale(${smi * 1.35})`, display: 'flex', gap: 22, alignItems: 'center'}}>
				<Panel style={{padding: '14px 26px', display: 'flex', alignItems: 'center', gap: 16}}>
					<BallI k="EST" d={84} mood="sad" blink={blinkAt(f, 3)} />
					<div><div style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 20, color: '#5A5244'}}>FUTBOLISTA DE 1ª</div><div style={{fontFamily: LILITA, fontSize: 52, color: '#B3241B', lineHeight: 1}}>{ALL.EST.val}</div></div>
				</Panel>
				<div style={{fontFamily: LILITA, fontSize: 90, color: '#fff', ...Outline}}>{'<'}</div>
				<Panel style={{padding: '14px 26px', display: 'flex', alignItems: 'center', gap: 16, position: 'relative'}}>
					<div style={{position: 'absolute', right: -40, top: -50}}><Stamp text="¡MENOS!" col="#E2453C" p={backOut((u - a2 - F(3.0)) / 12)} rot={8} size={34} /></div>
					<Worker d={70} />
					<div><div style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 20, color: '#5A5244'}}>SUELDO MEDIO ARGENTINA</div><div style={{fontFamily: LILITA, fontSize: 52, color: '#1F7A39', lineHeight: 1}}>1.080 €</div></div>
				</Panel>
			</div>
			<div style={{position: 'absolute', left: 960, top: 560, transform: `translate(-50%, 0) scale(${ps})`}}><Stamp text="+8,5 € CADA SEGUNDO" col="#1F9D45" p={1} rot={-3} size={48} /></div>
			{/* teaser on line 4: first vs last */}
			<div style={{position: 'absolute', left: 960, top: 700, transform: `translate(-50%, 0) scale(${tz})`, display: 'flex', alignItems: 'center', gap: 40}}>
				{['1º', '32º'].map((t, j) => (
					<div key={t} style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
						<div style={{width: 170, height: 170, borderRadius: 85, background: j === 0 ? '#F49A00' : '#E2453C', border: `7px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: LILITA, fontSize: 110, color: '#fff', textShadow: `0 5px 0 ${INK}`, boxShadow: '0 8px 0 rgba(0,0,0,0.35)', transform: `rotate(${Math.sin(f / 10 + j * 2) * 8}deg)`}}>?</div>
						<div style={{marginTop: 10, fontFamily: LILITA, fontSize: 46, color: '#fff', ...Outline}}>{t}</div>
					</div>
				)).reduce((acc: React.ReactNode[], el, j) => (j ? [...acc, <div key="vs" style={{fontFamily: LILITA, fontSize: 90, color: '#FFD23F', ...Outline}}>VS</div>, el] : [el]), [])}
			</div>
			{/* title on line 3 */}
			<div style={{position: 'absolute', top: 300 - 200 * titleUp, left: 0, right: 0, textAlign: 'center', transform: `scale(${backOut((u - a3) / 18) * (1 - 0.25 * titleUp)})`}}>
				<div style={{fontFamily: LILITA, fontSize: 104, color: '#fff', ...Outline}}>¿CUÁNTO COBRA UN</div>
				<div style={{fontFamily: LILITA, fontSize: 124, lineHeight: 1, color: '#7CFF7A', WebkitTextStroke: `5px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 9px 0 ${INK}`}}>FUTBOLISTA?</div>
				<div style={{display: 'inline-flex', alignItems: 'center', gap: 12, marginTop: 22, padding: '8px 22px', borderRadius: 14, background: INK, border: '3px solid #fff', fontFamily: LILITA, fontSize: 36, color: '#fff'}}><Coin d={36} spin={f / 10} />32 PAÍSES · EUROS AL MES</div>
			</div>
		</AbsoluteFill>
	);
};
const How: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const u = f - s.st;
	const out = easeInOut((u - s.len + 18) / 18);
	const a2 = sayAt(s, 'how2');
	const p1 = backOut((u - 6) / 16), p2 = backOut((u - a2) / 16);
	return (
		<AbsoluteFill style={{opacity: 1 - out}}>
			<div style={{position: 'absolute', left: 960, top: 520, transform: `translate(-50%, -50%) scale(${p1})`}}>
				<Panel style={{padding: '26px 40px', width: 1080, textAlign: 'center'}}>
					<div style={{fontFamily: LILITA, fontSize: 52, color: INK}}>CÓMO LO MEDIMOS</div>
					<div style={{display: 'flex', justifyContent: 'center', gap: 18, marginTop: 14}}>
						{TIERS.map((t, j) => <div key={t} style={{transform: `scale(${backOut((u - 20 - j * 8) / 12)})`, padding: '8px 16px', borderRadius: 12, background: COL[t], border: `4px solid ${INK}`, fontFamily: LILITA, fontSize: 28, color: t === 'y' ? INK : '#fff', textShadow: t === 'y' ? undefined : `0 2px 0 ${INK}`}}>{TLAB[t]}</div>)}
					</div>
					<div style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 28, color: '#5A5244', marginTop: 16}}>Sueldo del jugador típico (mediana) de 1ª división · al mes</div>
					<div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, marginTop: 20, transform: `scale(${p2})`}}>
						<Worker d={64} />
						<div style={{textAlign: 'left'}}>
							<div style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 22, color: '#5A5244'}}>1 SUELDO MEDIO EN ARGENTINA</div>
							<div style={{fontFamily: LILITA, fontSize: 56, color: '#C8102E', lineHeight: 1}}>{countUp(1081, u - a2, '1.080 €', 30)} <span style={{fontSize: 26, color: '#5A5244'}}>/ MES</span></div>
						</div>
					</div>
				</Panel>
			</div>
		</AbsoluteFill>
	);
};
// FIFPRO: 100 players, 45 under $1,000, 21 under $300
const Fifpro: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const u = f - s.st;
	const out = easeInOut((u - s.len + 18) / 18);
	const a2 = sayAt(s, 'fifpro2');
	const red = Math.floor(clamp01((u - F(1.2)) / F(1.6)) * 45);
	const dark = Math.floor(clamp01((u - a2) / F(1.0)) * 21);
	return (
		<AbsoluteFill style={{opacity: 1 - out, transform: `scale(${0.9 + 0.1 * backOut(u / 16)})`}}>
			<div style={{position: 'absolute', left: 960, top: 540, transform: 'translate(-50%, -50%)', display: 'flex', gap: 40, alignItems: 'center'}}>
				<Panel style={{padding: 22}}>
					<div style={{display: 'grid', gridTemplateColumns: 'repeat(10, 52px)', gridAutoRows: '62px', gap: 6}}>
						{Array.from({length: 100}).map((_, j) => {
							const col = j < dark ? '#7A0F0A' : j < red ? '#E2453C' : '#9BA3AD';
							const pop = j < red ? 1 + 0.25 * Math.max(0, 1 - (red - j) / 4) : 1;
							return (
								<svg key={j} width={52} height={62} viewBox="0 0 50 60" style={{display: 'block', transform: `scale(${pop})`}}>
									<circle cx={25} cy={13} r={10} fill="#FFD9B0" stroke={INK} strokeWidth={4} />
									<path d="M7 57 C7 31 43 31 43 57Z" fill={col} stroke={INK} strokeWidth={4} />
								</svg>
							);
						})}
					</div>
				</Panel>
				<div style={{width: 560}}>
					<div style={{fontFamily: LILITA, fontSize: 40, color: '#fff', ...Outline}}>SEGÚN FIFPRO</div>
					<div style={{fontFamily: LILITA, fontSize: 150, lineHeight: 1, color: '#FF6B5E', ...Outline}}>{red}%</div>
					<div style={{fontFamily: LILITA, fontSize: 44, color: '#fff', ...Outline}}>COBRA MENOS DE<br />1.000 $ AL MES</div>
					<div style={{marginTop: 18, transform: `scale(${backOut((u - a2) / 14)})`, transformOrigin: '0 50%'}}><Stamp text={`${dark}% · MENOS DE 300 $`} col="#7A0F0A" p={1} rot={-3} size={44} /></div>
					<div style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 20, color: '#fff', marginTop: 16, opacity: 0.85}}>Encuesta FIFPRO a 14.000 futbolistas de 54 países</div>
				</div>
			</div>
		</AbsoluteFill>
	);
};
// quiz: who earns more?
const Quiz: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const u = f - s.st;
	const it = s.it;
	const a = it.a!, b = it.b!;
	const out = easeInOut((u - s.len + 18) / 18);
	const pIn = backOut(u / 16);
	const tk = F(s.tick!), rv = F(s.rev!);
	const tie = a.eur === b.eur;
	const win = tie ? '' : a.eur > b.eur ? a.k : b.k;
	const cnt = u < tk ? -1 : u < rv ? Math.max(1, 3 - Math.floor((u - tk) / F(1.0))) : 0;
	const r = u - rv;
	const cl = s.say.find((q) => q.id.endsWith('c'));
	const ball = (c: CC, x: number) => {
		const isW = r > 0 && (tie || c.k === win), isL = r > 0 && !tie && c.k !== win;
		const sc = isW ? 1 + 0.12 * backOut(r / 14) : isL ? 1 - 0.12 * easeOut(r / 14) : 1 + 0.03 * Math.sin(u / 9 + x);
		const tlk = cl && it.who === c.k ? talkAt(f, s.st + F(cl.at), vd(cl.id)) : 0;
		const mood: FaceMood = tlk > 0 ? (it.mood ?? 'smug') : isW ? 'happy' : isL ? 'sad' : cnt > 0 ? 'worried' : 'neutral';
		return (
			<div style={{position: 'absolute', left: x, top: 640, transform: `translate(-50%, -50%) scale(${pIn * sc})`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				{isW && <div style={{position: 'absolute', top: -84, transform: `scale(${backOut(r / 12)})`}}><Crown /></div>}
				<BallI k={c.k} d={300} mood={mood} talk={tlk} blink={blinkAt(f, x)} look={[x < 960 ? 0.4 : -0.4, 0]} ring={isW ? '#FFD23F' : undefined} />
				<div style={{marginTop: 18, padding: '6px 22px', borderRadius: 14, background: INK, border: '3px solid #fff', fontFamily: LILITA, fontSize: 42, color: '#fff'}}>{c.es.toUpperCase()}</div>
				<div style={{marginTop: 14, transform: `scale(${backOut(r / 12)})`, padding: '6px 22px', borderRadius: 14, background: COL[c.st], border: `5px solid ${INK}`, fontFamily: LILITA, fontSize: 52, color: c.st === 'y' ? INK : '#fff', textShadow: c.st === 'y' ? undefined : `0 3px 0 ${INK}`}}>{r > 0 ? countUp(c.eur, r, c.val, 30) : ''}</div>
			</div>
		);
	};
	const bub = cl && it.line ? <Bubble x={it.who === a.k ? 700 : 1220} y={500} text={it.line} u={u - F(cl.at)} dur={vd(cl.id)} /> : null;
	return (
		<AbsoluteFill style={{opacity: 1 - out}}>
			<div style={{position: 'absolute', top: 118, left: 0, right: 0, textAlign: 'center', transform: `scale(${pIn})`}}>
				<div style={{display: 'inline-block', padding: '6px 26px', borderRadius: 14, background: '#FFD23F', border: `5px solid ${INK}`, fontFamily: LILITA, fontSize: 34, color: INK, transform: 'rotate(-2deg)'}}>PREGUNTA {(it.i ?? 0) + 1}</div>
				<div style={{fontFamily: LILITA, fontSize: 92, color: '#fff', ...Outline}}>¿QUIÉN COBRA MÁS?</div>
			</div>
			{ball(a, 560)}
			{ball(b, 1360)}
			<div style={{position: 'absolute', left: 960, top: 560, transform: `translate(-50%, -50%) scale(${pIn})`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				{cnt > 0 ? (
					<div style={{width: 170, height: 170, borderRadius: 85, background: CREAM, border: `8px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: LILITA, fontSize: 110, color: '#E2453C', transform: `scale(${1 + 0.25 * (1 - clamp01(((u - tk) % F(1.0)) / 12))})`, boxShadow: '0 8px 0 rgba(0,0,0,0.35)'}}>{cnt}</div>
				) : r > 0 ? (
					tie ? <Stamp text="¡EMPATE!" col="#2C7BE5" p={backOut(r / 12)} size={72} /> : <Stamp text="¡MÁS!" col="#1F9D45" p={backOut(r / 12)} rot={win === a.k ? -12 : 12} size={72} />
				) : (
					<div style={{fontFamily: LILITA, fontSize: 130, color: '#FFD23F', ...Outline}}>VS</div>
				)}
			</div>
			{r > 0 && <MoneyRain f={f} f0={s.st + rv} n={18} dur={F(1.6)} seed={it.i} />}
			{bub}
		</AbsoluteFill>
	);
};
const Crown: React.FC = () => (
	<svg width={150} height={100} viewBox="0 0 150 100"><path d="M10 90 L18 20 L50 55 L75 8 L100 55 L132 20 L140 90Z" fill="#FFD23F" stroke={INK} strokeWidth={7} strokeLinejoin="round" /><circle cx={75} cy={64} r={10} fill="#E2453C" stroke={INK} strokeWidth={4} /></svg>
);
// English pyramid: 2nd, 3rd and 4th division vs other countries' 1st
const STEPS: {lab: string; v: string; vs: string[]}[] = [
	{lab: '1ª PREMIER', v: '346.000 €', vs: []},
	{lab: '2ª CHAMPIONSHIP', v: '65.000 €', vs: ['TUR', 'BRA', 'USA']},
	{lab: '3ª LEAGUE ONE', v: '22.400 €', vs: ['BEL', 'JPN']},
	{lab: '4ª LEAGUE TWO', v: '10.900 €', vs: ['ARG']},
];
const Stairs: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const u = f - s.st;
	const out = easeInOut((u - s.len + 18) / 18);
	const a2 = sayAt(s, 'stairs2');
	const at = [0, F(0.6), a2, a2 + F(vd('stairs2') * 0.55)];
	// the England ball hops down the steps as they appear
	const step = at.filter((x) => u >= x).length - 1;
	const hop = clamp01((u - at[Math.max(0, step)]) / 18);
	const sx = (j: number) => 330 + j * 250, sy = (j: number) => 300 + j * 150;
	const bxOf = (j: number) => sx(j) - 210, byOf = (j: number) => sy(j) + 86;
	const j0 = Math.max(0, step - 1), j1 = Math.max(0, step);
	const bx = bxOf(j0) + (bxOf(j1) - bxOf(j0)) * easeInOut(hop);
	const by = byOf(j0) + (byOf(j1) - byOf(j0)) * easeInOut(hop) - Math.sin(hop * Math.PI) * (j1 > j0 ? 110 : 0);
	return (
		<AbsoluteFill style={{opacity: 1 - out}}>
			<div style={{position: 'absolute', top: 54, left: 0, right: 0, textAlign: 'center', transform: `scale(${backOut(u / 16)})`}}>
				<div style={{fontFamily: LILITA, fontSize: 76, color: '#fff', ...Outline}}>LA ESCALERA INGLESA</div>
			</div>
			{STEPS.map((st, j) => {
				const p = backOut((u - at[j]) / 14);
				return (
					<div key={j} style={{position: 'absolute', left: sx(j) - 130, top: sy(j) + 46, width: 980 - j * 60, transform: `scale(${p})`, transformOrigin: '0 0'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '12px 18px', background: j === 0 ? '#FFD23F' : CREAM, border: `5px solid ${INK}`, borderRadius: 16, boxShadow: '0 8px 0 rgba(0,0,0,0.35)'}}>
							<span style={{fontFamily: LILITA, fontSize: 34, color: INK, width: 290}}>{st.lab}</span>
							<span style={{fontFamily: LILITA, fontSize: 40, color: '#1F7A39', width: 200}}>{st.v}</span>
							{st.vs.length > 0 && <span style={{fontFamily: LILITA, fontSize: 40, color: '#1F7A39'}}>{'>'}</span>}
							{st.vs.map((k, q) => (
								<div key={k} style={{display: 'flex', alignItems: 'center', gap: 6, transform: `scale(${backOut((u - at[j] - 10 - q * 6) / 10)})`}}>
									<FlagI k={k} w={54} r={4} />
									<span style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 16, color: '#5A5244'}}>1ª</span>
								</div>
							))}
						</div>
					</div>
				);
			})}
			<div style={{position: 'absolute', left: bx - 60, top: by - 60}}><BallI k="ENG" d={120} mood={step >= 3 ? 'smug' : 'cool'} blink={blinkAt(f, 2)} /></div>
		</AbsoluteFill>
	);
};
// Cristiano's week vs Estonian / Premier players on a balance
const Scale: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const u = f - s.st;
	const out = easeInOut((u - s.len + 18) / 18);
	const a2 = sayAt(s, 'scale2');
	const phase2 = u >= a2;
	const r = phase2 ? u - a2 : u - F(0.6);
	const total = phase2 ? 51 : 26465;
	const k = phase2 ? 'ENG' : 'EST';
	const n = Math.round(total * easeOut(r / F(1.8)));
	const tilt = -10 + 10 * easeOut(r / F(1.8));
	const balls = Math.min(phase2 ? 51 : 60, Math.round((phase2 ? 51 : 60) * easeOut(r / F(1.6))));
	return (
		<AbsoluteFill style={{opacity: 1 - out}}>
			<div style={{position: 'absolute', top: 54, left: 0, right: 0, textAlign: 'center', transform: `scale(${backOut(u / 16)})`}}>
				<div style={{fontFamily: LILITA, fontSize: 70, color: '#fff', ...Outline}}>1 SEMANA DE CRISTIANO =</div>
			</div>
			<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
				<path d="M960 980 L900 1040 H1020Z" fill="#8A5A2B" stroke={INK} strokeWidth={6} />
				<rect x={950} y={560} width={20} height={430} fill="#8A5A2B" stroke={INK} strokeWidth={6} />
				<g transform={`rotate(${tilt} 960 560)`}>
					<rect x={420} y={548} width={1080} height={24} rx={10} fill="#C98A3B" stroke={INK} strokeWidth={6} />
					<path d="M520 572 L470 760 M520 572 L570 760 M1400 572 L1350 760 M1400 572 L1450 760" stroke={INK} strokeWidth={4} />
					<path d="M420 760 Q520 820 620 760Z" fill="#E0B25A" stroke={INK} strokeWidth={6} />
					<path d="M1300 760 Q1400 820 1500 760Z" fill="#E0B25A" stroke={INK} strokeWidth={6} />
				</g>
			</svg>
			{(() => {
				const rad = (tilt * Math.PI) / 180;
				const lx = 960 - 440 * Math.cos(rad), ly = 560 - 440 * Math.sin(rad) + 200;
				const rx = 960 + 440 * Math.cos(rad), ry = 560 + 440 * Math.sin(rad) + 200;
				return (
					<>
						<div style={{position: 'absolute', left: lx - 100, top: ly - 215}}>
							<div style={{position: 'relative'}}>
								<BallI k="PRT" d={200} mood="cool" blink={blinkAt(f, 9)} />
								<div style={{position: 'absolute', left: 50, bottom: -14, padding: '0 14px', borderRadius: 9, background: INK, color: '#FFD23F', fontFamily: LILITA, fontSize: 34}}>CR7</div>
							</div>
						</div>
						<div style={{position: 'absolute', left: rx - 150, top: ry - 40, width: 300, height: 10}}>
							{Array.from({length: balls}).map((_, j) => {
								let row = 0, rest = j, w = 11;
								while (rest >= w && w > 1) { rest -= w; row++; w--; }
								const x = 150 + (rest - (w - 1) / 2) * 34, y = -row * 30 - 22;
								return <div key={j} style={{position: 'absolute', left: x - 18, top: y - 18}}><BallI k={k} d={38} mood="worried" /></div>;
							})}
						</div>
						<div style={{position: 'absolute', left: rx, top: ry + 80, transform: 'translate(-50%, 0)', textAlign: 'center'}}>
							<div style={{fontFamily: LILITA, fontSize: 96, lineHeight: 1, color: '#7CFF7A', ...Outline}}>{fmt(n)}</div>
							<div style={{fontFamily: LILITA, fontSize: 40, color: '#fff', ...Outline}}>{phase2 ? 'JUGADORES DE LA PREMIER' : 'FUTBOLISTAS DE ESTONIA'}</div>
						</div>
					</>
				);
			})()}
		</AbsoluteFill>
	);
};
const Women: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const u = f - s.st;
	const out = easeInOut((u - s.len + 18) / 18);
	const a2 = sayAt(s, 'women2');
	const p = backOut(u / 16);
	return (
		<AbsoluteFill style={{opacity: 1 - out}}>
			<div style={{position: 'absolute', left: 960, top: 520, transform: `translate(-50%, -50%) scale(${p})`}}>
				<Panel style={{padding: '28px 46px', width: 980, textAlign: 'center'}}>
					<div style={{display: 'inline-block', padding: '6px 22px', borderRadius: 14, background: '#9B5DE5', border: `5px solid ${INK}`, fontFamily: LILITA, fontSize: 40, color: '#fff', textShadow: `0 2px 0 ${INK}`}}>FÚTBOL FEMENINO</div>
					<div style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 26, color: '#5A5244', marginTop: 16}}>Sueldo típico de una jugadora de 1ª (FIFPRO, 2026)</div>
					<div style={{fontFamily: LILITA, fontSize: 120, lineHeight: 1.05, color: '#7B2CBF'}}>{countUp(1490, u - F(1.0), '1.490 €', 40)}<span style={{fontSize: 40, color: '#5A5244'}}> / MES</span></div>
					<div style={{marginTop: 18, opacity: clamp01((u - a2) / 10)}}>
						<div style={{fontFamily: LILITA, fontSize: 38, color: INK}}>CASI LA MITAD PIENSA EN DEJARLO ANTES DE TIEMPO</div>
						<div style={{height: 34, borderRadius: 17, border: `4px solid ${INK}`, background: '#E7DFCF', overflow: 'hidden', marginTop: 10}}>
							<div style={{width: `${49 * easeOut((u - a2) / 40)}%`, height: '100%', background: '#E2453C'}} />
						</div>
						<div style={{fontFamily: LILITA, fontSize: 44, color: '#B3241B', marginTop: 6}}>{Math.round(49 * easeOut((u - a2) / 40))}%</div>
					</div>
				</Panel>
			</div>
		</AbsoluteFill>
	);
};
// race: time needed to earn one Spanish average yearly salary
const RUN: [string, string, string][] = [['ENG', 'POCO MÁS DE 1 DÍA', '#F49A00'], ['ESP', 'UNOS 4 DÍAS', '#46B95E'], ['ARG', 'ALGO MÁS DE 1 MES', '#F2C230'], ['EST', 'MÁS DE 1,5 AÑOS', '#E2453C']];
const Race: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const u = f - s.st;
	const out = easeInOut((u - s.len + 18) / 18);
	const a1 = sayAt(s, 'race1'), a2 = sayAt(s, 'race2');
	const fin = [a1 + F(vd('race1') * 0.5), a1 + F(vd('race1') * 0.85), a2 + F(vd('race2') * 0.32), 1e9];
	const st0 = F(0.8);
	const X0 = 330, X1 = 1500;
	return (
		<AbsoluteFill style={{opacity: 1 - out}}>
			<div style={{position: 'absolute', top: 60, left: 0, right: 0, textAlign: 'center', transform: `scale(${backOut(u / 16)})`}}>
				<div style={{fontFamily: LILITA, fontSize: 62, color: '#fff', ...Outline}}>¿CUÁNTO TARDAN EN GANAR</div>
				<div style={{fontFamily: LILITA, fontSize: 62, color: '#FFD23F', ...Outline}}>1 AÑO DE SUELDO ARGENTINO?</div>
			</div>
			{/* finish line */}
			<div style={{position: 'absolute', left: X1 + 60, top: 300, width: 26, height: 640, background: `repeating-linear-gradient(0deg, ${INK} 0 26px, #fff 26px 52px)`, border: `4px solid ${INK}`, opacity: easeOut(u / 14)}} />
			<div style={{position: 'absolute', left: X1 + 110, top: 560, transform: `scale(${backOut((u - 10) / 14)})`}}><Worker d={110} /><div style={{fontFamily: LILITA, fontSize: 30, color: '#fff', textAlign: 'center', ...Outline}}>12.970 €</div></div>
			{RUN.map(([k, lab, col], j) => {
				const y = 330 + j * 155;
				const pIn = backOut((u - 6 - j * 5) / 14);
				const d = fin[j] - st0;
				const prog = j === 3 ? 0.42 * easeOut((u - st0) / F(14)) : easeInOut((u - st0) / Math.max(10, d));
				const done = u >= fin[j];
				const x = X0 + (X1 - X0) * prog;
				const bob = done ? 0 : Math.abs(Math.sin(u / (j === 3 ? 9 : 4))) * 14;
				return (
					<div key={k} style={{position: 'absolute', left: 0, top: y, width: 1920, height: 140, transform: `scale(${pIn})`, transformOrigin: '50% 50%'}}>
						<div style={{position: 'absolute', left: X0 - 60, top: 70, width: X1 - X0 + 140, height: 16, borderRadius: 8, background: 'rgba(255,255,255,0.35)', border: `3px solid ${INK}`}} />
						<div style={{position: 'absolute', left: X0 - 60, top: 70, width: (X1 - X0) * prog + 60, height: 16, borderRadius: 8, background: col, border: `3px solid ${INK}`}} />
						<div style={{position: 'absolute', left: 40, top: 46, width: 230, textAlign: 'right', fontFamily: LILITA, fontSize: 34, color: '#fff', ...Outline}}>{ALL[k].es.toUpperCase()}</div>
						<div style={{position: 'absolute', left: x - 55, top: 22 - bob}}><BallI k={k} d={110} mood={done ? 'cool' : j === 3 ? 'panic' : 'happy'} blink={blinkAt(f, j)} /></div>
						{(done || (j === 3 && u >= a2 + F(vd('race2') * 0.6))) && (
							<div style={{position: 'absolute', left: j === 3 ? x + 80 : X1 - 380, top: 40, transform: `scale(${backOut((u - (j === 3 ? a2 + F(vd('race2') * 0.6) : fin[j])) / 12)})`}}>
								<Stamp text={lab} col={col} p={1} rot={-3} size={36} />
							</div>
						)}
					</div>
				);
			})}
		</AbsoluteFill>
	);
};
// gap inside each league: best paid / typical player
const GAPS: [string, string, number, string][] = [['SAU', 'CRISTIANO', 180, '#46B95E'], ['PRT', 'JHON DURÁN', 136, '#F2C230'], ['ESP', 'MBAPPÉ', 34, '#46B95E'], ['ENG', 'HAALAND', 7, '#F49A00']];
const Gap: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const u = f - s.st;
	const out = easeInOut((u - s.len + 18) / 18);
	const a1 = sayAt(s, 'gap1'), a2 = sayAt(s, 'gap2');
	const at = [a1 + F(vd('gap1') * 0.38), a1 + F(vd('gap1') * 0.78), a2 + F(0.2), a2 + F(vd('gap2') * 0.5)];
	return (
		<AbsoluteFill style={{opacity: 1 - out}}>
			<div style={{position: 'absolute', top: 60, left: 0, right: 0, textAlign: 'center', transform: `scale(${backOut(u / 16)})`}}>
				<div style={{fontFamily: LILITA, fontSize: 66, color: '#fff', ...Outline}}>EL MEJOR PAGADO COBRA...</div>
				<div style={{fontFamily: LILITA, fontSize: 40, color: '#FFD23F', ...Outline}}>VECES LO DEL JUGADOR TÍPICO DE SU LIGA</div>
			</div>
			{GAPS.map(([k, who, x, col], j) => {
				const p = backOut((u - at[j]) / 14);
				const w = 1000 * (x / 180) * easeOut((u - at[j]) / 30);
				const y = 330 + j * 165;
				return (
					<div key={k} style={{position: 'absolute', left: 120, top: y, display: 'flex', alignItems: 'center', gap: 20, transform: `scale(${p})`, transformOrigin: '0 50%'}}>
						<BallI k={k} d={120} mood={j === 3 ? 'happy' : 'shock'} blink={blinkAt(f, j)} />
						<div style={{width: 260}}>
							<div style={{fontFamily: LILITA, fontSize: 36, color: '#fff', ...Outline}}>{who}</div>
							<div style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 20, color: '#fff', textShadow: `0 2px 0 ${INK}`}}>{ALL[k].es.toUpperCase()}</div>
						</div>
						<div style={{width: Math.max(30, w), height: 74, borderRadius: 16, background: col, border: `5px solid ${INK}`, boxShadow: '0 7px 0 rgba(0,0,0,0.35)'}} />
						<div style={{fontFamily: LILITA, fontSize: 72, color: '#fff', ...Outline}}>×{Math.round(x * easeOut((u - at[j]) / 30))}</div>
					</div>
				);
			})}
		</AbsoluteFill>
	);
};
// Cristiano checkpoint: the counter jumps to the centre with a piggy bank
const Piggy: React.FC<{fill: number}> = ({fill}) => (
	<svg width={260} height={200} viewBox="0 0 260 200">
		<defs><clipPath id="pg"><ellipse cx={130} cy={110} rx={100} ry={74} /></clipPath></defs>
		<ellipse cx={130} cy={110} rx={100} ry={74} fill="#FFB3C7" stroke={INK} strokeWidth={8} />
		<g clipPath="url(#pg)"><rect x={20} y={184 - 150 * fill} width={220} height={160} fill="#FFC93C" opacity={0.85} /></g>
		<ellipse cx={130} cy={110} rx={100} ry={74} fill="none" stroke={INK} strokeWidth={8} />
		<rect x={100} y={34} width={60} height={12} rx={6} fill={INK} />
		<ellipse cx={226} cy={110} rx={22} ry={26} fill="#FF9BB5" stroke={INK} strokeWidth={7} />
		<circle cx={222} cy={104} r={4} fill={INK} /><circle cx={232} cy={116} r={4} fill={INK} />
		<path d="M70 176 V196 M100 180 V198 M160 180 V198 M190 176 V196" stroke={INK} strokeWidth={14} strokeLinecap="round" />
		<circle cx={175} cy={86} r={8} fill={INK} />
		<path d="M60 56 L74 30 L92 52Z" fill="#FF9BB5" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
	</svg>
);
const Cr: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const u = f - s.st;
	const out = easeInOut((u - s.len + 14) / 14);
	return (
		<AbsoluteFill style={{opacity: 1 - out}}>
			<MoneyRain f={f} f0={s.st + 4} n={22} dur={F(2.2)} seed={s.st} />
			<div style={{position: 'absolute', left: 960, top: 700, transform: `translate(-50%, -50%) scale(${backOut((u - 10) / 16)}) rotate(${Math.sin(u / 6) * 4}deg)`}}><Piggy fill={clamp01(u / s.len) * 0.9 + 0.1} /></div>
		</AbsoluteFill>
	);
};
// recap: the map so far
const Recap: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const u = f - s.st;
	const out = easeInOut((u - s.len + 18) / 18);
	return (
		<AbsoluteFill style={{opacity: 1 - out}}>
			<div style={{position: 'absolute', top: 70, left: 0, right: 0, textAlign: 'center', transform: `scale(${backOut(u / 16)})`}}>
				<div style={{fontFamily: LILITA, fontSize: 80, color: '#fff', ...Outline}}>ASÍ VA EL MAPA</div>
			</div>
			<div style={{position: 'absolute', left: 960, bottom: 70, transform: 'translateX(-50%)', display: 'flex', gap: 16}}>
				{TIERS.map((t, j) => <div key={t} style={{transform: `scale(${backOut((u - 10 - j * 6) / 12)})`, padding: '8px 18px', borderRadius: 12, background: COL[t], border: `4px solid ${INK}`, fontFamily: LILITA, fontSize: 32, color: t === 'y' ? INK : '#fff', textShadow: t === 'y' ? undefined : `0 2px 0 ${INK}`}}>{TLAB[t]}</div>)}
			</div>
			<div style={{position: 'absolute', right: 80, top: 360, transform: `scale(${backOut((u - F(vd(s.say[0].id) * 0.6)) / 14)}) rotate(6deg)`}}><Stamp text={s.t === 'recap' ? 'LO MÁS CARO, AL FINAL' : 'FALTAN LOS GIGANTES'} col="#F49A00" p={1} size={40} /></div>
		</AbsoluteFill>
	);
};
const PODIUM = ['ITA', 'ENG', 'DEU'];
const End: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const u = f - s.st;
	const a2 = sayAt(s, 'end2'), a3 = sayAt(s, 'end3');
	const podIn = a2 + F(vd('end2') + 0.3);
	const clockOut = easeInOut((u - podIn) / 16);
	const yrs = (v: number, a: number, d: number) => fmt(v * easeOut((u - a) / d));
	const ctaP = backOut((u - a3 + 6) / 14);
	return (
		<AbsoluteFill>
			{/* part 1: how long to earn Cristiano's year */}
			<div style={{position: 'absolute', left: 960, top: 470, transform: `translate(-50%, -50%) scale(${backOut(u / 16) * (1 - clockOut)})`, display: 'flex', gap: 40}}>
				{[['ENG', 'UN JUGADOR NORMAL DE LA PREMIER', 65, 'CASI', F(0.6)], ['EST', 'UN JUGADOR DE ESTONIA', 33000, 'MÁS DE', a2]].map(([k, lab, v, pre, a]) => (
					<Panel key={k as string} style={{width: 640, padding: '22px 26px', textAlign: 'center', transform: `scale(${backOut((u - (a as number)) / 14)})`}}>
						<div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16}}><BallI k={k as string} d={96} mood={k === 'EST' ? 'shock' : 'worried'} blink={blinkAt(f, 4)} /><Hourglass f={f} /></div>
						<div style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 22, color: '#5A5244', marginTop: 10}}>{lab as string} TARDARÍA</div>
						<div style={{fontFamily: LILITA, fontSize: 90, lineHeight: 1, color: '#B3241B'}}><span style={{fontSize: 40}}>{pre as string} </span>{yrs(v as number, a as number, F(1.6))}<span style={{fontSize: 44}}> AÑOS</span></div>
						<div style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 20, color: '#5A5244'}}>en ganar lo que Cristiano gana en 1 año</div>
					</Panel>
				))}
			</div>
			{/* part 2: podium + total */}
			{u > podIn - 4 && (
				<div style={{position: 'absolute', left: 960, top: 560, transform: `translate(-50%, -50%) scale(${backOut((u - podIn) / 16) * (1 - easeInOut((u - a3 + 4) / 14) * 0.25)})`, display: 'flex', alignItems: 'flex-end', gap: 26}}>
					{PODIUM.map((k, j) => {
						const c = ALL[k];
						const h = j === 1 ? 260 : j === 0 ? 190 : 140;
						const pl = j === 1 ? 1 : j === 0 ? 2 : 3;
						return (
							<div key={k} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `translateY(${(1 - easeOut((u - podIn - 6 - (3 - pl) * 8) / 16)) * 400}px)`}}>
								{pl === 1 && <Crown />}
								<BallI k={k} d={pl === 1 ? 170 : 140} mood="cool" blink={blinkAt(f, j)} />
								<div style={{marginTop: 10, padding: '4px 14px', borderRadius: 12, background: COL[c.st], border: `4px solid ${INK}`, fontFamily: LILITA, fontSize: 34, color: '#fff', textShadow: `0 2px 0 ${INK}`}}>{c.val}</div>
								<div style={{marginTop: 10, width: 250, height: h, background: pl === 1 ? '#FFD23F' : pl === 2 ? '#D7DCE2' : '#E0A56B', border: `6px solid ${INK}`, borderRadius: '16px 16px 0 0', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', fontFamily: LILITA, fontSize: 90, color: INK}}>{pl}</div>
							</div>
						);
					})}
				</div>
			)}
			{/* part 3: CTA + Cristiano total */}
			<div style={{position: 'absolute', left: 960, top: 150, transform: `translate(-50%, -50%) scale(${ctaP})`}}>
				<Panel style={{padding: '14px 36px', textAlign: 'center'}}>
					<div style={{fontFamily: LILITA, fontSize: 54, color: INK, lineHeight: 1.05}}>¿CUÁNTO COBRAN EN TU PAÍS?</div>
					<div style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 28, color: '#B3241B', marginTop: 4}}>¡DÉJALO EN LOS COMENTARIOS!</div>
				</Panel>
			</div>
			<div style={{position: 'absolute', left: 960, top: 960, transform: `translate(-50%, -50%) scale(${backOut((u - a3 - F(1.2)) / 14)})`}}>
				<Panel style={{padding: '10px 30px', display: 'flex', alignItems: 'center', gap: 18}}>
					<BallI k="PRT" d={70} mood="cool" blink={blinkAt(f, 5)} />
					<div style={{fontFamily: LILITA, fontSize: 34, color: INK, whiteSpace: 'nowrap'}}>MIENTRAS VEÍAS EL VÍDEO, CRISTIANO GANÓ <span style={{color: '#1F7A39', fontSize: 44}}>{fmt(cr7At(f))} €</span></div>
				</Panel>
			</div>
		</AbsoluteFill>
	);
};
const Hourglass: React.FC<{f: number}> = ({f}) => {
	const t = (f % 120) / 120;
	return (
		<svg width={70} height={96} viewBox="0 0 70 96" style={{transform: `rotate(${f % 240 < 120 ? 0 : 180}deg)`}}>
			<path d="M8 6 H62 M8 90 H62" stroke={INK} strokeWidth={8} strokeLinecap="round" />
			<path d="M14 8 C14 36 56 36 56 8Z" fill="#F2C230" transform={`translate(35 8) scale(1 ${1 - t}) translate(-35 -8)`} />
			<path d="M14 88 C14 60 56 60 56 88Z" fill="#F2C230" transform={`translate(35 88) scale(1 ${t}) translate(-35 -88)`} />
			<path d="M12 8 C12 40 30 44 30 48 C30 52 12 56 12 88 H58 C58 56 40 52 40 48 C40 44 58 40 58 8Z" fill="rgba(255,255,255,0.35)" stroke={INK} strokeWidth={5} />
		</svg>
	);
};

// ------------------------------------------------------------------ main
const SCENES: Record<string, React.FC<{f: number; s: Seg}>> = {intro: Intro, how: How, fifpro: Fifpro, q: Quiz, stairs: Stairs, scale: Scale, women: Women, end: End, race: Race, recap: Recap, recapb: Recap, gap: Gap, cra: Cr, crb: Cr};
export const VideoSal: React.FC = () => {
	const f = useCurrentFrame();
	const si = segAt(f);
	const s = SEGS[si];
	const cam = camAt(f);
	const u = f - s.st;
	const counts: Record<St, number> = {r: 0, y: 0, g: 0, o: 0};
	const bump: Record<St, number> = {r: 0, y: 0, g: 0, o: 0};
	const revealedK = new Set<string>();
	for (const r of REVS) {
		if (r.f > f) break;
		const c = ALL[r.k];
		counts[c.st]++;
		revealedK.add(r.k);
		const age = f - r.f;
		if (age < 14) bump[c.st] = Math.max(bump[c.st], Math.sin((age / 14) * Math.PI));
	}
	const fills: Record<string, Fill> = {};
	const faces: Record<string, FaceSpec> = {};
	revealedK.forEach((k) => (fills[k] = {color: COL[ALL[k].st]}));
	// previous country fades out its flag
	const prevS = SEGS[si - 1];
	if (s.t === 'c' && prevS && prevS.t === 'c' && u < 18) {
		const pc = prevS.it as unknown as CC, e = 1 - easeInOut(u / 18);
		fills[pc.k] = {color: COL[pc.st], flag: flagOf(pc.k), lift: e * (tiny(pc.k) ? 0.6 : 1), flagOp: e};
		if (!tiny(pc.k)) faces[pc.k] = {mood: moodOf(pc.st), max: 200, size: 1.1, pop: e};
	}
	let bubble: React.ReactNode = null, tag: React.ReactNode = null, card: React.ReactNode = null, stack: React.ReactNode = null;
	const mapBalls: React.ReactNode[] = [];
	if (s.t === 'c') {
		const c = s.it as unknown as CC;
		const rv = u - F(s.rev!);
		const lift = easeOut((u - F(s.pad ?? 0) + 6) / 14);
		const cl = s.say.find((q) => q.who === 'c');
		const tk = cl ? talkAt(f, s.st + F(cl.at), vd(cl.id)) : 0;
		const mood: FaceMood = cl && u >= F(cl.at) - 6 ? c.mood ?? 'happy' : rv > 0 ? moodOf(c.st) : 'neutral';
		const look: [number, number] = cl && u >= F(cl.at) ? [0.15, -0.1] : [Math.sin(f / 37) * 0.5, Math.cos(f / 53) * 0.25];
		const ty = tiny(c.k);
		fills[c.k] = {color: mix(BEIGE, COL[c.st], rv / 10), flag: flagOf(c.k), lift: lift * (ty ? 0.6 : 1), pop: 1 + 0.05 * Math.max(0, 1 - Math.abs(rv) / 10)};
		const b = BOX[c.k];
		if (!ty) faces[c.k] = {mood, talk: tk, look, blink: blinkAt(f, si), max: 200, size: 1.1, pop: lift};
		const [tx, tyy] = toScreen(cam, b.cx, b.y0);
		tag = <NameTag x={tx} y={Math.max(150, tyy - 14)} text={c.es} p={backOut((u - F(s.pad ?? 0)) / 10)} />;
		if (cl) {
			const [fx, fy] = toScreen(cam, b.cx, b.cy);
			bubble = <Bubble x={fx} y={fy - 70} text={c.line!} u={u - F(cl.at)} dur={vd(cl.id)} />;
		}
		card = <Card f={f - SEGS.find((q) => q.t === 'c')!.st} c={c} u={u} revealed={rv} />;
		stack = <MoneyStack f={f} c={c} u={u} rv={rv} />;
		if (ty) mapBalls.push(<circle key="t" cx={b.cx} cy={b.cy} r={10 / cam.z} fill={COL[c.st]} />);
	}
	// queue index: current country (or first of the quiz pair)
	let qi = -1;
	{
		let n = 0;
		for (let j = 0; j <= si; j++) {
			const t = SEGS[j].t;
			if (t === 'c') { qi = n; n++; } else if (t === 'q') { qi = n; n += 2; }
		}
		if (s.t !== 'c' && s.t !== 'q') qi = -1;
	}
	const firstC = SEGS.findIndex((q) => q.t === 'c');
	const hudF = f - SEGS[firstC].st;
	const hud = si >= firstC && s.t !== 'end';
	const overlay = s.t !== 'c';
	const dimT = overlay && s.t !== 'recap' ? (s.t === 'intro' ? 0.3 : 0.32) * (1 - easeInOut((u - s.len + 22) / 22)) * easeOut(u / 14 + (si > 0 && SEGS[si - 1].t !== 'c' ? 1 : 0)) : 0;
	const Scene = SCENES[s.t];
	const introBig = s.t === 'intro' ? 1 - easeInOut((u - sayAt(s, 'intro2') + 10) / 26) : s.t.startsWith('cr') ? easeInOut(u / 18) * (1 - easeInOut((u - s.len + 20) / 18)) * 0.8 : 0;
	return (
		<AbsoluteFill style={{background: '#2A72BA'}}>
			<Fonts />
			<Atlas cam={cam} fills={fills} faces={faces} dark={dimT}>{mapBalls}</Atlas>
			{tag}
			{stack}
			{hud && (s.t === 'c' || s.t === 'q') && <TopBar f={hudF} n={revealedK.size} counts={counts} />}
			{hud && !overlay && <Counters f={hudF} counts={counts} bump={bump} />}
			{hud && qi >= 0 && s.t === 'c' && <Queue f={hudF} i={qi} prog={easeInOut(u / 16)} revealedK={revealedK} />}
			{card}
			{Scene && <Scene f={f} s={s} />}
			{bubble}
			<CR7Box f={f} p={backOut((f - F(0.5)) / 14)} big={introBig} />
		</AbsoluteFill>
	);
};

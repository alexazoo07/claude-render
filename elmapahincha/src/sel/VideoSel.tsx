// "Selección de $1 vs selección de $100M" · 200 national teams by squad value, El Mapa Hincha map style
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Fonts, LILITA, RUBIK} from '../fonts';
import {Atlas, Face12, FaceMood, Fill, FaceSpec, BEIGE, INK, toScreen} from '../v12/Atlas';
import {WORLD, WCam, isTiny} from '../v5/WorldLayer5';
import CJ from './countries.json';
import VO from './vo.json';
import ISO from '../iso3flag.json';

export const FPS = 60;
const F = (s: number) => Math.round(s * FPS);
const vd = (id: string) => (VO as Record<string, number>)[id] ?? 1.4;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const easeInOut = (t: number) => { const x = clamp01(t); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const backOut = (t: number) => { const x = clamp01(t), c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };

type St = 'o' | 'g' | 'r' | 's';
type C = {k: string; es: string; st: St; fact: string; n: string; line?: string; mood?: FaceMood; usd: number; val: string};
export const CS = CJ as C[];
export const N = CS.length;
const PARTS: Record<string, string[]> = {SOM: ['SOM', 'SOL'], CYP: ['CYP', 'CYN'], FRA: ['FRA', 'GUF']};
const keysOf = (k: string) => PARTS[k] ?? [k];
const flagOf = (k: string) => (ISO as Record<string, string>)[k];
export const COL: Record<St, string> = {o: '#F4B400', g: '#46B95E', r: '#E2453C', s: '#9BA3AD'};
const TIERS: St[] = ['o', 'g', 'r', 's'];

const CREAM = '#FFF7E6';
const moodOf = (s: St): FaceMood => (s === 'o' ? 'cool' : s === 'g' ? 'happy' : s === 'r' ? 'sad' : 'shock');
const hx = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * clamp01(t)).toString(16).padStart(2, '0')).join(''); };

// main land box of a country (largest part), used for framing
const mainBox = (k: string) => {
	let best: number[] | null = null, ba = -1;
	for (const kk of keysOf(k)) {
		const W = WORLD[kk];
		const boxes = W.pb && W.pb.length ? W.pb : [[W.b[0][0], W.b[0][1], W.b[1][0], W.b[1][1]]];
		for (const q of boxes) { const a = (q[2] - q[0]) * (q[3] - q[1]); if (a > ba) { ba = a; best = q; } }
	}
	let [x0, y0, x1, y1] = best!;
	return {x0, y0, x1, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0};
};
const BOX = Object.fromEntries(CS.map((c) => [c.k, mainBox(c.k)]));
export const tiny = (k: string) => Math.max(BOX[k].w, BOX[k].h) < 9 || keysOf(k).every((kk) => isTiny(kk));

// ------------------------------------------------------------------ timeline
type Say = {id: string; at: number; who: 'n' | 'c'};
export type Seg = {t: 'intro' | 'c' | 'end'; i?: number; st: number; len: number; say: Say[]; rev?: number; pad?: number};
export const SEGS: Seg[] = [];
let T = 0;
{
	// intro: hook, question, legend
	const say: Say[] = [];
	let c = 0.4;
	for (const id of ['h1', 'h2', 'h3', 'h4']) { say.push({id, at: c, who: 'n'}); c += vd(id) + 0.2; }
	const len = F(c + 0.5);
	SEGS.push({t: 'intro', st: 0, len, say});
	T = len;
	let prev = {x: 1915, y: 860};
	CS.forEach((cc, i) => {
		const b = BOX[cc.k];
		const jump = Math.hypot(b.cx - prev.x, b.cy - prev.y);
		const pad = i === 0 ? 0.9 : jump > 900 ? 0.9 : jump > 450 ? 0.35 : 0;
		const s2: Say[] = [];
		let a = pad + 0.12;
		s2.push({id: 'n_' + cc.k, at: a, who: 'n'});
		// the status word comes right after the name
		const nameFrac = (cc.es.length + 1) / Math.max(8, cc.n.length);
		const rev = a + Math.min(0.95, vd('n_' + cc.k) * nameFrac + 0.25);
		a += vd('n_' + cc.k) + 0.12;
		if (cc.line) { s2.push({id: 'c_' + cc.k, at: a + 0.08, who: 'c'}); a += vd('c_' + cc.k) + 0.2; }
		const l2 = Math.max(pad + 1.7, a + 0.12);
		SEGS.push({t: 'c', i, st: T, len: F(l2), say: s2, rev, pad});
		T += F(l2);
		prev = {x: b.cx, y: b.cy};
	});
	const r1 = vd('r1');
	const el = 0.4 + r1 + 0.8 + vd('end') + 2.6;
	SEGS.push({t: 'end', st: T, len: F(el), say: [{id: 'r1', at: 0.4, who: 'n'}, {id: 'end', at: 0.4 + r1 + 0.8, who: 'n'}]});
	T += F(el);
}
export const TOTAL = T;
const segAt = (f: number) => {
	let lo = 0, hi = SEGS.length - 1;
	while (lo < hi) { const m = (lo + hi + 1) >> 1; if (SEGS[m].st <= f) lo = m; else hi = m - 1; }
	return lo;
};
// frame at which country i is revealed (colour + counters)
const REV = SEGS.filter((s) => s.t === 'c').map((s) => s.st + F(s.rev!));
const revealedUpTo = (f: number) => { let n = 0; for (const r of REV) if (r <= f) n++; else break; return n; };

// ------------------------------------------------------------------ camera
const WORLDCAM: WCam = {x: 1915, y: 880, z: 0.52};
const fitCam = (k: string): WCam => {
	const b = BOX[k];
	const w = Math.max(b.w, 18), h = Math.max(b.h, 18);
	let z = Math.min(1000 / w, 560 / h);
	z = Math.max(1.05, Math.min(tiny(k) ? 7.5 : 6.5, z));
	if (k === 'RUS') z = 0.95;
	return {x: b.cx + 40 / z, y: b.cy + 20 / z, z};
};
const target = (f: number): WCam => {
	const s = SEGS[segAt(f)];
	if (s.t === 'intro') return WORLDCAM;
	if (s.t === 'end') return f - s.st > F(1.2) ? WORLDCAM : fitCam('VAT');
	const c = CS[s.i!];
	const tc = fitCam(c.k);
	// long trips: lift the camera half-way so the move reads as a flight
	if (s.pad && s.pad > 0.5 && f - s.st < F(s.pad * 0.55) && s.i! > 0) {
		const p = fitCam(CS[s.i! - 1].k);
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
	const a = 0.085;
	for (let f = 0; f < TOTAL; f++) {
		const tg = target(Math.min(TOTAL - 1, f + lead));
		const s = SEGS[segAt(f)];
		const drift = s.t === 'intro' ? 0.04 * ((f - s.st) / FPS) : 0.025 * ((f - s.st) / FPS);
		x1 += (tg.x - x1) * a; y1 += (tg.y - y1) * a; z1 += (Math.log(tg.z) + drift - z1) * a;
		x2 += (x1 - x2) * a; y2 += (y1 - y2) * a; z2 += (z1 - z2) * a;
		// speed limits (screen px / frame and log-zoom / frame)
		const ez = Math.exp(cz);
		const dx = (x2 - cx) * ez, dy = (y2 - cy) * ez, d = Math.hypot(dx, dy), MAXP = 70;
		if (d > MAXP) { cx += ((x2 - cx) * MAXP) / d; cy += ((y2 - cy) * MAXP) / d; } else { cx = x2; cy = y2; }
		const dz = z2 - cz, MAXZ = 0.03;
		cz += Math.max(-MAXZ, Math.min(MAXZ, dz));
		CAM.push({x: cx, y: cy, z: Math.exp(cz)});
	}
}
export const camAt = (f: number) => CAM[Math.max(0, Math.min(TOTAL - 1, f))];

// ------------------------------------------------------------------ audio cues
export const selCues = () => {
	const sfx: [number, string, number][] = [];
	for (const s of SEGS) {
		for (const q of s.say) sfx.push([s.st + F(q.at), 'VO:' + q.id, 1]);
		if (s.t === 'end') { sfx.push([s.st + F(0.4), 'sfx3/cash', 0.4]); }
		if (s.t === 'c') {
			const c = CS[s.i!];
			const r0 = s.st + F(s.rev!);
			if (c.st === 'o') { sfx.push([r0, 'sfx3/cash', 0.55]); sfx.push([r0 + 6, 'sfx2/k_handleCoins', 0.5]); }
			if (c.st === 'g') sfx.push([r0, 'sfx2/UIClick_CasualPopsConfirm_01', 0.42]);
			if (c.st === 'r') sfx.push([r0, 'sfx3/bonk', 0.5]);
			if (c.st === 's') sfx.push([r0, 'sfx2/k_twoTone1', 1.0]);
			if (s.pad && s.pad > 0.5) sfx.push([s.st, 'up', 0.18]);
		}
	}
	return {total: TOTAL, sfx, music: [[0, 'Hyperfun'], [Math.round(TOTAL * 0.5), 'Monkeys_Spinning_Monkeys']]};
};

// ------------------------------------------------------------------ small pieces
const FlagI: React.FC<{k: string; w: number; r?: number}> = ({k, w, r = 5}) => (
	<Img src={staticFile(`flags/${flagOf(k)}.svg`)} style={{width: w, height: w * 0.66, objectFit: 'cover', borderRadius: r, border: `${Math.max(2, w / 20)}px solid ${INK}`, display: 'block', flexShrink: 0}} />
);
const BallI: React.FC<{k: string; d: number; mood?: FaceMood; talk?: number; look?: [number, number]; blink?: number}> = ({k, d, mood = 'neutral', talk = 0, look, blink}) => (
	<div style={{position: 'relative', width: d, height: d, flexShrink: 0}}>
		<div style={{position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', border: `${Math.max(3, d / 22)}px solid ${INK}`, boxShadow: `0 ${d / 16}px 0 rgba(0,0,0,0.35)`}}>
			<Img src={staticFile(`flags/${flagOf(k)}.svg`)} style={{position: 'absolute', left: '-25%', top: 0, width: '150%', height: '100%', objectFit: 'cover'}} />
			<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.35), rgba(255,255,255,0) 45%, rgba(0,0,0,0.18) 100%)'}} />
		</div>
		<svg viewBox="0 0 200 200" style={{position: 'absolute', left: d * 0.14, top: d * 0.12, width: d * 0.72, height: d * 0.72}}><Face12 mood={mood} talk={talk} look={look} blink={blink} noBlush /></svg>
	</div>
);
// football icon
const FootBall: React.FC<{d: number; rot?: number}> = ({d, rot = 0}) => (
	<svg width={d} height={d} viewBox="-50 -50 100 100" style={{transform: `rotate(${rot}deg)`, flexShrink: 0}}>
		<circle r={46} fill="#fff" stroke={INK} strokeWidth={7} />
		<path d="M0 -18 L17 -6 L11 15 L-11 15 L-17 -6Z" fill={INK} />
		<path d="M0 -18 V-44 M17 -6 L42 -14 M11 15 L26 37 M-11 15 L-26 37 M-17 -6 L-42 -14" stroke={INK} strokeWidth={5} />
	</svg>
);
const talkAt = (f: number, s0: number, dur: number) => {
	const u = f - s0;
	if (u < 0 || u > F(dur) - 4) return 0;
	return 0.5 + 0.5 * Math.sin(u * 0.9) * Math.sin(u * 0.37 + 1);
};
const blinkAt = (f: number, seed: number) => { const p = (f + seed * 53) % 170; return p < 6 ? Math.sin((p / 6) * Math.PI) : 0; };

// map-space ball for tiny countries
const MapBall: React.FC<{k: string; x: number; y: number; r: number; mood: FaceMood; talk: number; blink: number; col?: string; pop: number}> = ({k, x, y, r, mood, talk, blink, col, pop}) => {
	const id = 'mb' + k;
	const R = r * pop;
	if (R < 0.05) return null;
	return (
		<g transform={`translate(${x} ${y})`}>
			<clipPath id={id}><circle r={R} /></clipPath>
			<circle r={R} cy={R * 0.08} fill="#000" opacity={0.3} />
			<g clipPath={`url(#${id})`}><image href={staticFile(`flags/${flagOf(k)}.svg`)} x={-R * 1.5} y={-R} width={R * 3} height={R * 2} preserveAspectRatio="xMidYMid slice" /></g>
			<circle r={R} fill="none" stroke={col ?? INK} strokeWidth={R * 0.12} />
			<g transform={`translate(${-R * 0.72} ${-R * 0.78}) scale(${(R * 1.44) / 200})`}><Face12 mood={mood} talk={talk} blink={blink} noBlush /></g>
		</g>
	);
};

// ------------------------------------------------------------------ HUD
const TopBar: React.FC<{f: number; n: number; counts: Record<St, number>}> = ({f, n, counts}) => {
	const p = easeOut((f - F(0.2)) / 20);
	return (
		<div style={{position: 'absolute', left: 960, top: 22, width: 820, transform: `translate(-50%, ${(1 - p) * -140}px)`}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 14, background: INK, border: `4px solid ${INK}`, borderRadius: 20, padding: '10px 20px 12px', boxShadow: '0 8px 0 rgba(0,0,0,0.35)'}}>
				<FootBall d={46} rot={f * 2} />
				<div style={{flex: 1}}>
					<div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'space-between'}}>
						<span style={{fontFamily: LILITA, fontSize: 32, color: CREAM, letterSpacing: 0.5}}>¿CUÁNTO VALE CADA SELECCIÓN?</span>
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
const Counters: React.FC<{f: number; counts: Record<St, number>; bump: Record<St, number>}> = ({f, counts, bump}) => {
	const p = easeOut((f - F(0.4)) / 20);
	const lab: Record<St, string> = {o: '+$100M', g: '+$1M', r: '-$1M', s: 'SIN VALOR'};
	return (
		<div style={{position: 'absolute', left: 26, bottom: 26, display: 'flex', gap: 10, transform: `translateY(${(1 - p) * 200}px)`}}>
			{TIERS.map((s) => (
				<div key={s} style={{width: 96, height: 104, borderRadius: 16, background: CREAM, border: `5px solid ${INK}`, boxShadow: `0 7px 0 rgba(0,0,0,0.35), inset 0 -10px 0 ${COL[s]}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + 0.16 * bump[s]})`}}>
					<span style={{fontFamily: LILITA, fontSize: 50, lineHeight: 1, color: s === 'g' ? '#1F7A39' : s === 'o' ? '#A07800' : s === 's' ? '#5B626C' : '#B3241B'}}>{counts[s]}</span>
					<span style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 14, color: '#5A5244', marginTop: 2, marginBottom: 8}}>{lab[s]}</span>
				</div>
			))}
		</div>
	);
};
const Queue: React.FC<{f: number; i: number; prog: number; revealed: boolean}> = ({f, i, prog, revealed}) => {
	const p = easeOut((f - F(0.6)) / 20);
	const rows = [] as React.ReactNode[];
	const H = 56;
	for (let j = i - 1; j <= i + 6; j++) {
		if (j < 0 || j >= N) continue;
		const c = CS[j];
		const y = (j - i) * H - prog * H + H;
		const cur = j === i;
		const op = clamp01(1 - Math.max(0, y - 5 * H) / H) * clamp01((y + H * 0.6) / (H * 0.6));
		rows.push(
			<div key={j} style={{position: 'absolute', left: 0, top: y, width: 330, height: H - 8, opacity: op, display: 'flex', alignItems: 'center', gap: 10, padding: '0 12px', borderRadius: 12, background: cur ? CREAM : 'rgba(21,22,28,0.78)', border: `3px solid ${cur ? INK : 'rgba(255,255,255,0.15)'}`, boxShadow: cur ? '0 5px 0 rgba(0,0,0,0.35)' : undefined}}>
				<FlagI k={c.k} w={42} r={4} />
				<span style={{flex: 1, fontFamily: LILITA, fontSize: 24, color: cur ? INK : '#E9E4D8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{c.es.toUpperCase()}</span>
				{(j < i || (cur && revealed)) && <span style={{width: 22, height: 22, borderRadius: 11, background: COL[c.st], border: `3px solid ${INK}`}} />}
			</div>,
		);
	}
	return <div style={{position: 'absolute', right: 24, top: 120, width: 330, height: 6 * H, transform: `translateX(${(1 - p) * 420}px)`}}>{rows}</div>;
};
// value counter: rolls up to the final figure in ~0.6 s
const countUp = (c: C, r: number) => {
	if (c.st === 's') return '$0';
	const p = easeOut(r / 36);
	if (p >= 1) return c.val;
	const v = c.usd * p;
	if (c.usd >= 1000) { const x = Math.round(v); return x >= 1000 ? `$${Math.floor(x / 1000)}.${String(x % 1000).padStart(3, '0')}M` : `$${x}M`; }
	if (c.usd >= 10) return `$${Math.round(v)}M`;
	if (c.usd >= 1) return `$${v.toFixed(1).replace('.', ',')}M`;
	return `$${Math.round((v * 1000) / 5) * 5}.000`;
};
const Card: React.FC<{f: number; c: C; u: number; revealed: number}> = ({f, c, u, revealed}) => {
	const p = easeOut((f - F(0.6)) / 20);
	const pop = backOut(u / 12);
	const bp = backOut(revealed / 10);
	return (
		<div style={{position: 'absolute', left: 960, bottom: 26, width: 860, transform: `translate(-50%, ${(1 - p) * 220}px)`}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 18, background: CREAM, border: `5px solid ${INK}`, borderRadius: 20, padding: '12px 18px', boxShadow: '0 8px 0 rgba(0,0,0,0.35)'}}>
				<div style={{transform: `scale(${0.6 + 0.4 * pop})`}}><FlagI k={c.k} w={86} r={6} /></div>
				<div style={{flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0}}>
					<span style={{fontFamily: LILITA, fontSize: 42, lineHeight: 1, color: INK, whiteSpace: 'nowrap'}}>{c.es.toUpperCase()}</span>
					<span style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 21, color: '#5A5244', marginTop: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', opacity: clamp01(revealed / 8)}}>{c.fact}</span>
				</div>
				<div style={{padding: '8px 18px', minWidth: 190, textAlign: 'center', borderRadius: 14, background: revealed > 0 ? COL[c.st] : '#D9D2C2', border: `4px solid ${INK}`, fontFamily: LILITA, fontSize: 40, color: revealed > 0 && c.st !== 'o' ? '#fff' : INK, transform: `scale(${revealed > 0 ? bp : 1}) rotate(${revealed > 0 ? -2 : 0}deg)`, whiteSpace: 'nowrap', textShadow: revealed > 0 && c.st !== 'o' ? `0 2px 0 ${INK}` : undefined}}>
					{revealed > 0 ? countUp(c, revealed) : '$ · · ·'}
				</div>
			</div>
		</div>
	);
};
// wrapping speech bubble with typewriter text
const Bubble: React.FC<{x: number; y: number; text: string; u: number; dur: number}> = ({x, y, text, u, dur}) => {
	const pIn = backOut(u / 10), pOut = easeInOut((u - F(dur) - 6) / 10);
	if (pOut >= 1) return null;
	const chars = Math.ceil(text.length * clamp01(u / (F(dur) * 0.92)));
	const side = x < 1000 ? 'r' : 'l';
	const cx = Math.max(140, Math.min(1560, x)), cy = Math.max(300, Math.min(820, y));
	return (
		<div style={{position: 'absolute', left: side === 'r' ? cx + 30 : cx - 30, top: cy - 40, transform: `translate(${side === 'r' ? 0 : -100}%, -100%) scale(${pIn * (1 - pOut)})`, transformOrigin: side === 'r' ? '0% 100%' : '100% 100%'}}>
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

// ------------------------------------------------------------------ intro title
const HOOKBALLS = ['MDV', 'SMR', 'ENG', 'ESP', 'FRA', 'VAT'];
const Intro: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const u = f - s.st;
	const out = easeInOut((u - s.len + 24) / 24);
	const at = (id: string) => F(s.say.find((q) => q.id === id)!.at);
	const h3 = at('h3'), h4 = at('h4');
	const chips: [string, string, number][] = [['+ DE $100M', COL.o, h3 + F(0.2)], ['+ DE $1M', COL.g, h3 + F(1.9)], ['- DE $1M', COL.r, h4 + F(0.2)], ['SIN VALOR', COL.s, h4 + F(1.6)]];
	return (
		<AbsoluteFill style={{opacity: 1 - out, transform: `scale(${1 + 0.08 * out})`}}>
			<div style={{position: 'absolute', top: 60, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 26}}>
				{HOOKBALLS.map((k, j) => {
					const p = backOut((u - 6 - j * 5) / 14);
					const bob = Math.sin((f + j * 17) / 14) * 6;
					const hot = (k === 'ENG' || k === 'VAT') && u > at('h1') && u < at('h2');
					return <div key={k} style={{transform: `translateY(${bob}px) scale(${p * (hot ? 1.15 : 1)})`}}><BallI k={k} d={112} mood={hot ? (k === 'ENG' ? 'cool' : 'sad') : j < 2 ? 'worried' : 'happy'} blink={blinkAt(f, j)} look={[Math.sin(f / 40 + j) * 0.4, 0.2]} /></div>;
				})}
			</div>
			<div style={{position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', transform: `scale(${backOut((u - 4) / 18)})`}}>
				<div style={{fontFamily: LILITA, fontSize: 100, color: '#fff', WebkitTextStroke: `4px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 7px 0 ${INK}`}}>SELECCIÓN DE <span style={{color: '#FF6B5E'}}>$1</span></div>
				<div style={{fontFamily: LILITA, fontSize: 118, lineHeight: 1, color: '#FFD23F', WebkitTextStroke: `5px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 9px 0 ${INK}`}}>VS SELECCIÓN DE $100M</div>
				<div style={{display: 'inline-flex', alignItems: 'center', gap: 12, marginTop: 22, padding: '8px 22px', borderRadius: 14, background: INK, border: '3px solid #fff', fontFamily: LILITA, fontSize: 36, color: '#fff'}}><FootBall d={36} rot={f * 3} />200 SELECCIONES</div>
			</div>
			<div style={{position: 'absolute', top: 720, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 18}}>
				{chips.map(([t, c, a]) => {
					const p = backOut((u - a) / 12);
					return <div key={t} style={{transform: `scale(${p})`, padding: '10px 22px', borderRadius: 14, background: c, border: `4px solid ${INK}`, fontFamily: LILITA, fontSize: 32, color: c === COL.o ? INK : '#fff', textShadow: c === COL.o ? undefined : `0 2px 0 ${INK}`, boxShadow: '0 6px 0 rgba(0,0,0,0.35)'}}>{t}</div>;
				})}
			</div>
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------ final ranking + CTA
const SORTED = CS.filter((c) => c.st !== 's').slice().sort((a, b) => b.usd - a.usd);
const RankPanel: React.FC<{u: number; out: number}> = ({u, out}) => {
	const pIn = backOut(u / 14);
	const swap = easeInOut((u - out) / 16);
	const col = (title: string, list: C[], color: string, d0: number) => (
		<div style={{width: 600, background: CREAM, border: `6px solid ${INK}`, borderRadius: 24, padding: '16px 22px', boxShadow: '0 10px 0 rgba(0,0,0,0.35)'}}>
			<div style={{fontFamily: LILITA, fontSize: 44, color, WebkitTextStroke: `2px ${INK}`, paintOrder: 'stroke fill', textAlign: 'center'}}>{title}</div>
			{list.map((c, j) => {
				const p = backOut((u - d0 - j * 10) / 12);
				return (
					<div key={c.k} style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 12, transform: `scale(${p})`}}>
						<span style={{fontFamily: LILITA, fontSize: 40, color: INK, width: 40}}>{j + 1}</span>
						<BallI k={c.k} d={72} mood={moodOf(c.st)} blink={blinkAt(u, j)} />
						<span style={{flex: 1, fontFamily: LILITA, fontSize: 36, color: INK}}>{c.es.toUpperCase()}</span>
						<span style={{padding: '4px 12px', borderRadius: 10, background: COL[c.st], border: `3px solid ${INK}`, fontFamily: LILITA, fontSize: 32, color: c.st === 'o' ? INK : '#fff'}}>{c.val}</span>
					</div>
				);
			})}
		</div>
	);
	return (
		<AbsoluteFill>
			<div style={{position: 'absolute', left: 960, top: 520, transform: `translate(-50%, -50%) scale(${pIn * (1 - swap)})`, display: 'flex', gap: 40}}>
				{col('LAS MÁS CARAS', SORTED.slice(0, 3), '#FFD23F', 10)}
				{col('LAS MÁS BARATAS', SORTED.slice(-3).reverse(), '#FF6B5E', 70)}
			</div>
			<div style={{position: 'absolute', left: 960, top: 470, transform: `translate(-50%, -50%) scale(${backOut((u - out - 8) / 14)})`, padding: '22px 40px', borderRadius: 26, background: CREAM, border: `6px solid ${INK}`, boxShadow: '0 10px 0 rgba(0,0,0,0.35)', textAlign: 'center'}}>
				<div style={{fontFamily: LILITA, fontSize: 64, color: INK, lineHeight: 1.05}}>¿Y TU SELECCIÓN,<br />CUÁNTO VALE?</div>
				<div style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 30, color: '#B3241B', marginTop: 8}}>¡DÉJALO EN LOS COMENTARIOS!</div>
			</div>
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------ main
export const VideoSel: React.FC = () => {
	const f = useCurrentFrame();
	const si = segAt(f);
	const s = SEGS[si];
	const cam = camAt(f);
	const u = f - s.st;
	const nRev = revealedUpTo(f);
	const counts: Record<St, number> = {o: 0, g: 0, r: 0, s: 0};
	const bump: Record<St, number> = {o: 0, g: 0, r: 0, s: 0};
	for (let j = 0; j < nRev; j++) {
		const c = CS[j];
		counts[c.st]++;
		const age = f - REV[j];
		if (age < 14) bump[c.st] = Math.max(bump[c.st], Math.sin((age / 14) * Math.PI));
	}
	const cur = s.t === 'c' ? s.i! : s.t === 'end' ? N - 1 : -1;
	const fills: Record<string, Fill> = {};
	const faces: Record<string, FaceSpec> = {};
	// coloured countries
	for (let j = 0; j < nRev; j++) for (const kk of keysOf(CS[j].k)) fills[kk] = {color: COL[CS[j].st]};
	// hook: Afghanistan and Russia flash red while they are named
	if (s.t === 'intro') {
		const a = F(s.say[0].at), b = F(s.say[1].at);
		const e = easeOut((u - a) / 16) * (1 - easeInOut((u - b) / 30));
		if (e > 0.001) { fills.ENG = {color: mix(BEIGE, COL.o, e), lift: e}; fills.VAT = {color: mix(BEIGE, COL.s, e), lift: e}; }
	}
	if (s.t === 'c' && s.i! > 0 && u < 18) {
		const pc = CS[s.i! - 1], e = 1 - easeInOut(u / 18);
		for (const kk of keysOf(pc.k)) fills[kk] = {color: COL[pc.st], flag: flagOf(pc.k), lift: e * (tiny(pc.k) ? 0.6 : 1), flagOp: e};
		if (!tiny(pc.k)) faces[pc.k] = {mood: moodOf(pc.st), max: 200, size: 1.1, pop: e};
	}
	let bubble: React.ReactNode = null, tag: React.ReactNode = null;
	const mapBalls: React.ReactNode[] = [];
	if (cur >= 0) {
		const c = CS[cur];
		const sc = s.t === 'c' ? s : SEGS[SEGS.length - 2];
		const uc = f - sc.st;
		const rv = s.t === 'c' ? u - F(s.rev!) : 999;
		const lift = s.t === 'end' ? 1 - easeOut((u - F(1.2)) / 30) : easeOut((uc - F(sc.pad ?? 0) + 6) / 14);
		const cl = sc.say.find((q) => q.who === 'c');
		const tk = cl ? talkAt(f, sc.st + F(cl.at), vd(cl.id)) : 0;
		const mood: FaceMood = cl && uc >= F(cl.at) - 6 ? c.mood ?? 'happy' : rv > 0 ? moodOf(c.st) : 'neutral';
		const look: [number, number] = cl && uc >= F(cl.at) ? [0.15, -0.1] : [Math.sin(f / 37) * 0.5, Math.cos(f / 53) * 0.25];
		const ty = tiny(c.k);
		for (const kk of keysOf(c.k)) {
			fills[kk] = {color: mix(BEIGE, COL[c.st], rv / 10), flag: flagOf(c.k), lift: lift * (ty ? 0.6 : 1), pop: 1 + 0.05 * Math.max(0, 1 - Math.abs(rv) / 10)};
		}
		const b = BOX[c.k];
		if (!ty) faces[c.k] = {mood, talk: tk, look, blink: blinkAt(f, cur), max: 200, size: 1.1, pop: lift};
		const ballR = ty ? 60 / cam.z : 0;
		const bc = ty ? WORLD[c.k].c : [b.cx, b.cy];
		if (ty) mapBalls.push(<MapBall key="cur" k={c.k} x={bc[0]} y={bc[1]} r={ballR} mood={mood} talk={tk} blink={blinkAt(f, cur)} col={rv > 0 ? COL[c.st] : undefined} pop={lift} />);
		const [tx, tyy] = toScreen(cam, ty ? WORLD[c.k].c[0] : b.cx, b.y0);
		tag = <NameTag x={tx} y={Math.max(150, (ty ? toScreen(cam, bc[0], bc[1])[1] - 56 : tyy) - 14)} text={c.es} p={backOut((uc - F(sc.pad ?? 0)) / 10) * (s.t === 'end' ? 1 - easeOut((u - F(1.2)) / 12) : 1)} />;
		if (cl && s.t === 'c') {
			const [fx, fy] = toScreen(cam, bc[0], bc[1]);
			bubble = <Bubble x={fx} y={fy - (ty ? 50 : 70)} text={c.line!} u={uc - F(cl.at)} dur={vd(cl.id)} />;
		}
	}
	// visited tiny countries stay visible as small coloured dots
	for (let j = 0; j < nRev; j++) {
		if (j === cur) continue;
		const k = CS[j].k;
		if (!tiny(k)) continue;
		const b = BOX[k];
		mapBalls.push(<circle key={k} cx={WORLD[k].c[0]} cy={WORLD[k].c[1]} r={Math.max(3, 9 / cam.z)} fill={COL[CS[j].st]} stroke={INK} strokeWidth={2.2 / cam.z} />);
	}
	const endVo = s.t === 'end' ? s.say[1] : null;
	const prog = s.t === 'c' ? easeInOut(u / 16) : 1;
	const hud = s.t !== 'intro' || u > s.len - 30;
	const hf = s.t === 'intro' ? u - (s.len - 30) : f;
	return (
		<AbsoluteFill style={{background: '#2A72BA'}}>
			<Fonts />
			<Atlas cam={cam} fills={fills} faces={faces} dark={s.t === 'intro' ? 0.35 * (1 - easeInOut((u - s.len + 30) / 30)) : 0}>{mapBalls}</Atlas>
			{s.t === 'intro' && <Intro f={f} s={s} />}
			{tag}
			{hud && <TopBar f={hf} n={nRev} counts={counts} />}
			{hud && <Counters f={hf} counts={counts} bump={bump} />}
			{hud && cur >= 0 && <Queue f={hf} i={cur} prog={prog} revealed={s.t === 'end' || u >= F(s.rev ?? 0)} />}
			{hud && cur >= 0 && <Card f={hf} c={CS[cur]} u={s.t === 'c' ? u : 99} revealed={s.t === 'c' ? u - F(s.rev!) : 99} />}
			{bubble}
			{endVo && <RankPanel u={u} out={F(s.say[1].at) - 10} />}
			{false && endVo && (
				<div style={{position: 'absolute', left: 960, top: 420, transform: `translate(-50%, -50%) scale(${backOut((u - F(endVo.at)) / 14)})`, padding: '22px 40px', borderRadius: 26, background: CREAM, border: `6px solid ${INK}`, boxShadow: '0 10px 0 rgba(0,0,0,0.35)', textAlign: 'center'}}>
					<div style={{fontFamily: LILITA, fontSize: 64, color: INK, lineHeight: 1.05}}>¿Y TÚ? ¿CON QUÉ<br />SELECCIÓN VAS?</div>
					<div style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 30, color: '#B3241B', marginTop: 8}}>¡DÉJALO EN LOS COMENTARIOS!</div>
				</div>
			)}
		</AbsoluteFill>
	);
};

// ¿Qué pasaría si Uruguay jugara la Eurocopa?
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Fonts, LILITA, RUBIK} from '../fonts';
import {Atlas, Fill, BEIGE, INK, toScreen, FaceMood} from '../v12/Atlas';
import {WCam, bboxOf} from '../v5/WorldLayer5';
import {BallI, Bubble, Chip, Title, Trophy, Confetti, Stamp, clamp01, easeOut, easeInOut, backOut, blinkAt, YEL, CREAM} from '../abr/VideoAbr';
import {PCam} from '../liga/Pitch';
import {simulateSync, SimOut, SimEvent, Team} from '../liga/Sim';
import {SimPitch, pitchCam, tOf} from '../liga/SimView';
import SCRIPT from './script.json';
import VO from './vo.json';
import WT from './wt.json';
import SC from './simcache.json';

export const FPS = 60;
export const F = (s: number) => Math.round(s * FPS);
const vd = (id: string) => (VO as Record<string, number>)[id] ?? 2.0;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const hsh = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

type K = 'URY' | 'ESP' | 'ENG' | 'FRA' | 'ITA' | 'NOR' | 'SCT' | 'HUN' | 'ARG' | 'BRA';
const TEAMS: Record<K, {n: string; c: [string, string]}> = {
	URY: {n: 'URUGUAY', c: ['#5CBFEB', '#FFFFFF']},
	ESP: {n: 'ESPAÑA', c: ['#C60B1E', '#FFC400']},
	ENG: {n: 'INGLATERRA', c: ['#FFFFFF', '#CE1124']},
	FRA: {n: 'FRANCIA', c: ['#1D3A8A', '#FFFFFF']},
	ITA: {n: 'ITALIA', c: ['#1F66C9', '#FFFFFF']},
	NOR: {n: 'NORUEGA', c: ['#BA0C2F', '#00205B']},
	SCT: {n: 'ESCOCIA', c: ['#0E2A6B', '#FFFFFF']},
	HUN: {n: 'HUNGRÍA', c: ['#CE2939', '#477050']},
	ARG: {n: 'ARGENTINA', c: ['#75AADB', '#FFFFFF']},
	BRA: {n: 'BRASIL', c: ['#FEDD00', '#009C3B']},
};
const FL: Record<string, string> = {URY: 'uy', ESP: 'es', ENG: 'gb-eng', FRA: 'fr', ITA: 'it', NOR: 'no', SCT: 'gb-sct', HUN: 'hu', ARG: 'ar', BRA: 'br'};
const CEL = '#5CBFEB', NAVY = '#13306B', RED = '#E2453C', GREEN = '#1F9E4A';
const gcol = (k: K) => (k === 'ENG' ? '#FFFFFF' : k === 'URY' ? CEL : k === 'SCT' ? '#3B7BE0' : TEAMS[k].c[0]);

// ------------------------------------------------------------------ timeline
type Who = 'N' | 'R' | K;
type Line = {id: string; who: Who; text: string; at: number; dur: number};
type Seg = {t: string; st: number; len: number; lines: Line[]};
const SCR = SCRIPT as unknown as [string, [string, Who, string][]][];
const PRE: Record<string, number> = {hook: 0.6, datos: 0.6, historia: 1.2, sorteo: 0.6, grupo: 0.8, octavos: 0.8, cuartos: 0.8, semi: 0.8, final: 0.8, cons: 0.6, cierre: 0.6};
const GAP: Record<string, number> = {
	h1: 0.4, h2: 0.4, h3: 0.4, h4: 0.4, h5: 1.6,
	d1: 0.5, d2: 0.3, d3: 0.5, d4: 0.3, d5: 0.5, d6: 0.3, d7: 1.2,
	x1: 0.4, x2: 0.5, x3: 0.3, x4: 0.6, x5: 0.3, x6: 0.2, x7: 1.2,
	s1: 0.5, s2: 0.6, s3: 0.3, s4: 0.2, s5: 1.2,
	g1: 4.0, g2: 2.8, g3: 2.8, g4a: 2.4, g4: 0.3, g5: 0.2, g6: 1.4, g7: 3.6, g8: 0.4, g9: 0.4, g10: 2.0,
	o1: 0.3, o2: 0.3, o2b: 3.2, o3: 3.0, o4: 3.0, o5: 3.0, o6: 2.0, o7: 0.3, o8: 1.4,
	q1: 0.3, q2: 0.2, q3: 0.3, q3b: 3.4, q4: 3.2, q5: 0.4, q6: 1.2,
	i1: 0.3, i2: 0.3, i3: 0.3, i3b: 3.4, i4: 3.0, i5: 3.0, i6: 0.4, i7: 1.2,
	f1: 0.3, f1b: 0.3, f2: 0.2, f3: 3.4, f4: 2.8, f5: 2.8, f6: 2.8, f7: 2.8, f8: 2.8, f9: 0.3, f9b: 3.0, f10: 0.4, f11: 1.0, f12: 2.0,
	c1: 0.3, c2: 0.3, c3: 0.3, c4: 0.2, c5: 0.6, c5b: 0.3, c5c: 0.8, c5d: 0.3, c5e: 0.8, c6: 0.3, c7: 0.8,
};
const TAIL: Record<string, number> = {hook: 2.0, datos: 0.6, historia: 1.2, sorteo: 0.6, grupo: 0.8, octavos: 0.8, cuartos: 1.4, semi: 1.4, final: 2.0, cons: 2.0, cierre: 8.5};
export const SEGS: Seg[] = [];
let T = 0;
for (const [t, ls] of SCR) {
	let a = PRE[t] ?? 0.5;
	const lines: Line[] = [];
	for (const [id, who, text] of ls) { lines.push({id, who, text, at: a, dur: vd(id)}); a += vd(id) + (GAP[id] ?? 0.3); }
	const len = F(a + (TAIL[t] ?? 0.6));
	SEGS.push({t, st: T, len, lines});
	T += len;
}
export const TOTAL = T;
const segAt = (f: number) => { let lo = 0, hi = SEGS.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (SEGS[m].st <= f) lo = m; else hi = m - 1; } return lo; };
const segOf = (t: string) => SEGS.find((s) => s.t === t)!;
const segEnd = (t: string) => segOf(t).st + segOf(t).len;
const LS = (id: string) => { for (const s of SEGS) { const l = s.lines.find((q) => q.id === id); if (l) return s.st + F(l.at); } return 1e9; };
const LE = (id: string) => LS(id) + F(vd(id));
const lineAt = (f: number) => { const s = SEGS[segAt(f)]; return s.lines.find((l) => f >= s.st + F(l.at) && f < s.st + F(l.at + l.dur)); };
const talkOf = (f: number, who: Who) => { const l = lineAt(f); if (!l || l.who !== who) return 0; const u = f - LS(l.id); if (u > F(l.dur) - 4) return 0; return 0.5 + 0.5 * Math.sin(u * 0.9) * Math.sin(u * 0.37 + 1); };
const textOf = (id: string) => { for (const s of SEGS) { const l = s.lines.find((q) => q.id === id); if (l) return l.text; } return ''; };
const at = (id: string, frac: number) => LS(id) + F(vd(id) * frac);
const nrm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
const atw = (id: string, word: string, frac: number, end = false, nth = 0) => {
	const w = (WT as unknown as Record<string, [string, number, number][]>)[id];
	const alt: Record<string, string> = {uno: '1', dos: '2', tres: '3', cuatro: '4'};
	if (w) { const q = w.filter((x) => nrm(x[0]).includes(word) || (alt[word] !== undefined && nrm(x[0]) === alt[word])); if (q[nth]) return LS(id) + F(end ? q[nth][2] : q[nth][1]); }
	return at(id, frac);
};
const pin = (f: number, a: number, d = 12) => backOut((f - a) / d);
const pout = (f: number, b: number, d = 12) => 1 - easeInOut((f - b) / d);

// ------------------------------------------------------------------ matches
type Clock = [number, number][];
type MatchDef = {seg: string; key: string; h: K; a: K; st0: number; S: SimOut; clock: Clock; resets: number[]; end: number; events: SimEvent[]; base?: [number, number]};
export const SIMKEYS: Record<string, {key: string; used: number[]}> = {};
const mkMatch = (key0: string, seg: string, h: K, a: K, st0: number, seed: number, start: Team, evs: SimEvent[], resets: {t: number; team: Team; mode?: 'kick' | 'attack'}[], clock: Clock, end: number, until?: number, base?: [number, number], startMode?: 'attack'): MatchDef => {
	const frames = (until ?? segEnd(seg)) - st0 + 4;
	const events = evs.map((e) => ({...e, t: e.t - st0}));
	const rs = [...(startMode ? [{t: 1, team: start, mode: startMode}] : []), ...resets.map((r) => ({...r, t: r.t - st0}))];
	const spec = {frames, seed, start, events, resets: rs, endAt: end - st0};
	const key = JSON.stringify(spec);
	const c = (SC as unknown as Record<string, {key: string; used: number[]}>)[key0];
	const S = simulateSync(spec, c && c.key === key ? c.used : undefined);
	SIMKEYS[key0] = {key, used: S.used ?? []};
	return {seg, key: key0, h, a, st0, S, clock, resets: resets.map((r) => r.t), end, events, base};
};
const minuteAt = (M: MatchDef, f: number) => {
	const c = M.clock;
	if (f <= c[0][0]) return c[0][1];
	for (let i = 1; i < c.length; i++) if (f < c[i][0]) return lerp(c[i - 1][1], c[i][1], (f - c[i - 1][0]) / Math.max(1, c[i][0] - c[i - 1][0]));
	return c[c.length - 1][1];
};
const minLabel = (M: MatchDef, f: number) => {
	if (f >= M.end) return 'FINAL';
	const m = Math.floor(minuteAt(M, f)) + 1;
	return m > 90 ? `90+${m - 90}'` : `${m}'`;
};
const goalFrames = (M: MatchDef) => M.S.goals.map((g) => ({f: M.st0 + g.t, team: g.team}));
const scoreAt = (M: MatchDef, f: number): [number, number] => { let h = 0, a = 0; for (const g of goalFrames(M)) if (g.f + 6 <= f) { if (g.team === 'h') h++; else a++; } return [h, a]; };
const sh = (id: string, w: string, fr: number, nth = 0) => atw(id, w, fr, false, nth);
// a goal montage: one event per goal line, an attack reset between goals
type G = {id: string; w: string; fr: number; team: Team; kind?: 'shot' | 'header'; nth?: number};
const montage = (key: string, seg: string, h: K, a: K, K0: number, seed: number, start: Team, goals: G[], mins: number[], end: number, until?: number, base?: [number, number], startMode?: 'attack', extra: SimEvent[] = []) => {
	const evs: SimEvent[] = goals.map((g, i) => ({t: sh(g.id, g.w, g.fr, g.nth ?? 0), team: g.team, kind: g.kind ?? 'shot', out: 'goal', side: i % 2 ? 1 : -1}));
	const resets: {t: number; team: Team; mode: 'attack'}[] = [];
	const clock: Clock = [[K0, mins[0] - 1]];
	for (let i = 0; i < goals.length; i++) {
		const gt = evs[i].t;
		if (i > 0) {
			const r = Math.max(evs[i - 1].t + F(1.6), gt - F(3.4));
			resets.push({t: r, team: goals[i].team, mode: 'attack'});
			clock.push([r - 1, mins[i - 1] + 1], [r, mins[i] - 1.2]);
		}
		clock.push([gt, mins[i] - 0.4]);
	}
	clock.push([end, Math.max(mins[mins.length - 1] + 2, 90.5)]);
	return mkMatch(key, seg, h, a, K0, seed, start, [...evs, ...extra].sort((x, y) => x.t - y.t), resets, clock, end, until, base, startMode);
};

let MG1: MatchDef, MG2: MatchDef, MO: MatchDef, MQ: MatchDef, MS: MatchDef, MF: MatchDef;
{
	MG1 = montage('g1', 'grupo', 'ESP', 'URY', LS('g1') + F(0.4), 11, 'h', [
		{id: 'g2', w: 'gol', fr: 0.05, team: 'h'}, {id: 'g3', w: 'otro', fr: 0.05, team: 'h'}, {id: 'g4a', w: 'tres', fr: 0.05, team: 'h', kind: 'header'}, {id: 'g4', w: 'cuatro', fr: 0.25, team: 'h'},
	], [14, 31, 58, 61], LE('g4') + F(0.2), LS('g7') - 20);
	MG2 = montage('g2', 'grupo', 'URY', 'SCT', LS('g7') + F(vd('g7') * 0.55), 12, 'h', [{id: 'g8', w: 'gol', fr: 0.3, team: 'h', kind: 'header'}], [90], LS('g9') - F(0.1), undefined, [1, 1], 'attack');
	MO = montage('o', 'octavos', 'URY', 'NOR', LS('o2b') - F(0.4), 21, 'a', [
		{id: 'o3', w: 'gol', fr: 0.05, team: 'a'}, {id: 'o4', w: 'empata', fr: 0.05, team: 'h'}, {id: 'o5', w: 'gol', fr: 0.05, team: 'h', kind: 'header'}, {id: 'o6', w: 'tercero', fr: 0.15, team: 'h'},
	], [12, 40, 67, 84], LS('o7') - F(0.3));
	MQ = montage('q', 'cuartos', 'URY', 'FRA', LS('q2') - F(0.6), 31, 'a', [
		{id: 'q4', w: 'gol', fr: 0.05, team: 'h'}, {id: 'q5', w: 'segundo', fr: 0.05, team: 'h', kind: 'header'},
	], [35, 78], LS('q6') - F(0.1), undefined, undefined, undefined, [{t: atw('q3b', 'ataja', 0.55), team: 'a', kind: 'shot', out: 'save', side: 1}]);
	MS = montage('s', 'semi', 'URY', 'ITA', LS('i3b') - F(0.4), 41, 'a', [
		{id: 'i4', w: 'gol', fr: 0.05, team: 'h'}, {id: 'i5', w: 'otro', fr: 0.05, team: 'h', kind: 'header'}, {id: 'i6', w: 'tres', fr: 0.05, team: 'h'},
	], [27, 55, 81], LS('i7') - F(0.1));
	MF = montage('f', 'final', 'URY', 'ENG', LE('f3') - F(2.4), 51, 'a', [
		{id: 'f4', w: 'gol', fr: 0.05, team: 'a'}, {id: 'f5', w: 'empata', fr: 0.05, team: 'h'}, {id: 'f6', w: 'gol', fr: 0.05, team: 'h', kind: 'header'}, {id: 'f7', w: 'empata', fr: 0.05, team: 'a'},
		{id: 'f8', w: 'tres', fr: 0.05, team: 'h'}, {id: 'f9', w: 'tres', fr: 0.05, team: 'a', kind: 'header'}, {id: 'f10', w: 'gol', fr: 0.4, team: 'h'},
	], [9, 21, 38, 52, 64, 79, 90], LS('f11') - F(0.2), LE('f10') + F(0.6));
}
export const MATCHES = [MG1, MG2, MO, MQ, MS, MF];

// ------------------------------------------------------------------ audio
export const uruCues = () => {
	const sfx: [number, string, number][] = [];
	for (const s of SEGS) {
		for (const l of s.lines) sfx.push([s.st + F(l.at), 'VO:' + l.id, 1]);
		if (s.st > 0) sfx.push([s.st - 8, 'sfx3/whhigh', 0.35]);
	}
	sfx.push([LS('h1') + 6, 'sfx3/impact', 0.45]);
	for (const fr of [0.05, 0.32, 0.62]) sfx.push([at('h1', fr), 'sfx3/uipop', 0.4]);
	sfx.push([LS('h3') + 10, 'sfx3/fwhoosh', 0.45]);
	sfx.push([LS('h5') + 10, 'sfx3/riser', 0.35]);
	sfx.push([at('h5', 0.7), 'sfx3/impact', 0.55]);
	sfx.push([LS('d1') + 20, 'sfx3/uipop', 0.4]);
	for (const fr of [0.15, 0.45, 0.75]) sfx.push([at('d4', fr), 'sfx3/mpop', 0.35]);
	sfx.push([LS('d6') + 20, 'sfx3/riser', 0.3]);
	for (let i = 0; i < 6; i++) sfx.push([LS('s3') - 30 + i * 8, 'sfx3/cpop', 0.3]);
	sfx.push([at('s3', 0.5), 'sfx3/impact', 0.4]);
	for (const M of MATCHES) {
		const s0 = M.st0 - 20, s1 = M.end + 60;
		for (let t = s0; t < s1; t += F(21)) sfx.push([t, 'LG:crowd_loop', 0.33]);
		if (M.key !== 'g2') sfx.push([M.st0 - 6, 'LG:whistle_short', 0.55]);
		let last = -99;
		for (const t of M.S.touches) { const f = M.st0 + t; if (f - last < 9 || f >= M.end) continue; last = f; sfx.push([f - 1, 'LG:kick', 0.28]); }
		for (const t of M.S.saves) sfx.push([M.st0 + t + 2, 'LG:save_crowd', 0.55]);
		for (const g of goalFrames(M)) { sfx.push([g.f, 'LG:net', 0.6]); sfx.push([g.f + 2, 'LG:goal_roar', 0.55]); }
		for (const r of M.resets) sfx.push([r - 8, 'sfx3/whhigh', 0.3]);
		sfx.push([M.end, 'LG:whistle_end', 0.6]);
	}
	for (const id of ['o1', 'q1', 'i1', 'f1']) sfx.push([LS(id) - 4, 'sfx3/swish', 0.4]);
	sfx.push([LS('o7') + 10, 'sfx3/shock', 0.4]);
	sfx.push([LE('f10') + 10, 'sfx3/trumpet', 0.5]);
	sfx.push([LS('c2') + 20, 'sfx3/impact', 0.4]);
	for (let i = 0; i < 3; i++) sfx.push([at('c3', 0.2 + i * 0.25), 'sfx3/mpop', 0.35]);
	sfx.push([LS('c6') + 20, 'sfx3/riser', 0.3]);
	sfx.push([LS('z1') + F(vd('z1') * 0.7), 'sfx3/uipop', 0.45]);
	const music: [number, string][] = [[0, 'm_tense'], [segOf('datos').st, 'Carefree'], [segOf('grupo').st, 'NONE'], [segOf('cons').st, 'm_triumph'], [LS('c6'), 'Hyperfun'], [segOf('cierre').st, 'm_happy']];
	return {total: TOTAL, sfx, music};
};

// ------------------------------------------------------------------ shared UI
const Wipe: React.FC<{u: number}> = ({u}) => {
	if (u < -14 || u > 14) return null;
	const k = (u + 14) / 28;
	const cols = [CEL, '#FFFFFF', NAVY, CEL];
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{cols.map((c, i) => { const x = lerp(-2600, 2600, easeInOut(clamp01(k * 1.25 - i * 0.08))); return <div key={i} style={{position: 'absolute', left: x - 300 + i * 150, top: -300, width: 760, height: 1700, background: c, transform: 'rotate(18deg)', borderLeft: `10px solid ${INK}`, borderRight: `10px solid ${INK}`}} />; })}
		</AbsoluteFill>
	);
};
const ScoreBug: React.FC<{h: K; a: K; gh: number; ga: number; min: string; p?: number; tag?: string}> = ({h, a, gh, ga, min, p = 1, tag = 'MUNDIAL'}) => (
	<div style={{position: 'absolute', left: 50, top: 40, transform: `translateY(${(1 - p) * -160}px)`, display: 'flex', alignItems: 'stretch', border: `5px solid ${INK}`, borderRadius: 16, overflow: 'hidden', boxShadow: '0 8px 0 rgba(0,0,0,0.4)', fontFamily: LILITA}}>
		<div style={{background: '#0A1A3D', color: YEL, padding: '6px 14px', fontSize: 28, display: 'flex', alignItems: 'center'}}>{tag}</div>
		{[h, a].map((k, i) => (
			<React.Fragment key={k}>
				{i === 1 && <div style={{background: '#fff', color: INK, padding: '4px 16px', fontSize: 44, display: 'flex', alignItems: 'center', gap: 10}}><span>{gh}</span><span style={{fontSize: 30, opacity: 0.6}}>-</span><span>{ga}</span></div>}
				<div style={{background: k === 'ENG' ? '#E8E8E8' : TEAMS[k].c[0], color: INK, padding: '4px 16px', fontSize: 36, display: 'flex', alignItems: 'center', gap: 10, flexDirection: i ? 'row' : 'row-reverse'}}>
					<BallI k={k} d={46} mood="neutral" />
					<span style={{color: '#fff', WebkitTextStroke: `5px ${INK}`, paintOrder: 'stroke fill'}}>{k}</span>
				</div>
			</React.Fragment>
		))}
		<div style={{background: RED, color: '#fff', padding: '4px 16px', fontSize: 36, display: 'flex', alignItems: 'center', minWidth: 120, justifyContent: 'center'}}>{min}</div>
	</div>
);
const Relator: React.FC<{f: number}> = ({f}) => {
	const l = lineAt(f);
	if (!l || l.who !== 'R') return null;
	const u = f - LS(l.id), D = F(l.dur);
	const p = backOut(u / 12) * (1 - easeInOut((u - D - 6) / 10));
	const chars = Math.ceil(l.text.length * clamp01(u / (D * 0.92)));
	return (
		<div style={{position: 'absolute', left: 960, bottom: 54, transform: `translateX(-50%) scale(${p})`, transformOrigin: '50% 100%', display: 'flex', alignItems: 'center', maxWidth: 1500}}>
			<div style={{width: 96, height: 96, borderRadius: '50%', background: RED, border: `6px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2, boxShadow: '0 6px 0 rgba(0,0,0,0.4)', flexShrink: 0}}>
				<svg width={50} height={62} viewBox="0 0 50 62"><rect x={14} y={2} width={22} height={34} rx={11} fill="#fff" stroke={INK} strokeWidth={4} /><path d="M6 26 Q6 46 25 46 Q44 46 44 26 M25 46 V58 M14 58 H36" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" /></svg>
			</div>
			<div style={{marginLeft: -24, padding: '12px 30px 12px 44px', background: '#fff', border: `5px solid ${INK}`, borderRadius: 18, boxShadow: '0 7px 0 rgba(0,0,0,0.35)'}}>
				<div style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 18, color: RED, letterSpacing: 2}}>EL RELATOR</div>
				<div style={{fontFamily: LILITA, fontSize: 38, color: INK, lineHeight: 1.1}}><span>{l.text.slice(0, chars)}</span><span style={{opacity: 0}}>{l.text.slice(chars)}</span></div>
			</div>
		</div>
	);
};
const NarrCap: React.FC<{f: number; ids: string[]; top?: number}> = ({f, ids, top = 150}) => {
	const l = lineAt(f);
	if (!l || l.who !== 'N' || !ids.includes(l.id)) return null;
	const u = f - LS(l.id), D = F(l.dur);
	const p = backOut(u / 12) * (1 - easeInOut((u - D - 4) / 10));
	const bot = top > 900; // abajo: anclar por abajo pa q no se corte
	return <div style={{position: 'absolute', left: 960, top: bot ? 1050 : top, transform: `translate(-50%,${bot ? '-100%' : '-50%'}) scale(${p})`, transformOrigin: bot ? '50% 100%' : '50% 50%', maxWidth: 1400, padding: '12px 30px', background: 'rgba(10,26,61,0.92)', border: `5px solid ${INK}`, borderRadius: 18, boxShadow: '0 7px 0 rgba(0,0,0,0.35)', fontFamily: LILITA, fontSize: l.text.length > 120 ? 34 : 40, color: '#fff', textAlign: 'center', lineHeight: 1.15}}>{l.text}</div>;
};
const ReactCam: React.FC<{f: number; k: K; side: 'l' | 'r'; mood: FaceMood | ((id: string) => FaceMood); ids: string[]; y?: number; d?: number}> = ({f, k, side, mood, ids, y = 820, d = 250}) => {
	const act = ids.map((id) => [LS(id), LE(id), id] as const).find(([a, b]) => f >= a - 12 && f < b + 30);
	if (!act) return null;
	const u = f - act[0];
	const p = backOut((u + 12) / 14) * (1 - easeInOut((f - act[1] - 14) / 14));
	const x = side === 'l' ? 230 : 1690;
	const id = act[2];
	const md = typeof mood === 'function' ? mood(id) : mood;
	return (
		<>
			<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) translateX(${(1 - p) * (side === 'l' ? -400 : 400)}px)`}}>
				<div style={{position: 'absolute', left: -150, top: -150, width: 300, height: 300, borderRadius: '50%', background: `radial-gradient(circle, ${TEAMS[k].c[0]}99, transparent 70%)`}} />
				<div style={{transform: `translateY(${talkOf(f, k) > 0 ? -Math.abs(Math.sin(f / 7)) * 12 : 0}px)`}}><BallI k={k} d={d} mood={md} talk={talkOf(f, k)} look={[side === 'l' ? 0.5 : -0.5, -0.1]} blink={blinkAt(f, k.charCodeAt(0))} /></div>
			</div>
			<Bubble x={side === 'l' ? 330 : 1590} y={y - 180} text={textOf(id)} u={f - LS(id)} dur={vd(id)} side={side === 'l' ? 'r' : 'l'} size={40} />
		</>
	);
};
const GolText: React.FC<{u: number; col: string; text?: string; size?: number}> = ({u, col, text = '¡GOL!', size = 260}) => {
	if (u < 0 || u > 110) return null;
	const p = backOut(u / 12) * (1 - easeInOut((u - 90) / 20));
	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
			<div style={{transform: `translateY(-120px) scale(${p}) rotate(${-6 + Math.sin(u / 6) * 2}deg)`, fontFamily: LILITA, fontSize: size, color: col, WebkitTextStroke: `${size / 15}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${size / 16}px 0 ${INK}`}}>{text}</div>
		</AbsoluteFill>
	);
};
const MinCard: React.FC<{u: number; text: string}> = ({u, text}) => {
	if (u < 0 || u > 70) return null;
	const p = backOut(u / 10) * (1 - easeInOut((u - 52) / 16));
	return <div style={{position: 'absolute', left: 960, top: 300}}><Chip p={p} bg="#0A1A3D" col="#fff" size={96} style={{textShadow: `0 6px 0 ${INK}`}}>{text}</Chip></div>;
};
const Venue: React.FC<{u: number; text: string}> = ({u, text}) => (u < F(4.2) ? <div style={{position: 'absolute', left: 1600, top: 82}}><Chip p={backOut(u / 12) * (1 - easeInOut((u - F(3.6)) / 14))} bg={CREAM} size={34}>📍 {text}</Chip></div> : null);
const BigText: React.FC<{t: React.ReactNode; x: number; y: number; s: number; p: number; c?: string; rot?: number}> = ({t, x, y, s, p, c = '#fff', rot = 0}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p}) rotate(${rot}deg)`, fontFamily: LILITA, fontSize: s, color: c, WebkitTextStroke: `${s / 14}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${s / 14}px 0 ${INK}`, whiteSpace: 'nowrap', lineHeight: 1}}>{t}</div>
);
const ResultCard: React.FC<{x: number; y: number; p: number; h: string; a: string; sc: string; tag: string; s?: number; hl?: boolean}> = ({x, y, p, h, a, sc, tag, s = 1, hl}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p * s})`, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '12px 26px 16px', background: hl ? '#FFE3E0' : CREAM, border: `6px solid ${INK}`, borderRadius: 24, boxShadow: '0 9px 0 rgba(0,0,0,0.4)'}}>
		<div style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 20, color: '#6B6255', letterSpacing: 2}}>{tag}</div>
		<div style={{display: 'flex', alignItems: 'center', gap: 18, marginTop: 4}}>
			<BallI k={h} d={90} mood="neutral" />
			<span style={{fontFamily: LILITA, fontSize: 70, color: INK, minWidth: 130, textAlign: 'center'}}>{sc}</span>
			<BallI k={a} d={90} mood="neutral" />
		</div>
	</div>
);

// a broadcast frame of an alternative-history match
const MatchFrame: React.FC<{M: MatchDef; f: number; cam?: PCam}> = ({M, f, cam}) => {
	const t = f - M.st0;
	const k = tOf(M.S, t);
	const [gh0, ga0] = scoreAt(M, f);
	const gh = gh0 + (M.base?.[0] ?? 0), ga = ga0 + (M.base?.[1] ?? 0);
	const lastG = goalFrames(M).filter((g) => g.f <= f).pop();
	const cel = lastG ? f - lastG.f : 999;
	const h = TEAMS[M.h], a = TEAMS[M.a];
	return (
		<>
			<SimPitch S={M.S} t={t} f={f} home={h.c} away={a.c} fh={FL[M.h]} fa={FL[M.a]} zoom={M.S.zoom[k]} flash={cel < 200 ? 1 : 0} cam={cam} />
			{lastG && <GolText u={cel - 3} col={gcol(lastG.team === 'h' ? M.h : M.a)} />}
			{lastG && <Confetti u={cel - 3} x={960} y={360} n={70} seed={lastG.f % 97} />}
			<ScoreBug h={M.h} a={M.a} gh={gh} ga={ga} min={minLabel(M, f)} p={easeOut((f - M.st0 + F(4)) / 20)} tag="EURO 2028" />
			{M.resets.map((r) => <MinCard key={r} u={f - r} text={`MINUTO ${Math.floor(minuteAt(M, r + 2)) + 1}'`} />)}
			{M.resets.map((r) => <Wipe key={'w' + r} u={f - r} />)}
		</>
	);
};

// the road
const ROAD: [K, string, string, string][] = [['NOR', 'OCTAVOS', 'INGLATERRA', '3-1'], ['FRA', 'CUARTOS', 'GLASGOW', '2-0'], ['ITA', 'SEMIFINAL', 'WEMBLEY', '3-0'], ['ENG', 'FINAL', 'WEMBLEY', '4-3']];
const Road: React.FC<{f: number; stage: number; a: number; b: number}> = ({f, stage, a, b}) => {
	if (f < a - 10 || f > b + 20) return null;
	const p = backOut((f - a + 10) / 14) * pout(f, b, 14);
	return (
		<div style={{position: 'absolute', left: 960, top: 250, transform: `translate(-50%,-50%) scale(${p})`, display: 'flex', alignItems: 'center', gap: 14, padding: '18px 26px', background: 'rgba(10,26,61,0.92)', border: `6px solid ${INK}`, borderRadius: 28, boxShadow: '0 10px 0 rgba(0,0,0,0.4)'}}>
			{ROAD.map(([k, ph, city, sc], i) => {
				const done = i < stage, cur = i === stage;
				return (
					<React.Fragment key={k}>
						{i > 0 && <div style={{width: 40, height: 8, borderRadius: 4, background: i <= stage ? CEL : '#556'}} />}
						<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: '10px 16px', borderRadius: 18, background: cur ? YEL : done ? '#2E6FA3' : '#2A3550', border: `5px solid ${INK}`, transform: `scale(${cur ? 1.08 + 0.03 * Math.sin(f / 7) : 1})`, opacity: i > stage ? 0.6 : 1}}>
							<span style={{fontFamily: LILITA, fontSize: 26, color: cur ? INK : '#fff'}}>{ph}</span>
							<BallI k={k} d={80} mood={done ? 'sad' : 'cool'} blink={blinkAt(f, i)} />
							<span style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 16, color: cur ? INK : '#DDE'}}>{i === 0 ? 'EURO 2028' : city}</span>
							{done && <span style={{fontFamily: LILITA, fontSize: 28, color: '#fff'}}>✔ {sc}</span>}
						</div>
					</React.Fragment>
				);
			})}
		</div>
	);
};
const ProbPanel: React.FC<{f: number; a0: number; b0: number; h: K; a: K; v: [number, number, number]; top?: number; title?: string}> = ({f, a0, b0, h, a, v, top = 330, title = 'PROBABILIDAD SEGÚN EL ELO'}) => {
	const ua = f - a0;
	if (ua <= 0 || f >= b0 + 16) return null;
	const pp = backOut(ua / 12) * pout(f, b0, 14);
	const bar = (lab: string, val: number, col: string, d: number) => (
		<div style={{display: 'flex', alignItems: 'center', gap: 14}}>
			<span style={{fontFamily: LILITA, fontSize: 34, width: 240, color: INK}}>{lab}</span>
			<div style={{width: 380, height: 38, background: '#E6DCC6', border: `5px solid ${INK}`, borderRadius: 12, overflow: 'hidden'}}><div style={{width: `${val * easeOut((ua - d) / 30)}%`, height: '100%', background: col}} /></div>
			<span style={{fontFamily: LILITA, fontSize: 40, width: 90, color: INK}}>{val}%</span>
		</div>
	);
	return (
		<div style={{position: 'absolute', left: 960, top, transform: `translate(-50%,-50%) scale(${pp})`, padding: '20px 30px', background: CREAM, border: `7px solid ${INK}`, borderRadius: 26, boxShadow: '0 10px 0 rgba(0,0,0,0.4)', display: 'flex', flexDirection: 'column', gap: 10}}>
			<div style={{fontFamily: LILITA, fontSize: 36, color: RED, textAlign: 'center'}}>{title}</div>
			{bar(TEAMS[h].n, v[0], gcol(h), 0)}
			{bar('EMPATE', v[1], '#B9B2A2', 10)}
			{bar(TEAMS[a].n, v[2], gcol(a), 20)}
		</div>
	);
};
const VsCard: React.FC<{f: number; h: K; a: K; from: number; to: number}> = ({f, h, a, from, to}) => {
	if (f < from - 10 || f > to + 20) return null;
	const p = backOut((f - from + 10) / 14) * pout(f, to, 16);
	return (
		<div style={{position: 'absolute', left: 960, top: 300, transform: `translate(-50%,-50%) scale(${p})`, display: 'flex', alignItems: 'center', gap: 30, padding: '16px 40px', background: 'rgba(10,26,61,0.9)', border: `6px solid ${INK}`, borderRadius: 30}}>
			<span style={{fontFamily: LILITA, fontSize: 70, color: '#fff', WebkitTextStroke: `5px ${INK}`, paintOrder: 'stroke fill'}}>{TEAMS[h].n}</span>
			<span style={{fontFamily: LILITA, fontSize: 90, color: YEL, WebkitTextStroke: `6px ${INK}`, paintOrder: 'stroke fill', transform: `rotate(${Math.sin(f / 8) * 5}deg)`}}>VS</span>
			<span style={{fontFamily: LILITA, fontSize: 70, color: '#fff', WebkitTextStroke: `5px ${INK}`, paintOrder: 'stroke fill'}}>{TEAMS[a].n}</span>
		</div>
	);
};
const AltBadge: React.FC<{f: number}> = ({f}) => (
	<div style={{position: 'absolute', left: 1700, top: 1030}}><Chip p={1} bg="#6A2BD9" col="#fff" size={26} rot={Math.sin(f / 40) * 1.5}>🎲 SIMULACIÓN</Chip></div>
);


// ------------------------------------------------------------------ helpers
const C_ = (k: string): [number, number] => { const b = bboxOf(k); return [b.cx, b.cy]; };
const Stars: React.FC<{n: number; s?: number}> = ({n, s = 40}) => <span style={{color: YEL, fontSize: s, WebkitTextStroke: `3px ${INK}`, paintOrder: 'stroke fill'}}>{'★'.repeat(n)}</span>;
const pre = (M: MatchDef, f: number, s: Seg) => (f < M.st0 ? pitchCam(40 + (f - s.st) * 0.05, 1.1, 34) : undefined);

// ------------------------------------------------------------------ HOOK
const HookScene: React.FC<{f: number; s: Seg; cam: WCam}> = ({f, s, cam}) => {
	const out: React.ReactNode[] = [];
	if (f < LS('h3') - 6) {
		out.push(<AbsoluteFill key="dim" style={{background: 'rgba(6,14,34,0.55)'}} />);
		out.push(<div key="b" style={{position: 'absolute', left: 480, top: 580, transform: `translate(-50%,-50%) scale(${pin(f, s.st + 4, 14)})`}}><BallI k="URY" d={420} mood={f >= LS('h2') ? 'smug' : 'cool'} talk={talkOf(f, 'URY')} look={[0.5, -0.1]} blink={blinkAt(f, 1)} /></div>);
		const cards: [React.ReactNode, string, number][] = [[<><Trophy d={70} /><Trophy d={70} /></>, '2 MUNDIALES', 0.05], [<span style={{fontFamily: LILITA, fontSize: 80, color: YEL, WebkitTextStroke: `6px ${INK}`, paintOrder: 'stroke fill', lineHeight: 1}}>15</span>, 'COPAS AMÉRICA', 0.32], [<><span style={{fontSize: 70}}>🥇</span><span style={{fontSize: 70}}>🥇</span></>, 'OROS OLÍMPICOS · 1924 Y 1928', 0.62]];
		cards.forEach(([icon, lab, fr], i) => out.push(
			<div key={i} style={{position: 'absolute', left: 1290, top: 250 + i * 250, transform: `translate(-50%,-50%) scale(${pin(f, at('h1', fr))})`, display: 'flex', alignItems: 'center', gap: 24, width: 820, padding: '18px 30px', background: CREAM, border: `7px solid ${INK}`, borderRadius: 28, boxShadow: '0 10px 0 rgba(0,0,0,0.4)'}}>
				<div style={{width: 170, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative'}}>{icon}</div>
				<span style={{fontFamily: LILITA, fontSize: 52, color: INK}}>{lab}</span>
			</div>,
		));
		if (f >= LS('h2') - 6) out.push(<Bubble key="bb" x={620} y={330} text={textOf('h2')} u={f - LS('h2')} dur={vd('h2')} side="r" size={46} />);
	} else if (f < LS('h5') - 6) {
		// the map: Uruguay crosses the ocean to Europe
		const k = clamp01((f - LS('h3')) / F(vd('h3') * 0.8));
		const [ux, uy] = toScreen(cam, ...C_('URY')), [ex, ey] = toScreen(cam, 1960, 420);
		const t = easeInOut(k);
		const x = lerp(ux, ex, t), y = lerp(uy, ey, t) - Math.sin(t * Math.PI) * 200;
		out.push(<svg key="arc" width={1920} height={1080} style={{position: 'absolute', inset: 0}}><path d={`M${ux} ${uy} Q${(ux + ex) / 2} ${Math.min(uy, ey) - 360} ${ex} ${ey}`} fill="none" stroke="#fff" strokeWidth={6} strokeDasharray="14 12" opacity={0.85} /></svg>);
		out.push(<div key="b" style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${Math.sin(f / 6) * 8}deg)`}}><BallI k="URY" d={150} mood="cool" look={[0.6, -0.3]} blink={blinkAt(f, 2)} /></div>);
		out.push(<Title key="t" text={<>¿Y SI <span style={{color: CEL}}>URUGUAY</span> JUGARA<br />LA <span style={{color: YEL}}>EUROCOPA</span>?</>} size={104} p={pin(f, at('h3', 0.12), 14)} style={{top: 40}} />);
		out.push(<ReactCam key="e" f={f} k="ENG" side="r" mood="shock" ids={['h4']} />);
	} else {
		const k = f - LS('h5');
		out.push(<AbsoluteFill key="dim" style={{background: 'rgba(6,14,34,0.7)'}} />);
		const n = Math.round(10000 * easeOut(clamp01(k / 80)));
		out.push(<BigText key="n" t={n.toLocaleString('es-ES')} x={960} y={360} s={220} p={pin(f, LS('h5'))} c={YEL} />);
		out.push(<BigText key="s" t="SIMULACIONES" x={960} y={520} s={90} p={pin(f, LS('h5') + 8)} />);
		out.push(<div key="w" style={{position: 'absolute', left: 960, top: 730}}><Chip p={pin(f, at('h5', 0.7))} bg={CEL} size={70} style={{textShadow: `0 4px 0 ${INK}`}}>🏆 ...Y UNA TERMINÓ EN WEMBLEY</Chip></div>);
		out.push(<Confetti key="cf" u={f - at('h5', 0.7)} x={960} y={600} n={80} seed={3} />);
	}
	return <>{out}</>;
};

// ------------------------------------------------------------------ DATOS
const EU_ELO: [string, number][] = [['ESP', 2330], ['ENG', 2272], ['FRA', 2143], ['PRT', 2078], ['BEL', 2077], ['CHE', 2057], ['DEU', 2041], ['NLD', 2023], ['NOR', 2009], ['ITA', 2005], ['DNK', 1971], ['URY', 1968], ['HRV', 1924], ['AUT', 1906]];
const DatosScene: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const out: React.ReactNode[] = [];
	out.push(<AbsoluteFill key="dim" style={{background: 'rgba(6,14,34,0.5)'}} />);
	if (f < LS('d4') - 6) {
		const po = pout(f, LS('d4') - 16);
		const bars: [string, number, string][] = [['VICTORIAS', 55, GREEN], ['EMPATES', 39, '#8C8471'], ['DERROTAS', 59, RED]];
		out.push(
			<div key="rec" style={{position: 'absolute', left: 1200, top: 430, transform: `translate(-50%,-50%) scale(${pin(f, LS('d1') + 10) * po})`, width: 900, padding: '22px 34px', background: CREAM, border: `7px solid ${INK}`, borderRadius: 30, boxShadow: '0 12px 0 rgba(0,0,0,0.4)'}}>
				<div style={{fontFamily: LILITA, fontSize: 44, color: INK, textAlign: 'center'}}>URUGUAY CONTRA EUROPA · 153 PARTIDOS</div>
				{bars.map(([l, v, c], i) => (
					<div key={l} style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 14}}>
						<span style={{fontFamily: LILITA, fontSize: 38, width: 220, color: INK}}>{l}</span>
						<div style={{flex: 1, height: 44, background: '#E6DCC6', border: `5px solid ${INK}`, borderRadius: 12, overflow: 'hidden'}}><div style={{width: `${(v / 60) * 100 * easeOut((f - at('d1', 0.45) - i * 12) / 30)}%`, height: '100%', background: c}} /></div>
						<span style={{fontFamily: LILITA, fontSize: 50, width: 80, color: INK}}>{v}</span>
					</div>
				))}
				{f >= LS('d2') - 6 && <div style={{display: 'flex', justifyContent: 'center', gap: 30, marginTop: 18, transform: `scale(${pin(f, at('d2', 0.35))})`}}><span style={{fontFamily: LILITA, fontSize: 46, color: GREEN}}>⚽ 206 A FAVOR</span><span style={{fontFamily: LILITA, fontSize: 46, color: RED}}>204 EN CONTRA</span></div>}
			</div>,
		);
	} else if (f < LS('d6') - 6) {
		const po = pout(f, LS('d6') - 16);
		const h2: [string, number, number, number, number][] = [['ENG', 5, 4, 3, 0.15], ['ITA', 4, 4, 3, 0.4], ['ESP', 0, 5, 6, 0.62]];
		h2.forEach(([k, w, d, l, fr], i) => out.push(
			<div key={k} style={{position: 'absolute', left: 560 + i * 420, top: 450, transform: `translate(-50%,-50%) scale(${pin(f, at('d4', fr)) * po})`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: '18px 26px', background: k === 'ESP' ? '#FFE3E0' : CREAM, border: `7px solid ${INK}`, borderRadius: 28}}>
				<div style={{display: 'flex', gap: 10, alignItems: 'center'}}><BallI k="URY" d={90} mood={k === 'ESP' ? 'sad' : 'smug'} /><span style={{fontFamily: LILITA, fontSize: 40, color: INK}}>VS</span><BallI k={k} d={90} mood={k === 'ESP' ? 'smug' : 'worried'} /></div>
				<div style={{display: 'flex', gap: 18}}>{([['G', w, GREEN], ['E', d, '#8C8471'], ['P', l, RED]] as [string, number, string][]).map(([a, v, c]) => <div key={a} style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}><span style={{fontFamily: LILITA, fontSize: 70, color: c, lineHeight: 1}}>{v}</span><span style={{fontFamily: LILITA, fontSize: 26, color: INK}}>{a}</span></div>)}</div>
				{k === 'ESP' && <Stamp text="¡NUNCA!" col={RED} p={pin(f, at('d4', 0.8))} size={44} />}
			</div>,
		));
		out.push(<ReactCam key="e" f={f} k="ESP" side="r" mood="smug" ids={['d5']} y={850} d={200} />);
	} else {
		const k = f - LS('d6');
		EU_ELO.forEach(([c, v], i) => {
			const ury = c === 'URY';
			out.push(
				<div key={c} style={{position: 'absolute', left: 1150, top: 150 + i * 52, transform: `translate(-50%,-50%) translateX(${(1 - easeOut((k - i * 4) / 14)) * 1300}px) scale(${ury ? 1.08 + 0.03 * Math.sin(f / 7) : 1})`, width: 860, height: 45, display: 'flex', alignItems: 'center', gap: 14, padding: '0 16px', background: ury ? CEL : CREAM, border: `5px solid ${INK}`, borderRadius: 14, zIndex: ury ? 3 : 1}}>
					<span style={{fontFamily: LILITA, fontSize: 34, width: 50, color: INK}}>{i + 1}</span>
					<BallI k={c} d={44} mood={ury ? 'happy' : 'neutral'} />
					<div style={{flex: 1, height: 22, background: '#E6DCC6', border: `3px solid ${INK}`, borderRadius: 8, overflow: 'hidden'}}><div style={{width: `${((v - 1800) / 560) * 100}%`, height: '100%', background: ury ? NAVY : '#8FA6C9'}} /></div>
					<span style={{fontFamily: LILITA, fontSize: 34, width: 90, color: INK, textAlign: 'right'}}>{v}</span>
				</div>,
			);
		});
		out.push(<div key="t" style={{position: 'absolute', left: 1150, top: 70, transform: 'translateX(-50%)'}}><Chip p={pin(f, LS('d6'))} bg={NAVY} col="#fff" size={40}>RANKING ELO · EUROPA + URUGUAY</Chip></div>);
		out.push(<ReactCam key="u" f={f} k="URY" side="l" mood="smug" ids={['d7']} />);
	}
	out.push(<ReactCam key="u3" f={f} k="URY" side="l" mood="smug" ids={['d3']} />);
	out.push(<NarrCap key="nc" f={f} ids={['d1', 'd4', 'd6']} top={1010} />);
	return <>{out}</>;
};


// ------------------------------------------------------------------ HISTORIA
const histCam = (f: number): WCam => {
	if (f < at('x2', 0.45)) return {x: 1960, y: 400, z: 2.6};
	if (f < LS('x3') - 6) return {x: 1500, y: 1200, z: 1.0};
	return {x: 1700, y: 800, z: 0.8};
};
const Shirt: React.FC<{p: number}> = ({p}) => (
	<svg width={520} height={520} viewBox="0 0 200 200" style={{transform: `scale(${p})`, overflow: 'visible'}}>
		<path d="M60 30 L40 38 L10 70 L32 96 L48 84 L48 180 L152 180 L152 84 L168 96 L190 70 L160 38 L140 30 Q100 52 60 30 Z" fill={CEL} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		<path d="M80 34 Q100 46 120 34" fill="none" stroke={INK} strokeWidth={5} />
		<circle cx={128} cy={88} r={12} fill="#fff" stroke={INK} strokeWidth={4} />
		{[0, 1, 2, 3].map((i) => <text key={i} x={104 + i * 13} y={70} fontSize={16} fill={YEL} stroke={INK} strokeWidth={1.5}>★</text>)}
	</svg>
);
const HistUI: React.FC<{f: number; s: Seg; cam: WCam}> = ({f, s, cam}) => {
	const out: React.ReactNode[] = [];
	if (f < LS('x3') - 6) {
		const pins: [string, [number, number], string, number, string][] = [['par', [1930, 400], 'PARÍS 1924', at('x1', 0.55), '🥇'], ['ams', [1960, 345], 'ÁMSTERDAM 1928', at('x2', 0.05), '🥇'], ['mvd', [1352, 1410], 'MONTEVIDEO 1930', at('x2', 0.55), '🏆']];
		pins.forEach(([k, xy, t, a, ic]) => { const [x, y] = toScreen(cam, xy[0], xy[1]); out.push(<div key={k} style={{position: 'absolute', left: x, top: y - 50}}><Chip p={pin(f, a)} bg={k === 'mvd' ? YEL : CREAM} size={40}>{ic} {t}</Chip></div>); });
	} else if (f < LS('x5') - 6) {
		// the first "vuelta olímpica"
		out.push(<AbsoluteFill key="d" style={{background: 'rgba(6,14,34,0.55)'}} />);
		out.push(<div key="ov" style={{position: 'absolute', left: 360, top: 260, width: 1200, height: 560, borderRadius: 280, background: '#2E8B3E', border: `10px solid #fff`, boxShadow: `0 0 0 8px ${INK}`}} />);
		out.push(<div key="ov2" style={{position: 'absolute', left: 480, top: 360, width: 960, height: 360, borderRadius: 180, border: '6px dashed rgba(255,255,255,0.7)'}} />);
		for (let i = 0; i < 7; i++) {
			const a = (f - LS('x3')) * 0.012 + i * 0.32;
			const x = 960 + Math.cos(a) * 560, y = 540 + Math.sin(a) * 240 - Math.abs(Math.sin(f / 6 + i)) * 14;
			out.push(<div key={'r' + i} style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)'}}><BallI k="URY" d={110} mood="happy" look={[-Math.sin(a), Math.cos(a)]} blink={blinkAt(f, i)} /></div>);
		}
		out.push(<Title key="t" text={<>LA <span style={{color: YEL}}>VUELTA OLÍMPICA</span></>} size={90} p={pin(f, LS('x3'), 14)} style={{top: 40}} />);
		out.push(<div key="c" style={{position: 'absolute', left: 960, top: 540}}><Chip p={pin(f, at('x3', 0.4))} bg={CREAM} size={44}>PARÍS · 1924</Chip></div>);
	} else {
		out.push(<AbsoluteFill key="d" style={{background: 'rgba(6,14,34,0.55)'}} />);
		out.push(<div key="sh" style={{position: 'absolute', left: 960, top: 520, transform: 'translate(-50%,-50%)'}}><Shirt p={pin(f, LS('x5'), 14)} /></div>);
		([['1930', 'MUNDIAL', 0.3], ['1950', 'MUNDIAL', 0.38], ['1924', 'JJOO', 0.55], ['1928', 'JJOO', 0.63]] as [string, string, number][]).forEach(([y, t, fr], i) => out.push(<div key={y} style={{position: 'absolute', left: i < 2 ? 470 : 1450, top: 380 + (i % 2) * 170}}><Chip p={pin(f, at('x5', fr))} bg={i < 2 ? YEL : CREAM} size={46}>★ {y} · {t}</Chip></div>));
		out.push(<ReactCam key="e" f={f} k="ENG" side="r" mood="smug" ids={['x6']} />);
		out.push(<ReactCam key="u2" f={f} k="URY" side="l" mood="angry" ids={['x7']} />);
	}
	out.push(<ReactCam key="u" f={f} k="URY" side="l" mood="smug" ids={['x4']} />);
	out.push(<NarrCap key="nc" f={f} ids={['x1', 'x2']} top={1010} />);
	void s;
	return <>{out}</>;
};

// ------------------------------------------------------------------ SORTEO (map of the hosts + draw)
const GROUPS: [string, string[]][] = [['A', ['CHE', 'ITA', 'GRC', 'UKR']], ['B', ['ESP', 'URY', 'HUN', 'SCT']], ['C', ['BEL', 'NOR', 'HRV', 'IRL']], ['D', ['ENG', 'DNK', 'AUT', 'BIH']], ['E', ['PRT', 'DEU', 'SVN', 'NIR']], ['F', ['FRA', 'NLD', 'SWE', 'TUR']]];
const SorteoUI: React.FC<{f: number; s: Seg; cam: WCam}> = ({f, s, cam}) => {
	const out: React.ReactNode[] = [];
	if (f < LS('s2') - 6) {
		([['ENG', 'INGLATERRA'], ['SCT', 'ESCOCIA'], ['WLS', 'GALES'], ['IRL', 'IRLANDA']] as [string, string][]).forEach(([k, n], i) => { const [x, y] = toScreen(cam, ...C_(k)); out.push(<div key={k} style={{position: 'absolute', left: x + (k === 'IRL' ? -60 : k === 'WLS' ? -40 : 40), top: y}}><Chip p={pin(f, at('s1', 0.15) + i * 8) * pout(f, LS('s2') - 16)} bg={CREAM} size={30}>{n}</Chip></div>); });
		out.push(<Title key="t" text={<>EURO <span style={{color: YEL}}>2028</span></>} size={110} p={pin(f, LS('s1'), 14) * pout(f, LS('s2') - 16)} style={{top: 40}} />);
		out.push(<div key="u" style={{position: 'absolute', left: 1500, top: 700}}><Chip p={pin(f, at('s1', 0.75)) * pout(f, LS('s2') - 16)} bg={CEL} size={46}>23 DE EUROPA + 🇺🇾</Chip></div>);
	}
	if (f >= LS('s2') - 6 && f < LS('s3') - 6) {
		const po = pout(f, LS('s3') - 16);
		out.push(<AbsoluteFill key="d" style={{background: 'rgba(6,14,34,0.55)', opacity: po}} />);
		const items: [string, string, number][] = [['6 GRUPOS DE 4', '#2E6FA3', 0.05], ['PASAN 1º, 2º Y LOS 4 MEJORES 3º', GREEN, 0.25], ['OCTAVOS → FINAL EN WEMBLEY', RED, 0.5], ['CADA PARTIDO, SIMULADO CON EL ELO', NAVY, 0.72]];
		items.forEach(([t, c, fr], i) => out.push(<div key={t} style={{position: 'absolute', left: 960, top: 260 + i * 150}}><Chip p={pin(f, at('s2', fr)) * po} bg={c} col="#fff" size={56} style={{textShadow: `0 4px 0 ${INK}`}}>{t}</Chip></div>));
	}
	if (f >= LS('s3') - 6) {
		out.push(<AbsoluteFill key="d" style={{background: 'rgba(6,14,34,0.6)'}} />);
		GROUPS.forEach(([g, ks], i) => {
			const B = g === 'B';
			const x = 330 + (i % 3) * 630, y = 330 + Math.floor(i / 3) * 400;
			const p = pin(f, LS('s3') - 30 + i * 8) * (B ? 1 + 0.12 * clamp01((f - at('s3', 0.55)) / 14) : 1);
			out.push(
				<div key={g} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p})`, width: 520, padding: '12px 18px', background: B ? YEL : CREAM, border: `6px solid ${INK}`, borderRadius: 22, boxShadow: '0 8px 0 rgba(0,0,0,0.4)', zIndex: B ? 3 : 1, opacity: !B && f >= at('s3', 0.55) ? 0.55 : 1}}>
					<div style={{fontFamily: LILITA, fontSize: 40, color: INK, textAlign: 'center'}}>GRUPO {g}</div>
					<div style={{display: 'flex', justifyContent: 'space-around', marginTop: 8}}>{ks.map((k, j) => <div key={k} style={{transform: `scale(${pin(f, LS('s3') - 20 + i * 8 + j * 4)})`}}><BallI k={k} d={k === 'URY' ? 100 : 86} mood={k === 'URY' ? 'smug' : 'neutral'} blink={blinkAt(f, i * 4 + j)} /></div>)}</div>
				</div>,
			);
		});
		out.push(<ReactCam key="sc" f={f} k="SCT" side="r" mood="worried" ids={['s4']} y={880} d={190} />);
		out.push(<ReactCam key="u" f={f} k="URY" side="l" mood="angry" ids={['s5']} y={880} d={190} />);
	}
	out.push(<NarrCap key="nc" f={f} ids={['s1', 's3']} top={1010} />);
	return <>{out}</>;
};

// ------------------------------------------------------------------ MATCH SCENES
const GrupoScene: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const out: React.ReactNode[] = [];
	const m2 = MG2.st0;
	if (f < LS('g7') - 6) {
		out.push(<MatchFrame key="m1" M={MG1} f={f} cam={pre(MG1, f, s)} />);
		out.push(<ProbPanel key="pp" f={f} a0={at('g1', 0.3)} b0={LE('g1') + F(1.5)} h="ESP" a="URY" v={[67, 21, 12]} />);
		if (f >= MG1.end) out.push(<div key="fin" style={{position: 'absolute', left: 960, top: 330, transform: 'translate(-50%,-50%)'}}><Stamp text="FINAL · 4-0" col={RED} p={pin(f, MG1.end)} size={80} rot={-4} /></div>);
		out.push(<ReactCam key="e" f={f} k="ESP" side="r" mood="smug" ids={['g5']} />);
		out.push(<ReactCam key="u" f={f} k="URY" side="l" mood="sad" ids={['g6']} />);
	} else if (f < m2) {
		out.push(<AbsoluteFill key="bg" style={{background: 'radial-gradient(ellipse at 50% 45%, #1A3C6E, #050C1E 75%)'}} />);
		out.push(<ResultCard key="hun" x={960} y={400} p={pin(f, LS('g7') + 10) * pout(f, m2 - 12)} h="URY" a="HUN" sc="1-1" tag="JORNADA 2 · GRUPO B" s={1.4} />);
		out.push(<div key="c" style={{position: 'absolute', left: 960, top: 640}}><Chip p={pin(f, at('g7', 0.5)) * pout(f, m2 - 12)} bg={RED} col="#fff" size={52}>JORNADA 3: TODO O NADA</Chip></div>);
	} else {
		out.push(<MatchFrame key="m2" M={MG2} f={f} />);
		out.push(<MinCard key="mc" u={f - m2} text="MINUTO 89'" />);
		out.push(<Wipe key="w" u={f - m2} />);
		out.push(<ReactCam key="s" f={f} k="SCT" side="r" mood="sad" ids={['g9']} />);
		if (f >= LS('g10') - 6) {
			out.push(<AbsoluteFill key="d" style={{background: 'rgba(6,14,34,0.6)', opacity: clamp01((f - LS('g10') + 6) / 10)}} />);
			const rows: [string, number, number][] = [['ESP', 7, 11], ['URY', 4, -3], ['HUN', 4, -6], ['SCT', 1, -2]];
			rows.forEach(([k, p, dg], i) => out.push(
				<div key={k} style={{position: 'absolute', left: 960, top: 300 + i * 110, transform: `translate(-50%,-50%) translateX(${(1 - easeOut((f - LS('g10') - i * 5) / 14)) * 1500}px)`, width: 900, height: 92, display: 'flex', alignItems: 'center', gap: 20, padding: '0 22px', background: k === 'URY' ? CEL : CREAM, border: `6px solid ${INK}`, borderRadius: 18, boxShadow: '0 7px 0 rgba(0,0,0,0.4)', opacity: i < 2 ? 1 : 0.7}}>
					<span style={{fontFamily: LILITA, fontSize: 52, width: 50, color: INK}}>{i + 1}</span>
					<BallI k={k} d={70} mood={i < 2 ? 'happy' : 'sad'} blink={blinkAt(f, i)} />
					<span style={{fontFamily: LILITA, fontSize: 50, color: INK, flex: 1}}>{TEAMS[k as K].n}</span>
					<span style={{fontFamily: LILITA, fontSize: 40, color: INK, width: 100}}>{dg > 0 ? '+' + dg : dg}</span>
					<span style={{fontFamily: LILITA, fontSize: 56, color: INK, width: 70}}>{p}</span>
				</div>,
			));
			out.push(<div key="t" style={{position: 'absolute', left: 960, top: 170}}><Chip p={pin(f, LS('g10'))} bg={NAVY} col="#fff" size={50}>GRUPO B · FINAL</Chip></div>);
		}
	}
	out.push(<NarrCap key="nc" f={f} ids={['g1', 'g7']} top={560} />);
	out.push(<Relator key="r" f={f} />);
	out.push(<AltBadge key="sb" f={f} />);
	return <>{out}</>;
};
const KoScene: React.FC<{f: number; s: Seg; M: MatchDef; stage: number; ids: {intro: string; prob: [number, number, number]; venue: string}; react: React.ReactNode; win: string}> = ({f, s, M, stage, ids, react, win}) => (
	<>
		<MatchFrame M={M} f={f} cam={pre(M, f, s)} />
		<Venue u={f - s.st} text={ids.venue} />
		<Road f={f} stage={stage} a={LS(ids.intro) - 4} b={at(ids.intro, 0.6)} />
		<ProbPanel f={f} a0={at(ids.intro, 0.62)} b0={LE(ids.intro) + F(1.2)} h="URY" a={M.a} v={ids.prob} />
		{react}
		{f >= M.end && <div style={{position: 'absolute', left: 960, top: 330, transform: 'translate(-50%,-50%)'}}><Stamp text={win} col={NAVY} p={pin(f, M.end)} size={80} rot={-4} /></div>}
		<Relator f={f} />
		<AltBadge f={f} />
	</>
);
const OctScene: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	if (f >= LS('o7') - 6) {
		const u = f - LS('o7');
		return (
			<>
				<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #3A1C2E, #0B0610 75%)'}} />
				<ResultCard x={960} y={420} p={pin(f, LS('o7') + 6)} h="ESP" a="ITA" sc="0-0" tag="OCTAVOS · PENALTIS 2-3" s={1.5} />
				<div style={{position: 'absolute', left: 960, top: 660, transform: 'translate(-50%,-50%)'}}><Stamp text="¡ESPAÑA, ELIMINADA!" col={RED} p={pin(f, at('o7', 0.6))} size={80} /></div>
				<ReactCam f={f} k="ESP" side="r" mood="shock" ids={['o8']} />
				<NarrCap f={f} ids={['o7']} top={1000} />
				{void u}
			</>
		);
	}
	return <KoScene f={f} s={s} M={MO} stage={0} ids={{intro: 'o1', prob: [32, 27, 41], venue: 'OCTAVOS DE FINAL'}} win="¡A CUARTOS!" react={<><ReactCam f={f} k="NOR" side="r" mood="smug" ids={['o2']} /><ReactCam f={f} k="URY" side="l" mood="angry" ids={['o2b']} /></>} />;
};
const CuaScene: React.FC<{f: number; s: Seg}> = ({f, s}) => (
	<KoScene f={f} s={s} M={MQ} stage={1} ids={{intro: 'q1', prob: [20, 25, 55], venue: 'GLASGOW · HAMPDEN PARK'}} win="¡A SEMIFINALES!" react={<><ReactCam f={f} k="FRA" side="r" mood={(id) => (id === 'q6' ? 'sad' : 'smug')} ids={['q2', 'q6']} /><ReactCam f={f} k="URY" side="l" mood="angry" ids={['q3']} /></>} />
);
const SemiScene: React.FC<{f: number; s: Seg}> = ({f, s}) => (
	<>
		<KoScene f={f} s={s} M={MS} stage={2} ids={{intro: 'i1', prob: [33, 27, 41], venue: 'LONDRES · WEMBLEY'}} win="¡A LA FINAL!" react={<><ReactCam f={f} k="ITA" side="r" mood={(id) => (id === 'i7' ? 'sad' : 'cool')} ids={['i3', 'i7']} /><ReactCam f={f} k="URY" side="l" mood="smug" ids={['i3b']} /></>} />
		{f >= LS('i2') - 6 && f < LE('i2') + 20 && <ResultCard x={960} y={560} p={pin(f, at('i2', 0.4)) * pout(f, LE('i2') + 8)} h="ITA" a="URY" sc="0-1" tag="MUNDIAL 2014 · NATAL" s={1.2} />}
		<NarrCap f={f} ids={['i2']} top={1000} />
	</>
);
const Fireworks: React.FC<{f: number; from: number; n?: number}> = ({f, from, n = 14}) => {
	const out: React.ReactNode[] = [];
	for (let i = 0; i < n; i++) {
		const t0 = from + i * F(0.75) + Math.floor(hsh(i) * 20);
		const u = f - t0;
		if (u < 0 || u > 60) continue;
		const x = 200 + hsh(i * 3.3) * 1520, y = 140 + hsh(i * 5.1) * 320;
		const col = [CEL, '#fff', YEL, NAVY][i % 4];
		const r = easeOut(u / 30) * 150;
		for (let j = 0; j < 16; j++) { const a = (j / 16) * Math.PI * 2; out.push(<div key={`${i}_${j}`} style={{position: 'absolute', left: x + Math.cos(a) * r, top: y + Math.sin(a) * r + u * u * 0.03, width: 10, height: 10, borderRadius: '50%', background: col, opacity: 1 - u / 60, boxShadow: `0 0 14px ${col}`}} />); }
	}
	return <>{out}</>;
};
const FinalScene: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const cel = LE('f10') + 20;
	if (f >= cel) {
		const u = f - cel;
		return (
			<>
				<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, #2E7FB8, #04101E 75%)'}} />
				<Fireworks f={f} from={cel} n={18} />
				<Confetti u={u % 170} x={960} y={360} n={110} seed={12} />
				<div style={{position: 'absolute', left: 960, top: 640, transform: `translate(-50%,-50%) scale(${pin(f, cel)})`}}><BallI k="URY" d={420} mood="happy" talk={talkOf(f, 'URY')} look={[0, -0.5]} blink={blinkAt(f, 7)} /></div>
				<div style={{position: 'absolute', left: 960, top: 300 - Math.abs(Math.sin(u / 9)) * 30, transform: `translate(-50%,-50%) scale(${pin(f, cel + 6) * 1.3})`, filter: 'drop-shadow(0 0 40px #FFD23F)'}}><Trophy d={180} /></div>
				<Title text={<><span style={{color: CEL}}>URUGUAY</span>, CAMPEÓN DE EUROPA</>} size={96} p={pin(f, cel + 12, 14)} style={{top: 900}} />
				<ReactCam f={f} k="ENG" side="r" mood="sad" ids={['f12']} y={760} d={220} />
				<AltBadge f={f} />
			</>
		);
	}
	return (
		<>
			<KoScene f={f} s={s} M={MF} stage={3} ids={{intro: 'f1', prob: [14, 22, 64], venue: 'LONDRES · WEMBLEY · FINAL'}} win="¡CAMPEÓN!" react={<><VsCard f={f} h="URY" a="ENG" from={LS('f2')} to={LE('f3')} /><ReactCam f={f} k="ENG" side="r" mood={(id) => (id === 'f9b' ? 'worried' : 'angry')} ids={['f2', 'f9b']} /><ReactCam f={f} k="URY" side="l" mood="smug" ids={['f3']} /></>} />
			{f >= MF.end && <Confetti u={f - MF.end} x={960} y={360} n={100} seed={14} />}
			<NarrCap f={f} ids={['f1b']} top={560} />
		</>
	);
};

// ------------------------------------------------------------------ CONSECUENCIAS
const consCam = (f: number): WCam => (f >= LS('c5b') - 10 && f < LS('c5d') - 6 ? {x: 1430, y: 1390, z: 5.0} : f < LS('c4') - 10 ? {x: 1960, y: 420, z: 2.3} : {x: 1500, y: 900, z: 0.8});
const ConsUI: React.FC<{f: number; s: Seg; cam: WCam}> = ({f, s, cam}) => {
	const out: React.ReactNode[] = [];
	if (f >= LS('c5d') - 6 && f < LS('c6') - 6) {
		out.push(<AbsoluteFill key="d" style={{background: 'rgba(6,14,34,0.6)'}} />);
		const v = Math.round(lerp(1968, 2130, easeInOut(clamp01((f - at('c5d', 0.35)) / 80))));
		out.push(<div key="e" style={{position: 'absolute', left: 960, top: 420, transform: `translate(-50%,-50%) scale(${pin(f, LS('c5d'))})`, padding: '20px 44px', background: CREAM, border: `7px solid ${INK}`, borderRadius: 30, textAlign: 'center', boxShadow: '0 12px 0 rgba(0,0,0,0.4)'}}><div style={{fontFamily: LILITA, fontSize: 44, color: INK}}>ELO DE URUGUAY</div><div style={{fontFamily: LILITA, fontSize: 150, color: v > 2100 ? GREEN : INK, lineHeight: 1}}>{v}</div><div style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 26, color: '#6B6255'}}>ANTES: 1968</div></div>);
		out.push(<div key="t5" style={{position: 'absolute', left: 960, top: 700}}><Chip p={pin(f, at('c5d', 0.7))} bg={YEL} size={50}>TOP 5 DEL MUNDO</Chip></div>);
		out.push(<ReactCam key="a" f={f} k="ARG" side="r" mood="smug" ids={['c5e']} />);
	} else if (f >= LS('c5b') - 10 && f < LS('c5d') - 6) {
		out.push(<Fireworks key="fw" f={f} from={LS('c5b')} n={16} />);
		const [x, y] = toScreen(cam, 1352, 1405);
		out.push(<div key="c" style={{position: 'absolute', left: x + 60, top: y - 160}}><Chip p={pin(f, LS('c5b') + 10) * 1.2} bg={CREAM} size={40}>🏟️ ESTADIO CENTENARIO · MONTEVIDEO</Chip></div>);
		out.push(<div key="b" style={{position: 'absolute', left: 1500, top: 640, transform: `translate(-50%,-50%) scale(${pin(f, at('c5b', 0.4))})`}}><div style={{position: 'relative'}}><BallI k="URY" d={260} mood="happy" look={[-0.4, -0.2]} blink={blinkAt(f, 3)} /><div style={{position: 'absolute', left: 90, top: -110}}><Trophy d={90} /></div></div></div>);
		out.push(<ReactCam key="u" f={f} k="URY" side="l" mood="happy" ids={['c5c']} />);
		out.push(<NarrCap key="nc2" f={f} ids={['c5b']} top={1010} />);
	} else if (f < LS('c6') - 6) {
		if (f < LS('c3') - 6) {
			out.push(<Title key="t" text={<>¿Y DESPUÉS?</>} size={100} p={pin(f, LS('c1'), 14) * pout(f, LS('c2') - 10)} style={{top: 40}} />);
			out.push(<div key="b" style={{position: 'absolute', left: 1500, top: 560, transform: `translate(-50%,-50%) scale(${pin(f, LS('c2'))})`}}><div style={{position: 'relative'}}><BallI k="URY" d={260} mood="happy" look={[-0.4, 0]} blink={blinkAt(f, 2)} /><div style={{position: 'absolute', left: 90, top: -110}}><Trophy d={90} /></div></div></div>);
			out.push(<div key="c1" style={{position: 'absolute', left: 620, top: 300}}><Chip p={pin(f, at('c2', 0.1))} bg={CREAM} size={44}>1ª SELECCIÓN DE FUERA DE EUROPA</Chip></div>);
			out.push(<div key="c2" style={{position: 'absolute', left: 620, top: 420}}><Chip p={pin(f, at('c2', 0.55))} bg={CEL} size={44}>EL PAÍS MÁS PEQUEÑO: &lt; 3,5 MILLONES</Chip></div>);
		} else {
			out.push(<AbsoluteFill key="d" style={{background: 'rgba(6,14,34,0.55)'}} />);
			([['MUNDIAL', '1930 · 1950', 0.25], ['COPA AMÉRICA', '15 TÍTULOS', 0.45], ['EUROCOPA', '2028 (SIMULADA)', 0.65]] as [string, string, number][]).forEach(([n, d, fr], i) => out.push(
				<div key={n} style={{position: 'absolute', left: 520 + i * 440, top: 450, transform: `translate(-50%,-50%) scale(${pin(f, at('c3', fr))})`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: '20px 30px', background: i === 2 ? YEL : CREAM, border: `7px solid ${INK}`, borderRadius: 28}}>
					<Trophy d={110} />
					<span style={{fontFamily: LILITA, fontSize: 44, color: INK}}>{n}</span>
					<span style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 24, color: '#6B6255'}}>{d}</span>
				</div>,
			));
			out.push(<ReactCam key="a" f={f} k="ARG" side="l" mood="shock" ids={['c4']} />);
			out.push(<ReactCam key="b" f={f} k="BRA" side="r" mood="smug" ids={['c5']} />);
		}
	} else {
		out.push(<AbsoluteFill key="d" style={{background: 'rgba(6,14,34,0.72)'}} />);
		const bars: [string, number, number][] = [['ESP', 31.9, 0.1], ['ENG', 24.3, 0.1], ['FRA', 10.2, 0.1], ['URY', 1.7, 0.1]];
		out.push(<div key="t" style={{position: 'absolute', left: 960, top: 110}}><Chip p={pin(f, LS('c6'))} bg={NAVY} col="#fff" size={44}>10.000 EUROCOPAS SIMULADAS · % DE TÍTULOS</Chip></div>);
		bars.forEach(([k, v], i) => {
			const vis = k === 'URY' ? f >= at('c6', 0.6) : f >= LS('c7') - 6;
			const ury = k === 'URY';
			out.push(
				<div key={k} style={{position: 'absolute', left: 960, top: 260 + i * 140, transform: `translate(-50%,-50%) scale(${vis ? pin(f, ury ? at('c6', 0.6) : LS('c7') + i * 8) : 0})`, width: 1200, height: 110, display: 'flex', alignItems: 'center', gap: 20, padding: '0 24px', background: ury ? CEL : CREAM, border: `6px solid ${INK}`, borderRadius: 20}}>
					<BallI k={k} d={80} mood={ury ? 'worried' : 'smug'} blink={blinkAt(f, i)} />
					<span style={{fontFamily: LILITA, fontSize: 46, color: INK, width: 300}}>{TEAMS[k as K].n}</span>
					<div style={{flex: 1, height: 44, background: '#E6DCC6', border: `5px solid ${INK}`, borderRadius: 12, overflow: 'hidden'}}><div style={{width: `${(v / 35) * 100}%`, height: '100%', background: ury ? NAVY : gcol(k as K) === '#FFFFFF' ? '#CE1124' : gcol(k as K)}} /></div>
					<span style={{fontFamily: LILITA, fontSize: 54, color: INK, width: 150, textAlign: 'right'}}>{v.toString().replace('.', ',')}%</span>
				</div>,
			);
		});
		out.push(<div key="g" style={{position: 'absolute', left: 960, top: 840}}><Chip p={pin(f, at('c6', 0.3))} bg={GREEN} col="#fff" size={40}>URUGUAY PASA DE GRUPOS: 77%</Chip></div>);
		out.push(<ReactCam key="u" f={f} k="URY" side="l" mood="smug" ids={['c8']} y={900} d={200} />);
	}
	out.push(<NarrCap key="nc" f={f} ids={['c2']} top={1010} />);
	return <>{out}</>;
};

// ------------------------------------------------------------------ CIERRE
const CierreUI: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const out: React.ReactNode[] = [];
	const q = LS('z1');
	out.push(<AbsoluteFill key="dim" style={{background: 'rgba(7,14,34,0.4)'}} />);
	out.push(<div key="q" style={{position: 'absolute', left: 960, top: 300}}><Chip p={pin(f, q)} bg={CREAM} size={56}>¿QUÉ SELECCIÓN METEMOS EN LA EURO?</Chip></div>);
	out.push(<div key="c" style={{position: 'absolute', left: 960, top: 420}}><Chip p={pin(f, q + F(1.5))} bg="#0A1A3D" col="#fff" size={44}>💬 DÉJALO EN LOS COMENTARIOS</Chip></div>);
	const sb = q + F(vd('z1') * 0.75);
	const press = f >= sb + F(1.0) && f < sb + F(1.25);
	out.push(<div key="sub" style={{position: 'absolute', left: 960, top: 580, transform: `translate(-50%,-50%) scale(${backOut((f - sb) / 12) * (press ? 0.92 : 1)})`, padding: '18px 54px', background: f >= sb + F(1.1) ? '#6B6B6B' : RED, border: `7px solid ${INK}`, borderRadius: 22, boxShadow: '0 10px 0 rgba(0,0,0,0.45)', fontFamily: LILITA, fontSize: 70, color: '#fff', textShadow: `0 4px 0 ${INK}`}}>{f >= sb + F(1.1) ? 'SUSCRITO ✓' : 'SUSCRÍBETE'}</div>);
	(['URY', 'ENG', 'ESP', 'FRA', 'ITA', 'NOR', 'ARG', 'BRA'] as K[]).forEach((k, i) => out.push(<div key={k} style={{position: 'absolute', left: 220 + i * 211, top: 900 - Math.abs(Math.sin((f + i * 11) / 13)) * 40, transform: `translate(-50%,-50%) scale(${backOut((f - q - i * 4) / 12)})`}}><BallI k={k} d={130} mood={k === 'URY' ? 'happy' : 'cool'} look={[0, -0.6]} blink={blinkAt(f, i)} /></div>));
	void s;
	return <>{out}</>;
};

// ------------------------------------------------------------------ main
const camTarget = (f: number): WCam => {
	const s = SEGS[segAt(f)];
	if (s.t === 'hook') return f < LS('h3') - 6 ? {x: 1300, y: 1250, z: 1.1} : {x: 1700, y: 800, z: 0.72};
	if (s.t === 'datos') return {x: 1960, y: 460, z: 1.6};
	if (s.t === 'historia') return histCam(f);
	if (s.t === 'sorteo') return f < LS('s2') - 6 ? {x: 1880, y: 330, z: 4.2} : {x: 1960, y: 420, z: 1.9};
	if (s.t === 'cons') return consCam(f);
	return {x: 1700, y: 760, z: 0.75};
};
const CAM: WCam[] = [];
{
	let x = 0, y = 0, z = 0, x2 = 0, y2 = 0, z2 = 0, prev = '';
	for (let f = 0; f < TOTAL; f++) {
		const tg = camTarget(f);
		const sg = SEGS[segAt(f)].t + (SEGS[segAt(f)].t === 'hook' ? (f < LS('h3') - 6 ? 'a' : 'b') : '') + (SEGS[segAt(f)].t === 'cons' && f >= LS('c5b') - 10 && f < LS('c5d') - 6 ? 'c' : '');
		if (sg !== prev) { x = x2 = tg.x; y = y2 = tg.y; z = z2 = Math.log(tg.z); prev = sg; }
		const a = 0.05;
		x += (tg.x - x) * a; y += (tg.y - y) * a; z += (Math.log(tg.z) - z) * a;
		x2 += (x - x2) * a; y2 += (y - y2) * a; z2 += (z - z2) * a;
		CAM.push({x: x2 + Math.sin(f / 300) * 6, y: y2 + Math.cos(f / 260) * 5, z: Math.exp(z2)});
	}
}
const camAt = (f: number) => CAM[Math.max(0, Math.min(TOTAL - 1, f))];
const EU_TEAMS = ['ESP', 'ENG', 'FRA', 'PRT', 'BEL', 'CHE', 'DEU', 'NLD', 'NOR', 'ITA', 'DNK', 'HRV', 'AUT', 'GRC', 'SWE', 'SVN', 'HUN', 'TUR', 'IRL', 'SCT', 'NIR', 'UKR', 'BIH'];
const ISO2: Record<string, string> = {ESP: 'es', ENG: 'gb-eng', FRA: 'fr', PRT: 'pt', BEL: 'be', CHE: 'ch', DEU: 'de', NLD: 'nl', NOR: 'no', ITA: 'it', DNK: 'dk', HRV: 'hr', AUT: 'at', GRC: 'gr', SWE: 'se', SVN: 'si', HUN: 'hu', TUR: 'tr', IRL: 'ie', SCT: 'gb-sct', NIR: 'gb-nir', UKR: 'ua', BIH: 'ba', WLS: 'gb-wls', URY: 'uy'};
const mapFills = (f: number, t: string): Record<string, Fill> => {
	const fl: Record<string, Fill> = {};
	if (t === 'hook' || t === 'historia') fl.URY = {color: BEIGE, flag: 'uy', lift: 1};
	if (t === 'historia') { fl.FRA = {color: BEIGE, flag: 'fr', lift: f < at('x2', 0.05) ? 1 : 0}; fl.NLD = {color: BEIGE, flag: 'nl', lift: f >= at('x2', 0.05) && f < at('x2', 0.45) ? 1 : 0}; }
	if (t === 'cons' && f >= LS('c5b') - 10 && f < LS('c5d') - 6) fl.URY = {color: BEIGE, flag: 'uy', lift: 1};
	if (t === 'datos' || t === 'cons') { for (const k of EU_TEAMS) fl[k] = {color: BEIGE, flag: ISO2[k], flagOp: 0.6}; }
	if (t === 'sorteo') { for (const k of ['ENG', 'SCT', 'WLS', 'IRL']) fl[k] = {color: BEIGE, flag: ISO2[k], lift: 1}; }
	if (t === 'cierre') { for (const k of EU_TEAMS) fl[k] = {color: BEIGE, flag: ISO2[k]}; fl.URY = {color: BEIGE, flag: 'uy', lift: 1}; }
	return fl;
};
export const VideoUru: React.FC = () => {
	const f = useCurrentFrame();
	const s = SEGS[segAt(f)];
	const cam = camAt(f);
	const map = (ui: React.ReactNode) => <><Atlas cam={cam} fills={mapFills(f, s.t)} faces={{}} dark={0.15} />{ui}</>;
	let body: React.ReactNode = null;
	if (s.t === 'hook') body = map(<HookScene f={f} s={s} cam={cam} />);
	if (s.t === 'datos') body = map(<DatosScene f={f} s={s} />);
	if (s.t === 'historia') body = map(<HistUI f={f} s={s} cam={cam} />);
	if (s.t === 'sorteo') body = map(<SorteoUI f={f} s={s} cam={cam} />);
	if (s.t === 'grupo') body = <GrupoScene f={f} s={s} />;
	if (s.t === 'octavos') body = <OctScene f={f} s={s} />;
	if (s.t === 'cuartos') body = <CuaScene f={f} s={s} />;
	if (s.t === 'semi') body = <SemiScene f={f} s={s} />;
	if (s.t === 'final') body = <FinalScene f={f} s={s} />;
	if (s.t === 'cons') body = map(<ConsUI f={f} s={s} cam={cam} />);
	if (s.t === 'cierre') body = map(<CierreUI f={f} s={s} />);
	return (
		<AbsoluteFill style={{background: '#0A1430'}}>
			<Fonts />
			{body}
			{SEGS.slice(1).map((q) => <Wipe key={q.t} u={f - q.st} />)}
			{s.t === 'hook' && <Wipe u={f - (LS('h3') - 6)} />}
			{s.t === 'datos' && <><Wipe u={f - (LS('d4') - 6)} /><Wipe u={f - (LS('d6') - 6)} /></>}
			{s.t === 'historia' && <><Wipe u={f - (LS('x3') - 6)} /><Wipe u={f - (LS('x5') - 6)} /></>}
			{s.t === 'cons' && <><Wipe u={f - (LS('c5b') - 10)} /><Wipe u={f - (LS('c5d') - 6)} /><Wipe u={f - (LS('c6') - 6)} /></>}
			{s.t === 'grupo' && <Wipe u={f - (LS('g7') - 6)} />}
			{s.t === 'octavos' && <Wipe u={f - (LS('o7') - 6)} />}
			{s.t === 'final' && <Wipe u={f - (LE('f10') + 20)} />}
		</AbsoluteFill>
	);
};

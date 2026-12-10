// ¿Qué pasaría si México hubiese ganado el Mundial 2026?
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
const cl = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const hsh = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

type K = 'MEX' | 'ENG' | 'NOR' | 'ARG' | 'ESP' | 'USA' | 'CAN' | 'BRA' | 'ECU';
const TEAMS: Record<K, {n: string; c: [string, string]}> = {
	MEX: {n: 'MÉXICO', c: ['#0E7A3E', '#FFFFFF']},
	ENG: {n: 'INGLATERRA', c: ['#FFFFFF', '#CE1124']},
	NOR: {n: 'NORUEGA', c: ['#BA0C2F', '#00205B']},
	ARG: {n: 'ARGENTINA', c: ['#75AADB', '#FFFFFF']},
	ESP: {n: 'ESPAÑA', c: ['#C60B1E', '#FFC400']},
	USA: {n: 'ESTADOS UNIDOS', c: ['#1F3A93', '#FFFFFF']},
	CAN: {n: 'CANADÁ', c: ['#D52B1E', '#FFFFFF']},
	BRA: {n: 'BRASIL', c: ['#FEDD00', '#009C3B']},
	ECU: {n: 'ECUADOR', c: ['#FFD100', '#034EA2']},
};
const FL: Record<string, string> = {MEX: 'mx', ENG: 'gb-eng', NOR: 'no', ARG: 'ar', ESP: 'es', USA: 'us', CAN: 'ca', BRA: 'br', ECU: 'ec'};
const GREEN = '#0E7A3E', RED = '#E2453C';

// ------------------------------------------------------------------ timeline
type Who = 'N' | 'R' | K;
type Line = {id: string; who: Who; text: string; at: number; dur: number};
type Seg = {t: string; st: number; len: number; lines: Line[]};
const SCR = SCRIPT as unknown as [string, [string, Who, string][]][];
const PRE: Record<string, number> = {hook: 0.6, real: 0.6, rewind: 0.4, m1: 0.8, m2: 0.6, m3: 0.6, m4: 0.6, cons: 0.6, cierre: 0.6};
const GAP: Record<string, number> = {
	h1: 0.9, h2: 0.6, h3: 0.7, h4: 0.4, h5: 0.6, h6: 0.6,
	r1: 0.4, r2: 0.8, r3: 0.4, r4: 0.3, r5: 0.4, r6: 0.4, r7: 1.0, r8: 0.2, r9: 0.4, r10: 1.2,
	w1: 2.6,
	m1a: 0.4, m1b: 0.2, m1c: 0.6, m1d: 0.4, m1d2: 2.6, m1e: 0.3, m1f: 2.8, m1g: 2.8, m1h: 0.2, m1h2: 2.8, m1i: 3.4, m1j: 0.3, m1k: 0.2, m1l: 0.3, m1m: 0.3, m1n: 0.6,
	n1: 0.3, n2: 0.3, n2b: 3.4, n3: 2.8, n4: 0.4, n4b: 5.0, n5: 10.6, n6: 8.0, n7: 0.6, n8: 0.2,
	s1: 0.3, s2: 0.3, s3: 0.2, s4: 4.6, s5: 2.8, s6: 0.3, s6b: 3.4, s7: 0.4, s8: 0.2,
	f1: 0.3, f2: 0.2, f3: 1.6, f4: 0.4, f4b: 0.8, f4c: 3.0, f5: 0.3, f5b: 3.6, f6: 0.4, f7: 0.4, f8: 1.2,
	c1: 0.4, c2: 0.3, c3: 0.2, c3b: 0.3, c4: 0.5, c5: 0.2, c6: 1.4, c7: 0.2, c8: 0.2, c9: 0.6, c10: 0.3, c10b: 0.6, c11: 0.2, c12: 0.5, c13: 1.2,
	z1: 0.5,
};
const TAIL: Record<string, number> = {hook: 1.6, real: 0.8, rewind: 0.6, m1: 1.4, m2: 1.8, m3: 1.8, m4: 1.4, cons: 1.6, cierre: 5.5};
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
	if (w) { const q = w.filter((x) => nrm(x[0]).includes(word)); if (q[nth]) return LS(id) + F(end ? q[nth][2] : q[nth][1]); }
	return at(id, frac);
};
const pin = (f: number, a: number, d = 12) => backOut((f - a) / d);
const pout = (f: number, b: number, d = 12) => 1 - easeInOut((f - b) / d);

// ------------------------------------------------------------------ matches
type Clock = [number, number][];
type MatchDef = {seg: string; h: K; a: K; st0: number; S: SimOut; clock: Clock; resets: number[]; end: number; events: SimEvent[]};
export const SIMKEYS: Record<string, {key: string; used: number[]}> = {};
const mkMatch = (seg: string, h: K, a: K, st0: number, seed: number, start: Team, evs: SimEvent[], resets: {t: number; team: Team; mode?: 'kick' | 'attack'}[], clock: Clock, end: number, until?: number): MatchDef => {
	const frames = (until ?? segEnd(seg)) - st0 + 4;
	const events = evs.map((e) => ({...e, t: e.t - st0}));
	const spec = {frames, seed, start, events, resets: resets.map((r) => ({...r, t: r.t - st0})), endAt: end - st0};
	const key = JSON.stringify(spec);
	const c = (SC as unknown as Record<string, {key: string; used: number[]}>)[seg];
	const S = simulateSync(spec, c && c.key === key ? c.used : undefined);
	SIMKEYS[seg] = {key, used: S.used ?? []};
	return {seg, h, a, st0, S, clock, resets: resets.map((r) => r.t), end, events};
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
	return m > 120 ? `120+${m - 120}'` : m > 90 && M.seg !== 'm4' && M.seg !== 'm2' ? `90+${m - 90}'` : `${m}'`;
};
const goalFrames = (M: MatchDef) => M.S.goals.map((g) => ({f: M.st0 + g.t, team: g.team}));
const scoreAt = (M: MatchDef, f: number): [number, number] => { let h = 0, a = 0; for (const g of goalFrames(M)) if (g.f + 6 <= f) { if (g.team === 'h') h++; else a++; } return [h, a]; };
const sh = (id: string, w: string, fr: number, nth = 0) => atw(id, w, fr, false, nth);

let M1: MatchDef, M2: MatchDef, M3: MatchDef, M4: MatchDef;
{
	const K0 = LS('m1d') - F(0.3);
	const g1 = sh('m1e', 'gol', 0.05), g2 = sh('m1g', 'gol', 0.05), g3 = sh('m1h', 'golazo', 0.05), g4 = sh('m1i', 'empata', 0.05), g5 = sh('m1j', 'gol', 0.6);
	const r1 = LE('m1f') + F(0.3), r2 = LE('m1g') + F(0.4), r3 = LE('m1h2') + F(0.4), r4 = LE('m1i') + F(0.4);
	const end = LS('m1k') - F(0.2);
	M1 = mkMatch('m1', 'MEX', 'ENG', K0, 101, 'h', [
		{t: g1, team: 'a', kind: 'shot', out: 'goal', side: 1}, {t: g2, team: 'h', kind: 'shot', out: 'goal', side: -1},
		{t: g3, team: 'h', kind: 'shot', out: 'goal', side: 1}, {t: g4, team: 'a', kind: 'header', out: 'goal', side: -1},
		{t: g5, team: 'h', kind: 'header', out: 'goal', side: 1},
	], [{t: r1, team: 'h', mode: 'attack'}, {t: r2, team: 'h', mode: 'attack'}, {t: r3, team: 'a', mode: 'attack'}, {t: r4, team: 'h', mode: 'attack'}],
	[[K0, 0], [g1, 22.5], [r1 - 1, 24], [r1, 37], [g2, 37.6], [r2 - 1, 38.5], [r2, 60], [g3, 60.6], [r3 - 1, 61.5], [r3, 76], [g4, 76.6], [r4 - 1, 77.5], [r4, 86], [g5, 88.6], [end, 94.5]], end);
}
{
	const K0 = LE('n2') + F(0.2);
	const g1 = sh('n3', 'gol', 0.05), g2 = sh('n4', 'empata', 0.05);
	const r1 = LS('n3') + F(vd('n3') + 0.5);
	const end = LS('n5') - F(0.3);
	M2 = mkMatch('m2', 'MEX', 'NOR', K0, 202, 'a', [
		{t: g1, team: 'a', kind: 'shot', out: 'goal', side: -1}, {t: g2, team: 'h', kind: 'header', out: 'goal', side: 1},
	], [{t: r1, team: 'h', mode: 'attack'}], [[K0, 0], [g1, 33], [r1 - 1, 34], [r1, 69], [g2, 69.6], [LS('n4b'), 90], [end, 120]], end, LS('n5') + 20);
}
{
	const K0 = LE('s4') - F(0.6);
	const g1 = sh('s5', 'gol', 0.05), g2 = sh('s6', 'empata', 0.05), g3 = sh('s7', 'gol', 0.62);
	const r1 = LE('s5') + F(0.4), r2 = LE('s6b') + F(0.4);
	const end = LS('s8') - F(0.2);
	M3 = mkMatch('m3', 'MEX', 'ARG', K0, 303, 'a', [
		{t: g1, team: 'a', kind: 'shot', out: 'goal', side: 1}, {t: g2, team: 'h', kind: 'shot', out: 'goal', side: -1}, {t: g3, team: 'h', kind: 'shot', out: 'goal', side: 1},
	], [{t: r1, team: 'h', mode: 'attack'}, {t: r2, team: 'h', mode: 'attack'}], [[K0, 0], [g1, 18.5], [r1 - 1, 19.5], [r1, 55], [g2, 55.6], [r2 - 1, 56.5], [r2, 89], [g3, 91.6], [end, 93.5]], end);
}
{
	const K0 = LE('f3') + F(0.1);
	const post = atw('f4b', 'palo', 0.3), sv = atw('f4c', 'saca', 0.7);
	const et = LE('f5b') + F(0.3);
	const g1 = sh('f6', 'gol', 0.45);
	const end = sh('f7', 'acabo', 0.1);
	M4 = mkMatch('m4', 'MEX', 'ESP', K0, 404, 'a', [
		{t: post, team: 'a', kind: 'shot', out: 'post', side: 1}, {t: sv, team: 'h', kind: 'header', out: 'save', side: -1},
		{t: g1, team: 'h', kind: 'shot', out: 'goal', side: 1},
	], [{t: et, team: 'h', mode: 'attack'}], [[K0, 0], [post, 52], [sv, 79], [LS('f5'), 89.5], [et - 1, 90], [et, 113], [g1, 115.6], [end, 120]], end, LE('f7') + 30);
}
const MATCHES = [M1, M2, M3, M4];
export {MATCHES};

// penalties (Norway first): o = scored
const PEN: {f: number; t: 'MEX' | 'NOR'; ok: boolean; save?: boolean}[] = [];
{
	const t4 = LS('n6') - F(0.35), t9 = atw('n7', 'gol', 0.6) - 24;
	const iv = (t9 - t4) / 5;
	const res: [boolean, boolean?][] = [[true], [true], [true], [true], [false, true], [true], [true], [false], [false, false], [true]];
	for (let i = 0; i < 10; i++) PEN.push({f: Math.round(t4 + (i - 4) * iv), t: i % 2 === 0 ? 'NOR' : 'MEX', ok: res[i][0], save: res[i][1]});
}

// ------------------------------------------------------------------ audio
export const mexCues = () => {
	const sfx: [number, string, number][] = [];
	for (const s of SEGS) {
		for (const l of s.lines) sfx.push([s.st + F(l.at), 'VO:' + l.id, 1]);
		if (s.st > 0) sfx.push([s.st - 8, 'sfx3/whhigh', 0.35]);
	}
	const hk = segOf('hook');
	for (let t = hk.st; t < LS('h3'); t += F(21)) sfx.push([t, 'LG:crowd_loop', 0.3]);
	sfx.push([hookGoal(), 'LG:net', 0.6]); sfx.push([hookGoal() + 2, 'LG:goal_roar', 0.45]);
	sfx.push([LS('h3') - 4, 'sfx3/deathbell', 0.4]);
	sfx.push([LS('h4') - 6, 'sfx3/glitch', 0.45]);
	sfx.push([LS('h5') + 10, 'sfx3/riser', 0.35]);
	sfx.push([LS('h6') - 4, 'sfx3/impact', 0.55]);
	sfx.push([LS('h6') + 6, 'sfx3/trumpet', 0.4]);
	for (const [id, fr] of [['r2', 0.05], ['r2', 0.25], ['r2', 0.45], ['r4', 0.1], ['r6', 0.3]] as [string, number][]) sfx.push([at(id, fr), 'sfx3/uipop', 0.4]);
	sfx.push([at('r6', 0.62), 'sfx3/deephit', 0.5]);
	for (let i = 0; i < 9; i++) sfx.push([LS('r7') + F(vd('r7') * (0.12 + i * 0.095)), i === 7 ? 'sfx3/mpop' : 'sfx3/wrong', 0.25]);
	sfx.push([LS('r10') + 6, 'sfx3/subdrop', 0.5]);
	sfx.push([LS('w1') + F(vd('w1') * 0.5), 'sfx3/glitch', 0.5]);
	sfx.push([LS('w1') + F(vd('w1') * 0.55), 'sfx3/riser', 0.35]);
	for (const M of MATCHES) {
		const s = segOf(M.seg);
		const stop = M.seg === 'm2' ? LS('n5') : s.st + s.len;
		for (let t = s.st; t < stop; t += F(21)) sfx.push([t, 'LG:crowd_loop', 0.33]);
		sfx.push([M.st0 - 6, 'LG:whistle_short', 0.55]);
		let last = -99;
		for (const t of M.S.touches) { const f = M.st0 + t; if (f - last < 9 || f >= M.end) continue; last = f; sfx.push([f - 1, 'LG:kick', 0.28]); }
		for (const t of M.S.post) { sfx.push([M.st0 + t, 'LG:post_hit', 0.7]); sfx.push([M.st0 + t + 3, 'LG:near_miss', 0.55]); }
		for (const t of M.S.saves) sfx.push([M.st0 + t + 2, 'LG:save_crowd', 0.55]);
		for (const g of goalFrames(M)) { sfx.push([g.f, 'LG:net', 0.6]); sfx.push([g.f + 2, 'LG:goal_roar', 0.55]); }
		for (const r of M.resets) sfx.push([r - 8, 'sfx3/whhigh', 0.3]);
		sfx.push([M.end, 'LG:whistle_end', 0.6]);
	}
	// penalties
	for (let t = LS('n5'); t < segEnd('m2'); t += F(21)) sfx.push([t, 'LG:crowd_loop', 0.3]);
	for (const p of PEN) { sfx.push([p.f, 'LG:kick', 0.5]); sfx.push([p.f + 16, p.ok ? 'LG:net' : p.save ? 'LG:save_crowd' : 'LG:near_miss', 0.6]); if (p.ok) sfx.push([p.f + 18, 'LG:goal_roar', 0.35]); }
	sfx.push([LS('m1a') + 10, 'sfx3/uipop', 0.4]);
	for (const id of ['m1a', 'n1', 's1', 'f1']) sfx.push([LS(id) - 4, 'sfx3/swish', 0.4]);
	// trophy / fiesta
	sfx.push([LE('f7') - 10, 'sfx3/trumpet', 0.5]);
	sfx.push([LE('f7'), 'LG:goal_roar', 0.5]);
	for (let i = 0; i < 9; i++) sfx.push([LS('c2') + F(vd('c2') * 0.3) + i * 8, 'sfx3/mpop', 0.25]);
	sfx.push([LS('c2') + F(vd('c2') * 0.15), 'sfx3/impact', 0.45]);
	for (let i = 0; i < 14; i++) sfx.push([LS('c5') + F(0.4) + i * F(0.75), 'sfx3/boomimp', 0.2]);
	sfx.push([LS('c10') + 10, 'sfx3/riser', 0.3]);
	sfx.push([LS('c13') + F(vd('c13') * 0.6), 'sfx3/crack', 0.55]);
	sfx.push([LS('z2') + F(vd('z2') * 0.6), 'sfx3/uipop', 0.45]);
	const music: [number, string][] = [[0, 'm_tense'], [segOf('real').st, 'Carefree'], [segOf('rewind').st, 'NONE'], [segOf('cons').st, 'Hyperfun'], [LS('c5'), 'm_triumph'], [LS('c7'), 'Run_Amok'], [segOf('cierre').st, 'm_happy']];
	return {total: TOTAL, sfx, music};
};

// ------------------------------------------------------------------ shared UI
const Wipe: React.FC<{u: number}> = ({u}) => {
	if (u < -14 || u > 14) return null;
	const k = (u + 14) / 28;
	const cols = [GREEN, '#FFFFFF', RED, GREEN];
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
	return <div style={{position: 'absolute', left: 960, top, transform: `translate(-50%,-50%) scale(${p})`, maxWidth: 1400, padding: '12px 30px', background: 'rgba(10,26,61,0.92)', border: `5px solid ${INK}`, borderRadius: 18, boxShadow: '0 7px 0 rgba(0,0,0,0.35)', fontFamily: LILITA, fontSize: 40, color: '#fff', textAlign: 'center', lineHeight: 1.15}}>{l.text}</div>;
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
	const [gh, ga] = scoreAt(M, f);
	const lastG = goalFrames(M).filter((g) => g.f <= f).pop();
	const cel = lastG ? f - lastG.f : 999;
	const h = TEAMS[M.h], a = TEAMS[M.a];
	return (
		<>
			<SimPitch S={M.S} t={t} f={f} home={h.c} away={a.c} fh={FL[M.h]} fa={FL[M.a]} zoom={M.S.zoom[k]} flash={cel < 200 ? 1 : 0} cam={cam} />
			{lastG && <GolText u={cel - 3} col={lastG.team === 'h' ? '#3FD47A' : M.a === 'ENG' ? '#fff' : TEAMS[M.a].c[0]} />}
			{lastG && <Confetti u={cel - 3} x={960} y={360} n={70} seed={lastG.f % 97} />}
			<ScoreBug h={M.h} a={M.a} gh={gh} ga={ga} min={minLabel(M, f)} p={easeOut((f - segOf(M.seg).st) / 20)} />
			{M.resets.map((r) => <MinCard key={r} u={f - r} text={M.seg === 'm4' ? 'PRÓRROGA' : `MINUTO ${Math.floor(minuteAt(M, r + 2)) + 1}'`} />)}
			{M.resets.map((r) => <Wipe key={'w' + r} u={f - r} />)}
		</>
	);
};

// the road to the final
const ROAD: [K, string, string, string][] = [['ENG', 'OCTAVOS', 'CIUDAD DE MÉXICO', '3-2'], ['NOR', 'CUARTOS', 'MIAMI', '1-1 (p)'], ['ARG', 'SEMIFINAL', 'ATLANTA', '2-1'], ['ESP', 'FINAL', 'NUEVA JERSEY', '1-0']];
const Road: React.FC<{f: number; stage: number; a: number; b: number}> = ({f, stage, a, b}) => {
	if (f < a - 10 || f > b + 20) return null;
	const p = backOut((f - a + 10) / 14) * pout(f, b, 14);
	return (
		<div style={{position: 'absolute', left: 960, top: 250, transform: `translate(-50%,-50%) scale(${p})`, display: 'flex', alignItems: 'center', gap: 14, padding: '18px 26px', background: 'rgba(10,26,61,0.92)', border: `6px solid ${INK}`, borderRadius: 28, boxShadow: '0 10px 0 rgba(0,0,0,0.4)'}}>
			{ROAD.map(([k, ph, city, sc], i) => {
				const done = i < stage, cur = i === stage;
				return (
					<React.Fragment key={k}>
						{i > 0 && <div style={{width: 40, height: 8, borderRadius: 4, background: i <= stage ? '#3FD47A' : '#556'}} />}
						<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: '10px 16px', borderRadius: 18, background: cur ? YEL : done ? '#2F7D4F' : '#2A3550', border: `5px solid ${INK}`, transform: `scale(${cur ? 1.08 + 0.03 * Math.sin(f / 7) : 1})`, opacity: i > stage ? 0.6 : 1}}>
							<span style={{fontFamily: LILITA, fontSize: 26, color: cur ? INK : '#fff'}}>{ph}</span>
							<BallI k={k} d={80} mood={done ? 'sad' : 'cool'} blink={blinkAt(f, i)} />
							<span style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 16, color: cur ? INK : '#DDE'}}>{city}</span>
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
			{bar(TEAMS[h].n, v[0], GREEN, 0)}
			{bar('EMPATE', v[1], '#B9B2A2', 10)}
			{bar(TEAMS[a].n, v[2], a === 'ENG' ? '#CE1124' : TEAMS[a].c[0], 20)}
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
	<div style={{position: 'absolute', left: 1700, top: 1030}}><Chip p={1} bg="#6A2BD9" col="#fff" size={26} rot={Math.sin(f / 40) * 1.5}>⟲ LÍNEA ALTERNATIVA</Chip></div>
);

// ------------------------------------------------------------------ HOOK
const hookGoal = () => atw('h2', 'gol', 0.05);
const HookScene: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const out: React.ReactNode[] = [];
	const u = f - s.st;
	const gEng = M1.S.goals[3]?.t ?? 0;
	if (f < LS('h3') - 6) {
		// the real night: England's third goal (we borrow the 2-2 header from the match engine)
		const t = f < LS('h2') - F(2.2) ? 200 + u * 0.9 : gEng + (f - hookGoal());
		const g = f - hookGoal();
		out.push(<SimPitch key="p" S={M1.S} t={t} f={f} home={TEAMS.MEX.c} away={TEAMS.ENG.c} fh="mx" fa="gb-eng" zoom={f < LS('h2') - F(2.2) ? 1.05 : 1.3} flash={g > 0 ? 1 : 0} />);
		out.push(<ScoreBug key="sb" h="MEX" a="ENG" gh={2} ga={g > 4 ? 3 : 2} min={f < LS('h2') - F(2.2) ? `${Math.min(80, 60 + Math.floor(u / 30))}'` : "87'"} />);
		if (g > 4) out.push(<GolText key="gt" u={g - 4} col="#fff" text="2-3" />);
		const chips: [string, number][] = [['📅 5 DE JULIO DE 2026', 0.05], ['🏟️ ESTADIO AZTECA', 0.3], ['🏆 OCTAVOS DE FINAL', 0.62]];
		chips.forEach(([t2, fr], i) => out.push(<div key={'c' + i} style={{position: 'absolute', left: 960, top: 300 + i * 110}}><Chip p={pin(f, at('h1', fr)) * pout(f, LE('h1') + 10)} bg={i === 2 ? RED : '#0A1A3D'} col="#fff" size={56}>{t2}</Chip></div>));
		out.push(<div key="tv" style={{position: 'absolute', left: 1640, top: 60}}><Chip p={1} bg={RED} col="#fff" size={30}>● LO QUE PASÓ</Chip></div>);
	} else if (f < LS('h4') - 6) {
		const k = f - LS('h3');
		out.push(<AbsoluteFill key="bg" style={{background: 'radial-gradient(circle at 50% 50%, #34405A, #0B0F1A 75%)'}} />);
		for (let i = 0; i < 60; i++) { const x = hsh(i) * 1920, sp = 18 + hsh(i * 3) * 14; const y = ((k * sp + hsh(i * 7) * 1200) % 1300) - 100; out.push(<div key={'r' + i} style={{position: 'absolute', left: x, top: y, width: 3, height: 40, background: '#9FB3D9', opacity: 0.35, transform: 'rotate(12deg)'}} />); }
		out.push(<div key="b" style={{position: 'absolute', left: 960, top: 560, transform: `translate(-50%,-50%) scale(${pin(f, LS('h3') - 6, 14)})`}}><BallI k="MEX" d={420} mood="sad" talk={talkOf(f, 'MEX')} look={[0, 0.3]} blink={blinkAt(f, 2)} /></div>);
		out.push(<div key="st" style={{position: 'absolute', left: 960, top: 230, transform: 'translate(-50%,-50%)'}}><Stamp text="ELIMINADO EN OCTAVOS" col={RED} p={pin(f, LS('h3') + 10)} size={70} /></div>);
		out.push(<Bubble key="bb" x={1180} y={380} text={textOf('h3')} u={f - LS('h3')} dur={vd('h3')} side="r" size={46} />);
	} else if (f < LS('h6') - 6) {
		const k = f - LS('h4');
		out.push(<AbsoluteFill key="bg" style={{background: 'radial-gradient(ellipse at 50% 55%, #1C6B45, #06140D 75%)'}} />);
		out.push(<div key="tr" style={{position: 'absolute', left: 960, top: 520, transform: `translate(-50%,-50%) scale(${pin(f, LS('h4'), 16) * 2.6}) rotate(${Math.sin(k / 30) * 3}deg)`, filter: 'drop-shadow(0 0 50px #FFD23F)'}}><Trophy d={150} /></div>);
		out.push(<Title key="q" text={<>¿Y SI <span style={{color: '#3FD47A'}}>MÉXICO</span><br />HUBIERA GANADO?</>} size={110} p={pin(f, LS('h4') + F(0.4), 14)} style={{top: 40}} />);
		if (f >= LS('h5') - 6) {
			const k5 = f - LS('h5');
			out.push(<AbsoluteFill key="dim" style={{background: 'rgba(4,10,8,0.7)', opacity: clamp01(k5 / 10)}} />);
			ROAD.forEach(([kk], i) => {
				const pr = [55, 57, 35, 35][i];
				out.push(
					<div key={kk} style={{position: 'absolute', left: 330 + i * 420, top: 430, transform: `translate(-50%,-50%) scale(${pin(f, LS('h5') + 6 + i * 10)})`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '14px 26px', background: CREAM, border: `6px solid ${INK}`, borderRadius: 22}}>
						<BallI k={kk} d={110} mood="cool" blink={blinkAt(f, i)} />
						<span style={{fontFamily: LILITA, fontSize: 30, color: INK}}>{ROAD[i][1]}</span>
						<span style={{fontFamily: LILITA, fontSize: 56, color: GREEN}}>{pr}%</span>
					</div>,
				);
				if (i < 3) out.push(<BigText key={'x' + i} t="×" x={540 + i * 420} y={430} s={80} p={pin(f, LS('h5') + 12 + i * 10)} />);
			});
			out.push(<BigText key="pct" t={<>= <span style={{color: YEL}}>3,7%</span></>} x={960} y={760} s={170} p={pin(f, LS('h5') + F(vd('h5') * 0.45), 14)} />);
		}
	} else {
		const k = f - LS('h6');
		out.push(<AbsoluteFill key="bg" style={{background: 'radial-gradient(ellipse at 50% 55%, #1E8C55, #06140D 72%)'}} />);
		out.push(<Confetti key="cf" u={k} x={960} y={420} n={100} seed={3} />);
		out.push(<div key="b" style={{position: 'absolute', left: 960, top: 620, transform: `translate(-50%,-50%) scale(${pin(f, LS('h6') - 6, 12)})`}}><BallI k="MEX" d={360} mood="happy" talk={talkOf(f, 'MEX')} look={[0, -0.4]} blink={blinkAt(f, 3)} /></div>);
		out.push(<div key="tr" style={{position: 'absolute', left: 960, top: 330 - Math.abs(Math.sin(k / 8)) * 20, transform: `translate(-50%,-50%) scale(${pin(f, LS('h6'), 12)})`}}><Trophy d={150} /></div>);
		out.push(<Title key="t" text={<>¿QUÉ PASARÍA SI <span style={{color: '#3FD47A'}}>MÉXICO</span><br />GANARA EL <span style={{color: YEL}}>MUNDIAL</span>?</>} size={92} p={pin(f, LS('h6') + 8, 14)} style={{top: 830}} />);
	}
	for (const c of [LS('h3') - 6, LS('h4') - 6, LS('h6') - 6]) { const k = f - c; if (k >= 0 && k < 8) out.push(<AbsoluteFill key={'fl' + c} style={{background: '#fff', opacity: 0.7 * (1 - k / 8)}} />); }
	if (f >= LS('h4') - 12 && f < LS('h4') + 6) out.push(<AbsoluteFill key="gl" style={{background: `repeating-linear-gradient(0deg, rgba(255,255,255,0.12) 0 3px, transparent 3px 7px)`, transform: `translateX(${(hsh(f) - 0.5) * 60}px)`}} />);
	return <>{out}</>;
};

// ------------------------------------------------------------------ REAL (map of North America + cards)
const C_ = (k: string): [number, number] => { const b = bboxOf(k); return [b.cx, b.cy]; };
const RealUI: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const out: React.ReactNode[] = [];
	out.push(<div key="tv" style={{position: 'absolute', left: 1640, top: 60}}><Chip p={pin(f, s.st)} bg={RED} col="#fff" size={30}>● LO QUE PASÓ DE VERDAD</Chip></div>);
	// r1: three World Cups at home
	if (f < LS('r2') - 4) {
		['1970', '1986', '2026'].forEach((y, i) => out.push(<div key={y} style={{position: 'absolute', left: 1360 + i * 190, top: 420}}><Chip p={pin(f, at('r1', 0.35) + i * 8) * pout(f, LS('r2') - 14)} bg={i === 2 ? YEL : CREAM} size={60}>{y}</Chip></div>));
		out.push(<div key="t3" style={{position: 'absolute', left: 1550, top: 310}}><Chip p={pin(f, at('r1', 0.3)) * pout(f, LS('r2') - 14)} bg={GREEN} col="#fff" size={44}>MUNDIALES EN CASA</Chip></div>);
	}
	// r2/r3: group stage
	if (f >= LS('r2') - 6 && f < LS('r4') - 4) {
		const po = pout(f, LS('r4') - 16);
		([['ZAF', '2-0', 0.12], ['KOR', '1-0', 0.3], ['CZE', '3-0', 0.47]] as [string, string, number][]).forEach(([k, sc, fr], i) => out.push(<ResultCard key={k} x={1420} y={250 + i * 190} p={pin(f, at('r2', fr)) * po} h="MEX" a={k} sc={sc} tag="FASE DE GRUPOS" s={0.95} />));
		out.push(<div key="pts" style={{position: 'absolute', left: 1420, top: 840}}><Chip p={pin(f, at('r2', 0.62)) * po} bg={YEL} size={52}>9 DE 9 · 0 GOLES EN CONTRA</Chip></div>);
		out.push(<div key="h" style={{position: 'absolute', left: 1420, top: 940}}><Chip p={pin(f, at('r2', 0.85)) * po} bg={RED} col="#fff" size={40}>¡PRIMERA VEZ EN SU HISTORIA!</Chip></div>);
	}
	if (f >= LS('r4') - 6 && f < LS('r6') - 4) {
		const po = pout(f, LS('r6') - 16);
		out.push(<ResultCard key="ecu" x={1420} y={380} p={pin(f, at('r4', 0.08)) * po} h="MEX" a="ECU" sc="2-0" tag="DIECISEISAVOS" s={1.15} />);
		out.push(<div key="h" style={{position: 'absolute', left: 1420, top: 600}}><Chip p={pin(f, at('r4', 0.55)) * po} bg={GREEN} col="#fff" size={40}>1ª VICTORIA EN ELIMINATORIA DESDE 1986</Chip></div>);
	}
	if (f >= LS('r6') - 6 && f < LS('r7') - 4) {
		const po = pout(f, LS('r7') - 16);
		out.push(<ResultCard key="eng" x={1420} y={400} p={pin(f, at('r6', 0.3)) * po} h="MEX" a="ENG" sc="2-3" tag="OCTAVOS DE FINAL" s={1.2} hl />);
		out.push(<div key="st" style={{position: 'absolute', left: 1420, top: 600, transform: 'translate(-50%,-50%)'}}><Stamp text="ELIMINADO" col={RED} p={pin(f, at('r6', 0.62)) * po} size={80} /></div>);
	}
	// r7: the round-of-16 curse
	if (f >= LS('r7') - 6 && f < LS('r10') + F(vd('r10')) + 20) {
		const yrs: [string, string][] = [['1994', 'BGR'], ['1998', 'DEU'], ['2002', 'USA'], ['2006', 'ARG'], ['2010', 'ARG'], ['2014', 'NLD'], ['2018', 'BRA'], ['2022', ''], ['2026', 'ENG']];
		const po = 1;
		out.push(<AbsoluteFill key="dim" style={{background: 'rgba(6,12,28,0.55)', opacity: clamp01((f - LS('r7') + 6) / 12)}} />);
		yrs.forEach(([y, k], i) => {
			const t0 = LS('r7') + F(vd('r7') * (0.12 + i * 0.095));
			const p = pin(f, t0) * po;
			const x = 150 + i * 202;
			out.push(
				<div key={y} style={{position: 'absolute', left: x, top: 560, transform: `translate(-50%,-50%) scale(${p})`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, width: 180, padding: '14px 0', background: k ? CREAM : '#C9C2B4', border: `6px solid ${INK}`, borderRadius: 22, boxShadow: '0 8px 0 rgba(0,0,0,0.4)'}}>
					<span style={{fontFamily: LILITA, fontSize: 44, color: INK}}>{y}</span>
					{k ? <BallI k={k} d={110} mood="smug" blink={blinkAt(f, i)} /> : <div style={{width: 110, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: LILITA, fontSize: 30, color: '#6B6255', textAlign: 'center', lineHeight: 1}}>FASE DE<br />GRUPOS</div>}
					<span style={{fontFamily: LILITA, fontSize: 26, color: k ? RED : '#6B6255'}}>{k ? 'OCTAVOS ✖' : 'GRUPOS'}</span>
				</div>,
			);
		});
		out.push(<BigText key="n" t={<><span style={{color: YEL}}>8</span> DE 9</>} x={960} y={280} s={140} p={pin(f, at('r7', 0.3))} />);
		if (f >= LS('r10') - 6) out.push(<Title key="mal" text={<>LA MALDICIÓN DEL<br /><span style={{color: RED}}>QUINTO PARTIDO</span></>} size={110} p={pin(f, LS('r10'), 14)} style={{top: 790}} />);
	}
	out.push(<ReactCam key="rm" f={f} k="MEX" side="l" mood={(id) => (id === 'r9' ? 'angry' : 'happy')} ids={['r3', 'r9']} />);
	out.push(<ReactCam key="re" f={f} k="ECU" side="l" mood="sad" ids={['r5']} />);
	out.push(<ReactCam key="ru" f={f} k="USA" side="r" mood="smug" ids={['r8']} />);
	out.push(<NarrCap key="nc" f={f} ids={['r1', 'r4', 'r6']} top={1000} />);
	return <>{out}</>;
};
const realCam = (f: number): WCam => {
	const [mx, my] = C_('MEX');
	if (f >= LS('r7') - 6) return {x: mx + 60, y: my - 120, z: 1.1};
	return {x: mx + 280, y: my - 40, z: 1.9};
};

// ------------------------------------------------------------------ REWIND
const RewindScene: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const u = f - s.st;
	const gEng = M1.S.goals[3]?.t ?? 900;
	const t = Math.max(0, gEng + 40 - u * 3.2);
	const out: React.ReactNode[] = [];
	out.push(<div key="p" style={{position: 'absolute', inset: 0, filter: `saturate(0.6) hue-rotate(${Math.sin(u / 5) * 12}deg) contrast(1.1)`, transform: `translateX(${(hsh(Math.floor(u / 3)) - 0.5) * 14}px)`}}><SimPitch S={M1.S} t={t} f={f} home={TEAMS.MEX.c} away={TEAMS.ENG.c} fh="mx" fa="gb-eng" zoom={1.2} /></div>);
	out.push(<AbsoluteFill key="sl" style={{background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0 2px, transparent 2px 6px)'}} />);
	const by = ((u * 9) % 1200) - 100;
	out.push(<div key="band" style={{position: 'absolute', left: 0, top: by, width: 1920, height: 60, background: 'rgba(255,255,255,0.12)'}} />);
	out.push(<div key="rw" style={{position: 'absolute', left: 120, top: 90, fontFamily: 'monospace', fontWeight: 900, fontSize: 80, color: '#fff', textShadow: '4px 4px 0 #000', opacity: Math.floor(u / 20) % 2 ? 1 : 0.7}}>◀◀ REBOBINAR</div>);
	const mm = Math.max(0, Math.floor(86 - u * 0.7));
	out.push(<div key="tc" style={{position: 'absolute', right: 120, bottom: 100, fontFamily: 'monospace', fontWeight: 900, fontSize: 64, color: '#fff', textShadow: '4px 4px 0 #000'}}>05-07-2026 · {String(mm).padStart(2, '0')}:{String(59 - (u * 7) % 60).padStart(2, '0')}</div>);
	out.push(<NarrCap key="nc" f={f} ids={['w1']} top={540} />);
	return <>{out}</>;
};

// ------------------------------------------------------------------ MATCH SCENES
const M1Scene: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const M = M1;
	const pre = f < M.st0;
	return (
		<>
			<MatchFrame M={M} f={f} cam={pre ? pitchCam(40 + (f - s.st) * 0.05, 1.1, 34) : undefined} />
			<Venue u={f - s.st} text="ESTADIO AZTECA" />
			<Road f={f} stage={0} a={LS('m1a') - 4} b={at('m1a', 0.45)} />
			<ProbPanel f={f} a0={at('m1a', 0.5)} b0={LE('m1a') + 10} h="MEX" a="ENG" v={[42, 27, 31]} />
			<VsCard f={f} h="MEX" a="ENG" from={LS('m1b')} to={LE('m1c')} />
			<ReactCam f={f} k="MEX" side="l" mood={(id) => (id === 'm1f' ? 'worried' : id === 'm1c' ? 'smug' : 'happy')} ids={['m1c', 'm1f', 'm1k']} />
			<ReactCam f={f} k="ENG" side="r" mood={(id) => (id === 'm1l' ? 'shock' : id === 'm1h2' ? 'worried' : 'smug')} ids={['m1b', 'm1h2', 'm1l']} />
			<NarrCap f={f} ids={['m1m', 'm1n']} top={560} />
			{f >= LS('m1n') - 6 && f < LE('m1n') + 20 && <ResultCard x={600} y={800} p={pin(f, at('m1n', 0.62)) * pout(f, LE('m1n') + 8)} h="MEX" a="ITA" sc="1-4" tag="CUARTOS · MÉXICO 1970" />}
			{f >= LS('m1n') - 6 && f < LE('m1n') + 20 && <ResultCard x={1320} y={800} p={pin(f, at('m1n', 0.8)) * pout(f, LE('m1n') + 8)} h="MEX" a="DEU" sc="0-0 (p)" tag="CUARTOS · MÉXICO 1986" />}
			{f >= M.end && <div style={{position: 'absolute', left: 960, top: 300, transform: 'translate(-50%,-50%)'}}><Stamp text="¡A CUARTOS!" col={GREEN} p={pin(f, M.end)} size={84} rot={-4} /></div>}
			<Relator f={f} />
			<AltBadge f={f} />
		</>
	);
};
const PenView: React.FC<{f: number}> = ({f}) => {
	const out: React.ReactNode[] = [];
	const cur = [...PEN].reverse().find((p) => f >= p.f - 70) ?? PEN[0];
	const u = f - cur.f; // contact at 0
	const kicker = cur.t, keeper = cur.t === 'MEX' ? 'NOR' : 'MEX';
	const ix = PEN.indexOf(cur);
	const side = hsh(ix * 5.3) < 0.5 ? -1 : 1, kSide = cur.ok ? -side : side;
	const fly = clamp01(u / 16);
	// stadium + goal
	out.push(<AbsoluteFill key="sky" style={{background: 'linear-gradient(180deg, #0B1630 0%, #1C2E5A 38%, #2E7D3F 38.2%, #3FA350 100%)'}} />);
	for (let r = 0; r < 4; r++) for (let i = 0; i < 70; i++) out.push(<div key={`cr${r}_${i}`} style={{position: 'absolute', left: i * 28 + (r % 2) * 14, top: 120 + r * 70 + Math.sin(f / 6 + i + r) * 3, width: 18, height: 18, borderRadius: '50%', background: (i + r) % 3 ? (i % 2 ? '#0E7A3E' : '#fff') : '#BA0C2F', opacity: 0.55}} />);
	const GX = 560, GY = 260, GW = 800, GH = 300;
	out.push(<div key="net" style={{position: 'absolute', left: GX, top: GY, width: GW, height: GH, background: 'repeating-linear-gradient(90deg, rgba(255,255,255,0.25) 0 2px, transparent 2px 24px), repeating-linear-gradient(0deg, rgba(255,255,255,0.25) 0 2px, transparent 2px 24px)', transform: `scale(${1 + (cur.ok && u > 16 && u < 40 ? 0.02 * Math.sin((u - 16) / 3) : 0)})`}} />);
	out.push(<div key="post" style={{position: 'absolute', left: GX - 14, top: GY - 14, width: GW + 28, height: GH + 14, border: '14px solid #fff', borderBottom: 'none', boxShadow: `0 0 0 4px ${INK}`}} />);
	// keeper
	const dive = clamp01((u - 2) / 14);
	const kx = 960 + kSide * dive * 300, ky = 470 - Math.sin(dive * Math.PI) * 60;
	out.push(<div key="gk" style={{position: 'absolute', left: kx, top: ky, transform: `translate(-50%,-50%) rotate(${kSide * dive * 70}deg)`}}><BallI k={keeper} d={170} mood={u > 18 ? (cur.ok ? 'sad' : 'happy') : 'worried'} look={[side * 0.5, 0]} blink={blinkAt(f, 4)} /></div>);
	// kicker run-up + ball
	const run = clamp01((u + 40) / 40);
	out.push(<div key="kk" style={{position: 'absolute', left: 860 + run * 80 - (u > 0 ? 0 : 0), top: 900 - run * 60, transform: 'translate(-50%,-50%)'}}><BallI k={kicker} d={300} mood={u > 18 ? (cur.ok ? 'happy' : 'shock') : 'angry'} look={[0, -0.6]} blink={blinkAt(f, 5)} /></div>);
	const tx = cur.ok ? 960 + side * 300 : cur.save ? 960 + side * 260 : 960 + side * 470, ty = cur.ok ? 360 : cur.save ? 420 : 230;
	const bx = lerp(990, tx, fly), by = lerp(800, ty, fly) - Math.sin(fly * Math.PI) * 60, bs = lerp(1, 0.42, fly);
	const rb = cur.save && u > 16 ? clamp01((u - 16) / 20) : 0;
	out.push(<div key="ball" style={{position: 'absolute', left: bx + rb * side * -200, top: by + rb * 300, transform: `translate(-50%,-50%) scale(${bs + rb * 0.4}) rotate(${u * 25}deg)`}}><svg width={70} height={70} viewBox="-12 -12 24 24"><circle r={10} fill="#fff" stroke={INK} strokeWidth={2.5} /><path d="M0 -4 L3.8 -1.2 L2.4 3.2 L-2.4 3.2 L-3.8 -1.2 Z" fill={INK} /></svg></div>);
	// scoreboard
	const done = PEN.filter((p) => f >= p.f + 18);
	const row = (t: 'MEX' | 'NOR') => {
		const ks = PEN.filter((p) => p.t === t);
		return (
			<div style={{display: 'flex', alignItems: 'center', gap: 14}}>
				<BallI k={t} d={60} mood="neutral" />
				<span style={{fontFamily: LILITA, fontSize: 40, color: '#fff', width: 110}}>{t}</span>
				{ks.map((p, i) => { const d = done.includes(p); return <div key={i} style={{width: 44, height: 44, borderRadius: '50%', border: `5px solid ${INK}`, background: !d ? '#55607A' : p.ok ? '#3FD47A' : RED, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: LILITA, fontSize: 26, color: '#fff'}}>{d ? (p.ok ? '✔' : '✖') : ''}</div>; })}
				<span style={{fontFamily: LILITA, fontSize: 54, color: YEL, marginLeft: 10}}>{done.filter((p) => p.t === t && p.ok).length}</span>
			</div>
		);
	};
	out.push(<div key="sb" style={{position: 'absolute', left: 960, top: 70, transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', gap: 8, padding: '12px 26px', background: 'rgba(10,26,61,0.92)', border: `5px solid ${INK}`, borderRadius: 20}}>{row('MEX')}{row('NOR')}</div>);
	if (u > 18 && u < 60) out.push(<GolText key="g" u={u - 18} col={cur.ok ? (cur.t === 'MEX' ? '#3FD47A' : '#fff') : RED} text={cur.ok ? '¡GOL!' : cur.save ? '¡PARADA!' : '¡FUERA!'} size={200} />);
	return <>{out}</>;
};
const M2Scene: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const M = M2;
	const pens = f >= LS('n5') + F(vd('n5') * 0.55);
	const win = PEN[9].f + 18;
	return (
		<>
			{!pens && <MatchFrame M={M} f={f} cam={f < M.st0 ? pitchCam(40 + (f - s.st) * 0.05, 1.1, 34) : undefined} />}
			{!pens && <Venue u={f - s.st} text="MIAMI" />}
			{!pens && <Road f={f} stage={1} a={LS('n1') - 4} b={LE('n1') + 10} />}
			{!pens && f >= LS('n5') - 6 && <div style={{position: 'absolute', left: 960, top: 330, transform: 'translate(-50%,-50%)'}}><Stamp text="1-1 · ¡PENALTIS!" col="#0A1A3D" p={pin(f, LS('n5'))} size={84} rot={-3} /></div>}
			{pens && <PenView f={f} />}
			<Wipe u={f - (LS('n5') + F(vd('n5') * 0.55))} />
			{f >= win && <><Confetti u={f - win} x={960} y={420} n={100} seed={9} /><div style={{position: 'absolute', left: 960, top: 560, transform: 'translate(-50%,-50%)'}}><Stamp text="¡MÉXICO A SEMIFINALES!" col={GREEN} p={pin(f, win + 10)} size={86} rot={-4} /></div></>}
			<ReactCam f={f} k="NOR" side="r" mood={(id) => (id === 'n8' ? 'sad' : 'cool')} ids={['n2', 'n8']} />
			{!pens && <ReactCam f={f} k="MEX" side="l" mood="smug" ids={['n2b']} />}
			<ReactCam f={f} k="MEX" side="l" mood="happy" ids={['n9']} />
			<NarrCap f={f} ids={['n5']} top={540} />
			<Relator f={f} />
			<AltBadge f={f} />
		</>
	);
};
const M3Scene: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const M = M3;
	return (
		<>
			<MatchFrame M={M} f={f} cam={f < M.st0 ? pitchCam(40 + (f - s.st) * 0.05, 1.1, 34) : undefined} />
			<Venue u={f - s.st} text="ATLANTA" />
			<Road f={f} stage={2} a={LS('s1') - 4} b={LE('s1') + 10} />
			{f >= LS('s2') - 6 && f < LE('s2') + 20 && (
				<div style={{position: 'absolute', left: 960, top: 330, transform: `translate(-50%,-50%) scale(${pin(f, LS('s2') - 6) * pout(f, LE('s2') + 6)})`, display: 'flex', gap: 22, padding: '18px 30px', background: CREAM, border: `7px solid ${INK}`, borderRadius: 26, alignItems: 'center'}}>
					<BallI k="MEX" d={110} mood="worried" />
					{([['GANA MÉXICO', 4, GREEN], ['EMPATES', 11, '#8C8471'], ['GANA ARGENTINA', 16, '#4A8FCC']] as [string, number, string][]).map(([l, v, c]) => <div key={l} style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}><span style={{fontFamily: LILITA, fontSize: 90, color: c, lineHeight: 1}}>{v}</span><span style={{fontFamily: LILITA, fontSize: 26, color: INK}}>{l}</span></div>)}
					<BallI k="ARG" d={110} mood="smug" />
				</div>
			)}
			<ProbPanel f={f} a0={LE('s2') + 20} b0={LE('s4')} h="MEX" a="ARG" v={[22, 25, 53]} top={330} />
			<ReactCam f={f} k="ARG" side="r" mood={(id) => (id === 's8' ? 'angry' : id === 's6b' ? 'worried' : 'smug')} ids={['s3', 's6b', 's8']} />
			<ReactCam f={f} k="MEX" side="l" mood={(id) => (id === 's9' ? 'happy' : 'cool')} ids={['s4', 's9']} />
			<NarrCap f={f} ids={['s1']} top={540} />
			{f >= M.end && <div style={{position: 'absolute', left: 960, top: 300, transform: 'translate(-50%,-50%)'}}><Stamp text="¡A LA FINAL!" col={GREEN} p={pin(f, M.end)} size={84} rot={-4} /></div>}
			<Relator f={f} />
			<AltBadge f={f} />
		</>
	);
};
const Fireworks: React.FC<{f: number; from: number; n?: number}> = ({f, from, n = 14}) => {
	const out: React.ReactNode[] = [];
	for (let i = 0; i < n; i++) {
		const t0 = from + i * F(0.75) + Math.floor(hsh(i) * 20);
		const u = f - t0;
		if (u < 0 || u > 60) continue;
		const x = 200 + hsh(i * 3.3) * 1520, y = 140 + hsh(i * 5.1) * 320;
		const col = ['#3FD47A', '#fff', RED, YEL][i % 4];
		const r = easeOut(u / 30) * 150;
		for (let j = 0; j < 16; j++) { const a = (j / 16) * Math.PI * 2; out.push(<div key={`${i}_${j}`} style={{position: 'absolute', left: x + Math.cos(a) * r, top: y + Math.sin(a) * r + u * u * 0.03, width: 10, height: 10, borderRadius: '50%', background: col, opacity: 1 - u / 60, boxShadow: `0 0 14px ${col}`}} />); }
	}
	return <>{out}</>;
};
const M4Scene: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const M = M4;
	const cel = LE('f7') + 10;
	if (f >= cel) {
		const u = f - cel;
		return (
			<>
				<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, #1E8C55, #04100A 75%)'}} />
				<Fireworks f={f} from={cel} n={20} />
				<Confetti u={u % 170} x={960} y={360} n={110} seed={12} />
				<div style={{position: 'absolute', left: 960, top: 640, transform: `translate(-50%,-50%) scale(${pin(f, cel)})`}}><BallI k="MEX" d={420} mood="happy" talk={talkOf(f, 'MEX')} look={[0, -0.5]} blink={blinkAt(f, 7)} /></div>
				<div style={{position: 'absolute', left: 960, top: 300 - Math.abs(Math.sin(u / 9)) * 30, transform: `translate(-50%,-50%) scale(${pin(f, cel + 6) * 1.3})`, filter: 'drop-shadow(0 0 40px #FFD23F)'}}><Trophy d={180} /></div>
				<Title text={<><span style={{color: '#3FD47A'}}>MÉXICO</span>, CAMPEÓN DEL MUNDO</>} size={96} p={pin(f, cel + 12, 14)} style={{top: 900}} />
				<ReactCam f={f} k="ESP" side="r" mood="sad" ids={['f9']} y={760} d={220} />
				<AltBadge f={f} />
			</>
		);
	}
	return (
		<>
			<MatchFrame M={M} f={f} cam={f < M.st0 ? pitchCam(40 + (f - s.st) * 0.05, 1.1, 34) : undefined} />
			<Venue u={f - s.st} text="NUEVA JERSEY · LA FINAL" />
			<Road f={f} stage={3} a={LS('f1') - 4} b={LE('f1') + 10} />
			<VsCard f={f} h="MEX" a="ESP" from={LS('f2')} to={LE('f3')} />
			<ReactCam f={f} k="ESP" side="r" mood="smug" ids={['f2']} />
			<ReactCam f={f} k="MEX" side="l" mood={(id) => (id === 'f5b' ? 'worried' : 'cool')} ids={['f3', 'f5b']} />
			<NarrCap f={f} ids={['f1', 'f4']} top={560} />
			{f >= M.end && <><Confetti u={f - M.end} x={960} y={360} n={100} seed={14} /><div style={{position: 'absolute', left: 960, top: 360, transform: 'translate(-50%,-50%)'}}><Stamp text="¡CAMPEÓN DEL MUNDO!" col={GREEN} p={pin(f, M.end + 6)} size={96} rot={-4} /></div></>}
			<Relator f={f} />
			<AltBadge f={f} />
		</>
	);
};

// ------------------------------------------------------------------ CONSECUENCIAS
const CHAMPS: [string, number][] = [['BRA', 5], ['DEU', 4], ['ITA', 4], ['ARG', 3], ['URY', 2], ['FRA', 2], ['ESP', 1], ['ENG', 1]];
const consPart = (f: number) => (f < LS('c5') - 10 ? 'map' : f < LS('c7') - 10 ? 'fiesta' : f < LS('c10') - 10 ? 'usa' : f < LS('c11') - 10 ? 'elo' : f < LS('c13') - 10 ? 'y2030' : 'curse');
const consCam = (f: number): WCam => {
	const p = consPart(f);
	if (p === 'usa') { const [x, y] = C_('USA'); return {x: x - 60, y: y + 60, z: 1.7}; }
	if (p === 'y2030') { const [x, y] = C_('ESP'); return {x: x - 220, y: y + 70, z: 3.0}; }
	return {x: 1480, y: 820, z: 0.88 + 0.04 * clamp01((f - segOf('cons').st) / 600)};
};
const ConsMapUI: React.FC<{f: number; cam: WCam}> = ({f, cam}) => {
	const out: React.ReactNode[] = [];
	const p = consPart(f);
	if (p === 'map') {
		CHAMPS.forEach(([k, n], i) => { const [x, y] = toScreen(cam, ...C_(k)); out.push(<div key={k} style={{position: 'absolute', left: x, top: y}}><Chip p={pin(f, LS('c1') + 10 + i * 7)} bg={CREAM} size={30}>{'★'.repeat(n)}</Chip></div>); });
		const [mx, my] = toScreen(cam, ...C_('MEX'));
		const t9 = LS('c2') + F(vd('c2') * 0.15);
		out.push(<div key="mx" style={{position: 'absolute', left: mx, top: my - 70}}><Chip p={pin(f, t9) * 1.5} bg={YEL} size={34}>★ Nº 9</Chip></div>);
		out.push(<BigText key="n9" t={<>EL <span style={{color: YEL}}>9º</span> CAMPEÓN</>} x={960} y={120} s={96} p={pin(f, t9, 14) * pout(f, LS('c3') - 10)} />);
		if (f >= LS('c3') - 6) {
			const rows: [string, string, number][] = [['EUROPA', '#3B6FD8', 12], ['SUDAMÉRICA', '#E8B500', 10], ['CONCACAF', GREEN, 1]];
			out.push(
				<div key="conf" style={{position: 'absolute', left: 960, top: 150, transform: `translate(-50%,-50%) scale(${pin(f, LS('c3'))})`, display: 'flex', gap: 20}}>
					{rows.map(([n, c, v], i) => <div key={n} style={{padding: '10px 26px', background: c, border: `6px solid ${INK}`, borderRadius: 20, fontFamily: LILITA, fontSize: 44, color: '#fff', textShadow: `0 4px 0 ${INK}`, whiteSpace: 'nowrap', transform: `scale(${i === 2 ? 1.12 + 0.04 * Math.sin(f / 7) : 1})`}}>{n} · {v}</div>)}
				</div>,
			);
			out.push(<div key="cn" style={{position: 'absolute', left: 960, top: 245}}><Chip p={pin(f, LS('c3') + 20)} bg={CREAM} size={26}>MUNDIALES GANADOS POR CONFEDERACIÓN (CON MÉXICO CAMPEÓN EN 2026)</Chip></div>);
		}
		out.push(<ReactCam key="br" f={f} k="BRA" side="r" mood="cool" ids={['c4']} />);
		out.push(<ReactCam key="ar" f={f} k="ARG" side="l" mood="shock" ids={['c3b']} />);
		out.push(<NarrCap key="nc" f={f} ids={['c1', 'c2']} top={1000} />);
	}
	if (p === 'usa') {
		const [ux, uy] = toScreen(cam, ...C_('USA'));
		out.push(<div key="c" style={{position: 'absolute', left: ux, top: uy - 120}}><Chip p={pin(f, at('c7', 0.4)) * 1.3} bg={CREAM} size={40}>🏟️ 78 DE 104 PARTIDOS</Chip></div>);
		out.push(<ReactCam key="u" f={f} k="USA" side="l" mood="angry" ids={['c8']} />);
		out.push(<ReactCam key="c" f={f} k="CAN" side="r" mood="happy" ids={['c9']} />);
		out.push(<NarrCap key="nc" f={f} ids={['c7']} top={1000} />);
	}
	if (p === 'y2030') {
		['ESP', 'PRT', 'MAR'].forEach((k, i) => { const [x, y] = toScreen(cam, ...C_(k)); out.push(<div key={k} style={{position: 'absolute', left: x, top: y + (k === 'PRT' ? -40 : 0)}}><Chip p={pin(f, LS('c11') + F(1.5) + i * 8)} bg={CREAM} size={30}>{k === 'ESP' ? 'ESPAÑA' : k === 'PRT' ? 'PORTUGAL' : 'MARRUECOS'}</Chip></div>); });
		out.push(<Title key="t" text={<>MUNDIAL <span style={{color: YEL}}>2030</span></>} size={100} p={pin(f, LS('c11'), 14)} style={{top: 40}} />);
		out.push(<div key="m" style={{position: 'absolute', left: 300, top: 560 + Math.sin(f / 12) * 10, transform: `translate(-50%,-50%) scale(${pin(f, at('c11', 0.55))})`}}><div style={{position: 'relative'}}><BallI k="MEX" d={260} mood="cool" look={[0.6, 0]} blink={blinkAt(f, 8)} /><div style={{position: 'absolute', left: 80, top: -120}}><Trophy d={90} /></div></div></div>);
		out.push(<div key="vc" style={{position: 'absolute', left: 300, top: 760}}><Chip p={pin(f, at('c11', 0.7))} bg={YEL} size={40}>VIGENTE CAMPEÓN</Chip></div>);
		out.push(<ReactCam key="e" f={f} k="ESP" side="r" mood="smug" ids={['c12']} />);
	}
	return <>{out}</>;
};
const FiestaScene: React.FC<{f: number}> = ({f}) => {
	const u = f - (LS('c5') - 10);
	const out: React.ReactNode[] = [];
	out.push(<AbsoluteFill key="sky" style={{background: 'linear-gradient(180deg, #050B1F 0%, #13234D 60%, #1B2C55 100%)'}} />);
	out.push(<Fireworks key="fw" f={f} from={LS('c5') - 10} n={22} />);
	// the column and the golden angel
	out.push(
		<svg key="ang" width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
			<rect x={905} y={330} width={110} height={560} fill="#D9D3C3" stroke={INK} strokeWidth={6} />
			{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={898} y={360 + i * 90} width={124} height={14} fill="#BDB6A4" stroke={INK} strokeWidth={4} />)}
			<rect x={870} y={300} width={180} height={40} fill="#CFC8B6" stroke={INK} strokeWidth={6} />
			<rect x={780} y={880} width={360} height={90} fill="#CFC8B6" stroke={INK} strokeWidth={6} />
			<g transform={`translate(960 ${240 + Math.sin(u / 30) * 3})`}>
				<path d="M-10 60 L10 60 L14 -10 Q0 -30 -14 -10 Z" fill="#F2C230" stroke={INK} strokeWidth={5} />
				<circle cx={0} cy={-28} r={14} fill="#F2C230" stroke={INK} strokeWidth={5} />
				<path d="M-12 0 Q-80 -60 -100 10 Q-60 -10 -14 20 Z M12 0 Q80 -60 100 10 Q60 -10 14 20 Z" fill="#F7D35A" stroke={INK} strokeWidth={5} />
				<path d="M8 -40 L30 -90" stroke={INK} strokeWidth={6} /><circle cx={32} cy={-96} r={10} fill="#F2C230" stroke={INK} strokeWidth={4} />
			</g>
		</svg>,
	);
	out.push(<div key="glow" style={{position: 'absolute', left: 760, top: 80, width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,215,90,0.35), transparent 70%)'}} />);
	// crowd
	for (let r = 0; r < 3; r++) for (let i = 0; i < 16; i++) {
		const x = 40 + i * 122 + (r % 2) * 60, y = 880 + r * 70 - Math.abs(Math.sin(f / 7 + i * 1.3 + r)) * 30;
		out.push(<div key={`m${r}_${i}`} style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)'}}><BallI k="MEX" d={110 + r * 10} mood={(i + r) % 3 ? 'happy' : 'love'} look={[0, -0.5]} blink={blinkAt(f, i + r * 16)} /></div>);
	}
	out.push(<div key="c" style={{position: 'absolute', left: 960, top: 100}}><Chip p={pin(f, LS('c5'))} bg={CREAM} size={40}>📍 ÁNGEL DE LA INDEPENDENCIA · CDMX</Chip></div>);
	out.push(<Confetti key="cf" u={u % 170} x={960} y={300} n={80} seed={5} />);
	out.push(<ReactCam key="mx" f={f} k="MEX" side="r" mood="happy" ids={['c6']} y={560} />);
	out.push(<NarrCap key="nc" f={f} ids={['c5']} top={1000} />);
	return <>{out}</>;
};
const EloRank: React.FC<{f: number}> = ({f}) => {
	const u = f - (LS('c10') - 10);
	const rows: [string, number, number][] = [['ESP', 2290, 2290], ['ARG', 2240, 2240], ['ENG', 2195, 2195], ['FRA', 2144, 2144], ['BRA', 2079, 2079], ['COL', 2088, 2088], ['MEX', 2017, 2154]];
	const mv = easeInOut(clamp01((f - at('c10', 0.45)) / 70));
	const cur = rows.map(([k, a, b]) => [k, lerp(a, b, k === 'MEX' ? mv : 1)] as [string, number]).sort((x, y) => y[1] - x[1]);
	return (
		<>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #173A6B, #060E20 75%)'}} />
			<Title text={<>RANKING <span style={{color: YEL}}>ELO</span> TRAS EL MUNDIAL</>} size={80} p={pin(f, LS('c10') - 10, 14)} style={{top: 40}} />
			{rows.map(([k]) => {
				const v = cur.find((c) => c[0] === k)![1];
				const i = cur.findIndex((c) => c[0] === k);
				const mx = k === 'MEX';
				return (
					<div key={k} style={{position: 'absolute', left: 960, top: 230 + i * 110, transform: `translate(-50%,-50%) translateX(${(1 - easeOut((u - i * 4) / 16)) * 1500}px) scale(${mx ? 1.06 : 1})`, width: 1100, height: 92, display: 'flex', alignItems: 'center', gap: 20, padding: '0 22px', background: mx ? YEL : CREAM, border: `6px solid ${INK}`, borderRadius: 20, boxShadow: '0 7px 0 rgba(0,0,0,0.4)', zIndex: mx ? 3 : 1}}>
						<span style={{fontFamily: LILITA, fontSize: 52, width: 60, color: INK}}>{i + 1}</span>
						<BallI k={k} d={70} mood={mx ? 'happy' : 'neutral'} blink={blinkAt(f, i)} />
						<div style={{flex: 1, height: 34, background: '#E6DCC6', border: `4px solid ${INK}`, borderRadius: 10, overflow: 'hidden'}}><div style={{width: `${((v - 1900) / 450) * 100}%`, height: '100%', background: mx ? GREEN : '#8FA6C9'}} /></div>
						<span style={{fontFamily: LILITA, fontSize: 48, width: 120, color: INK, textAlign: 'right'}}>{Math.round(v)}</span>
					</div>
				);
			})}
			<ReactCam f={f} k="MEX" side="r" mood="smug" ids={['c10b']} y={800} d={220} />
			<div style={{position: 'absolute', left: 960, top: 1020}}><Chip p={pin(f, LS('c10') + 20)} bg="#0A1A3D" col="#fff" size={24}>Elo calculado con todos los partidos internacionales · México con las 4 victorias de la línea alternativa</Chip></div>
		</>
	);
};

// ------------------------------------------------------------------ CIERRE
const CierreUI: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const out: React.ReactNode[] = [];
	out.push(<AbsoluteFill key="dim" style={{background: 'rgba(7,14,34,0.4)'}} />);
	if (f < LS('z2') - 6) {
		const po = pout(f, LS('z2') - 16);
		out.push(<div key="r" style={{position: 'absolute', left: 1640, top: 60}}><Chip p={pin(f, s.st)} bg={RED} col="#fff" size={30}>● LA REALIDAD</Chip></div>);
		out.push(<ResultCard key="fin" x={960} y={430} p={pin(f, at('z1', 0.35)) * po} h="ESP" a="ARG" sc="1-0" tag="FINAL DEL MUNDIAL 2026 · PRÓRROGA" s={1.5} />);
		out.push(<div key="c" style={{position: 'absolute', left: 960, top: 680, transform: 'translate(-50%,-50%)'}}><Stamp text="ESPAÑA, CAMPEONA" col="#C60B1E" p={pin(f, at('z1', 0.6)) * po} size={70} /></div>);
	} else {
		const q = LS('z2');
		out.push(<div key="q" style={{position: 'absolute', left: 960, top: 330}}><Chip p={pin(f, q)} bg={CREAM} size={64}>¿QUIÉN QUIERES QUE GANE EL PRÓXIMO?</Chip></div>);
		out.push(<div key="c" style={{position: 'absolute', left: 960, top: 450}}><Chip p={pin(f, q + F(1.5))} bg="#0A1A3D" col="#fff" size={44}>💬 DÉJALO EN LOS COMENTARIOS</Chip></div>);
		const sb = q + F(vd('z2') * 0.6);
		const press = f >= sb + F(1.0) && f < sb + F(1.25);
		out.push(<div key="sub" style={{position: 'absolute', left: 960, top: 600, transform: `translate(-50%,-50%) scale(${backOut((f - sb) / 12) * (press ? 0.92 : 1)})`, padding: '18px 54px', background: f >= sb + F(1.1) ? '#6B6B6B' : RED, border: `7px solid ${INK}`, borderRadius: 22, boxShadow: '0 10px 0 rgba(0,0,0,0.45)', fontFamily: LILITA, fontSize: 70, color: '#fff', textShadow: `0 4px 0 ${INK}`}}>{f >= sb + F(1.1) ? 'SUSCRITO ✓' : 'SUSCRÍBETE'}</div>);
		(['MEX', 'ESP', 'ARG', 'ENG', 'NOR', 'BRA', 'USA'] as K[]).forEach((k, i) => out.push(<div key={k} style={{position: 'absolute', left: 260 + i * 233, top: 900 - Math.abs(Math.sin((f + i * 11) / 13)) * 40, transform: `translate(-50%,-50%) scale(${backOut((f - q - i * 4) / 12)})`}}><BallI k={k} d={130} mood={k === 'MEX' ? 'happy' : 'cool'} look={[0, -0.6]} blink={blinkAt(f, i)} /></div>));
	}
	return <>{out}</>;
};

// ------------------------------------------------------------------ main
const camTarget = (f: number): WCam => {
	const s = SEGS[segAt(f)];
	if (s.t === 'real') return realCam(f);
	if (s.t === 'cons') return consCam(f);
	return {x: 1250, y: 760, z: 0.9 - 0.08 * clamp01((f - s.st) / s.len)};
};
const CAM: WCam[] = [];
{
	let x = 0, y = 0, z = 0, x2 = 0, y2 = 0, z2 = 0, prev = '';
	for (let f = 0; f < TOTAL; f++) {
		const tg = camTarget(f);
		const sg = SEGS[segAt(f)].t + (SEGS[segAt(f)].t === 'cons' ? consPart(f) : '');
		if (sg !== prev) { x = x2 = tg.x; y = y2 = tg.y; z = z2 = Math.log(tg.z); prev = sg; }
		const a = 0.05;
		x += (tg.x - x) * a; y += (tg.y - y) * a; z += (Math.log(tg.z) - z) * a;
		x2 += (x - x2) * a; y2 += (y - y2) * a; z2 += (z - z2) * a;
		CAM.push({x: x2 + Math.sin(f / 300) * 6, y: y2 + Math.cos(f / 260) * 5, z: Math.exp(z2)});
	}
}
const camAt = (f: number) => CAM[Math.max(0, Math.min(TOTAL - 1, f))];
const mapFills = (f: number, t: string): Record<string, Fill> => {
	const fl: Record<string, Fill> = {};
	if (t === 'real') { fl.MEX = {color: BEIGE, flag: 'mx', lift: 1}; if (f >= LS('r8') - 10 && f < LE('r9') + 20) fl.USA = {color: BEIGE, flag: 'us', lift: 1}; }
	if (t === 'cons') {
		const p = consPart(f);
		if (p === 'map') { for (const [k] of CHAMPS) fl[k] = {color: BEIGE, flag: (FL[k] ?? ({DEU: 'de', ITA: 'it', URY: 'uy', FRA: 'fr'} as Record<string, string>)[k])}; if (f >= LS('c2') + F(vd('c2') * 0.15)) fl.MEX = {color: BEIGE, flag: 'mx', lift: 1}; }
		if (p === 'usa') { fl.USA = {color: BEIGE, flag: 'us', lift: 1}; fl.CAN = {color: BEIGE, flag: 'ca', lift: f >= LS('c9') - 10 ? 1 : 0}; fl.MEX = {color: BEIGE, flag: 'mx'}; }
		if (p === 'y2030') { fl.ESP = {color: BEIGE, flag: 'es', lift: 1}; fl.PRT = {color: BEIGE, flag: 'pt', lift: 1}; fl.MAR = {color: BEIGE, flag: 'ma', lift: 1}; }
	}
	if (t === 'cierre') { fl.MEX = {color: BEIGE, flag: 'mx'}; fl.ESP = {color: BEIGE, flag: 'es', lift: f < LS('z2') ? 1 : 0}; fl.ARG = {color: BEIGE, flag: 'ar'}; }
	return fl;
};
export const VideoMex: React.FC = () => {
	const f = useCurrentFrame();
	const s = SEGS[segAt(f)];
	let body: React.ReactNode = null;
	const mapScene = (ui: React.ReactNode) => <><Atlas cam={camAt(f)} fills={mapFills(f, s.t)} faces={{}} dark={0.15} />{ui}</>;
	if (s.t === 'hook') body = <HookScene f={f} s={s} />;
	if (s.t === 'real') body = mapScene(<RealUI f={f} s={s} />);
	if (s.t === 'rewind') body = <RewindScene f={f} s={s} />;
	if (s.t === 'm1') body = <M1Scene f={f} s={s} />;
	if (s.t === 'm2') body = <M2Scene f={f} s={s} />;
	if (s.t === 'm3') body = <M3Scene f={f} s={s} />;
	if (s.t === 'm4') body = <M4Scene f={f} s={s} />;
	if (s.t === 'cons') {
		const p = consPart(f);
		if (p === 'fiesta') body = <FiestaScene f={f} />;
		else if (p === 'elo') body = <EloRank f={f} />;
		else if (p === 'curse') body = (
			<>
				<FiestaScene f={f} />
				<AbsoluteFill style={{background: 'rgba(5,10,25,0.55)'}} />
				<div style={{position: 'absolute', left: 960, top: 400, transform: `translate(-50%,-50%) rotate(-4deg) scale(${pin(f, LS('c13'))})`, padding: '20px 40px', background: '#2A2A2A', border: `8px solid ${INK}`, borderRadius: 24, fontFamily: LILITA, fontSize: 80, color: '#fff', textAlign: 'center', lineHeight: 1.05, opacity: 1 - 0.6 * clamp01((f - at('c13', 0.6)) / 20)}}>LA MALDICIÓN DEL<br />QUINTO PARTIDO</div>
				{f >= at('c13', 0.6) && <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}><path d="M960 250 L930 330 L990 380 L920 460 L980 540" fill="none" stroke="#fff" strokeWidth={10} strokeDasharray={600} strokeDashoffset={600 * (1 - clamp01((f - at('c13', 0.6)) / 10))} /></svg>}
				{f >= at('c13', 0.62) && <div style={{position: 'absolute', left: 960, top: 660, transform: 'translate(-50%,-50%)'}}><Stamp text="¡ROTA!" col={GREEN} p={pin(f, at('c13', 0.64))} size={110} rot={6} /></div>}
			</>
		);
		else body = mapScene(<ConsMapUI f={f} cam={camAt(f)} />);
		for (const c of [LS('c5') - 10, LS('c7') - 10, LS('c10') - 10, LS('c11') - 10, LS('c13') - 10]) body = <>{body}<Wipe u={f - c} /></>;
	}
	if (s.t === 'cierre') body = mapScene(<CierreUI f={f} s={s} />);
	return (
		<AbsoluteFill style={{background: '#0A1430'}}>
			<Fonts />
			{body}
			{SEGS.slice(1).map((q) => <Wipe key={q.t} u={f - q.st} />)}
		</AbsoluteFill>
	);
};

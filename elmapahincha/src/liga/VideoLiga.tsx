// La Liga de Selecciones · Episodio 1 (jornada 1)
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Fonts, LILITA, RUBIK} from '../fonts';
import {Atlas, Fill, BEIGE, INK, toScreen, FaceMood} from '../v12/Atlas';
import {WCam} from '../v5/WorldLayer5';
import {BallI, Bubble, Chip, Title, Trophy, Confetti, Stamp, clamp01, easeOut, easeInOut, backOut, blinkAt, YEL, CREAM} from '../abr/VideoAbr';
import {PCam} from './Pitch';
import {simulateSync, SimOut, SimEvent, Team} from './Sim';
import {SimPitch, Board, pitchCam, tOf} from './SimView';
import SCRIPT from './script.json';
import VO from './vo.json';
import WT from './wt.json';
import SC from './simcache.json';

export const FPS = 60;
export const F = (s: number) => Math.round(s * FPS);
const vd = (id: string) => (VO as Record<string, number>)[id] ?? 2.0;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const hsh = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

type K = 'ARG' | 'BRA' | 'COL' | 'URY' | 'ECU' | 'PRY' | 'CHL' | 'VEN' | 'PER' | 'BOL';
export const TEAMS: Record<K, {n: string; f: string; c: [string, string]; city: string; elo: number; elo2: number}> = {
	ARG: {n: 'ARGENTINA', f: 'ar', c: ['#75AADB', '#FFFFFF'], city: 'Buenos Aires', elo: 2237, elo2: 2221},
	BRA: {n: 'BRASIL', f: 'br', c: ['#FEDD00', '#009C3B'], city: 'Río de Janeiro', elo: 2071, elo2: 2075},
	COL: {n: 'COLOMBIA', f: 'co', c: ['#FCD116', '#003893'], city: 'Barranquilla', elo: 2073, elo2: 2081},
	URY: {n: 'URUGUAY', f: 'uy', c: ['#5CBFEB', '#FFFFFF'], city: 'Montevideo', elo: 1968, elo2: 1976},
	ECU: {n: 'ECUADOR', f: 'ec', c: ['#FFD100', '#034EA2'], city: 'Quito', elo: 1952, elo2: 1968},
	PRY: {n: 'PARAGUAY', f: 'py', c: ['#D52B1E', '#FFFFFF'], city: 'Asunción', elo: 1944, elo2: 1954},
	CHL: {n: 'CHILE', f: 'cl', c: ['#D52B1E', '#0039A6'], city: 'Santiago', elo: 1814, elo2: 1806},
	VEN: {n: 'VENEZUELA', f: 've', c: ['#7A1F2B', '#FFCC00'], city: 'Caracas', elo: 1807, elo2: 1799},
	PER: {n: 'PERÚ', f: 'pe', c: ['#D91023', '#FFFFFF'], city: 'Lima', elo: 1766, elo2: 1756},
	BOL: {n: 'BOLIVIA', f: 'bo', c: ['#007A33', '#F9E300'], city: 'La Paz', elo: 1696, elo2: 1692},
};
export const BY_ELO = (Object.keys(TEAMS) as K[]).sort((a, b) => TEAMS[b].elo - TEAMS[a].elo);

// ------------------------------------------------------------------ timeline
type Who = 'N' | 'R' | K;
export type Line = {id: string; who: Who; text: string; at: number; dur: number};
export type Seg = {t: string; st: number; len: number; lines: Line[]};
const SCR = SCRIPT as unknown as [string, [string, Who, string][]][];
export const BUILD = ['hook', 'reglas', 'presenta', 'm1', 'm2', 'm3', 'm4', 'm5', 'tabla', 'elo', 'prensa', 'pronostico', 'cierre'];
const DROP: string[] = [];
const PRE: Record<string, number> = {hook: 0.8, reglas: 0.5, presenta: 0.6, m1: 1.0, m2: 0.6, m3: 0.6, m4: 0.6, m5: 0.6, tabla: 0.8, elo: 0.6, prensa: 0.8, pronostico: 0.6, cierre: 0.6};
const GAP: Record<string, number> = {
	h1: 0.4, h2: 0.8, h3: 1.5, h4: 0.9, h5: 0.6, h6: 0.3,
	r1: 0.4, r2: 0.3,
	p1: 0.3, pARG: 0.35, pCOL: 0.35, pBRA: 0.35, pURY: 0.35, pECU: 0.35, pPRY: 0.35, pCHL: 0.35, pVEN: 0.35, pPER: 0.35, pBOL: 0.45,
	a0: 0.3, a0b: 0.9, a1: 0.6, a2: 0.5, a2b: 1.6, a3: 0.2, a4: 1.4, a4b: 0.2, a4c: 1.6, a5: 0.2, a6: 2.0, a6b: 0.3, a6c: 2.4, a7: 0.3, a8: 0.2,
	c1: 0.2, c1b: 0.2, c1c: 2.0, c2: 0.2, c2b: 1.6, c3: 0.2, c3b: 1.4, c4: 0.2, c5: 0.3, c5b: 1.6, c6: 0.3, c7: 0.2,
	d1: 0.3, d1b: 0.3, d1c: 1.4, d2: 0.2, d2b: 0.8, d3: 0.3,
	e0: 0.6, e1: 0.3, e1b: 0.8, e2: 0.6, e2b: 0.5, e3: 0.6,
	f1: 0.3, f1b: 1.2, f2: 0.3, f2c: 0.6, f2b: 0.4, f3: 1.6, f4: 0.4, f5: 0.8,
	t0: 0.5, t1: 0.4, t2: 0.5, t3: 0.4, t4: 0.2, t5: 0.4,
	g1: 0.3, g2: 0.5, g3: 0.3, g4: 0.5,
	q1: 0.5, q2: 0.3, q3: 0.8, q4: 0.3, q5: 0.6, q6: 0.3, z1: 0.6,
	k1: 0.3, k1b: 0.6, k2: 0.3, k3: 1.0, k4: 0.3, k5: 1.0, k6: 0.3,
};
const TAIL: Record<string, number> = {hook: 2.2, reglas: 0.6, presenta: 0.4, m1: 1.2, m2: 1.6, m3: 1.6, m4: 1.6, m5: 1.4, tabla: 1.4, elo: 0.8, prensa: 1.0, pronostico: 0.8, cierre: 4.5};
export const SEGS: Seg[] = [];
let T = 0;
for (const [t, ls] of SCR) {
	if (!BUILD.includes(t)) continue;
	let a = PRE[t] ?? 0.5;
	const lines: Line[] = [];
	for (const [id, who, text] of ls) { if (DROP.includes(id)) continue; lines.push({id, who, text, at: a, dur: vd(id)}); a += vd(id) + (GAP[id] ?? 0.3); }
	const len = F(a + (TAIL[t] ?? 0.6));
	SEGS.push({t, st: T, len, lines});
	T += len;
}
export const TOTAL = T;
const segAt = (f: number) => { let lo = 0, hi = SEGS.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (SEGS[m].st <= f) lo = m; else hi = m - 1; } return lo; };
const segOf = (t: string) => SEGS.find((s) => s.t === t)!;
const segEnd = (t: string) => segOf(t).st + segOf(t).len;
export const LS = (id: string) => { for (const s of SEGS) { const l = s.lines.find((q) => q.id === id); if (l) return s.st + F(l.at); } return 1e9; };
export const LE = (id: string) => LS(id) + F(vd(id));
const lineAt = (f: number) => { const s = SEGS[segAt(f)]; return s.lines.find((l) => f >= s.st + F(l.at) && f < s.st + F(l.at + l.dur)); };
const talkOf = (f: number, who: Who) => { const l = lineAt(f); if (!l || l.who !== who) return 0; const u = f - LS(l.id); if (u > F(l.dur) - 4) return 0; return 0.5 + 0.5 * Math.sin(u * 0.9) * Math.sin(u * 0.37 + 1); };
const textOf = (id: string) => { for (const s of SEGS) { const l = s.lines.find((q) => q.id === id); if (l) return l.text; } return ''; };
const at = (id: string, frac: number) => LS(id) + F(vd(id) * frac);
// word timing (whisper, already shifted to the trimmed clip); fallback = fraction of the line
const nrm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
const atw = (id: string, word: string, frac: number, end = false, nth = 0) => {
	const w = (WT as unknown as Record<string, [string, number, number][]>)[id];
	if (w) { const q = w.filter((x) => nrm(x[0]).includes(word)); if (q[nth]) return LS(id) + F(end ? q[nth][2] : q[nth][1]); }
	return at(id, frac);
};

// ------------------------------------------------------------------ the five matches (continuous simulations)
type Clock = [number, number][];
type MatchDef = {seg: string; h: K; a: K; st0: number; S: SimOut; clock: Clock; resets: number[]; end: number; events: SimEvent[]};
const mkMatch = (seg: string, h: K, a: K, st0: number, seed: number, start: Team, evs: (Omit<SimEvent, 't'> & {t: number})[], resets: {t: number; team: Team; mode?: 'kick' | 'attack'}[], clock: Clock, end: number): MatchDef => {
	const s = segOf(seg);
	const frames = s.st + s.len - st0 + 4;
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
	return m > 90 ? `90+${m - 90}'` : `${m}'`;
};
const scoreAt = (M: MatchDef, f: number): [number, number] => {
	let h = 0, a = 0;
	for (const g of M.S.goals) if (M.st0 + g.t + 6 <= f) { if (g.team === 'h') h++; else a++; }
	return [h, a];
};
const goalFrames = (M: MatchDef) => M.S.goals.map((g) => ({f: M.st0 + g.t, team: g.team}));

export const SIMKEYS: Record<string, {key: string; used: number[]}> = {};
let M1: MatchDef, M2: MatchDef, M3: MatchDef, M4: MatchDef, M5: MatchDef;
{
	// 1) Argentina 0-0 Ecuador: post, Ecuador counter, header saved
	const K0 = LE('a0b') + F(0.45);
	const post = atw('a3', 'palo', 0.45), ecu = atw('a4b', 'saca', 0.8), hdr = atw('a5', 'vuela', 0.5), wh = atw('a7', 'termina', 0.62);
	M1 = mkMatch('m1', 'ARG', 'ECU', K0, 11, 'h', [
		{t: post, team: 'h', kind: 'shot', out: 'post', side: 1},
		{t: ecu, team: 'a', kind: 'shot', out: 'save', side: -1},
		{t: hdr, team: 'h', kind: 'header', out: 'save', side: 1},
	], [], [[K0, 0], [post, 23], [ecu, 38], [hdr, 61], [LS('a6b'), 66], [LS('a7'), 89.5], [wh, 93]], wh);
}
{
	// 2) Colombia 4-1 Venezuela: five goals, the cuts are hidden by wipes + minute cards
	const s = segOf('m2');
	const S0 = s.st + F(0.3);
	const g1 = atw('c2', 'gol', 0.1), g2 = atw('c3', 'otro', 0.5), g3 = atw('c4', 'gol', 0.6), g4 = atw('c6', 'perdona', 0.2, true), g5 = atw('c6', 'cuarto', 0.88);
	const r1 = LE('c2b') + F(0.3), r2 = LE('c3b') + F(0.25), r3 = g4 - F(2.6), r4 = g5 - F(2.4);
	const end = LS('c7') - F(0.1);
	M2 = mkMatch('m2', 'COL', 'VEN', S0, 23, 'h', [
		{t: g1, team: 'h', kind: 'shot', out: 'goal', side: -1},
		{t: g2, team: 'h', kind: 'shot', out: 'goal', side: 1},
		{t: g3, team: 'a', kind: 'header', out: 'goal', side: -1},
		{t: g4, team: 'h', kind: 'shot', out: 'goal', side: 1},
		{t: g5, team: 'h', kind: 'header', out: 'goal', side: -1},
	], [{t: r1, team: 'h', mode: 'attack'}, {t: r2, team: 'a', mode: 'attack'}, {t: r3, team: 'h', mode: 'attack'}, {t: r4, team: 'h', mode: 'attack'}],
	[[S0, 0], [g1, 0.6], [r1 - 1, 1.2], [r1, 9.5], [g2, 10.4], [r2 - 1, 11], [r2, 14], [g3, 14.6], [r3 - 1, 16], [r3, 30], [g4, 30.5], [r4 - 1, 31.5], [r4, 78.2], [g5, 78.6], [end, 89.9]], end);
}
{
	// 3) Paraguay 2-0 Perú: tactics board, 77' and 80'
	const s = segOf('m3');
	const S0 = s.st + F(0.3);
	const g1 = atw('d2', 'gol', 0.05), g2 = atw('d2b', 'otro', 0.55);
	const r1 = LE('d2') + F(0.25);
	const end = segEnd('m3') - F(0.6);
	M3 = mkMatch('m3', 'PRY', 'PER', S0, 37, 'h', [
		{t: g1, team: 'h', kind: 'shot', out: 'goal', side: 1},
		{t: g2, team: 'h', kind: 'header', out: 'goal', side: -1},
	], [{t: r1, team: 'h', mode: 'attack'}], [[S0, 52], [LS('d1b'), 68], [g1, 76.4], [r1 - 1, 77], [r1, 79], [g2, 79.6], [end, 90]], end);
}
{
	// 4) Brasil 2-0 Bolivia: first half, half time, two quick goals
	const s = segOf('m4');
	const S0 = s.st + F(0.3);
	const HT = LE('e1') + F(0.1);
	const g1 = atw('e2', 'gol', 0.6), g2 = atw('e2b', 'segundo', 0.4);
	const r0 = LE('e1b') + F(0.3), r1 = LE('e2') + F(0.2);
	const end = segEnd('m4') - F(0.6);
	M4 = mkMatch('m4', 'BRA', 'BOL', S0, 41, 'a', [
		{t: g1, team: 'h', kind: 'shot', out: 'goal', side: -1},
		{t: g2, team: 'h', kind: 'shot', out: 'goal', side: 1},
	], [{t: r0, team: 'h', mode: 'attack'}, {t: r1, team: 'h', mode: 'attack'}], [[S0, 10], [HT, 44.9], [r0 - 1, 44.9], [r0, 45], [g1, 45.7], [r1 - 1, 46.5], [r1, 48], [g2, 48.6], [end, 62]], end);
}
{
	// 5) Uruguay 1-0 Chile: siege, a save, the 88' header
	const s = segOf('m5');
	const S0 = s.st + F(0.3);
	const sv = atw('f2c', 'atajo', 0.55), g = atw('f4', 'gol', 0.36);
	M5 = mkMatch('m5', 'URY', 'CHL', S0, 53, 'h', [
		{t: sv, team: 'h', kind: 'shot', out: 'save', side: -1},
		{t: g, team: 'h', kind: 'header', out: 'goal', side: 1},
	], [], [[S0, 62], [LS('f2'), 84.2], [g, 87.4], [segEnd('m5'), 90]], segEnd('m5') + 999);
}
export const MATCHES = [M1, M2, M3, M4, M5];
const REPLAY0 = LE('f4') + F(0.15);

// ------------------------------------------------------------------ press flashes
const FLASHES: {f: number; x: number; y: number}[] = [];
{
	const s = segOf('prensa');
	let f = s.st + 20;
	let i = 0;
	while (f < s.st + s.len - 20) {
		const busy = (f >= LS('q2') && f < LE('q3')) || (f >= LS('q4') && f < LE('q5')) || (f >= LS('q6') && f < LE('q7'));
		FLASHES.push({f, x: 200 + hsh(i * 3.1) * 1520, y: 760 + hsh(i * 7.7) * 260});
		f += Math.round((busy ? 14 : 30) + hsh(i * 11.3) * (busy ? 26 : 50));
		i++;
	}
}

// ------------------------------------------------------------------ audio cues
export const ligaCues = () => {
	const sfx: [number, string, number][] = [];
	for (const s of SEGS) {
		for (const l of s.lines) sfx.push([s.st + F(l.at), 'VO:' + l.id, 1]);
		if (s.st > 0) sfx.push([s.st - 8, 'sfx3/whhigh', 0.35]);
	}
	const h = segOf('hook');
	sfx.push([h.st + F(0.1), 'LG:anthem_horn', 0.55]);
	for (let j = 0; j < 10; j++) sfx.push([LS('h1') + F(0.15) + j * 6, 'sfx3/mpop', 0.3]);
	sfx.push([LS('h1') + F(vd('h1') * 0.8), 'sfx3/boomimp', 0.5]);
	// hook clips: same sounds as in the matches
	const hp = hookPost(), hg = hookGoal();
	sfx.push([LS('h2') - F(0.3), 'LG:crowd_loop', 0.25]);
	sfx.push([hp, 'LG:post_hit', 0.65]);
	sfx.push([hp + 4, 'LG:near_miss', 0.5]);
	sfx.push([LS('h3') + 4, 'sfx3/deephit', 0.45]);
	sfx.push([hookDStart() + 2, 'LG:crowd_loop', 0.25]);
	sfx.push([hg, 'LG:net', 0.6]);
	sfx.push([hg, 'LG:goal_roar', 0.5]);
	sfx.push([LS('h5') + F(vd('h5') * 0.55), 'sfx3/trumpet', 0.4]);
	sfx.push([LS('h6') + F(vd('h6') * 0.62), 'sfx3/impact', 0.6]);
	sfx.push([LS('r1') + 10, 'sfx3/uipop', 0.4]);
	sfx.push([LS('r2') + 10, 'sfx3/uipop', 0.4]);
	for (const k of BY_ELO) sfx.push([LS('p' + k) - 6, 'sfx3/swish', 0.35]);
	// matches
	for (const M of MATCHES) {
		const s = segOf(M.seg);
		for (let t = s.st; t < s.st + s.len; t += F(21)) sfx.push([t, 'LG:crowd_loop', M.seg === 'm3' ? 0.22 : 0.33]);
		sfx.push([M.st0 - 6, 'LG:whistle_short', 0.55]);
		let last = -99;
		for (const t of M.S.touches) { const f = M.st0 + t; if (f - last < 9 || f >= M.end) continue; last = f; if (M.seg === 'm5' && f >= REPLAY0) continue; sfx.push([f - 1, 'LG:kick', 0.28]); }
		for (const t of M.S.post) { sfx.push([M.st0 + t, 'LG:post_hit', 0.7]); sfx.push([M.st0 + t + 3, 'LG:near_miss', 0.55]); }
		for (const t of M.S.saves) sfx.push([M.st0 + t + 2, 'LG:save_crowd', 0.55]);
		for (const g of goalFrames(M)) { sfx.push([g.f, 'LG:net', 0.6]); sfx.push([g.f + 2, 'LG:goal_roar', 0.55]); }
		for (const r of M.resets) sfx.push([r - 8, 'sfx3/whhigh', 0.3]);
		if (M.end < s.st + s.len) sfx.push([M.end, 'LG:whistle_end', 0.6]);
	}
	sfx.push([LS('a2') + 8, 'sfx3/uipop', 0.4]);
	sfx.push([LE('e1') + F(0.1), 'LG:whistle_end', 0.5]);
	sfx.push([REPLAY0, 'sfx3/whhigh', 0.4]);
	// tabla / elo / prensa / pronostico / cierre
	for (let i = 0; i < 10; i++) sfx.push([LS('t1') + 6 + i * 5, 'sfx3/mpop', 0.22]);
	sfx.push([atw('t2', 'colombia', 0.85), 'sfx3/trumpet', 0.4]);
	sfx.push([LS('t4') + 4, 'sfx3/deephit', 0.4]);
	for (const k of BY_ELO) sfx.push([LS('g1') + F(0.3) + BY_ELO.indexOf(k) * 7, 'sfx3/uipop', 0.2]);
	for (const fl of FLASHES) sfx.push([fl.f, 'LG:cam_flash', 0.3]);
	for (const id of ['k1', 'k2', 'k4', 'k6']) sfx.push([LS(id) - 6, 'sfx3/swish', 0.35]);
	sfx.push([LS('z2') + F(vd('z2') * 0.55), 'sfx3/uipop', 0.45]);
	const music: [number, string][] = [[0, 'm_tense'], [segOf('reglas').st, 'Hyperfun'], [segOf('m1').st, 'NONE'], [segOf('tabla').st, 'Carefree'], [segOf('prensa').st, 'Sneaky_Snitch'], [segOf('pronostico').st, 'Run_Amok'], [segOf('cierre').st, 'm_triumph']];
	return {total: TOTAL, sfx, music};
};

// ------------------------------------------------------------------ shared UI
const LeagueLogo: React.FC<{s?: number; p?: number}> = ({s = 1, p = 1}) => (
	<div style={{transform: `scale(${s * p})`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
		<div style={{position: 'relative', padding: '18px 54px 22px', background: 'linear-gradient(180deg, #13306B, #0A1A3D)', border: `8px solid ${INK}`, borderRadius: 30, boxShadow: '0 12px 0 rgba(0,0,0,0.45), inset 0 0 0 5px #FFD23F'}}>
			<div style={{fontFamily: LILITA, fontSize: 52, color: '#FFD23F', textAlign: 'center', lineHeight: 1, letterSpacing: 2, WebkitTextStroke: `4px ${INK}`, paintOrder: 'stroke fill'}}>LA LIGA DE</div>
			<div style={{fontFamily: LILITA, fontSize: 104, color: '#fff', textAlign: 'center', lineHeight: 1, WebkitTextStroke: `7px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 7px 0 ${INK}`}}>SELECCIONES</div>
		</div>
	</div>
);
const Wipe: React.FC<{u: number}> = ({u}) => {
	if (u < -14 || u > 14) return null;
	const k = (u + 14) / 28;
	const cols = ['#13306B', '#FFD23F', '#E2453C', '#13306B'];
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{cols.map((c, i) => {
				const x = lerp(-2600, 2600, easeInOut(clamp01(k * 1.25 - i * 0.08)));
				return <div key={i} style={{position: 'absolute', left: x - 300 + i * 150, top: -300, width: 760, height: 1700, background: c, transform: 'rotate(18deg)', borderLeft: `10px solid ${INK}`, borderRight: `10px solid ${INK}`}} />;
			})}
		</AbsoluteFill>
	);
};
export const ScoreBug: React.FC<{h: K; a: K; gh: number; ga: number; min: string; p?: number}> = ({h, a, gh, ga, min, p = 1}) => (
	<div style={{position: 'absolute', left: 50, top: 40, transform: `translateY(${(1 - p) * -160}px)`, display: 'flex', alignItems: 'stretch', border: `5px solid ${INK}`, borderRadius: 16, overflow: 'hidden', boxShadow: '0 8px 0 rgba(0,0,0,0.4)', fontFamily: LILITA}}>
		<div style={{background: '#0A1A3D', color: YEL, padding: '6px 14px', fontSize: 30, display: 'flex', alignItems: 'center'}}>LIGA</div>
		{[h, a].map((k, i) => (
			<React.Fragment key={k}>
				{i === 1 && <div style={{background: '#fff', color: INK, padding: '4px 16px', fontSize: 44, display: 'flex', alignItems: 'center', gap: 10}}><span>{gh}</span><span style={{fontSize: 30, opacity: 0.6}}>-</span><span>{ga}</span></div>}
				<div style={{background: TEAMS[k].c[0], color: INK, padding: '4px 16px', fontSize: 36, display: 'flex', alignItems: 'center', gap: 10, flexDirection: i ? 'row' : 'row-reverse'}}>
					<BallI k={k} d={46} mood="neutral" />
					<span style={{color: '#fff', WebkitTextStroke: `5px ${INK}`, paintOrder: 'stroke fill'}}>{k}</span>
				</div>
			</React.Fragment>
		))}
		<div style={{background: '#E2453C', color: '#fff', padding: '4px 16px', fontSize: 36, display: 'flex', alignItems: 'center', minWidth: 120, justifyContent: 'center'}}>{min}</div>
	</div>
);
const Relator: React.FC<{f: number}> = ({f}) => {
	const l = lineAt(f);
	if (!l || l.who !== 'R') return null;
	const u = f - LS(l.id), D = F(l.dur);
	const p = backOut(u / 12) * (1 - easeInOut((u - D - 6) / 10));
	const chars = Math.ceil(l.text.length * clamp01(u / (D * 0.92)));
	return (
		<div style={{position: 'absolute', left: 960, bottom: 54, transform: `translateX(-50%) scale(${p})`, transformOrigin: '50% 100%', display: 'flex', alignItems: 'center', gap: 0, maxWidth: 1500}}>
			<div style={{width: 96, height: 96, borderRadius: '50%', background: '#E2453C', border: `6px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2, boxShadow: '0 6px 0 rgba(0,0,0,0.4)', flexShrink: 0}}>
				<svg width={50} height={62} viewBox="0 0 50 62"><rect x={14} y={2} width={22} height={34} rx={11} fill="#fff" stroke={INK} strokeWidth={4} /><path d="M6 26 Q6 46 25 46 Q44 46 44 26 M25 46 V58 M14 58 H36" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" /></svg>
			</div>
			<div style={{marginLeft: -24, padding: '12px 30px 12px 44px', background: '#fff', border: `5px solid ${INK}`, borderRadius: 18, boxShadow: '0 7px 0 rgba(0,0,0,0.35)'}}>
				<div style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 18, color: '#E2453C', letterSpacing: 2}}>EL RELATOR</div>
				<div style={{fontFamily: LILITA, fontSize: 38, color: INK, lineHeight: 1.1}}><span>{l.text.slice(0, chars)}</span><span style={{opacity: 0}}>{l.text.slice(chars)}</span></div>
			</div>
		</div>
	);
};
// narrator caption (top), for N lines over action scenes
const NarrCap: React.FC<{f: number; ids: string[]; top?: number}> = ({f, ids, top = 150}) => {
	const l = lineAt(f);
	if (!l || l.who !== 'N' || !ids.includes(l.id)) return null;
	const u = f - LS(l.id), D = F(l.dur);
	const p = backOut(u / 12) * (1 - easeInOut((u - D - 4) / 10));
	return (
		<div style={{position: 'absolute', left: 960, top, transform: `translate(-50%,-50%) scale(${p})`, maxWidth: 1400, padding: '12px 30px', background: 'rgba(10,26,61,0.92)', border: `5px solid ${INK}`, borderRadius: 18, boxShadow: '0 7px 0 rgba(0,0,0,0.35)', fontFamily: LILITA, fontSize: 40, color: '#fff', textAlign: 'center', lineHeight: 1.15}}>{l.text}</div>
	);
};
const ReactCam: React.FC<{f: number; k: K; side: 'l' | 'r'; mood: FaceMood | ((id: string) => FaceMood); ids: string[]; y?: number}> = ({f, k, side, mood, ids, y = 820}) => {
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
				<div style={{transform: `translateY(${talkOf(f, k) > 0 ? -Math.abs(Math.sin(f / 7)) * 12 : 0}px)`}}><BallI k={k} d={250} mood={md} talk={talkOf(f, k)} look={[side === 'l' ? 0.5 : -0.5, -0.1]} blink={blinkAt(f, k.charCodeAt(0))} /></div>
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
const Venue: React.FC<{u: number; text: string}> = ({u, text}) => (u < F(4.2) ? <div style={{position: 'absolute', left: 1640, top: 82}}><Chip p={backOut(u / 12) * (1 - easeInOut((u - F(3.6)) / 14))} bg={CREAM} size={34}>📍 {text}</Chip></div> : null);

// one broadcast frame of a match, with goal texts / minute cards
const MatchFrame: React.FC<{M: MatchDef; f: number; zoomMul?: number; cam?: (t: number) => PCam; noGol?: boolean}> = ({M, f, zoomMul = 1, cam, noGol}) => {
	const t = f - M.st0;
	const k = tOf(M.S, t);
	const [gh, ga] = scoreAt(M, f);
	const out: React.ReactNode[] = [];
	const lastG = goalFrames(M).filter((g) => g.f <= f).pop();
	const cel = lastG ? f - lastG.f : 999;
	out.push(<SimPitch key="p" S={M.S} t={t} f={f} home={TEAMS[M.h].c} away={TEAMS[M.a].c} fh={TEAMS[M.h].f} fa={TEAMS[M.a].f} zoom={M.S.zoom[k] * zoomMul} flash={cel < 200 ? 1 : 0} cam={cam ? cam(k) : undefined} />);
	if (!noGol && lastG) {
		const col = TEAMS[lastG.team === 'h' ? M.h : M.a].c[0];
		out.push(<GolText key="g" u={cel - 3} col={col} />);
		out.push(<Confetti key="cf" u={cel - 3} x={960} y={360} n={70} seed={lastG.f % 97} />);
	}
	out.push(<ScoreBug key="sb" h={M.h} a={M.a} gh={gh} ga={ga} min={minLabel(M, f)} p={easeOut((f - segOf(M.seg).st) / 20)} />);
	for (const r of M.resets) out.push(<MinCard key={'mc' + r} u={f - r} text={`MINUTO ${Math.floor(minuteAt(M, r + 2)) + 1}'`} />);
	return <>{out}</>;
};

// ------------------------------------------------------------------ HOOK
const hookPost = () => atw('h2', 'palo', 0.3);
const hookGoal = () => atw('h4', 'gol', 0.04);
const hookDStart = () => LS('h4') - F(1.35);
const HookScene: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const out: React.ReactNode[] = [];
	const u = f - s.st;
	const h2 = LS('h2') - F(0.25), h3 = LS('h3') - 6, h4 = hookDStart(), h5 = LS('h5') - 6, h6 = LS('h6') - 6;
	if (f < h2) {
		const k = u;
		out.push(<AbsoluteFill key="bg" style={{background: 'radial-gradient(ellipse at 50% 60%, #1F3B7A, #070E22 70%)'}} />);
		out.push(
			<svg key="beams" width={1920} height={1080} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}}>
				{[0, 1, 2, 3].map((i) => {
					const a = Math.sin(k / 40 + i * 1.7) * 18 + (i - 1.5) * 16;
					const x0 = 260 + i * 470;
					return <polygon key={i} points={`${x0},-20 ${x0 + 60},-20 ${960 + a * 22 + 260},1100 ${960 + a * 22 - 260},1100`} fill="#FFF6C8" opacity={0.08 + 0.04 * Math.sin(k / 9 + i)} />;
				})}
			</svg>,
		);
		const t1 = LS('h1');
		const trophyP = backOut((f - t1 - F(vd('h1') * 0.75)) / 16);
		out.push(<div key="tro" style={{position: 'absolute', left: 960, top: 500, transform: `translate(-50%,-50%) scale(${trophyP * 2.4}) rotate(${Math.sin(k / 30) * 3}deg)`, filter: 'drop-shadow(0 0 40px #FFD23F)'}}><Trophy d={150} /></div>);
		BY_ELO.forEach((tk, i) => {
			const a = -Math.PI / 2 + (i / 10) * Math.PI * 2 + k * 0.002;
			const pp = backOut((f - t1 - F(0.15) - i * 6) / 12);
			const x = 960 + Math.cos(a) * 660, y = 540 + Math.sin(a) * 330;
			out.push(<div key={tk} style={{position: 'absolute', left: x, top: y + Math.sin(k / 12 + i) * 8, transform: `translate(-50%,-50%) scale(${pp})`}}><BallI k={tk} d={120} mood={i % 3 === 0 ? 'smug' : i % 3 === 1 ? 'happy' : 'cool'} look={[-Math.cos(a) * 0.6, -Math.sin(a) * 0.6]} blink={blinkAt(f, i)} /></div>);
		});
		const cnt = (txt: string, x: number, y: number, d: number) => {
			const pp = backOut((f - t1 - F(d)) / 12);
			return <div key={txt} style={{position: 'absolute', left: x, top: y}}><Chip p={pp} bg="#0A1A3D" col="#fff" size={46}>{txt}</Chip></div>;
		};
		out.push(cnt('10 SELECCIONES', 560, 90, 0.2), cnt('18 JORNADAS', 1360, 90, vd('h1') * 0.45), cnt('1 COPA', 960, 1000, vd('h1') * 0.78));
	}
	// stage B: Argentina's post, straight from the match simulation
	if (f >= h2 && f < h3) {
		const t = M1.events[0].t + (f - hookPost());
		out.push(<SimPitch key="m" S={M1.S} t={t} f={f} home={TEAMS.ARG.c} away={TEAMS.ECU.c} fh="ar" fa="ec" zoom={1.3} />);
		out.push(<ScoreBug key="sb" h="ARG" a="ECU" gh={0} ga={0} min="23'" />);
		const hit = f - hookPost();
		if (hit > 0 && hit < 12) out.push(<AbsoluteFill key="sh" style={{background: '#fff', opacity: 0.35 * (1 - hit / 12)}} />);
	}
	if (f >= h3 && f < h4) {
		const k = f - h3;
		out.push(<AbsoluteFill key="bg" style={{background: 'radial-gradient(circle at 50% 50%, #2A4A8F, #0A1430 75%)'}} />);
		out.push(<div key="l" style={{position: 'absolute', left: 520, top: 520, transform: `translate(-50%,-50%) scale(${backOut(k / 12)})`}}><BallI k="ARG" d={300} mood="shock" look={[0.5, 0]} blink={blinkAt(f, 1)} /></div>);
		out.push(<div key="r" style={{position: 'absolute', left: 1400, top: 520, transform: `translate(-50%,-50%) scale(${backOut((k - 4) / 12)})`}}><BallI k="ECU" d={300} mood="cool" look={[-0.5, 0]} blink={blinkAt(f, 2)} /></div>);
		out.push(<div key="s" style={{position: 'absolute', left: 960, top: 520, transform: `translate(-50%,-50%) scale(${backOut((k - 8) / 12) * (1 + 0.03 * Math.sin(k / 5))})`, fontFamily: LILITA, fontSize: 220, color: '#fff', WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 12px 0 ${INK}`}}>0-0</div>);
	}
	// stage D: Uruguay's 88' header, from the match simulation
	if (f >= h4 && f < h5) {
		const gl = M5.S.goals[0]?.t ?? 0;
		const t = gl + (f - hookGoal());
		const g = f - hookGoal();
		out.push(<SimPitch key="m" S={M5.S} t={t} f={f} home={TEAMS.URY.c} away={TEAMS.CHL.c} fh="uy" fa="cl" zoom={1.35} flash={g > 0 ? 1 : 0} />);
		out.push(<ScoreBug key="sb" h="URY" a="CHL" gh={g > 4 ? 1 : 0} ga={0} min="88'" />);
		out.push(<GolText key="gol" u={g - 4} col={TEAMS.URY.c[0]} />);
		out.push(<Confetti key="cf" u={g - 4} x={960} y={420} n={70} seed={4} />);
	}
	if (f >= h5 && f < h6) {
		const k = f - h5;
		out.push(<AbsoluteFill key="bg" style={{background: 'radial-gradient(circle at 50% 40%, #1E3E80, #070E22 75%)'}} />);
		const rows: [K, number][] = [['COL', 3], ['BRA', 3], ['PRY', 3], ['URY', 3], ['ARG', 1]];
		rows.forEach(([tk, pts], i) => {
			const pp = easeOut((k - i * 5) / 14);
			out.push(
				<div key={tk} style={{position: 'absolute', left: 960, top: 230 + i * 128, transform: `translate(-50%,-50%) translateX(${(1 - pp) * 1400}px) scale(${i === 0 ? 1.08 + 0.04 * Math.sin(k / 6) : 1})`, width: 900, height: 108, display: 'flex', alignItems: 'center', gap: 22, padding: '0 26px', background: i === 0 ? YEL : CREAM, border: `6px solid ${INK}`, borderRadius: 20, boxShadow: '0 8px 0 rgba(0,0,0,0.4)'}}>
					<span style={{fontFamily: LILITA, fontSize: 60, color: INK, width: 60}}>{i + 1}</span>
					<BallI k={tk} d={80} mood={i === 0 ? 'happy' : tk === 'ARG' ? 'shock' : 'neutral'} blink={blinkAt(f, i)} />
					<span style={{fontFamily: LILITA, fontSize: 58, color: INK, flex: 1}}>{TEAMS[tk].n}</span>
					<span style={{fontFamily: LILITA, fontSize: 60, color: INK}}>{pts}</span>
				</div>,
			);
		});
		out.push(<div key="cr" style={{position: 'absolute', left: 1460, top: 175, transform: `translate(-50%,-50%) scale(${backOut((k - F(vd('h5') * 0.55)) / 12)}) rotate(14deg)`}}><Stamp text="¡LÍDER!" col="#E2453C" p={1} size={56} /></div>);
	}
	if (f >= h6) {
		const k = f - h6;
		out.push(<AbsoluteFill key="bg" style={{background: 'radial-gradient(ellipse at 50% 55%, #24489A, #070E22 72%)'}} />);
		out.push(<Confetti key="cf" u={k - F(vd('h6') * 0.62)} x={960} y={470} n={90} seed={8} />);
		const slam = F(vd('h6') * 0.62);
		const p = k < slam ? backOut(k / 16) * 0.8 : 0.8 + 0.2 * backOut((k - slam) / 10);
		out.push(<div key="lg" style={{position: 'absolute', left: 960, top: 470, transform: 'translate(-50%,-50%)'}}><LeagueLogo s={1.5} p={p} /></div>);
		out.push(<div key="j" style={{position: 'absolute', left: 960, top: 800}}><Chip p={backOut((k - slam - 8) / 12)} bg="#E2453C" col="#fff" size={58} style={{textShadow: `0 4px 0 ${INK}`}}>JORNADA 1</Chip></div>);
	}
	for (const c of [h2, h3, h4, h5, h6]) { const k = f - c; if (k >= 0 && k < 8) out.push(<AbsoluteFill key={'fl' + c} style={{background: '#fff', opacity: 0.7 * (1 - k / 8)}} />); }
	return <>{out}</>;
};

// ------------------------------------------------------------------ REGLAS
const ReglasScene: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const u = f - s.st;
	const out: React.ReactNode[] = [];
	out.push(<div key="bgp" style={{position: 'absolute', inset: 0, filter: 'blur(6px) brightness(0.6)'}}><SimPitch S={M1.S} t={600 + u} f={f} home={TEAMS.ARG.c} away={TEAMS.ECU.c} fh="ar" fa="ec" zoom={1} /></div>);
	const card = (i: number, x: number, title: string, body: React.ReactNode, d: number) => {
		const p = backOut((f - d) / 14);
		return (
			<div key={title} style={{position: 'absolute', left: x, top: 560 + Math.sin(f / 30 + i) * 6, transform: `translate(-50%,-50%) scale(${p}) rotate(${(i - 1) * 2}deg)`, width: 500, height: 460, background: CREAM, border: `7px solid ${INK}`, borderRadius: 30, boxShadow: '0 12px 0 rgba(0,0,0,0.45)', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 24}}>
				<div style={{fontFamily: LILITA, fontSize: 46, color: '#E2453C', textAlign: 'center', lineHeight: 1.05}}>{title}</div>
				<div style={{flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%'}}>{body}</div>
			</div>
		);
	};
	out.push(<Title key="t" text={<>LAS <span style={{color: YEL}}>REGLAS</span></>} size={100} p={backOut(u / 14)} style={{top: 60}} />);
	out.push(card(0, 400, 'TODOS CONTRA TODOS', <div style={{fontFamily: LILITA, fontSize: 64, color: INK, textAlign: 'center', lineHeight: 1.1}}>IDA Y<br />VUELTA<br /><span style={{fontSize: 40, color: '#6B6255'}}>18 JORNADAS</span></div>, LS('r1') + 6));
	out.push(card(1, 960, 'PUNTOS', (
		<div style={{display: 'flex', flexDirection: 'column', gap: 14, fontFamily: LILITA, fontSize: 52, color: INK}}>
			<div><span style={{color: '#1F9E4A'}}>GANAR</span> = 3</div><div><span style={{color: '#E0A21C'}}>EMPATAR</span> = 1</div><div><span style={{color: '#E2453C'}}>PERDER</span> = 0</div>
		</div>), LS('r1') + F(vd('r1') * 0.55)));
	const ep = clamp01((f - LS('r2') - F(1)) / 90);
	out.push(card(2, 1520, 'RANKING ELO', (
		<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
			<div style={{fontFamily: LILITA, fontSize: 92, color: INK}}>{Math.round(50093 * easeOut(ep)).toLocaleString('es-ES')}</div>
			<div style={{fontFamily: LILITA, fontSize: 34, color: '#6B6255', textAlign: 'center'}}>PARTIDOS<br />INTERNACIONALES</div>
		</div>), LS('r2') + 6));
	const dice = LS('r2') + F(vd('r2') * 0.78);
	if (f > dice) out.push(<div key="d" style={{position: 'absolute', left: 1700, top: 820, transform: `translate(-50%,-50%) scale(${backOut((f - dice) / 12)}) rotate(${(f - dice) * 4}deg)`, fontSize: 0}}><svg width={140} height={140} viewBox="0 0 100 100"><rect x={8} y={8} width={84} height={84} rx={18} fill="#fff" stroke={INK} strokeWidth={7} />{[[30, 30], [70, 70], [50, 50], [30, 70], [70, 30]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={8} fill={INK} />)}</svg></div>);
	return <>{out}</>;
};

// ------------------------------------------------------------------ PRESENTA (map of South America)
const PCAM: Record<K, [number, number, number]> = {
	ARG: [1281, 1456, 1.87], COL: [1139, 950, 3.41], BRA: [1338, 1176, 1.45], URY: [1352, 1402, 6.0], ECU: [1084, 1022, 6.0],
	PRY: [1309, 1289, 6.0], CHL: [1232, 1438, 1.57], VEN: [1209, 921, 4.95], PER: [1121, 1113, 3.1], BOL: [1246, 1201, 4.3],
};
// label anchors (country centres on the map)
const PC: Record<K, [number, number]> = {
	ARG: [1262, 1470], COL: [1139, 950], BRA: [1360, 1150], URY: [1352, 1402], ECU: [1084, 1022], PRY: [1309, 1289], CHL: [1222, 1420], VEN: [1209, 921], PER: [1115, 1110], BOL: [1246, 1201],
};
const WIDE: WCam = {x: 1290, y: 1240, z: 1.05};
const presentCam = (f: number): WCam => {
	let cur: K | null = null;
	for (const k of BY_ELO) if (f >= LS('p' + k) - 50) cur = k;
	if (!cur || f >= LS('p2')) return WIDE;
	const [x, y, z] = PCAM[cur];
	const zz = Math.min(3.6, z * 0.75);
	return {x: x + 420 / zz, y, z: zz};
};
const PresentaUI: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const out: React.ReactNode[] = [];
	let cur: K | null = null, idx = -1;
	BY_ELO.forEach((k, i) => { if (f >= LS('p' + k) - 10 && f < LE('p' + k) + F(0.35)) { cur = k; idx = i; } });
	if (cur) {
		const k = cur as K;
		const u = f - (LS('p' + k) - 10);
		const p = backOut(u / 12) * (1 - easeInOut((f - LE('p' + k) - 4) / 10));
		const pw = (TEAMS[k].elo - 1600) / (2300 - 1600);
		out.push(
			<div key="card" style={{position: 'absolute', left: 1440, top: 300, transform: `translate(-50%,-50%) scale(${p})`, width: 640, padding: '18px 26px', background: CREAM, border: `7px solid ${INK}`, borderRadius: 26, boxShadow: '0 10px 0 rgba(0,0,0,0.4)'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 18}}>
					<div style={{fontFamily: LILITA, fontSize: 84, color: '#E2453C', width: 110}}>#{idx + 1}</div>
					<div style={{flex: 1}}>
						<div style={{fontFamily: LILITA, fontSize: 60, color: INK, lineHeight: 1}}>{TEAMS[k].n}</div>
						<div style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 24, color: '#6B6255'}}>ELO {TEAMS[k].elo}</div>
					</div>
				</div>
				<div style={{marginTop: 12, height: 34, borderRadius: 12, background: '#E6DCC6', border: `5px solid ${INK}`, overflow: 'hidden'}}>
					<div style={{width: `${pw * 100 * easeOut(u / 30)}%`, height: '100%', background: `linear-gradient(90deg, ${TEAMS[k].c[0]}, ${TEAMS[k].c[1]})`}} />
				</div>
			</div>,
		);
		out.push(<Bubble key="b" x={1180} y={560} text={textOf('p' + k)} u={f - LS('p' + k)} dur={vd('p' + k)} side="r" size={42} />);
		out.push(<div key="ball" style={{position: 'absolute', left: 1130, top: 700 + (talkOf(f, k) ? -Math.abs(Math.sin(f / 7)) * 12 : 0), transform: `translate(-50%,-50%) scale(${p})`}}><BallI k={k} d={230} mood={k === 'BOL' ? 'smug' : k === 'VEN' ? 'happy' : 'cool'} talk={talkOf(f, k)} look={[-0.5, -0.2]} blink={blinkAt(f, idx)} /></div>);
	}
	const shown = BY_ELO.filter((k) => f >= LS('p' + k));
	out.push(
		<div key="strip" style={{position: 'absolute', left: 960, top: 990, transform: `translateX(-50%) translateY(${(1 - easeOut((f - s.st) / 20)) * 200}px)`, display: 'flex', gap: 10, padding: '10px 18px', background: 'rgba(10,26,61,0.85)', border: `5px solid ${INK}`, borderRadius: 22}}>
			{BY_ELO.map((k, i) => <div key={k} style={{transform: `scale(${shown.includes(k) ? backOut((f - LS('p' + k)) / 10) : 0.0001})`}}><BallI k={k} d={64} mood="neutral" blink={blinkAt(f, i)} /></div>)}
		</div>,
	);
	const u2 = f - LS('p2');
	if (u2 > 0) out.push(<div key="j1" style={{position: 'absolute', left: 960, top: 420}}><Chip p={backOut(u2 / 12)} bg="#E2453C" col="#fff" size={84} style={{textShadow: `0 5px 0 ${INK}`}}>JORNADA 1</Chip></div>);
	if (f < LS('pARG') - 10) out.push(<Title key="t" text={<>LOS <span style={{color: YEL}}>10 EQUIPOS</span></>} size={100} p={backOut((f - s.st) / 14)} style={{top: 60}} />);
	return <>{out}</>;
};

// ------------------------------------------------------------------ MATCH 1: Argentina–Ecuador
const ProbPanel: React.FC<{f: number; id: string; h: K; a: K; v: [number, number, number]; top?: number; title?: string; hold?: number}> = ({f, id, h, a, v, top = 330, title = 'PROBABILIDAD SEGÚN EL ELO', hold = 1.6}) => {
	const ua = f - LS(id);
	if (ua <= 0 || f >= LE(id) + F(hold)) return null;
	const pp = backOut(ua / 12) * (1 - easeInOut((f - LE(id) - F(hold - 0.4)) / 14));
	const bar = (lab: string, val: number, col: string, d: number) => (
		<div style={{display: 'flex', alignItems: 'center', gap: 14}}>
			<span style={{fontFamily: LILITA, fontSize: 34, width: 220, color: INK}}>{lab}</span>
			<div style={{width: 380, height: 38, background: '#E6DCC6', border: `5px solid ${INK}`, borderRadius: 12, overflow: 'hidden'}}><div style={{width: `${val * easeOut((ua - d) / 30)}%`, height: '100%', background: col}} /></div>
			<span style={{fontFamily: LILITA, fontSize: 40, width: 90, color: INK}}>{val}%</span>
		</div>
	);
	return (
		<div style={{position: 'absolute', left: 960, top, transform: `translate(-50%,-50%) scale(${pp})`, padding: '20px 30px', background: CREAM, border: `7px solid ${INK}`, borderRadius: 26, boxShadow: '0 10px 0 rgba(0,0,0,0.4)', display: 'flex', flexDirection: 'column', gap: 10}}>
			<div style={{fontFamily: LILITA, fontSize: 36, color: '#E2453C', textAlign: 'center'}}>{title}</div>
			{bar(TEAMS[h].n, v[0], TEAMS[h].c[0], 0)}
			{bar('EMPATE', v[1], '#B9B2A2', 10)}
			{bar(TEAMS[a].n, v[2], TEAMS[a].c[0], 20)}
		</div>
	);
};
const VsCard: React.FC<{f: number; h: K; a: K; from: number; to: number}> = ({f, h, a, from, to}) => {
	if (f < from - 10 || f > to + 20) return null;
	const p = backOut((f - from + 10) / 14) * (1 - easeInOut((f - to) / 16));
	return (
		<div style={{position: 'absolute', left: 960, top: 300, transform: `translate(-50%,-50%) scale(${p})`, display: 'flex', alignItems: 'center', gap: 30, padding: '16px 40px', background: 'rgba(10,26,61,0.9)', border: `6px solid ${INK}`, borderRadius: 30}}>
			<span style={{fontFamily: LILITA, fontSize: 70, color: '#fff', WebkitTextStroke: `5px ${INK}`, paintOrder: 'stroke fill'}}>{TEAMS[h].n}</span>
			<span style={{fontFamily: LILITA, fontSize: 90, color: YEL, WebkitTextStroke: `6px ${INK}`, paintOrder: 'stroke fill', transform: `rotate(${Math.sin(f / 8) * 5}deg)`}}>VS</span>
			<span style={{fontFamily: LILITA, fontSize: 70, color: '#fff', WebkitTextStroke: `5px ${INK}`, paintOrder: 'stroke fill'}}>{TEAMS[a].n}</span>
		</div>
	);
};
const M1Scene: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const M = M1;
	const out: React.ReactNode[] = [];
	// before kick-off the camera drifts over the line-up
	const pre = f < M.st0;
	out.push(<MatchFrame key="mf" M={M} f={f} cam={pre ? () => pitchCam(40 + (f - s.st) * 0.05, 1.12, 34) : undefined} />);
	const post = M.st0 + (M.S.post[0] ?? -999);
	const hit = f - post;
	if (hit >= 0 && hit < 12) out.push(<AbsoluteFill key="fl" style={{background: '#fff', opacity: 0.4 * (1 - hit / 12)}} />);
	out.push(<Venue key="v" u={f - s.st} text="BUENOS AIRES" />);
	out.push(<VsCard key="vs" f={f} h="ARG" a="ECU" from={s.st + 10} to={LE('a0b')} />);
	out.push(<ProbPanel key="pr" f={f} id="a2" h="ARG" a="ECU" v={[70, 20, 10]} />);
	out.push(<ReactCam key="ra" f={f} k="ARG" side="l" mood={(id) => (id === 'a0' ? 'smug' : id === 'a8' ? 'sad' : id === 'a6c' ? 'worried' : 'shock')} ids={['a0', 'a4', 'a6c', 'a8']} />);
	out.push(<ReactCam key="re" f={f} k="ECU" side="r" mood={(id) => (id === 'a9' || id === 'a0b' ? 'smug' : id === 'a4c' ? 'happy' : 'cool')} ids={['a0b', 'a4c', 'a6', 'a9']} />);
	out.push(<NarrCap key="nc" f={f} ids={['a6b']} />);
	if (f >= M.end) out.push(<div key="fin" style={{position: 'absolute', left: 960, top: 330, transform: 'translate(-50%,-50%)'}}><Stamp text="FINAL · 0-0" col="#0A1A3D" p={backOut((f - M.end) / 12)} size={70} rot={-4} /></div>);
	out.push(<Relator key="rel" f={f} />);
	return <>{out}</>;
};

// ------------------------------------------------------------------ MATCH 2: Colombia–Venezuela (goal montage)
const M2Scene: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const M = M2;
	const out: React.ReactNode[] = [];
	out.push(<MatchFrame key="mf" M={M} f={f} />);
	for (const r of M.resets) out.push(<Wipe key={'w' + r} u={f - r} />);
	out.push(<Venue key="v" u={f - s.st} text="BARRANQUILLA" />);
	out.push(<NarrCap key="nc" f={f} ids={['c1']} top={300} />);
	out.push(<ReactCam key="rc" f={f} k="COL" side="l" mood={(id) => (id === 'c7' ? 'cool' : 'happy')} ids={['c1b', 'c2b', 'c7']} />);
	out.push(<ReactCam key="rv" f={f} k="VEN" side="r" mood={(id) => (id === 'c5' ? 'happy' : id === 'c3b' ? 'shock' : id === 'c8' ? 'sad' : 'cool')} ids={['c1c', 'c3b', 'c5', 'c8']} />);
	if (f >= M.end) out.push(<div key="fin" style={{position: 'absolute', left: 960, top: 330, transform: 'translate(-50%,-50%)'}}><Stamp text="FINAL · 4-1" col="#0A1A3D" p={backOut((f - M.end) / 12)} size={70} rot={-4} /></div>);
	out.push(<Relator key="rel" f={f} />);
	return <>{out}</>;
};

// ------------------------------------------------------------------ MATCH 3: Paraguay–Perú (tactics board)
const M3Scene: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const M = M3;
	const out: React.ReactNode[] = [];
	const t = f - M.st0;
	const [gh, ga] = scoreAt(M, f);
	out.push(<AbsoluteFill key="bg" style={{background: 'radial-gradient(ellipse at 50% 45%, #2B3D5E, #0B1222 75%)'}} />);
	// the board breathes a little (slow push-in)
	const z = 1 + 0.04 * clamp01((f - s.st) / s.len) + 0.012 * Math.sin(f / 70);
	out.push(<div key="bd" style={{position: 'absolute', inset: 0, transform: `scale(${z})`}}><Board S={M.S} t={t} f={f} fh="py" fa="pe" ch="#0038A8" ca="#FFFFFF" /></div>);
	for (const r of M.resets) out.push(<Wipe key={'w' + r} u={f - r} />);
	out.push(<ScoreBug key="sb" h="PRY" a="PER" gh={gh} ga={ga} min={minLabel(M, f)} p={easeOut((f - s.st) / 20)} />);
	out.push(<div key="tt" style={{position: 'absolute', left: 1640, top: 82}}><Chip p={backOut((f - s.st) / 12)} bg={CREAM} size={34}>📋 PIZARRA · ASUNCIÓN</Chip></div>);
	// fast-forward badge while the clock races to 77'
	const ffOn = f < (goalFrames(M)[0]?.f ?? 0) - F(2.5);
	if (ffOn) out.push(<div key="ff" style={{position: 'absolute', left: 1700, top: 170}}><Chip p={1} bg="#E2453C" col="#fff" size={40}>{'▶▶'} x{(10 + Math.sin(f / 4)).toFixed(0)}</Chip></div>);
	const lastG = goalFrames(M).filter((g) => g.f <= f).pop();
	if (lastG) { out.push(<GolText key="g" u={f - lastG.f - 3} col={TEAMS.PRY.c[0]} size={220} />); out.push(<Confetti key="cf" u={f - lastG.f - 3} x={960} y={360} n={60} seed={lastG.f % 31} />); }
	for (const r of M.resets) out.push(<MinCard key={'mc' + r} u={f - r} text={`MINUTO ${Math.floor(minuteAt(M, r + 2)) + 1}'`} />);
	out.push(<NarrCap key="nc" f={f} ids={['d1']} top={1010} />);
	out.push(<ReactCam key="rp" f={f} k="PER" side="r" mood={(id) => (id === 'd3' ? 'sad' : 'smug')} ids={['d1b', 'd3']} />);
	out.push(<ReactCam key="ry" f={f} k="PRY" side="l" mood="smug" ids={['d4']} />);
	if (f >= M.end) out.push(<div key="fin" style={{position: 'absolute', left: 960, top: 330, transform: 'translate(-50%,-50%)'}}><Stamp text="FINAL · 2-0" col="#0A1A3D" p={backOut((f - M.end) / 12)} size={70} rot={-4} /></div>);
	out.push(<Relator key="rel" f={f} />);
	return <>{out}</>;
};

// ------------------------------------------------------------------ MATCH 4: Brasil–Bolivia (high camera, half time)
const highCam = (M: MatchDef) => (k: number): PCam => {
	const z = M.S.zoom[k];
	return {lx: Math.max(30, Math.min(75, M.S.camX[k])), ly: 28, dist: 30, h: 34, F: 1500 * (0.85 + (z - 1) * 0.9)};
};
const M4Scene: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const M = M4;
	const out: React.ReactNode[] = [];
	out.push(<MatchFrame key="mf" M={M} f={f} cam={highCam(M)} />);
	for (const r of M.resets) out.push(<Wipe key={'w' + r} u={f - r} />);
	out.push(<Venue key="v" u={f - s.st} text="RÍO DE JANEIRO" />);
	const HT = LE('e1') + F(0.1);
	if (f >= HT - 4 && f < M.resets[0] + 6) out.push(<div key="ht" style={{position: 'absolute', left: 960, top: 420, transform: 'translate(-50%,-50%)'}}><Stamp text="DESCANSO · 0-0" col="#0A1A3D" p={backOut((f - HT + 4) / 12)} size={80} rot={-3} /></div>);
	out.push(<NarrCap key="nc" f={f} ids={['e1']} />);
	out.push(<ReactCam key="rb" f={f} k="BOL" side="r" mood={(id) => (id === 'e3' ? 'sad' : 'worried')} ids={['e0', 'e3']} />);
	out.push(<ReactCam key="rr" f={f} k="BRA" side="l" mood="smug" ids={['e1b', 'e4']} />);
	if (f >= M.end) out.push(<div key="fin" style={{position: 'absolute', left: 960, top: 330, transform: 'translate(-50%,-50%)'}}><Stamp text="FINAL · 2-0" col="#0A1A3D" p={backOut((f - M.end) / 12)} size={70} rot={-4} /></div>);
	out.push(<Relator key="rel" f={f} />);
	return <>{out}</>;
};

// ------------------------------------------------------------------ MATCH 5: Uruguay–Chile (tension + replay)
const M5Scene: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const M = M5;
	const out: React.ReactNode[] = [];
	const gl = goalFrames(M)[0]?.f ?? 1e9;
	if (f < REPLAY0) {
		out.push(<MatchFrame key="mf" M={M} f={f} />);
		// tension: big clock + heartbeat vignette from 85'
		const ten = clamp01((f - LS('f2') + 20) / 30) * (1 - clamp01((f - gl) / 20));
		if (ten > 0) {
			const beat = Math.pow(Math.max(0, Math.sin(f / 9)), 6);
			out.push(<AbsoluteFill key="vig" style={{background: `radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(120,0,0,${0.35 * ten + 0.15 * beat * ten}) 100%)`}} />);
			out.push(<div key="clk" style={{position: 'absolute', left: 1700, top: 220, transform: `translate(-50%,-50%) scale(${ten * (1 + 0.05 * beat)})`, fontFamily: LILITA, fontSize: 120, color: '#fff', WebkitTextStroke: `8px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 8px 0 ${INK}`}}>{minLabel(M, f)}</div>);
		}
	} else {
		// replay: same simulation, slow motion, closer camera
		const u = f - REPLAY0;
		const t0 = (M.S.goals[0]?.t ?? 0) - F(3.0) + u * 0.5;
		const k = tOf(M.S, t0);
		out.push(<div key="rp" style={{position: 'absolute', inset: 0, filter: 'saturate(1.15) contrast(1.05)'}}><SimPitch S={M.S} t={t0} f={f} home={TEAMS.URY.c} away={TEAMS.CHL.c} fh="uy" fa="cl" zoom={1.75} camX={M.S.bx[k]} flash={1} /></div>);
		out.push(<AbsoluteFill key="lb" style={{boxShadow: 'inset 0 0 0 0 transparent', borderTop: '70px solid #000', borderBottom: '70px solid #000'}} />);
		out.push(<div key="rl" style={{position: 'absolute', left: 1640, top: 140}}><Chip p={backOut(u / 12)} bg="#E2453C" col="#fff" size={46}>⟲ REPETICIÓN</Chip></div>);
		out.push(<ScoreBug key="sb" h="URY" a="CHL" gh={1} ga={0} min="88'" />);
	}
	out.push(<Venue key="v" u={f - s.st} text="MONTEVIDEO" />);
	out.push(<NarrCap key="nc" f={f} ids={['f1']} top={300} />);
	out.push(<ReactCam key="rc" f={f} k="CHL" side="r" mood={(id) => (id === 'f6' ? 'sad' : id === 'f3' ? 'worried' : 'cool')} ids={['f1b', 'f3', 'f6']} />);
	out.push(<ReactCam key="ru" f={f} k="URY" side="l" mood="smug" ids={['f5']} />);
	out.push(<Relator key="rel" f={f} />);
	return <>{out}</>;
};

// ------------------------------------------------------------------ TABLA
const STAND: {k: K; pj: number; g: number; e: number; p: number; gf: number; gc: number; pts: number}[] = [
	{k: 'COL', pj: 1, g: 1, e: 0, p: 0, gf: 4, gc: 1, pts: 3}, {k: 'BRA', pj: 1, g: 1, e: 0, p: 0, gf: 2, gc: 0, pts: 3}, {k: 'PRY', pj: 1, g: 1, e: 0, p: 0, gf: 2, gc: 0, pts: 3},
	{k: 'URY', pj: 1, g: 1, e: 0, p: 0, gf: 1, gc: 0, pts: 3}, {k: 'ARG', pj: 1, g: 0, e: 1, p: 0, gf: 0, gc: 0, pts: 1}, {k: 'ECU', pj: 1, g: 0, e: 1, p: 0, gf: 0, gc: 0, pts: 1},
	{k: 'CHL', pj: 1, g: 0, e: 0, p: 1, gf: 0, gc: 1, pts: 0}, {k: 'BOL', pj: 1, g: 0, e: 0, p: 1, gf: 0, gc: 2, pts: 0}, {k: 'PER', pj: 1, g: 0, e: 0, p: 1, gf: 0, gc: 2, pts: 0},
	{k: 'VEN', pj: 1, g: 0, e: 0, p: 1, gf: 1, gc: 4, pts: 0},
];
const TablaScene: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const out: React.ReactNode[] = [];
	const u = f - s.st;
	out.push(<div key="bgp" style={{position: 'absolute', inset: 0, filter: 'blur(7px) brightness(0.5)'}}><SimPitch S={M2.S} t={200 + u * 0.8} f={f} home={TEAMS.COL.c} away={TEAMS.VEN.c} fh="co" fa="ve" zoom={1.1} /></div>);
	if (f < LS('t1') - 6) {
		const k0 = f - LS('t0');
		const n = Math.round(10 * easeOut(clamp01(k0 / 70)));
		const pOut = 1 - easeInOut((f - LS('t1') + 20) / 14);
		out.push(<div key="gn" style={{position: 'absolute', left: 960, top: 430, transform: `translate(-50%,-50%) scale(${backOut(k0 / 14) * pOut})`, fontFamily: LILITA, fontSize: 230, color: '#fff', WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 12px 0 ${INK}`}}>{n} GOLES</div>);
		out.push(<div key="gb" style={{position: 'absolute', left: 960, top: 660}}><Chip p={backOut((f - LS('t0') - F(vd('t0') * 0.55)) / 12) * pOut} bg={TEAMS.COL.c[0]} size={56}>⚽ 5 EN BARRANQUILLA</Chip></div>);
		for (let i = 0; i < n; i++) out.push(<div key={'gi' + i} style={{position: 'absolute', left: 960 + (i - 4.5) * 120, top: 820, transform: `translate(-50%,-50%) scale(${backOut((k0 - i * 7) / 10) * pOut})`, fontSize: 80}}>⚽</div>);
	}
	if (f >= LS('t1') - 6) out.push(<Title key="t" text={<>LA <span style={{color: YEL}}>TABLA</span> · JORNADA 1</>} size={78} p={backOut((f - LS('t1') + 6) / 14)} style={{top: 26}} />);
	// rows start in Elo order and slide into the real order on "diferencia de goles"
	const sortAt = LS('t2') + F(vd('t2') * 0.35);
	const ks = clamp01((f - sortAt) / 40);
	const lead = atw('t2', 'colombia', 0.85);
	const rowH = 82, y0 = 175;
	const head = ['PJ', 'G', 'E', 'P', 'DG', 'PTS'];
	out.push(
		<div key="hd" style={{position: 'absolute', left: 960, top: y0 - 12, transform: `translate(-50%,-50%) scale(${backOut((f - LS('t1')) / 12)})`, width: 1240, display: 'flex', alignItems: 'center', fontFamily: LILITA, fontSize: 30, color: YEL, paddingLeft: 640}}>
			{head.map((h) => <span key={h} style={{width: 100, textAlign: 'center'}}>{h}</span>)}
		</div>,
	);
	STAND.forEach((r, i) => {
		const i0 = BY_ELO.indexOf(r.k);
		const y = y0 + 52 + lerp(i0, i, easeInOut(ks)) * rowH;
		const pp = f < LS('t1') ? 0 : easeOut((f - LS('t1') - 6 - i0 * 5) / 14);
		const isLead = r.k === 'COL' && f >= lead;
		const isArg = (r.k === 'ARG' && f >= LS('t4') - 6 && f < LE('t4') + 20) || (r.k === 'VEN' && f >= LS('t6'));
		const dg = r.gf - r.gc;
		out.push(
			<div key={r.k} style={{position: 'absolute', left: 960, top: y, transform: `translate(-50%,-50%) translateX(${(1 - pp) * 1600}px) scale(${isLead ? 1.04 + 0.02 * Math.sin(f / 6) : isArg ? 1.03 : 1})`, width: 1240, height: rowH - 10, display: 'flex', alignItems: 'center', gap: 16, padding: '0 20px', background: isLead ? YEL : isArg ? '#F6B4AE' : CREAM, border: `5px solid ${INK}`, borderRadius: 16, boxShadow: '0 6px 0 rgba(0,0,0,0.4)', fontFamily: LILITA, color: INK, zIndex: isLead ? 5 : 1}}>
				<span style={{fontSize: 44, width: 54, textAlign: 'center'}}>{ks > 0.5 ? i + 1 : i0 + 1}</span>
				<BallI k={r.k} d={60} mood={isLead ? 'happy' : isArg ? 'shock' : r.pts === 3 ? 'smug' : r.pts === 0 ? 'sad' : 'neutral'} blink={blinkAt(f, i)} talk={talkOf(f, r.k)} />
				<span style={{fontSize: 44, width: 390}}>{TEAMS[r.k].n}</span>
				{[r.pj, r.g, r.e, r.p].map((v, j) => <span key={j} style={{fontSize: 40, width: 100, textAlign: 'center'}}>{v}</span>)}
				<span style={{fontSize: 40, width: 100, textAlign: 'center', color: dg > 0 ? '#1F7A3A' : dg < 0 ? '#B3261E' : INK}}>{dg > 0 ? '+' + dg : dg}</span>
				<span style={{fontSize: 46, width: 100, textAlign: 'center'}}>{r.pts}</span>
			</div>,
		);
	});
	if (f >= lead) out.push(<div key="cr" style={{position: 'absolute', left: 1560, top: y0 + 52 - 30, transform: `translate(-50%,-50%) scale(${backOut((f - lead) / 12)}) rotate(12deg)`, zIndex: 9}}><Stamp text="¡LÍDER!" col="#E2453C" p={1} size={50} /></div>);
	out.push(<ReactCam key="rc" f={f} k="COL" side="r" mood="happy" ids={['t3']} y={700} />);
	out.push(<ReactCam key="ra" f={f} k="ARG" side="l" mood="shock" ids={['t4']} y={760} />);
	out.push(<ReactCam key="rp" f={f} k="PRY" side="r" mood="smug" ids={['t5']} y={760} />);
	out.push(<NarrCap key="nc" f={f} ids={['t0']} top={180} />);
	return <>{out}</>;
};

// ------------------------------------------------------------------ ELO (map)
const eloCam = (f: number): WCam => {
	if (f >= LS('g5') - 20) return {x: 1230, y: 1080, z: 1.5};
	if (f >= LS('g3') - 20) return {x: PC.ECU[0] + 200, y: PC.ECU[1] + 60, z: 2.3};
	if (f >= LS('g1') + F(1.2)) return {x: PC.ARG[0] + 260, y: PC.ARG[1] - 40, z: 1.6};
	return WIDE;
};
const EloUI: React.FC<{f: number; s: Seg; cam: WCam}> = ({f, s, cam}) => {
	const out: React.ReactNode[] = [];
	out.push(<Title key="t" text={<>ASÍ SE MOVIÓ EL <span style={{color: YEL}}>ELO</span></>} size={84} p={backOut((f - s.st) / 14)} style={{top: 40}} />);
	BY_ELO.forEach((k, i) => {
		const d = TEAMS[k].elo2 - TEAMS[k].elo;
		const [x, y] = toScreen(cam, PC[k][0], PC[k][1]);
		const p = backOut((f - LS('g1') - F(0.3) - i * 7) / 12);
		const big = (k === 'ARG' && f >= LS('g1') + F(1.2) && f < LS('g3') - 20) || (k === 'ECU' && f >= LS('g3') - 20 && f < LS('g5') - 20) || ((k === 'COL' || k === 'BRA') && f >= LS('g5') - 20);
		out.push(<div key={k} style={{position: 'absolute', left: x, top: y, zIndex: big ? 5 : 1}}><Chip p={p * (big ? 1.5 : 1)} bg={d > 0 ? '#3DBE6A' : '#E2453C'} col="#fff" size={34} style={{textShadow: `0 3px 0 ${INK}`}}>{d > 0 ? '▲ +' + d : '▼ ' + d}</Chip></div>);
	});
	// old -> new counter for the team in focus
	const foc: K | null = f >= LS('g5') - 20 ? null : f >= LS('g3') - 20 ? 'ECU' : f >= LS('g1') + F(1.2) ? 'ARG' : null;
	if (foc) {
		const st = foc === 'ECU' ? LS('g3') - 20 : LS('g1') + F(1.2);
		const v = Math.round(lerp(TEAMS[foc].elo, TEAMS[foc].elo2, easeInOut(clamp01((f - st - 20) / 60))));
		out.push(
			<div key="cnt" style={{position: 'absolute', left: 1480, top: 330, transform: `translate(-50%,-50%) scale(${backOut((f - st) / 12)})`, padding: '16px 30px', background: CREAM, border: `7px solid ${INK}`, borderRadius: 26, boxShadow: '0 10px 0 rgba(0,0,0,0.4)', textAlign: 'center'}}>
				<div style={{fontFamily: LILITA, fontSize: 40, color: INK}}>ELO {TEAMS[foc].n}</div>
				<div style={{fontFamily: LILITA, fontSize: 110, color: TEAMS[foc].elo2 > TEAMS[foc].elo ? '#1F7A3A' : '#B3261E', lineHeight: 1}}>{v}</div>
				<div style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 24, color: '#6B6255'}}>ANTES: {TEAMS[foc].elo}</div>
			</div>,
		);
	}
	if (f >= LS('g3') + F(vd('g3') * 0.6) && f < LS('g5') - 20) {
		const p = backOut((f - LS('g3') - F(vd('g3') * 0.6)) / 12);
		out.push(<div key="vs" style={{position: 'absolute', left: 1480, top: 560}}><Chip p={p} bg="#0A1A3D" col="#fff" size={38}>URUGUAY {TEAMS.URY.elo2} · ECUADOR {TEAMS.ECU.elo2}</Chip></div>);
	}
	out.push(<ReactCam key="ra" f={f} k="ARG" side="l" mood="angry" ids={['g2']} />);
	out.push(<ReactCam key="re" f={f} k="ECU" side="l" mood="smug" ids={['g4']} />);
	out.push(<NarrCap key="nc" f={f} ids={['g1', 'g3', 'g5']} top={1000} />);
	return <>{out}</>;
};

// ------------------------------------------------------------------ PRENSA (press room)
const Mic: React.FC<{x: number; col: string; h: number; rot: number}> = ({x, col, h, rot}) => (
	<div style={{position: 'absolute', left: x, top: 690 - h, transform: `rotate(${rot}deg)`, transformOrigin: '50% 100%'}}>
		<div style={{width: 12, height: h, background: '#2B2B2B', marginLeft: 22, border: `3px solid ${INK}`}} />
		<div style={{position: 'absolute', top: -60, left: 4, width: 48, height: 72, borderRadius: 24, background: '#3A3A3A', border: `5px solid ${INK}`}} />
		<div style={{position: 'absolute', top: 2, left: 0, width: 56, height: 34, borderRadius: 8, background: col, border: `4px solid ${INK}`}} />
	</div>
);
const PrensaScene: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const out: React.ReactNode[] = [];
	const u = f - s.st;
	const who: K = f >= LS('q6') - 10 ? 'COL' : f >= LS('q4') - 10 ? 'BOL' : 'ARG';
	const swap = who === 'COL' ? LS('q6') - 10 : LS('q4') - 10;
	const z = 1 + 0.06 * clamp01(u / s.len);
	const room: React.ReactNode[] = [];
	// backdrop with logos
	room.push(<AbsoluteFill key="wall" style={{background: '#0E2350'}} />);
	for (let r = 0; r < 6; r++) for (let c = 0; c < 9; c++) {
		room.push(<div key={`l${r}_${c}`} style={{position: 'absolute', left: 30 + c * 220 + (r % 2) * 110, top: 20 + r * 115, fontFamily: LILITA, fontSize: 26, color: r % 2 ? '#FFD23F' : '#fff', opacity: 0.55, textAlign: 'center', lineHeight: 1}}>LA LIGA DE<br />SELECCIONES</div>);
	}
	// speaker
	const sp = who === 'ARG' ? backOut((u - 4) / 14) : backOut((f - swap) / 14);
	room.push(<div key="spk" style={{position: 'absolute', left: 960, top: 440 + (talkOf(f, who) ? -Math.abs(Math.sin(f / 7)) * 8 : 0), transform: `translate(-50%,-50%) scale(${sp})`}}><BallI k={who} d={330} mood={who === 'ARG' ? (f >= LS('q3') ? 'angry' : 'worried') : who === 'COL' ? 'happy' : 'smug'} talk={talkOf(f, who)} look={[0, 0.2]} blink={blinkAt(f, 3)} /></div>);
	// desk
	room.push(<div key="desk" style={{position: 'absolute', left: 260, top: 680, width: 1400, height: 420, background: 'linear-gradient(180deg, #1B2F63, #0A1A3D)', border: `7px solid ${INK}`, borderRadius: '18px 18px 0 0'}} />);
	room.push(<div key="desk2" style={{position: 'absolute', left: 260, top: 680, width: 1400, height: 40, background: '#FFD23F', border: `7px solid ${INK}`}} />);
	room.push(<div key="dlogo" style={{position: 'absolute', left: 960, top: 860, transform: 'translate(-50%,-50%) scale(0.75)'}}><LeagueLogo /></div>);
	// name plate
	room.push(<div key="plate" style={{position: 'absolute', left: 960, top: 650, transform: `translate(-50%,-50%) scale(${sp})`, padding: '6px 30px', background: CREAM, border: `5px solid ${INK}`, borderRadius: 10, fontFamily: LILITA, fontSize: 40, color: INK}}>{TEAMS[who].n}</div>);
	const micCols = ['#E2453C', '#3DBE6A', '#FFD23F', '#5CBFEB', '#fff', '#F28C28', '#9B5DE5'];
	micCols.forEach((c, i) => room.push(<Mic key={'m' + i} x={740 + i * 62} col={c} h={26 + (i % 3) * 14} rot={(i - 3) * 9} />));
	out.push(<div key="room" style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: '50% 45%'}}>{room}</div>);
	// camera flashes
	for (const fl of FLASHES) {
		const d = f - fl.f;
		if (d < 0 || d > 8) continue;
		out.push(<div key={'fl' + fl.f} style={{position: 'absolute', left: fl.x - 220, top: fl.y - 220, width: 440, height: 440, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.95), rgba(255,255,255,0) 65%)', opacity: 1 - d / 8}} />);
		if (d < 3) out.push(<AbsoluteFill key={'fa' + fl.f} style={{background: '#fff', opacity: 0.18 * (1 - d / 3)}} />);
	}
	// reporters' heads silhouettes in the front row
	const heads = Array.from({length: 9}, (_, i) => <div key={'h' + i} style={{position: 'absolute', left: 60 + i * 215 + Math.sin(f / 40 + i) * 4, top: 960 + (i % 2) * 30, width: 190, height: 220, borderRadius: '95px 95px 30px 30px', background: '#06101F', border: `5px solid ${INK}`}} />);
	out.push(<div key="hd">{heads}</div>);
	// journalist question bubbles (narrator voice)
	for (const id of ['q2', 'q4', 'q6']) {
		const uu = f - LS(id);
		if (uu < -6 || f > LE(id) + 30) continue;
		out.push(<div key={'jq' + id} style={{position: 'absolute', left: 120, top: 860}}><Chip p={backOut((uu + 6) / 12) * (1 - easeInOut((f - LE(id) - 16) / 12))} bg="#0A1A3D" col="#fff" size={30}>🎤 PERIODISTA</Chip></div>);
		out.push(<Bubble key={'jb' + id} x={420} y={790} text={textOf(id)} u={uu} dur={vd(id)} side="l" size={42} />);
	}
	for (const id of ['q3', 'q5', 'q7']) {
		if (f < LS(id) || f > LE(id) + 30) continue;
		out.push(<Bubble key={'sb' + id} x={1400} y={330} text={textOf(id)} u={f - LS(id)} dur={vd(id)} side="l" size={44} />);
	}
	out.push(<NarrCap key="nc" f={f} ids={['q1']} top={120} />);
	out.push(<div key="ch" style={{position: 'absolute', left: 1700, top: 70}}><Chip p={backOut(u / 12)} bg="#E2453C" col="#fff" size={34}>● EN VIVO · RUEDA DE PRENSA</Chip></div>);
	return <>{out}</>;
};

// ------------------------------------------------------------------ PRONÓSTICO J2 (map)
const J2: [K, K, [number, number, number], string, string][] = [
	['BRA', 'URY', [60, 24, 17], 'k2', 'k3'],
	['BOL', 'COL', [16, 23, 60], 'k4', 'k5'],
	['PER', 'ARG', [13, 22, 65], 'k6', 'k7'],
];
const J2ALL: [K, K][] = [['PER', 'ARG'], ['VEN', 'ECU'], ['CHL', 'PRY'], ['BOL', 'COL'], ['BRA', 'URY']];
const prodCam = (f: number): WCam => {
	for (let i = J2.length - 1; i >= 0; i--) if (f >= LS(J2[i][3]) - 30) { const [x, y] = PC[J2[i][0]]; const z = J2[i][0] === 'BRA' ? 1.5 : 2.6; return {x: x - 330 / z, y: y + 40, z}; }
	return WIDE;
};
const ProdUI: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const out: React.ReactNode[] = [];
	out.push(<Title key="t" text={<>JORNADA 2 · <span style={{color: YEL}}>EL ELO DICE...</span></>} size={78} p={backOut((f - s.st) / 14)} style={{top: 30}} />);
	// all fixtures during k1
	if (f < LS('k2') - 10) {
		J2ALL.forEach(([h, a], i) => {
			const p = backOut((f - LS('k1') - i * 7) / 12) * (1 - easeInOut((f - LS('k2') + 24) / 12));
			const hot = f >= LS('k1b') ? (h === 'VEN' || h === 'CHL') : false;
			out.push(
				<div key={h} style={{position: 'absolute', left: 960, top: 250 + i * 145, transform: `translate(-50%,-50%) scale(${p * (hot ? 1.06 : 1)})`, width: 820, height: 118, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, background: hot ? YEL : CREAM, border: `6px solid ${INK}`, borderRadius: 22, boxShadow: '0 8px 0 rgba(0,0,0,0.4)', fontFamily: LILITA, fontSize: 48, color: INK}}>
					<span style={{width: 250, textAlign: 'right'}}>{TEAMS[h].n}</span>
					<BallI k={h} d={86} mood="cool" blink={blinkAt(f, i)} />
					<span style={{fontSize: 40, color: '#E2453C'}}>VS</span>
					<BallI k={a} d={86} mood="cool" blink={blinkAt(f, i + 5)} />
					<span style={{width: 250}}>{TEAMS[a].n}</span>
				</div>,
			);
		});
	}
	for (const [h, a, v, idN, idT] of J2) {
		if (f < LS(idN) - 10 || f > LE(idT) + 26) continue;
		out.push(<ProbPanel key={'p' + h} f={f} id={idN} h={h} a={a} v={v} top={560} title={`${TEAMS[h].n} – ${TEAMS[a].n}`} hold={vd(idT) + 0.9} />);
		out.push(<ReactCam key={'r' + h} f={f} k={idT === 'k7' ? 'PER' : idT === 'k5' ? 'BOL' : 'URY'} side="r" mood="smug" ids={[idT]} />);
	}
	out.push(<NarrCap key="nc" f={f} ids={['k2', 'k4', 'k6']} top={1010} />);
	return <>{out}</>;
};

// ------------------------------------------------------------------ CIERRE
const CierreUI: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const out: React.ReactNode[] = [];
	const u = f - s.st;
	out.push(<AbsoluteFill key="dim" style={{background: 'rgba(7,14,34,0.35)'}} />);
	const q = LS('z2');
	if (f < q) {
		const pOut = 1 - easeInOut((f - q + 16) / 14);
		out.push(<div key="j2" style={{position: 'absolute', left: 960, top: 200}}><Chip p={backOut(u / 14) * pOut} bg="#E2453C" col="#fff" size={70} style={{textShadow: `0 4px 0 ${INK}`}}>PRÓXIMA JORNADA</Chip></div>);
		([['BOL', 'COL', 'z1', 0.05, '🏔️ 3.600 m'], ['BRA', 'URY', 'z1', 0.6, '🔥 CLÁSICO']] as [K, K, string, number, string][]).forEach(([h, a2, id, fr, tag], i) => {
			const p = backOut((f - LS(id) - F(vd(id) * fr)) / 12) * pOut;
			out.push(
				<div key={'fx' + i} style={{position: 'absolute', left: 960, top: 420 + i * 230, transform: `translate(-50%,-50%) scale(${p})`, display: 'flex', alignItems: 'center', gap: 30, padding: '18px 40px', background: CREAM, border: `7px solid ${INK}`, borderRadius: 28, boxShadow: '0 10px 0 rgba(0,0,0,0.4)', fontFamily: LILITA, fontSize: 60, color: INK}}>
					<BallI k={h} d={130} mood={h === 'BOL' ? 'smug' : 'cool'} look={[0.5, 0]} blink={blinkAt(f, i)} />
					<span style={{width: 260, textAlign: 'center'}}>{TEAMS[h].n}</span>
					<span style={{color: '#E2453C'}}>VS</span>
					<span style={{width: 260, textAlign: 'center'}}>{TEAMS[a2].n}</span>
					<BallI k={a2} d={130} mood={a2 === 'COL' ? 'worried' : 'angry'} look={[-0.5, 0]} blink={blinkAt(f, i + 3)} />
					<span style={{position: 'absolute', right: -30, top: -34, background: '#0A1A3D', color: '#fff', border: `5px solid ${INK}`, borderRadius: 14, padding: '4px 14px', fontSize: 32, transform: 'rotate(6deg)'}}>{tag}</span>
				</div>,
			);
		});
	} else out.push(<div key="lg" style={{position: 'absolute', left: 960, top: 230, transform: 'translate(-50%,-50%)'}}><LeagueLogo s={1.1} p={backOut((f - q) / 16)} /></div>);
	out.push(<div key="q" style={{position: 'absolute', left: 960, top: 470}}><Chip p={backOut((f - q) / 12)} bg={CREAM} size={64}>¿QUIÉN GANA LA LIGA?</Chip></div>);
	out.push(<div key="c" style={{position: 'absolute', left: 960, top: 580}}><Chip p={backOut((f - q - F(1.8)) / 12)} bg="#0A1A3D" col="#fff" size={44}>💬 DÉJALO EN LOS COMENTARIOS</Chip></div>);
	const sb = q + F(vd('z2') * 0.5);
	const press = f >= sb + F(1.0) && f < sb + F(1.25);
	out.push(
		<div key="sub" style={{position: 'absolute', left: 960, top: 720, transform: `translate(-50%,-50%) scale(${backOut((f - sb) / 12) * (press ? 0.92 : 1)})`, padding: '18px 54px', background: f >= sb + F(1.1) ? '#6B6B6B' : '#E2453C', border: `7px solid ${INK}`, borderRadius: 22, boxShadow: '0 10px 0 rgba(0,0,0,0.45)', fontFamily: LILITA, fontSize: 70, color: '#fff', textShadow: `0 4px 0 ${INK}`}}>
			{f >= sb + F(1.1) ? 'SUSCRITO ✓' : 'SUSCRÍBETE'}
		</div>,
	);
	BY_ELO.forEach((k, i) => {
		const x = 120 + i * 187;
		const y = 950 - Math.abs(Math.sin((f + i * 11) / 13)) * 40;
		out.push(<div key={k} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${backOut((f - q - i * 4) / 12)})`}}><BallI k={k} d={110} mood={k === 'COL' ? 'happy' : k === 'ARG' ? 'angry' : 'cool'} talk={0} look={[0, -0.6]} blink={blinkAt(f, i)} /></div>);
	});
	return <>{out}</>;
};

// ------------------------------------------------------------------ main
const MAPSEG = ['presenta', 'elo', 'pronostico', 'cierre'];
const camTarget = (f: number): WCam => {
	const s = SEGS[segAt(f)];
	if (s.t === 'presenta') return presentCam(f);
	if (s.t === 'elo') return eloCam(f);
	if (s.t === 'pronostico') return prodCam(f);
	if (s.t === 'cierre') { const u = (f - s.st) / s.len; return {x: 1290, y: 1240, z: 1.05 - 0.1 * u}; }
	return WIDE;
};
const mapFills = (f: number, t: string): Record<string, Fill> => {
	const fills: Record<string, Fill> = {};
	for (const k of BY_ELO) {
		if (t === 'presenta') {
			const shown = f >= LS('p' + k) - 10;
			const curr = f >= LS('p' + k) - 10 && f < LE('p' + k) + F(0.35);
			fills[k] = shown ? {color: BEIGE, flag: TEAMS[k].f, lift: curr ? 1 : 0} : {color: BEIGE};
		} else if (t === 'elo') {
			const d = TEAMS[k].elo2 - TEAMS[k].elo;
			const foc = (k === 'ARG' && f >= LS('g1') + F(1.2) && f < LS('g3') - 20) || (k === 'ECU' && f >= LS('g3') - 20 && f < LS('g5') - 20) || ((k === 'COL' || k === 'BRA') && f >= LS('g5') - 20);
			fills[k] = {color: d > 0 ? '#9BE0A8' : '#F2A49C', flag: TEAMS[k].f, flagOp: foc ? 1 : 0.45, lift: foc ? 1 : 0};
		} else if (t === 'pronostico') {
			const on = J2.find(([h, a, , n, tt]) => (k === h || k === a) && f >= LS(n) - 30 && f < LE(tt) + 26);
			fills[k] = {color: BEIGE, flag: TEAMS[k].f, flagOp: on ? 1 : 0.5, lift: on ? 1 : 0};
		} else fills[k] = {color: BEIGE, flag: TEAMS[k].f};
	}
	return fills;
};
export const VideoLiga: React.FC = () => {
	const f = useCurrentFrame();
	const s = SEGS[segAt(f)];
	let body: React.ReactNode = null;
	if (MAPSEG.includes(s.t)) {
		const cam = camAt(f);
		body = (
			<>
				<Atlas cam={cam} fills={mapFills(f, s.t)} faces={{}} dark={0.18} />
				{s.t === 'presenta' && <PresentaUI f={f} s={s} />}
				{s.t === 'elo' && <EloUI f={f} s={s} cam={cam} />}
				{s.t === 'pronostico' && <ProdUI f={f} s={s} />}
				{s.t === 'cierre' && <CierreUI f={f} s={s} />}
			</>
		);
	}
	if (s.t === 'hook') body = <HookScene f={f} s={s} />;
	if (s.t === 'reglas') body = <ReglasScene f={f} s={s} />;
	if (s.t === 'm1') body = <M1Scene f={f} s={s} />;
	if (s.t === 'm2') body = <M2Scene f={f} s={s} />;
	if (s.t === 'm3') body = <M3Scene f={f} s={s} />;
	if (s.t === 'm4') body = <M4Scene f={f} s={s} />;
	if (s.t === 'm5') body = <M5Scene f={f} s={s} />;
	if (s.t === 'tabla') body = <TablaScene f={f} s={s} />;
	if (s.t === 'prensa') body = <PrensaScene f={f} s={s} />;
	return (
		<AbsoluteFill style={{background: '#0A1430'}}>
			<Fonts />
			{body}
			{SEGS.slice(1).map((q) => <Wipe key={q.t} u={f - q.st} />)}
		</AbsoluteFill>
	);
};

// smoothed camera for the map scenes (resets to the new target behind each scene wipe)
const CAM: WCam[] = [];
{
	let x = WIDE.x, y = WIDE.y, z = Math.log(WIDE.z), x2 = x, y2 = y, z2 = z;
	let prevSeg = '';
	for (let f = 0; f < TOTAL; f++) {
		const tg = camTarget(f);
		const sg = SEGS[segAt(f)].t;
		if (sg !== prevSeg) { x = x2 = tg.x; y = y2 = tg.y; z = z2 = Math.log(tg.z); prevSeg = sg; }
		const a = sg === "presenta" ? 0.11 : 0.06;
		x += (tg.x - x) * a; y += (tg.y - y) * a; z += (Math.log(tg.z) - z) * a;
		x2 += (x - x2) * a; y2 += (y - y2) * a; z2 += (z - z2) * a;
		CAM.push({x: x2 + Math.sin(f / 300) * 6, y: y2 + Math.cos(f / 260) * 5, z: Math.exp(z2)});
	}
}
const camAt = (f: number) => CAM[Math.max(0, Math.min(TOTAL - 1, f))];

// La Liga de Selecciones · Episodio 1 (jornada 1)
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Fonts, LILITA, RUBIK} from '../fonts';
import {Atlas, Fill, BEIGE, INK, toScreen, FaceMood} from '../v12/Atlas';
import {WCam} from '../v5/WorldLayer5';
import {BallI, Bubble, Chip, Title, Trophy, Confetti, Stamp, clamp01, easeOut, easeInOut, backOut, blinkAt, YEL, CREAM} from '../abr/VideoAbr';
import {PitchBG, PlayersLayer, playersAt, ballWorld, Play, PCam, PL, PW} from './Pitch';
import SCRIPT from './script.json';
import VO from './vo.json';
import ELO from './elo.json';

export const FPS = 60;
export const F = (s: number) => Math.round(s * FPS);
const vd = (id: string) => (VO as Record<string, number>)[id] ?? 2.0;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ------------------------------------------------------------------ teams
type K = 'ARG' | 'BRA' | 'COL' | 'URY' | 'ECU' | 'PRY' | 'CHL' | 'PER' | 'VEN' | 'BOL';
export const TEAMS: Record<K, {n: string; f: string; c: [string, string]; city: string; elo: number}> = {
	ARG: {n: 'ARGENTINA', f: 'ar', c: ['#74ACDF', '#FFFFFF'], city: 'Buenos Aires', elo: 0},
	BRA: {n: 'BRASIL', f: 'br', c: ['#FFDF00', '#009C3B'], city: 'Río de Janeiro', elo: 0},
	COL: {n: 'COLOMBIA', f: 'co', c: ['#FCD116', '#003893'], city: 'Barranquilla', elo: 0},
	URY: {n: 'URUGUAY', f: 'uy', c: ['#7CB9E8', '#FFFFFF'], city: 'Montevideo', elo: 0},
	ECU: {n: 'ECUADOR', f: 'ec', c: ['#FFDD00', '#034EA2'], city: 'Quito', elo: 0},
	PRY: {n: 'PARAGUAY', f: 'py', c: ['#D52B1E', '#FFFFFF'], city: 'Asunción', elo: 0},
	CHL: {n: 'CHILE', f: 'cl', c: ['#D52B1E', '#0039A6'], city: 'Santiago', elo: 0},
	PER: {n: 'PERÚ', f: 'pe', c: ['#D91023', '#FFFFFF'], city: 'Lima', elo: 0},
	VEN: {n: 'VENEZUELA', f: 've', c: ['#7B1E2B', '#FFCC00'], city: 'Caracas', elo: 0},
	BOL: {n: 'BOLIVIA', f: 'bo', c: ['#007934', '#F9E300'], city: 'La Paz', elo: 0},
};
const EN: Record<string, K> = {Argentina: 'ARG', Brazil: 'BRA', Colombia: 'COL', Uruguay: 'URY', Ecuador: 'ECU', Paraguay: 'PRY', Chile: 'CHL', Peru: 'PER', Venezuela: 'VEN', Bolivia: 'BOL'};
for (const [n, v] of Object.entries(ELO as Record<string, number>)) TEAMS[EN[n]].elo = v;
export const BY_ELO = (Object.keys(TEAMS) as K[]).sort((a, b) => TEAMS[b].elo - TEAMS[a].elo);

// ------------------------------------------------------------------ timeline
type Who = 'N' | 'R' | K;
export type Line = {id: string; who: Who; text: string; at: number; dur: number};
export type Seg = {t: string; st: number; len: number; lines: Line[]};
const SCR = SCRIPT as unknown as [string, [string, Who, string][]][];
export const BUILD = ['hook', 'reglas', 'presenta', 'm1'];
const PRE: Record<string, number> = {hook: 0.8, reglas: 0.5, presenta: 0.6, m1: 1.0};
const GAP: Record<string, number> = {
	h1: 0.4, h2: 0.8, h3: 0.3, h4: 0.9, h5: 0.6, h6: 0.3,
	r1: 0.4, r2: 0.3,
	p1: 0.3, pARG: 0.35, pCOL: 0.35, pBRA: 0.35, pURY: 0.35, pECU: 0.35, pPRY: 0.35, pCHL: 0.35, pVEN: 0.35, pPER: 0.35, pBOL: 0.45,
	a1: 2.4, a2: 1.0, a3: 0.2, a4: 2.2, a5: 0.2, a6: 2.6, a7: 0.3, a8: 0.2,
};
const TAIL: Record<string, number> = {hook: 2.2, reglas: 0.6, presenta: 0.4, m1: 1.0};
export const SEGS: Seg[] = [];
let T = 0;
for (const [t, ls] of SCR) {
	if (!BUILD.includes(t)) continue;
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
export const LS = (id: string) => { for (const s of SEGS) { const l = s.lines.find((q) => q.id === id); if (l) return s.st + F(l.at); } return 1e9; };
export const LE = (id: string) => LS(id) + F(vd(id));
const lineAt = (f: number) => { const s = SEGS[segAt(f)]; return s.lines.find((l) => f >= s.st + F(l.at) && f < s.st + F(l.at + l.dur)); };
const talkOf = (f: number, who: Who) => { const l = lineAt(f); if (!l || l.who !== who) return 0; const u = f - LS(l.id); if (u > F(l.dur) - 4) return 0; return 0.5 + 0.5 * Math.sin(u * 0.9) * Math.sin(u * 0.37 + 1); };
const textOf = (id: string) => { for (const s of SEGS) { const l = s.lines.find((q) => q.id === id); if (l) return l.text; } return ''; };

// ------------------------------------------------------------------ plays for Argentina–Ecuador
// shot / header lands on a given word fraction of the commentary line
const at = (id: string, frac: number) => LS(id) + F(vd(id) * frac);
const P_KICK: Play = {att: 'h', t0: 0, out: 'none', end: 0, evs: [
	{t: 0, x: 52.5, y: 34, who: 9}, {t: 24, x: 46, y: 30, who: 6, kind: 'pass'}, {t: 60, x: 40, y: 14, who: 5, kind: 'pass'}, {t: 95, x: 34, y: 24, who: 2, kind: 'pass'},
	{t: 130, x: 47, y: 38, who: 7, kind: 'pass'}, {t: 165, x: 56, y: 52, who: 10, kind: 'pass'}, {t: 200, x: 62, y: 56, who: 10, kind: 'dribble'}, {t: 235, x: 52, y: 40, who: 6, kind: 'pass'},
	{t: 270, x: 60, y: 22, who: 8, kind: 'pass'}, {t: 300, x: 66, y: 20, who: 8, kind: 'dribble'}, {t: 335, x: 55, y: 34, who: 6, kind: 'pass'}, {t: 370, x: 47, y: 50, who: 7, kind: 'pass'},
	{t: 405, x: 58, y: 46, who: 9, kind: 'pass'}, {t: 440, x: 50, y: 30, who: 6, kind: 'pass'}, {t: 480, x: 57, y: 16, who: 8, kind: 'pass'}, {t: 520, x: 49, y: 26, who: 5, kind: 'pass'}]};
const mkPost = (shotAt: number): Play => {
	const s = 112;
	return {att: 'h', t0: shotAt - s, out: 'post', end: s + 70, evs: [
		{t: 0, x: 50, y: 40, who: 6}, {t: 26, x: 60, y: 52, who: 10, kind: 'pass'}, {t: 52, x: 70, y: 50, who: 10, kind: 'dribble'},
		{t: 78, x: 80, y: 38, who: 9, kind: 'pass'}, {t: 96, x: 86, y: 33, who: 9, kind: 'dribble'}, {t: s, x: 105, y: 30.4, z: 1.6, who: 9, kind: 'shot'}]};
};
const mkSave = (shotAt: number): Play => {
	const s = 108;
	return {att: 'h', t0: shotAt - s, out: 'save', end: s + 70, evs: [
		{t: 0, x: 56, y: 30, who: 6}, {t: 28, x: 70, y: 14, who: 8, kind: 'pass'}, {t: 60, x: 88, y: 10, who: 8, kind: 'dribble'},
		{t: 92, x: 98, y: 34, z: 2.2, who: 9, kind: 'cross'}, {t: s, x: 105, y: 37.5, z: 1.8, who: 9, kind: 'head'}]};
};
const P_ECU: Play = {att: 'a', t0: 0, out: 'none', end: 0, evs: [
	{t: 0, x: 40, y: 34, who: 6}, {t: 30, x: 48, y: 18, who: 8, kind: 'pass'}, {t: 62, x: 58, y: 16, who: 8, kind: 'dribble'}, {t: 95, x: 52, y: 36, who: 6, kind: 'pass'},
	{t: 130, x: 60, y: 50, who: 10, kind: 'pass'}, {t: 165, x: 66, y: 48, who: 10, kind: 'dribble'}, {t: 200, x: 56, y: 34, who: 9, kind: 'pass'}, {t: 240, x: 46, y: 26, who: 5, kind: 'pass'},
	{t: 280, x: 52, y: 44, who: 7, kind: 'pass'}, {t: 320, x: 60, y: 30, who: 9, kind: 'pass'}]};
type Sched = {p: Play; from: number; to: number; min: [number, number]};
const m1Sched = (): Sched[] => {
	if (!BUILD.includes('m1')) return [];
	const s = segOf('m1');
	const post = mkPost(at('a3', 0.5)), save = mkSave(at('a5', 0.52));
	return [
		{p: {...P_KICK, t0: s.st}, from: s.st, to: post.t0, min: [1, 18]},
		{p: post, from: post.t0, to: LS('a5') - 20, min: [23, 24]},
		{p: save, from: LS('a5') - 20 < save.t0 ? save.t0 : LS('a5') - 20, to: LS('a7') - 10, min: [61, 62]},
		{p: {...P_ECU, t0: LS('a7') - 10}, from: LS('a7') - 10, to: s.st + s.len, min: [90, 93]},
	];
};
const SCHED = m1Sched();
// whistle frame
const WHISTLE = BUILD.includes('m1') ? at('a7', 0.62) : 1e9;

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
	sfx.push([at('h2', 0.25), 'LG:post_hit', 0.6]);
	sfx.push([at('h2', 0.25) + 4, 'LG:near_miss', 0.5]);
	sfx.push([LS('h3') + 4, 'sfx3/deephit', 0.45]);
	sfx.push([at('h4', 0.15), 'LG:net', 0.6]);
	sfx.push([at('h4', 0.15), 'LG:goal_roar', 0.5]);
	sfx.push([LS('h5') + F(vd('h5') * 0.55), 'sfx3/trumpet', 0.4]);
	sfx.push([LS('h6') + F(vd('h6') * 0.62), 'sfx3/impact', 0.6]);
	// reglas / presenta
	sfx.push([LS('r1') + 10, 'sfx3/uipop', 0.4]);
	sfx.push([LS('r2') + 10, 'sfx3/uipop', 0.4]);
	for (const k of BY_ELO) sfx.push([LS('p' + k) - 6, 'sfx3/swish', 0.35]);
	// match 1
	if (BUILD.includes('m1')) {
		const s = segOf('m1');
		for (let t = s.st; t < s.st + s.len; t += F(21)) sfx.push([t, 'LG:crowd_loop', 0.35]);
		sfx.push([s.st + F(0.6), 'LG:whistle_short', 0.6]);
		sfx.push([LS('a2') + 8, 'sfx3/uipop', 0.4]);
		const post = SCHED[1].p, save = SCHED[2].p;
		for (const pl of [post, save]) for (const e of pl.evs.slice(1)) sfx.push([pl.t0 + e.t - 2, 'LG:kick', 0.35]);
		sfx.push([post.t0 + post.evs[post.evs.length - 1].t, 'LG:post_hit', 0.7]);
		sfx.push([post.t0 + post.evs[post.evs.length - 1].t + 3, 'LG:near_miss', 0.55]);
		sfx.push([save.t0 + save.evs[save.evs.length - 1].t + 2, 'LG:save_crowd', 0.55]);
		sfx.push([WHISTLE, 'LG:whistle_end', 0.65]);
	}
	return {total: TOTAL, sfx, music: [[0, 'm_tense'], [segOf('reglas').st, 'Hyperfun'], ...(BUILD.includes('m1') ? [[segOf('m1').st, 'NONE']] : [])]};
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
	// stinger between scenes: diagonal bars in league colours with the ball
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
		<div style={{background: '#E2453C', color: '#fff', padding: '4px 16px', fontSize: 36, display: 'flex', alignItems: 'center', minWidth: 96, justifyContent: 'center'}}>{min}</div>
	</div>
);
// commentator lower third
const Relator: React.FC<{f: number}> = ({f}) => {
	const l = lineAt(f);
	if (!l || l.who !== 'R') return null;
	const u = f - LS(l.id), D = F(l.dur);
	const p = backOut(u / 12) * (1 - easeInOut((u - D - 6) / 10));
	const chars = Math.ceil(l.text.length * clamp01(u / (D * 0.92)));
	return (
		<div style={{position: 'absolute', left: 960, bottom: 54, transform: `translateX(-50%) scale(${p})`, transformOrigin: '50% 100%', display: 'flex', alignItems: 'center', gap: 0, maxWidth: 1500}}>
			<div style={{width: 96, height: 96, borderRadius: '50%', background: '#E2453C', border: `6px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2, boxShadow: '0 6px 0 rgba(0,0,0,0.4)'}}>
				<svg width={50} height={62} viewBox="0 0 50 62"><rect x={14} y={2} width={22} height={34} rx={11} fill="#fff" stroke={INK} strokeWidth={4} /><path d="M6 26 Q6 46 25 46 Q44 46 44 26 M25 46 V58 M14 58 H36" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" /></svg>
			</div>
			<div style={{marginLeft: -24, padding: '12px 30px 12px 44px', background: '#fff', border: `5px solid ${INK}`, borderRadius: 18, boxShadow: '0 7px 0 rgba(0,0,0,0.35)'}}>
				<div style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 18, color: '#E2453C', letterSpacing: 2}}>EL RELATOR</div>
				<div style={{fontFamily: LILITA, fontSize: 40, color: INK, lineHeight: 1.1}}><span>{l.text.slice(0, chars)}</span><span style={{opacity: 0}}>{l.text.slice(chars)}</span></div>
			</div>
		</div>
	);
};
// big reaction cam in a corner for a team's line
const ReactCam: React.FC<{f: number; k: K; side: 'l' | 'r'; mood: FaceMood; show: boolean; ids: string[]}> = ({f, k, side, mood, show, ids}) => {
	const act = ids.map((id) => [LS(id), LE(id)]).find(([a, b]) => f >= a - 12 && f < b + 30);
	if (!act || !show) return null;
	const u = f - act[0];
	const p = backOut((u + 12) / 14) * (1 - easeInOut((f - act[1] - 14) / 14));
	const x = side === 'l' ? 230 : 1690;
	const id = ids.find((q) => LS(q) === act[0])!;
	return (
		<>
			<div style={{position: 'absolute', left: x, top: 820, transform: `translate(-50%,-50%) translateX(${(1 - p) * (side === 'l' ? -400 : 400)}px)`}}>
				<div style={{position: 'absolute', left: -150, top: -150, width: 300, height: 300, borderRadius: '50%', background: `radial-gradient(circle, ${TEAMS[k].c[0]}99, transparent 70%)`}} />
				<div style={{transform: `translateY(${talkOf(f, k) > 0 ? -Math.abs(Math.sin(f / 7)) * 12 : 0}px)`}}><BallI k={k} d={250} mood={mood} talk={talkOf(f, k)} look={[side === 'l' ? 0.5 : -0.5, -0.1]} blink={blinkAt(f, k.charCodeAt(0))} /></div>
			</div>
			<Bubble x={side === 'l' ? 330 : 1590} y={640} text={textOf(id)} u={f - LS(id)} dur={vd(id)} side={side === 'l' ? 'r' : 'l'} size={40} />
		</>
	);
};
const GolText: React.FC<{u: number; col: string; text?: string}> = ({u, col, text = '¡GOOOL!'}) => {
	if (u < 0 || u > 120) return null;
	const p = backOut(u / 12) * (1 - easeInOut((u - 100) / 20));
	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
			<div style={{transform: `scale(${p}) rotate(${-6 + Math.sin(u / 6) * 2}deg)`, fontFamily: LILITA, fontSize: 260, color: col, WebkitTextStroke: `18px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 16px 0 ${INK}`}}>{text}</div>
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------ match renderer (used by the hook and by the match scenes)
const pitchCam = (bx: number, zoom = 1, by = 34): PCam => ({lx: Math.max(28, Math.min(70 + (zoom - 1) * 52, bx - (zoom - 1) * 6)), ly: 31 + (by - 34) * 0.12 * (zoom - 1), dist: 44, h: 19, F: 1950 * zoom});
const MatchView: React.FC<{f: number; pl: Play | null; u: number; h: K; a: K; flash?: number; netH?: number; zoom?: number; camX?: number}> = ({f, pl, u, h, a, flash = 0, netH = 0, zoom = 1, camX}) => {
	const ball = ballWorld(pl, u);
	const c = pitchCam(camX ?? ball[0], zoom, ball[1]);
	return (
		<>
			<PitchBG c={c} f={f} home={TEAMS[h].c} away={TEAMS[a].c} flash={flash} netH={netH} />
			<PlayersLayer c={c} sprites={playersAt(pl, u, f, flash)} ball={ball} home={TEAMS[h].f} away={TEAMS[a].f} f={f} />
		</>
	);
};

// ------------------------------------------------------------------ HOOK
const HOOK_POST = mkPost(0); // played inside the hook with its own clock
const HOOK_GOAL: Play = {att: 'h', t0: 0, out: 'goal', end: 0, evs: [
	{t: 0, x: 70, y: 8, who: 8}, {t: 34, x: 92, y: 6, who: 8, kind: 'dribble'}, {t: 62, x: 99, y: 35, z: 2.4, who: 9, kind: 'cross'}, {t: 76, x: 105, y: 32, z: 1.6, who: 9, kind: 'head'}]};
const HookScene: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const out: React.ReactNode[] = [];
	const u = f - s.st;
	const h2 = LS('h2') - F(0.25), h3 = LS('h3') - 6, h4 = LS('h4') - F(0.15), h5 = LS('h5') - 6, h6 = LS('h6') - 6;
	// stage A: logo intro (spotlights + 10 balls + trophy)
	if (f < h2) {
		const k = u;
		out.push(<AbsoluteFill key="bg" style={{background: 'radial-gradient(ellipse at 50% 60%, #1F3B7A, #070E22 70%)'}} />);
		// spotlight beams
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
			const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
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
	// stage B: the post (Argentina)
	if (f >= h2 && f < h3) {
		const pu = f - h2 + 40;
		out.push(<MatchView key="m" f={f} pl={HOOK_POST} u={pu} h="ARG" a="ECU" zoom={1.5} />);
		out.push(<ScoreBug key="sb" h="ARG" a="ECU" gh={0} ga={0} min="23'" />);
		const hit = pu - HOOK_POST.evs[HOOK_POST.evs.length - 1].t;
		if (hit > 0 && hit < 50) out.push(<AbsoluteFill key="sh" style={{background: '#fff', opacity: 0.35 * (1 - hit / 12)}} />);
	}
	// stage C: 0-0 card
	if (f >= h3 && f < h4) {
		const k = f - h3;
		out.push(<AbsoluteFill key="bg" style={{background: 'radial-gradient(circle at 50% 50%, #2A4A8F, #0A1430 75%)'}} />);
		out.push(<div key="l" style={{position: 'absolute', left: 520, top: 520, transform: `translate(-50%,-50%) scale(${backOut(k / 12)})`}}><BallI k="ARG" d={300} mood="shock" look={[0.5, 0]} blink={blinkAt(f, 1)} /></div>);
		out.push(<div key="r" style={{position: 'absolute', left: 1400, top: 520, transform: `translate(-50%,-50%) scale(${backOut((k - 4) / 12)})`}}><BallI k="ECU" d={300} mood="cool" look={[-0.5, 0]} blink={blinkAt(f, 2)} /></div>);
		out.push(<div key="s" style={{position: 'absolute', left: 960, top: 520, transform: `translate(-50%,-50%) scale(${backOut((k - 8) / 12)})`, fontFamily: LILITA, fontSize: 220, color: '#fff', WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 12px 0 ${INK}`}}>0-0</div>);
	}
	// stage D: the 88th-minute header (Uruguay)
	if (f >= h4 && f < h5) {
		const pu = f - h4 + 60;
		const g = pu - HOOK_GOAL.evs[HOOK_GOAL.evs.length - 1].t;
		out.push(<MatchView key="m" f={f} pl={HOOK_GOAL} u={pu} h="URY" a="CHL" zoom={1.5} flash={g > 0 ? 1 : 0} netH={g > 0 && g < 30 ? Math.sin((g / 30) * Math.PI) : 0} />);
		out.push(<ScoreBug key="sb" h="URY" a="CHL" gh={g > 4 ? 1 : 0} ga={0} min="88'" />);
		out.push(<GolText key="gol" u={g - 4} col={TEAMS.URY.c[0]} />);
		out.push(<Confetti key="cf" u={g - 4} x={960} y={420} n={70} seed={4} />);
	}
	// stage E: table flash (Colombia first)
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
	// stage F: logo slam
	if (f >= h6) {
		const k = f - h6;
		out.push(<AbsoluteFill key="bg" style={{background: 'radial-gradient(ellipse at 50% 55%, #24489A, #070E22 72%)'}} />);
		out.push(<Confetti key="cf" u={k - F(vd('h6') * 0.62)} x={960} y={470} n={90} seed={8} />);
		const slam = F(vd('h6') * 0.62);
		const p = k < slam ? backOut(k / 16) * 0.8 : 0.8 + 0.2 * backOut((k - slam) / 10);
		out.push(<div key="lg" style={{position: 'absolute', left: 960, top: 470, transform: 'translate(-50%,-50%)'}}><LeagueLogo s={1.5} p={p} /></div>);
		out.push(<div key="j" style={{position: 'absolute', left: 960, top: 800}}><Chip p={backOut((k - slam - 8) / 12)} bg="#E2453C" col="#fff" size={58} style={{textShadow: `0 4px 0 ${INK}`}}>JORNADA 1</Chip></div>);
	}
	// hard-cut flashes
	for (const c of [h2, h3, h4, h5, h6]) { const k = f - c; if (k >= 0 && k < 8) out.push(<AbsoluteFill key={'fl' + c} style={{background: '#fff', opacity: 0.7 * (1 - k / 8)}} />); }
	return <>{out}</>;
};

// ------------------------------------------------------------------ REGLAS
const ReglasScene: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const u = f - s.st;
	const out: React.ReactNode[] = [];
	out.push(<div key="bgp" style={{position: 'absolute', inset: 0, filter: 'blur(6px) brightness(0.6)'}}><MatchView f={f} pl={null} u={0} h="ARG" a="ECU" camX={40 + u * 0.05} /></div>);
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
const presentCam = (f: number): WCam => {
	const s = segOf('presenta');
	let cur: K | null = null;
	for (const k of BY_ELO) if (f >= LS('p' + k) - 50) cur = k;
	if (!cur || f >= LS('p2')) return {x: 1290, y: 1240, z: 1.05};
	const [x, y, z] = PCAM[cur];
	const zz = Math.min(3.6, z * 0.75);
	return {x: x + 420 / zz, y, z: zz};
	void s;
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
	// mini ranking strip at the bottom: teams already presented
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
const M1Scene: React.FC<{f: number; s: Seg}> = ({f, s}) => {
	const out: React.ReactNode[] = [];
	const sc = SCHED.find((q) => f >= q.from && f < q.to) ?? SCHED[SCHED.length - 1];
	const pl = sc.p;
	let u = f - pl.t0;
	// idle plays loop their pass sequence
	if (pl.out === 'none') { const L = pl.evs[pl.evs.length - 1].t; u = u % (L + 1); }
	const frac = clamp01((f - sc.from) / Math.max(1, sc.to - sc.from));
	const min = Math.round(lerp(sc.min[0], sc.min[1], frac));
	const end = f >= WHISTLE;
	// camera eases into a closer shot around the chances
	const lastT = pl.evs[pl.evs.length - 1].t;
	const near = pl.out !== 'none' ? easeInOut(clamp01(1 - (lastT - u) / 110)) * (1 - easeInOut(clamp01((u - lastT - 70) / 60))) : 0;
	out.push(<MatchView key="mv" f={f} pl={pl} u={u} h="ARG" a="ECU" zoom={1 + near * 0.6} />);
	// replay-ish shake on post hit
	const hit = pl.out === 'post' ? u - lastT : -1;
	if (hit >= 0 && hit < 12) out.push(<AbsoluteFill key="fl" style={{background: '#fff', opacity: 0.4 * (1 - hit / 12)}} />);
	out.push(<ScoreBug key="sb" h="ARG" a="ECU" gh={0} ga={0} min={end ? 'FINAL' : min > 90 ? `90+${min - 90}'` : `${min}'`} p={easeOut((f - s.st) / 20)} />);
	// venue chip at the start
	const u0 = f - s.st;
	if (u0 < F(4)) out.push(<div key="venue" style={{position: 'absolute', left: 1650, top: 80}}><Chip p={backOut(u0 / 12) * (1 - easeInOut((u0 - F(3.4)) / 14))} bg={CREAM} size={34}>📍 BUENOS AIRES</Chip></div>);
	// win probability panel
	const ua = f - LS('a2');
	if (ua > 0 && f < LE('a2') + F(1.6)) {
		const pp = backOut(ua / 12) * (1 - easeInOut((f - LE('a2') - F(1.2)) / 14));
		const bar = (lab: string, v: number, col: string, d: number) => (
			<div style={{display: 'flex', alignItems: 'center', gap: 14}}>
				<span style={{fontFamily: LILITA, fontSize: 34, width: 200, color: INK}}>{lab}</span>
				<div style={{width: 380, height: 38, background: '#E6DCC6', border: `5px solid ${INK}`, borderRadius: 12, overflow: 'hidden'}}><div style={{width: `${v * easeOut((ua - d) / 30)}%`, height: '100%', background: col}} /></div>
				<span style={{fontFamily: LILITA, fontSize: 40, width: 90, color: INK}}>{v}%</span>
			</div>
		);
		out.push(
			<div key="prob" style={{position: 'absolute', left: 960, top: 330, transform: `translate(-50%,-50%) scale(${pp})`, padding: '20px 30px', background: CREAM, border: `7px solid ${INK}`, borderRadius: 26, boxShadow: '0 10px 0 rgba(0,0,0,0.4)', display: 'flex', flexDirection: 'column', gap: 10}}>
				<div style={{fontFamily: LILITA, fontSize: 36, color: '#E2453C', textAlign: 'center'}}>PROBABILIDAD SEGÚN EL ELO</div>
				{bar('ARGENTINA', 70, TEAMS.ARG.c[0], 0)}
				{bar('EMPATE', 20, '#B9B2A2', 10)}
				{bar('ECUADOR', 10, TEAMS.ECU.c[0], 20)}
			</div>,
		);
	}
	// reaction cams
	out.push(<ReactCam key="ra" f={f} k="ARG" side="l" mood={f >= LS('a8') ? 'sad' : 'shock'} show ids={['a4', 'a8']} />);
	out.push(<ReactCam key="re" f={f} k="ECU" side="r" mood={f >= LS('a9') ? 'smug' : 'cool'} show ids={['a6', 'a9']} />);
	// final whistle stamp
	if (end) {
		const k = f - WHISTLE;
		out.push(<div key="fin" style={{position: 'absolute', left: 960, top: 330, transform: 'translate(-50%,-50%)'}}><Stamp text="FINAL · 0-0" col="#0A1A3D" p={backOut(k / 12)} size={70} rot={-4} /></div>);
	}
	out.push(<Relator key="rel" f={f} />);
	return <>{out}</>;
};

// ------------------------------------------------------------------ main
export const VideoLiga: React.FC = () => {
	const f = useCurrentFrame();
	const si = segAt(f);
	const s = SEGS[si];
	let body: React.ReactNode = null;
	if (s.t === 'hook') body = <HookScene f={f} s={s} />;
	if (s.t === 'reglas') body = <ReglasScene f={f} s={s} />;
	if (s.t === 'presenta') {
		const cam = presentCam(f);
		const fills: Record<string, Fill> = {};
		const faces: Record<string, any> = {};
		for (const k of BY_ELO) {
			const iso = k === 'URY' ? 'URY' : k;
			const shown = f >= LS('p' + k) - 10;
			const curr = f >= LS('p' + k) - 10 && f < LE('p' + k) + F(0.35);
			fills[iso] = shown ? {color: BEIGE, flag: TEAMS[k].f, lift: curr ? 1 : 0} : {color: BEIGE};
		}
		body = (
			<>
				<Atlas cam={camAt(f)} fills={fills} faces={faces} dark={0.18} />
				<PresentaUI f={f} s={s} />
			</>
		);
		void cam;
	}
	if (s.t === 'm1') body = <M1Scene f={f} s={s} />;
	return (
		<AbsoluteFill style={{background: '#0A1430'}}>
			<Fonts />
			{body}
			{SEGS.slice(1).map((q) => <Wipe key={q.t} u={f - q.st} />)}
		</AbsoluteFill>
	);
};

// smoothed camera for the map scenes
const CAM: WCam[] = [];
{
	const st = segOf('presenta');
	let x = 1290, y = 1240, z = Math.log(1.05), x2 = x, y2 = y, z2 = z;
	for (let f = 0; f < TOTAL; f++) {
		const tg = f >= st.st && f < st.st + st.len ? presentCam(f) : {x: 1290, y: 1240, z: 1.05};
		const a = 0.11;
		x += (tg.x - x) * a; y += (tg.y - y) * a; z += (Math.log(tg.z) - z) * a;
		x2 += (x - x2) * a; y2 += (y - y2) * a; z2 += (z - z2) * a;
		CAM.push({x: x2 + Math.sin(f / 300) * 6, y: y2 + Math.cos(f / 260) * 5, z: Math.exp(z2)});
	}
}
const camAt = (f: number) => CAM[Math.max(0, Math.min(TOTAL - 1, f))];
void toScreen; void PL; void PW;

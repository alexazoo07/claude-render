// Broadcast-style football pitch with countryball players (perspective camera, plays, goals)
import React from 'react';
import {staticFile} from 'remotion';
import {INK} from '../v12/Atlas';

export const PL = 105, PW = 68; // pitch metres
type V3 = [number, number, number];
export type PCam = {lx: number; ly: number; dist: number; h: number; F: number};
// camera on the near side (y < 0), elevated, looking at (lx, ly, 0)
export const project = (c: PCam, p: V3): [number, number, number] => {
	const C: V3 = [c.lx, c.ly - c.dist, c.h];
	const f = norm([c.lx - C[0], c.ly - C[1], -C[2]]);
	const r = norm(cross(f, [0, 0, 1]));
	const u = cross(r, f);
	const d: V3 = [p[0] - C[0], p[1] - C[1], p[2] - C[2]];
	const zc = dot(d, f);
	return [960 + (c.F * dot(d, r)) / zc, 540 - (c.F * dot(d, u)) / zc, zc];
};
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; };
const poly = (c: PCam, pts: [number, number][], z = 0) => pts.map(([x, y]) => { const s = project(c, [x, y, z]); return `${s[0].toFixed(1)},${s[1].toFixed(1)}`; }).join(' ');
const arc = (cx: number, cy: number, r: number, a0: number, a1: number, n = 40): [number, number][] => Array.from({length: n + 1}, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });

// deterministic noise
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// crowd: far stand + both ends
type Fan = {p: V3; c: number};
const FANS: Fan[] = [];
for (let row = 0; row < 16; row++) for (let i = 0; i < 70; i++) {
	const x = -8 + (i / 69) * (PL + 16) + (hash(row * 99 + i) - 0.5) * 1.2;
	FANS.push({p: [x, PW + 7 + row * 1.6, 1.2 + row * 1.05], c: hash(row * 31 + i * 7)});
}
for (const side of [0, 1]) for (let row = 0; row < 10; row++) for (let i = 0; i < 24; i++) {
	const y = -4 + (i / 23) * (PW + 8);
	const x = side ? PL + 8 + row * 1.6 : -8 - row * 1.6;
	FANS.push({p: [x, y, 1.2 + row * 1.05], c: hash(side * 1000 + row * 17 + i * 3)});
}

export const PitchBG: React.FC<{c: PCam; f: number; home: [string, string]; away: [string, string]; flash?: number; netH?: number; netA?: number}> = ({c, f, home, away, flash = 0, netH = 0, netA = 0}) => {
	const P = (x: number, y: number, z = 0) => project(c, [x, y, z]);
	const stripes = Array.from({length: 14}, (_, i) => {
		const x0 = -6 + (i * (PL + 12)) / 14, x1 = -6 + ((i + 1) * (PL + 12)) / 14;
		return <polygon key={i} points={poly(c, [[x0, -6], [x1, -6], [x1, PW + 6], [x0, PW + 6]])} fill={i % 2 ? '#3E9A3A' : '#47A842'} />;
	});
	const L = (pts: [number, number][], k: string | number, closed = false) => <polyline key={k} points={poly(c, closed ? [...pts, pts[0]] : pts)} fill="none" stroke="#F4FFF0" strokeWidth={3} strokeLinejoin="round" opacity={0.92} />;
	const lines = [
		L([[0, 0], [PL, 0], [PL, PW], [0, PW]], 'out', true),
		L([[PL / 2, 0], [PL / 2, PW]], 'half'),
		L(arc(PL / 2, PW / 2, 9.15, 0, Math.PI * 2, 60), 'cc'),
		L([[0, PW / 2 - 20.16], [16.5, PW / 2 - 20.16], [16.5, PW / 2 + 20.16], [0, PW / 2 + 20.16]], 'b1'),
		L([[PL, PW / 2 - 20.16], [PL - 16.5, PW / 2 - 20.16], [PL - 16.5, PW / 2 + 20.16], [PL, PW / 2 + 20.16]], 'b2'),
		L([[0, PW / 2 - 9.16], [5.5, PW / 2 - 9.16], [5.5, PW / 2 + 9.16], [0, PW / 2 + 9.16]], 'g1'),
		L([[PL, PW / 2 - 9.16], [PL - 5.5, PW / 2 - 9.16], [PL - 5.5, PW / 2 + 9.16], [PL, PW / 2 + 9.16]], 'g2'),
		L(arc(11, PW / 2, 9.15, -0.925, 0.925, 20), 'a1'),
		L(arc(PL - 11, PW / 2, 9.15, Math.PI - 0.925, Math.PI + 0.925, 20), 'a2'),
	];
	const spot = (x: number, y: number, k: string) => { const s = P(x, y); return <ellipse key={k} cx={s[0]} cy={s[1]} rx={4} ry={2.2} fill="#F4FFF0" />; };
	// goals
	const goal = (gx: number, dir: number, bulge: number, k: string) => {
		const y0 = PW / 2 - 3.66, y1 = PW / 2 + 3.66, H = 2.44, D = 2.2 + bulge * 1.2;
		const back = gx + dir * D;
		const pts = (arr: V3[]) => arr.map((p) => { const s = project(c, p); return `${s[0].toFixed(1)},${s[1].toFixed(1)}`; }).join(' ');
		const net: React.ReactNode[] = [];
		for (let i = 0; i <= 10; i++) { const y = y0 + ((y1 - y0) * i) / 10; net.push(<polyline key={'v' + i} points={pts([[gx, y, H], [back, y, H * 0.85], [back, y, 0]])} fill="none" stroke="#fff" strokeOpacity={0.55} strokeWidth={1} />); }
		for (let j = 0; j <= 5; j++) { const z = (H * 0.85 * j) / 5; net.push(<polyline key={'h' + j} points={pts([[back, y0, z], [back, y1, z]])} fill="none" stroke="#fff" strokeOpacity={0.5} strokeWidth={1} />); }
		for (let j = 0; j <= 4; j++) { const t = j / 4; net.push(<polyline key={'s' + j} points={pts([[gx + dir * D * t, y0, H - 0.15 * H * t], [gx + dir * D * t, y1, H - 0.15 * H * t]])} fill="none" stroke="#fff" strokeOpacity={0.45} strokeWidth={1} />); }
		return (
			<g key={k}>
				<polygon points={pts([[gx, y0, 0], [back, y0, 0], [back, y1, 0], [gx, y1, 0]])} fill="#000" opacity={0.12} />
				{net}
				<polyline points={pts([[gx, y0, 0], [gx, y0, H], [gx, y1, H], [gx, y1, 0]])} fill="none" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
				<polyline points={pts([[gx, y0, 0], [gx, y0, H], [gx, y1, H], [gx, y1, 0]])} fill="none" stroke="#fff" strokeWidth={5.5} strokeLinejoin="round" />
			</g>
		);
	};
	// stands
	const standFar = poly(c, [[-12, PW + 5], [PL + 12, PW + 5]]);
	const sFar = [P(-14, PW + 5, 0), P(PL + 14, PW + 5, 0), P(PL + 14, PW + 34, 22), P(-14, PW + 34, 22)];
	const fanEls = FANS.map((fn, i) => {
		const s = project(c, fn.p);
		if (s[0] < -30 || s[0] > 1950 || s[1] < -30 || s[1] > 1110) return null;
		const r = Math.max(1.5, (c.F * 0.36) / s[2]);
		const bounce = Math.sin(f * 0.25 + fn.c * 20) * (0.6 + flash * 2.4) * r * 0.5;
		const col = fn.c < 0.42 ? home[0] : fn.c < 0.66 ? home[1] : fn.c < 0.82 ? away[0] : fn.c < 0.9 ? away[1] : '#E8D5B0';
		return <circle key={i} cx={s[0]} cy={s[1] - bounce} r={r} fill={col} />;
	});
	// ad boards along the far touchline
	const boards: React.ReactNode[] = [];
	for (let i = 0; i < 8; i++) {
		const x0 = -4 + i * 14, x1 = x0 + 13.4, y = PW + 3.2;
		const a = P(x0, y, 0), b = P(x1, y, 0), cc = P(x1, y, 1), d = P(x0, y, 1);
		const mid = P((x0 + x1) / 2, y, 0.5);
		boards.push(
			<g key={i}>
				<polygon points={`${a[0]},${a[1]} ${b[0]},${b[1]} ${cc[0]},${cc[1]} ${d[0]},${d[1]}`} fill={i % 2 ? '#0E2A55' : '#C8102E'} stroke={INK} strokeWidth={1.5} />
				<text x={mid[0]} y={mid[1] + (a[1] - d[1]) * 0.22} textAnchor="middle" fontFamily="Lilita One" fontSize={Math.max(6, (a[1] - d[1]) * 0.62)} fill="#fff">{i % 2 ? 'EL MAPA HINCHA' : 'LIGA DE SELECCIONES'}</text>
			</g>,
		);
	}
	// floodlight towers
	const towers = [[-10, PW + 30], [PL + 10, PW + 30]].map(([x, y], i) => {
		const top = P(x, y, 42), bot = P(x, y, 18);
		return (
			<g key={i}>
				<line x1={bot[0]} y1={bot[1]} x2={top[0]} y2={top[1]} stroke="#2B3240" strokeWidth={6} />
				<circle cx={top[0]} cy={top[1]} r={60} fill="url(#flood)" />
				<rect x={top[0] - 22} y={top[1] - 14} width={44} height={24} rx={4} fill="#FFFBE0" stroke="#2B3240" strokeWidth={4} />
			</g>
		);
	});
	return (
		<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
			<defs>
				<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0A1430" /><stop offset="1" stopColor="#243A6B" /></linearGradient>
				<radialGradient id="flood"><stop offset="0" stopColor="#FFFBE0" stopOpacity={0.85} /><stop offset="1" stopColor="#FFFBE0" stopOpacity={0} /></radialGradient>
				<radialGradient id="pitchlight" cx="50%" cy="45%" r="65%"><stop offset="0" stopColor="#fff" stopOpacity={0.16} /><stop offset="1" stopColor="#000" stopOpacity={0.28} /></radialGradient>
			</defs>
			<rect width={1920} height={1080} fill="url(#sky)" />
			<polygon points={sFar.map((s) => `${s[0]},${s[1]}`).join(' ')} fill="#1B2335" />
			{towers}
			{fanEls}
			<polygon points={poly(c, [[-14, -14], [PL + 14, -14], [PL + 14, PW + 5], [-14, PW + 5]])} fill="#3A8F36" />
			{stripes}
			{lines}
			{spot(11, PW / 2, 's1')}{spot(PL - 11, PW / 2, 's2')}{spot(PL / 2, PW / 2, 's3')}
			{boards}
			{goal(0, -1, netA, 'gl')}
			{goal(PL, 1, netH, 'gr')}
			<rect width={1920} height={1080} fill="url(#pitchlight)" />
			<polyline points={standFar} fill="none" />
		</svg>
	);
};

// --------------------------------------------------------------- players & plays
// 4-3-3 for the team attacking to the right (home), mirrored for away
const F433: [number, number][] = [[4, 34], [20, 10], [17, 26], [17, 42], [20, 58], [36, 20], [33, 34], [36, 48], [50, 12], [53, 34], [50, 56]];
export type Ev = {t: number; x: number; y: number; z?: number; who: number; kind?: 'pass' | 'dribble' | 'shot' | 'cross' | 'head'};
export type Play = {
	att: 'h' | 'a'; // attacking team
	t0: number; // absolute frame where the play starts
	evs: Ev[]; // ball keyframes (frames relative to t0). Coordinates in "attacking to the right" space
	out: 'goal' | 'post' | 'save' | 'wide' | 'none';
	end: number; // frames (relative) when the play stops being shown
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
// ball state at relative frame u
export const ballAt = (pl: Play, u: number): {x: number; y: number; z: number; who: number; ev: number; k: number} => {
	const e = pl.evs;
	if (u <= e[0].t) return {x: e[0].x, y: e[0].y, z: 0, who: e[0].who, ev: 0, k: 0};
	for (let i = 0; i < e.length - 1; i++) {
		const a = e[i], b = e[i + 1];
		if (u <= b.t) {
			const k = (u - a.t) / (b.t - a.t);
			const kind = b.kind ?? 'pass';
			const kk = kind === 'dribble' ? k : kind === 'shot' ? Math.pow(k, 0.85) : ease(k) * 0.3 + k * 0.7;
			const arcH = kind === 'cross' ? 6 : kind === 'pass' ? Math.min(3, Math.hypot(b.x - a.x, b.y - a.y) / 12) : 0;
			const z = lerp(a.z ?? 0, b.z ?? 0, kk) + Math.sin(k * Math.PI) * arcH;
			return {x: lerp(a.x, b.x, kk), y: lerp(a.y, b.y, kk), z, who: kind === 'dribble' ? b.who : k < 0.5 ? a.who : b.who, ev: i, k};
		}
	}
	const l = e[e.length - 1];
	return {x: l.x, y: l.y, z: l.z ?? 0, who: l.who, ev: e.length - 1, k: 1};
};
// flip a position from attacking-right space to world for the away team
const W = (att: 'h' | 'a', x: number, y: number): [number, number] => (att === 'h' ? [x, y] : [PL - x, PW - y]);

export type Sprite = {x: number; y: number; z: number; team: 'h' | 'a'; jump?: number; gk?: boolean; num: number};
export const playersAt = (pl: Play | null, u: number, f: number, celebrate: number): Sprite[] => {
	const att = pl?.att ?? 'h';
	const b = pl ? ballAt(pl, u) : {x: PL / 2, y: PW / 2, z: 0, who: 9, ev: 0, k: 0};
	const push = pl ? Math.min(22, Math.max(0, (b.x - 40) * 0.55)) : 0; // attacking team pushes up
	const out: Sprite[] = [];
	for (const team of ['h', 'a'] as const) {
		const isAtt = team === att;
		F433.forEach(([bx, by], i) => {
			// base in attacking-right space of the *attacking* team
			let x: number, y: number;
			if (isAtt) { x = i === 0 ? bx : bx + push; y = by + (b.y - 34) * 0.18; }
			else { x = i === 0 ? PL - 1.5 : PL - (bx + 4) - push * 0.15; y = PW - by + (b.y - 34) * 0.3; if (i > 0) x = Math.max(x, PL - 54 + push * 0.6); }
			x += Math.sin(f / 50 + i * 1.7 + (team === 'h' ? 0 : 3)) * 1.2;
			y += Math.cos(f / 60 + i * 2.3) * 1.2;
			let z = 0;
			if (pl) {
				// players involved in the play: run onto their touch points
				const evs = pl.evs;
				if (isAtt) {
					for (let k = 0; k < evs.length; k++) {
						const e = evs[k];
						if (e.who !== i || e.kind === 'shot' || e.kind === 'head') continue;
						const prev = k > 0 ? evs[k - 1].t : -30;
						if (u >= prev - 20) {
							const tt = Math.min(1, Math.max(0, (u - (prev - 20)) / (e.t - prev + 20)));
							x = lerp(x, e.x - 1.2, ease(tt)); y = lerp(y, e.y, ease(tt));
							if (u > e.t) { const d = Math.min(1, (u - e.t) / 90); x = e.x - 1.2 + d * 4; y = e.y + Math.sin(u / 20 + i) * 0.6; }
						}
					}
					if (b.who === i && b.k < 1) { x = b.x - 1.2; y = b.y + 0.4; }
				}
				if (i === 0 && !isAtt) {
					// keeper tracks the ball's y and dives on saves
					y = lerp(PW / 2, b.y, 0.35);
					const shot = evs.findIndex((e) => e.kind === 'shot' || e.kind === 'head');
					if (shot >= 0 && pl.out === 'save' && u > evs[shot - 1].t) {
						const k = Math.min(1, (u - evs[shot - 1].t) / (evs[shot].t - evs[shot - 1].t));
						y = lerp(y, evs[shot].y, ease(k)); z = Math.sin(Math.min(1, k) * Math.PI * 0.5) * 1.2;
					}
				}
			}
			const [wx, wy] = isAtt ? W(att, x, y) : W(att, x, y);
			const jump = celebrate > 0 && isAtt ? Math.abs(Math.sin((f + i * 7) / 6)) * 1.6 * celebrate : 0;
			out.push({x: wx, y: wy, z: z + jump, team, gk: i === 0, num: i});
		});
	}
	// defenders press: move the 2 nearest non-keeper defenders toward the ball
	if (pl) {
		const [bwx, bwy] = W(att, b.x, b.y);
		const defs = out.filter((s) => s.team !== att && !s.gk).map((s) => ({s, d: Math.hypot(s.x - bwx, s.y - bwy)})).sort((a, c) => a.d - c.d).slice(0, 2);
		defs.forEach(({s, d}, j) => { const t = Math.min(0.8, 9 / Math.max(9, d)) * (j ? 0.55 : 0.8); s.x = lerp(s.x, bwx + (att === 'h' ? 2.2 : -2.2), t); s.y = lerp(s.y, bwy + (j ? 2 : -1.5), t); });
	}
	return out;
};
export const ballWorld = (pl: Play | null, u: number): V3 => {
	if (!pl) return [PL / 2, PW / 2, 0];
	const b = ballAt(pl, u);
	// after the outcome
	const last = pl.evs[pl.evs.length - 1];
	if (u > last.t) {
		const k = u - last.t;
		if (pl.out === 'post') { const r = Math.min(1, k / 20); return W(pl.att, lerp(last.x, last.x - 8, r), lerp(last.y, last.y + 6, r)).concat([Math.max(0, 2 - k * 0.12)]) as V3; }
		if (pl.out === 'save') { const r = Math.min(1, k / 18); return W(pl.att, lerp(last.x, last.x + 1, r), lerp(last.y, last.y + (last.y > 34 ? 9 : -9), r)).concat([Math.max(0, 1.5 - k * 0.1)]) as V3; }
		if (pl.out === 'goal') { const r = Math.min(1, k / 8); return W(pl.att, lerp(last.x, PL + 1.6, r), last.y).concat([Math.max(0.3, (last.z ?? 0.5) - k * 0.05)]) as V3; }
	}
	const [x, y] = W(pl.att, b.x, b.y);
	return [x, y, b.z];
};

export const PlayersLayer: React.FC<{c: PCam; sprites: Sprite[]; ball: V3; home: string; away: string; f: number; spin?: number}> = ({c, sprites, ball, home, away, f, spin}) => {
	const items: {z: number; el: React.ReactNode}[] = [];
	const bTop = project(c, [ball[0], ball[1], 0.35 + ball[2]]);
	sprites.forEach((s, i) => {
		const base = project(c, [s.x, s.y, 0]);
		const r = (c.F * 1.15) / base[2];
		const top = project(c, [s.x, s.y, 1.15 + s.z]);
		const flag = s.team === 'h' ? home : away;
		// eyes follow the ball
		let lx = bTop[0] - top[0], ly = bTop[1] - top[1]; const ll = Math.hypot(lx, ly) || 1; lx /= ll; ly /= ll;
		const fx = lx >= 0 ? 6 : -6;
		items.push({
			z: base[2],
			el: (
				<g key={'p' + i}>
					<ellipse cx={base[0]} cy={base[1]} rx={r * 0.95} ry={r * 0.32} fill="#000" opacity={0.3} />
					<g transform={`translate(${top[0]} ${top[1]}) scale(${r / 50})`}>
						<clipPath id={`pc${i}`}><circle r={46} /></clipPath>
						<circle r={50} fill={INK} />
						<image href={staticFile(`flags/${flag}.svg`)} x={-70} y={-46} width={140} height={92} preserveAspectRatio="xMidYMid slice" clipPath={`url(#pc${i})`} />
						{s.gk && <circle r={46} fill="#FFD23F" opacity={0.55} clipPath={`url(#pc${i})`} />}
						<circle r={46} fill="url(#ballshade)" />
						<g transform={`translate(${fx} -6)`}>
							<ellipse cx={-13} cy={0} rx={11} ry={13} fill="#fff" stroke={INK} strokeWidth={4} />
							<ellipse cx={13} cy={0} rx={11} ry={13} fill="#fff" stroke={INK} strokeWidth={4} />
							<circle cx={-13 + lx * 5} cy={1 + ly * 6} r={5} fill={INK} />
							<circle cx={13 + lx * 5} cy={1 + ly * 6} r={5} fill={INK} />
						</g>
					</g>
				</g>
			),
		});
	});
	const bp = project(c, [ball[0], ball[1], 0]);
	const bt = project(c, [ball[0], ball[1], 0.35 + ball[2]]);
	const br = (c.F * 0.36) / bp[2];
	items.push({
		z: bp[2] - 0.5,
		el: (
			<g key="ball">
				<ellipse cx={bp[0]} cy={bp[1]} rx={br} ry={br * 0.35} fill="#000" opacity={0.35} />
				<g transform={`translate(${bt[0]} ${bt[1]}) rotate(${spin ?? f * 12}) scale(${br / 10})`}>
					<circle r={10} fill="#fff" stroke={INK} strokeWidth={2.2} />
					<path d="M0 -4 L3.8 -1.2 L2.4 3.2 L-2.4 3.2 L-3.8 -1.2 Z" fill={INK} />
					<path d="M0 -4 V-9.5 M3.8 -1.2 L9 -3 M2.4 3.2 L5.6 8 M-2.4 3.2 L-5.6 8 M-3.8 -1.2 L-9 -3" stroke={INK} strokeWidth={1.4} />
				</g>
			</g>
		),
	});
	items.sort((a, b) => b.z - a.z);
	return (
		<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
			<defs><radialGradient id="ballshade" cx="35%" cy="30%" r="75%"><stop offset="0" stopColor="#fff" stopOpacity={0.35} /><stop offset="0.5" stopColor="#fff" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.3} /></radialGradient></defs>
			{items.map((i) => i.el)}
		</svg>
	);
};

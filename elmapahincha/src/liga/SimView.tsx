// dibuja un SimOut: campo de tele con countryballs o pizarra táctica vista desde arriba
import React from 'react';
import {staticFile} from 'remotion';
import {INK} from '../v12/Atlas';
import {PitchBG, PlayersLayer, PCam, Sprite, PL, PW} from './Pitch';
import {SimOut} from './Sim';

const cl = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

// giro de la pelota = distancia recorrida (cacheado por sim)
const SPIN = new WeakMap<SimOut, Float32Array>();
const spinOf = (S: SimOut) => {
	let a = SPIN.get(S);
	if (!a) {
		a = new Float32Array(S.n);
		for (let t = 1; t < S.n; t++) a[t] = a[t - 1] + Math.hypot(S.bx[t] - S.bx[t - 1], S.by[t] - S.by[t - 1]) * 70;
		SPIN.set(S, a);
	}
	return a;
};
export const tOf = (S: SimOut, t: number) => cl(Math.floor(t), 0, S.n - 1);

export const spritesAt = (S: SimOut, t0: number): Sprite[] => {
	const t = tOf(S, t0), tp = Math.max(0, t - 1);
	const out: Sprite[] = [];
	for (let i = 0; i < 22; i++) {
		const j = t * 22 + i;
		const sp = Math.hypot(S.px[j] - S.px[tp * 22 + i], S.py[j] - S.py[tp * 22 + i]) * 60; // m/s
		const bob = Math.abs(Math.sin(t * 0.38 + i * 1.7)) * cl(sp / 7, 0, 1) * 0.28;
		out.push({x: S.px[j], y: S.py[j], z: S.pz[j] + bob, team: i < 11 ? 'h' : 'a', gk: i % 11 === 0, num: i % 11});
	}
	return out;
};
// red: goles del local en la portería x=105 (netH), del visitante en x=0 (netA)
export const netsAt = (S: SimOut, t: number) => {
	let h = 0, a = 0;
	for (const g of S.goals) { const d = t - g.t; if (d >= 0 && d < 34) { const v = Math.sin((d / 34) * Math.PI); if (g.team === 'h') h = v; else a = v; } }
	return {h, a};
};
export const pitchCam = (bx: number, zoom = 1, by = 34): PCam => ({lx: cl(bx - (zoom - 1) * 4, 35 - (zoom - 1) * 70, 70 + (zoom - 1) * 70), ly: 31 + (by - 34) * 0.12 * (zoom - 1), dist: 44, h: 19, F: 1950 * zoom});

export const SimPitch: React.FC<{S: SimOut; t: number; f: number; home: [string, string]; away: [string, string]; fh: string; fa: string; zoom?: number; camX?: number; flash?: number; cam?: PCam}> = ({S, t, f, home, away, fh, fa, zoom, camX, flash = 0, cam}) => {
	const k = tOf(S, t);
	const z = zoom ?? S.zoom[k];
	const c = cam ?? pitchCam(camX ?? S.camX[k], z, S.by[k]);
	const n = netsAt(S, k);
	return (
		<>
			<PitchBG c={c} f={f} home={home} away={away} flash={flash} netH={n.h} netA={n.a} />
			<PlayersLayer c={c} sprites={spritesAt(S, k)} ball={[S.bx[k], S.by[k], S.bz[k]]} home={fh} away={fa} f={f} spin={spinOf(S)[k]} />
		</>
	);
};

// ------------------------------------------------------------ pizarra táctica (vista cenital)
export const Board: React.FC<{S: SimOut; t: number; f: number; fh: string; fa: string; ch: string; ca: string; trail?: number}> = ({S, t, f, fh, fa, ch, ca, trail = 70}) => {
	const k = tOf(S, t);
	const W = 1500, H = (W * PW) / PL, X0 = (1920 - W) / 2, Y0 = 150;
	const X = (x: number) => X0 + (x / PL) * W, Y = (y: number) => Y0 + H - (y / PW) * H;
	const tr: string[] = [];
	for (let q = Math.max(0, k - trail); q <= k; q += 2) tr.push(`${X(S.bx[q]).toFixed(1)},${Y(S.by[q]).toFixed(1)}`);
	const line = (pts: [number, number][], key: string, closed = false) => <polyline key={key} points={(closed ? [...pts, pts[0]] : pts).map(([x, y]) => `${X(x)},${Y(y)}`).join(' ')} fill="none" stroke="#fff" strokeWidth={4} opacity={0.85} />;
	const hold = S.hold[k];
	return (
		<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
			<defs>
				<pattern id="chalk" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#1F5A33" /><circle cx="7" cy="9" r="1.2" fill="#fff" opacity="0.06" /><circle cx="29" cy="31" r="1" fill="#fff" opacity="0.05" /></pattern>
			</defs>
			<rect x={X0 - 40} y={Y0 - 40} width={W + 80} height={H + 80} rx={30} fill="#5B3A1E" stroke={INK} strokeWidth={8} />
			<rect x={X0 - 18} y={Y0 - 18} width={W + 36} height={H + 36} rx={14} fill="url(#chalk)" />
			{line([[0, 0], [PL, 0], [PL, PW], [0, PW]], 'o', true)}
			{line([[PL / 2, 0], [PL / 2, PW]], 'h')}
			<circle cx={X(PL / 2)} cy={Y(PW / 2)} r={(9.15 / PL) * W} fill="none" stroke="#fff" strokeWidth={4} opacity={0.85} />
			{line([[0, 13.84], [16.5, 13.84], [16.5, 54.16], [0, 54.16]], 'b1')}
			{line([[PL, 13.84], [PL - 16.5, 13.84], [PL - 16.5, 54.16], [PL, 54.16]], 'b2')}
			{line([[0, 30.34], [-1.8, 30.34], [-1.8, 37.66], [0, 37.66]], 'g1')}
			{line([[PL, 30.34], [PL + 1.8, 30.34], [PL + 1.8, 37.66], [PL, 37.66]], 'g2')}
			<polyline points={tr.join(' ')} fill="none" stroke="#FFD23F" strokeWidth={5} strokeDasharray="10 9" opacity={0.9} strokeLinecap="round" />
			{Array.from({length: 22}, (_, i) => {
				const j = k * 22 + i;
				const x = X(S.px[j]), y = Y(S.py[j]);
				const isH = i < 11, r = 26;
				const lx = cl((X(S.bx[k]) - x) / 60, -1, 1) * 5, ly = cl((Y(S.by[k]) - y) / 60, -1, 1) * 5;
				return (
					<g key={i} transform={`translate(${x} ${y - S.pz[j] * 20})`}>
						{hold === i && <circle r={r + 12} fill="none" stroke="#FFD23F" strokeWidth={5} opacity={0.6 + 0.4 * Math.sin(f / 5)} />}
						<circle r={r + 4} fill={INK} />
						<clipPath id={`bd${i}`}><circle r={r} /></clipPath>
						<image href={staticFile(`flags/${isH ? fh : fa}.svg`)} x={-r * 1.5} y={-r} width={r * 3} height={r * 2} preserveAspectRatio="xMidYMid slice" clipPath={`url(#bd${i})`} />
						<circle r={r + 2} fill="none" stroke={isH ? ch : ca} strokeWidth={6} />
						<ellipse cx={-8} cy={-3} rx={6} ry={7} fill="#fff" stroke={INK} strokeWidth={2.5} />
						<ellipse cx={8} cy={-3} rx={6} ry={7} fill="#fff" stroke={INK} strokeWidth={2.5} />
						<circle cx={-8 + lx * 0.6} cy={-3 + ly * 0.6} r={2.8} fill={INK} />
						<circle cx={8 + lx * 0.6} cy={-3 + ly * 0.6} r={2.8} fill={INK} />
					</g>
				);
			})}
			<g transform={`translate(${X(S.bx[k])} ${Y(S.by[k]) - S.bz[k] * 14})`}>
				<circle r={13} fill="#fff" stroke={INK} strokeWidth={4} />
				<path d="M0 -5 L4.8 -1.5 L3 4 L-3 4 L-4.8 -1.5 Z" fill={INK} />
			</g>
		</svg>
	);
};

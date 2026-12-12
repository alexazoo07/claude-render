import React from 'react';
import {staticFile} from 'remotion';
import {WORLD} from '../v5/WorldLayer5';
import PTS from './pts.json';

// iconos y efectos pa cada pais (todo en coords de mundo, s = tamaño en unidades de mundo)
const INK = '#14213d';
const P = PTS as unknown as Record<string, [number, number][]>;
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const back = (u: number) => { u = Math.max(0, Math.min(1, u)); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
// aparicion escalonada: cada icono sale un poco despues del anterior
const popI = (u: number, i: number, step = 5) => back((u - i * step) / 16);

type IP = {x: number; y: number; s: number; r?: number; o?: number; c?: string};
const G: React.FC<IP & {children: React.ReactNode}> = ({x, y, s, r = 0, o = 1, children}) => (
	<g transform={`translate(${x} ${y}) rotate(${r}) scale(${s / 100})`} opacity={o}>{children}</g>
);
export const Snow: React.FC<IP> = (p) => (
	<G {...p}><g stroke="#fff" strokeWidth={9} strokeLinecap="round">{[0, 60, 120].map((a) => <g key={a} transform={`rotate(${a})`}><path d="M0 -42 V42 M0 -26 l-12 -12 M0 -26 l12 -12 M0 26 l-12 12 M0 26 l12 12" /></g>)}</g></G>
);
export const Bird: React.FC<IP & {flap: number}> = ({flap, c = '#ee4646', ...p}) => (
	<G {...p}>
		<path d={`M-10 0 Q-40 ${-30 * flap} -62 ${-6 * flap - 4} Q-34 ${-4} -10 8Z`} fill={c} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		<ellipse cx={0} cy={6} rx={30} ry={17} fill={c} stroke={INK} strokeWidth={6} />
		<circle cx={26} cy={-6} r={14} fill={c} stroke={INK} strokeWidth={6} />
		<path d="M38 -8 L54 -3 L38 2Z" fill="#ffb020" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
		<circle cx={29} cy={-9} r={3.5} fill={INK} />
		<path d={`M10 0 Q40 ${-30 * flap} 58 ${-6 * flap - 8} Q34 -4 10 8Z`} fill={c} stroke={INK} strokeWidth={6} strokeLinejoin="round" opacity={0.92} />
	</G>
);
export const Crown: React.FC<IP> = (p) => (
	<G {...p}>
		<path d="M-50 30 L-56 -30 L-28 -4 L0 -44 L28 -4 L56 -30 L50 30Z" fill="#FFD23F" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
		<rect x={-52} y={24} width={104} height={18} rx={6} fill="#F2B705" stroke={INK} strokeWidth={7} />
		<circle cx={0} cy={8} r={9} fill="#ee4646" stroke={INK} strokeWidth={4} /><circle cx={-30} cy={14} r={7} fill="#2fbf63" stroke={INK} strokeWidth={4} /><circle cx={30} cy={14} r={7} fill="#3b82f6" stroke={INK} strokeWidth={4} />
		<path d="M-40 -6 L-42 20" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.6} />
	</G>
);
export const Bicorne: React.FC<IP> = (p) => (
	<G {...p}>
		<path d="M-80 20 Q-60 -40 0 -46 Q60 -40 80 20 Q0 4 -80 20Z" fill="#1b1f2e" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
		<path d="M-74 16 Q0 0 74 16" stroke="#FFD23F" strokeWidth={7} fill="none" />
		<circle cx={0} cy={-14} r={13} fill="#ee4646" stroke="#FFD23F" strokeWidth={6} />
		<path d="M-6 -30 Q0 -60 14 -70" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" />
	</G>
);
export const Caravel: React.FC<IP> = (p) => (
	<G {...p}>
		<path d="M-50 10 L50 10 L36 34 L-38 34Z" fill="#8a5a2b" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		<path d="M-2 10 V-56 M-30 10 V-36" stroke={INK} strokeWidth={6} />
		<path d="M-2 -52 Q30 -30 -2 -6Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d="M-2 -40 l12 6 l-12 6" fill="#ee4646" />
		<path d="M-30 -34 Q-8 -20 -30 -2Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
		<path d="M-2 -56 l18 -6 l-18 -6" fill="#ee4646" stroke={INK} strokeWidth={3} />
		<path d="M-60 40 q8 -6 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0" stroke="#fff" strokeWidth={4} fill="none" opacity={0.8} />
	</G>
);
export const Fish: React.FC<IP> = ({c = '#ff8c2e', ...p}) => (
	<G {...p}>
		<path d="M-40 0 Q-6 -30 30 0 Q-6 30 -40 0Z" fill={c} stroke={INK} strokeWidth={6} />
		<path d="M30 0 L52 -18 L48 0 L52 18Z" fill={c} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		<circle cx={-22} cy={-4} r={5} fill={INK} />
	</G>
);
export const Butterfly: React.FC<IP & {flap: number}> = ({flap, c = '#9b5de5', ...p}) => (
	<G {...p}>
		<g transform={`scale(${0.35 + 0.65 * Math.abs(flap)} 1)`}>
			<path d="M0 0 Q-40 -50 -48 -14 Q-50 10 0 0Z M0 0 Q40 -50 48 -14 Q50 10 0 0Z" fill={c} stroke={INK} strokeWidth={5} />
			<path d="M0 2 Q-30 30 -22 40 Q-8 38 0 2Z M0 2 Q30 30 22 40 Q8 38 0 2Z" fill="#FFD23F" stroke={INK} strokeWidth={5} />
		</g>
		<rect x={-4} y={-18} width={8} height={40} rx={4} fill={INK} />
	</G>
);
export const Coin: React.FC<IP> = (p) => (
	<G {...p}>
		<circle r={30} fill="#FFD23F" stroke="#B8860B" strokeWidth={6} /><circle r={20} fill="none" stroke="#B8860B" strokeWidth={4} />
		<path d="M-10 -12 L-6 -16" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
	</G>
);
export const Tree: React.FC<IP> = ({c = '#2fbf63', ...p}) => (
	<G {...p}>
		<rect x={-8} y={10} width={16} height={34} rx={4} fill="#8a5a2b" stroke={INK} strokeWidth={5} />
		<circle cx={0} cy={-14} r={32} fill={c} stroke={INK} strokeWidth={6} /><circle cx={-22} cy={4} r={20} fill={c} stroke={INK} strokeWidth={6} /><circle cx={22} cy={4} r={20} fill={c} stroke={INK} strokeWidth={6} />
		<circle cx={-8} cy={-24} r={8} fill="#fff" opacity={0.35} />
	</G>
);
export const Crop: React.FC<IP & {kind: number}> = ({kind, ...p}) => (
	<G {...p}>
		{kind % 3 === 0 && <g><path d="M0 40 V-40" stroke="#2f8f3a" strokeWidth={8} /><path d="M0 10 Q-30 -6 -36 -30 M0 -10 Q30 -26 34 -46 M0 26 Q26 14 34 -6" stroke="#2fbf63" strokeWidth={9} fill="none" strokeLinecap="round" /></g>}
		{kind % 3 === 1 && <g><path d="M0 40 V0" stroke="#2f8f3a" strokeWidth={8} /><ellipse cx={0} cy={-14} rx={14} ry={30} fill="#FFD23F" stroke={INK} strokeWidth={5} /><path d="M0 20 Q-26 0 -20 -34 M0 20 Q26 0 20 -34" stroke="#2fbf63" strokeWidth={8} fill="none" /></g>}
		{kind % 3 === 2 && <g><path d="M0 40 Q4 0 -2 -30" stroke="#8a5a2b" strokeWidth={9} fill="none" /><path d="M-2 -30 Q-36 -40 -46 -16 M-2 -30 Q30 -44 44 -18 M-2 -30 Q-16 -56 -34 -52 M-2 -30 Q16 -58 34 -54" stroke="#2fbf63" strokeWidth={10} fill="none" strokeLinecap="round" /></g>}
	</G>
);
export const Palm: React.FC<IP> = (p) => (
	<G {...p}>
		<path d="M-20 40 Q-10 0 -18 -36" stroke="#8a5a2b" strokeWidth={9} fill="none" />
		<path d="M-18 -36 Q-50 -46 -58 -20 M-18 -36 Q14 -50 26 -24 M-18 -36 Q-30 -62 -48 -58 M-18 -36 Q-2 -64 16 -60" stroke="#2fbf63" strokeWidth={10} fill="none" strokeLinecap="round" />
		<path d="M-18 6 Q12 26 42 6" stroke="#ff8c2e" strokeWidth={8} fill="none" /><path d="M42 6 V40" stroke="#8a5a2b" strokeWidth={7} />
	</G>
);
export const Chest: React.FC<IP> = (p) => (
	<G {...p}>
		<rect x={-40} y={-6} width={80} height={44} rx={6} fill="#8a5a2b" stroke={INK} strokeWidth={6} />
		<path d="M-40 -6 Q0 -46 40 -6Z" fill="#a8703a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		<circle cx={-14} cy={-14} r={9} fill="#FFD23F" stroke="#B8860B" strokeWidth={3} /><circle cx={6} cy={-18} r={9} fill="#FFD23F" stroke="#B8860B" strokeWidth={3} /><circle cx={22} cy={-12} r={8} fill="#FFD23F" stroke="#B8860B" strokeWidth={3} />
		<rect x={-7} y={4} width={14} height={16} rx={3} fill="#FFD23F" stroke={INK} strokeWidth={4} />
	</G>
);
export const Rabbit: React.FC<IP & {c?: string}> = ({c = '#f2ece4', ...p}) => (
	<G {...p}>
		<ellipse cx={-14} cy={-52} rx={9} ry={26} fill={c} stroke={INK} strokeWidth={6} transform="rotate(-12 -14 -52)" />
		<ellipse cx={12} cy={-52} rx={9} ry={26} fill={c} stroke={INK} strokeWidth={6} transform="rotate(12 12 -52)" />
		<ellipse cx={-14} cy={-50} rx={4} ry={16} fill="#ffb6c1" transform="rotate(-12 -14 -50)" /><ellipse cx={12} cy={-50} rx={4} ry={16} fill="#ffb6c1" transform="rotate(12 12 -50)" />
		<ellipse cx={0} cy={18} rx={30} ry={26} fill={c} stroke={INK} strokeWidth={6} />
		<circle cx={0} cy={-16} r={24} fill={c} stroke={INK} strokeWidth={6} />
		<circle cx={-9} cy={-20} r={4.5} fill={INK} /><circle cx={9} cy={-20} r={4.5} fill={INK} /><circle cx={0} cy={-10} r={4} fill="#ff6b8a" />
	</G>
);
export const Sun: React.FC<IP> = (p) => (
	<G {...p}>
		<g stroke="#FFB020" strokeWidth={10} strokeLinecap="round">{Array.from({length: 12}, (_, i) => <path key={i} d="M0 -62 V-80" transform={`rotate(${i * 30})`} />)}</g>
		<circle r={50} fill="#FFD23F" stroke={INK} strokeWidth={7} />
		<path d="M-40 -8 H40" stroke={INK} strokeWidth={6} /><rect x={-38} y={-10} width={32} height={20} rx={8} fill={INK} /><rect x={6} y={-10} width={32} height={20} rx={8} fill={INK} />
		<path d="M-20 22 Q0 38 20 22" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
	</G>
);
export const Headdress: React.FC<IP> = (p) => (
	<G {...p}>
		{[-60, -36, -12, 12, 36, 60].map((a, i) => <g key={a} transform={`rotate(${a})`}><path d="M0 0 Q-12 -50 0 -90 Q12 -50 0 0Z" fill={['#ee4646', '#FFD23F', '#2fbf63', '#3b82f6', '#ff8c2e', '#9b5de5'][i]} stroke={INK} strokeWidth={5} /></g>)}
		<rect x={-60} y={-8} width={120} height={20} rx={8} fill="#c0392b" stroke={INK} strokeWidth={6} />
		<path d="M-50 2 h100" stroke="#FFD23F" strokeWidth={5} strokeDasharray="10 8" />
	</G>
);
export const Cape: React.FC<IP & {wave: number}> = ({wave, ...p}) => (
	<G {...p}><path d={`M-34 -34 L34 -34 Q${60 + wave * 8} 30 ${74 + wave * 10} 92 Q${20 + wave * 6} ${104 + wave * 4} 0 96 Q${-20 - wave * 6} ${104 - wave * 4} ${-74 - wave * 10} 92 Q${-60 - wave * 8} 30 -34 -34Z`} fill="#ee4646" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><path d="M-30 -30 H30" stroke="#FFD23F" strokeWidth={10} strokeLinecap="round" /></G>
);
);
export const Shades: React.FC<IP> = (p) => (
	<G {...p}><path d="M-60 -6 H60" stroke={INK} strokeWidth={7} /><rect x={-58} y={-10} width={48} height={30} rx={12} fill={INK} /><rect x={10} y={-10} width={48} height={30} rx={12} fill={INK} /><path d="M-48 -2 l14 0" stroke="#fff" strokeWidth={5} strokeLinecap="round" /></G>
);

// ---------- efectos completos por pais ----------
const Clip: React.FC<{k: string; children: React.ReactNode}> = ({k, children}) => (
	<g><defs><clipPath id={`fx_${k}`}><path d={WORLD[k].d} /></clipPath></defs><g clipPath={`url(#fx_${k})`}>{children}</g></g>
);
const bb = (k: string) => WORLD[k].b;

export const FxIce: React.FC<{f: number; t: number}> = ({f, t}) => {
	if (t <= 0) return null;
	const b = bb('CHL');
	return (
		<g>
			<Clip k="CHL">
				<g opacity={t}>
					<defs><linearGradient id="ice" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F4FCFF" /><stop offset="0.5" stopColor="#A6DDF5" /><stop offset="1" stopColor="#E8F8FF" /></linearGradient></defs>
					<rect x={b[0][0] - 5} y={b[0][1] - 5} width={b[1][0] - b[0][0] + 10} height={b[1][1] - b[0][1] + 10} fill="url(#ice)" />
					<image href={staticFile('tex/relief.jpg')} x={0} y={20} width={3830} height={1720} preserveAspectRatio="none" style={{mixBlendMode: 'multiply'}} opacity={0.35} />
					{Array.from({length: 14}, (_, i) => <path key={i} d={`M${b[0][0] + rnd(i) * 100} ${b[0][1] + i * 32} l${8 + rnd(i + 2) * 10} ${10} l${-6} ${8}`} stroke="#fff" strokeWidth={1.6} fill="none" opacity={0.8} />)}
				</g>
			</Clip>
			<path d={WORLD.CHL.d} fill="none" stroke="#DFF6FF" strokeWidth={2.5} opacity={t} />
			{Array.from({length: 40}, (_, i) => {
				const x = b[0][0] - 60 + rnd(i) * 220, fall = ((f * (0.5 + rnd(i + 5) * 0.6) + rnd(i + 9) * 500) % 500);
				return <Snow key={i} x={x + Math.sin(f / 30 + i) * 6} y={b[0][1] - 60 + fall} s={7 + rnd(i + 3) * 7} r={f + i * 20} o={t * 0.9} />;
			})}
		</g>
	);
};
export const FxBirds: React.FC<{f: number; t: number; u: number}> = ({f, t, u}) => {
	if (t <= 0) return null;
	const b = bb('URY'); const cols = ['#ee4646', '#FFD23F', '#2fbf63', '#3b82f6', '#ff8c2e', '#9b5de5', '#ff6bcb'];
	return (
		<g>
			<Clip k="URY">{P.URY.slice(0, 22).map(([x, y], i) => u > i * 6 && <circle key={i} cx={x} cy={y} r={3 + rnd(i) * 4} fill={cols[i % 7]} opacity={0.85 * t} />)}</Clip>
			{Array.from({length: 14}, (_, i) => {
				const ph = (f / (140 + i * 9) + rnd(i)) % 1;
				const x = b[0][0] - 60 + ph * 180, y = b[0][1] - 10 + rnd(i + 4) * 70 + Math.sin(f / 18 + i) * 6;
				return <Bird key={i} x={x} y={y} s={11 + rnd(i + 2) * 5} c={cols[i % 7]} flap={Math.sin(f / 4 + i)} o={t * Math.min(1, popI(u, i, 4))} />;
			})}
		</g>
	);
};
export const FxEquator: React.FC<{f: number; t: number; split: number}> = ({f, t, split}) => {
	if (t <= 0) return null;
	const y = 1000;
	return (
		<g opacity={t}>
			<path d={`M-300 ${y} H4200`} stroke="#ee4646" strokeWidth={16} opacity={0.3} />
			<path d={`M-300 ${y} H4200`} stroke="#ff4d4d" strokeWidth={5.5} strokeDasharray="16 10" strokeDashoffset={-f * 0.6} />
			{split > 0 && <path d={`M1040 ${y} H1130`} stroke="#fff" strokeWidth={2.5 * split} />}
		</g>
	);
};
export const FxShips: React.FC<{f: number; t: number}> = ({f, t}) => {
	if (t <= 0) return null;
	const c = WORLD.COL.c;
	return (
		<g opacity={t}>
			{[0, 1, 2, 3].map((i) => {
				const a = f / 260 + i * (Math.PI / 2);
				const x = c[0] + Math.cos(a) * 125, y = c[1] + Math.sin(a) * 120;
				return <Caravel key={i} x={x} y={y} s={26} r={Math.sin(f / 20 + i) * 6} />;
			})}
		</g>
	);
};
export const FxEmber: React.FC<{f: number; t: number}> = ({f, t}) => {
	if (t <= 0) return null;
	const b = bb('BRA');
	const fl = 0.85 + 0.15 * Math.sin(f / 5) * Math.sin(f / 7.3);
	return (
		<g>
			<Clip k="BRA">
				<g opacity={t}>
					<defs><radialGradient id="emb" cx="50%" cy="45%" r="65%"><stop offset="0" stopColor="#FFE08A" /><stop offset="0.35" stopColor="#FF9A1F" /><stop offset="0.7" stopColor="#E0420E" /><stop offset="1" stopColor="#6B1404" /></radialGradient></defs>
					<rect x={b[0][0]} y={b[0][1]} width={b[1][0] - b[0][0]} height={b[1][1] - b[0][1]} fill="url(#emb)" opacity={fl} />
					<image href={staticFile('tex/relief.jpg')} x={0} y={20} width={3830} height={1720} preserveAspectRatio="none" style={{mixBlendMode: 'multiply'}} opacity={0.55} />
					{Array.from({length: 30}, (_, i) => <path key={i} d={`M${b[0][0] + rnd(i) * 420} ${b[0][1] + rnd(i + 1) * 480} l${12 + rnd(i + 2) * 20} ${6 - rnd(i) * 12}`} stroke="#3a0a00" strokeWidth={2} opacity={0.5} />)}
				</g>
			</Clip>
			{Array.from({length: 45}, (_, i) => {
				const ph = ((f * (0.6 + rnd(i) * 0.6) + rnd(i + 3) * 300) % 300) / 300;
				const [px, py] = P.BRA[i % P.BRA.length];
				return <circle key={i} cx={px + Math.sin(f / 15 + i) * 8} cy={py - ph * 120} r={(1 - ph) * 4 + 1} fill={ph < 0.5 ? '#FFD23F' : '#ff6a1f'} opacity={t * (1 - ph)} />;
			})}
		</g>
	);
};
export const FxFish: React.FC<{f: number; t: number; u: number}> = ({f, t, u}) => {
	if (t <= 0) return null;
	const cols = ['#ff8c2e', '#3b82f6', '#FFD23F', '#ee4646', '#2fbf63'];
	const spots: [number, number][] = [[1040, 860], [1075, 868], [1100, 875], [1035, 925], [1065, 925], [1095, 930], [1015, 905], [1110, 905]];
	return (
		<g opacity={t}>
			{spots.map(([x, y], i) => {
				const ph = ((f + i * 23) % 70) / 70;
				const yy = y - Math.sin(ph * Math.PI) * 18;
				return popI(u, i, 6) > 0 && <g key={i}><Fish x={x + (ph - 0.5) * 22} y={yy} s={9} r={(ph - 0.5) * 70} c={cols[i % 5]} o={Math.min(1, popI(u, i, 6))} /><circle cx={x + 11} cy={y + 2} r={ph < 0.15 ? 5 : 0} fill="none" stroke="#fff" strokeWidth={1} /></g>;
			})}
			{P.PAN.slice(0, 9).map(([x, y], i) => <Butterfly key={i} x={x + Math.sin(f / 25 + i) * 5} y={y - 4 + Math.cos(f / 19 + i) * 4} s={7} flap={Math.sin(f / 3 + i)} c={['#9b5de5', '#3b82f6', '#ff6bcb', '#ff8c2e'][i % 4]} o={Math.min(1, popI(u - 30, i, 5))} />)}
		</g>
	);
};
export const FxGold: React.FC<{f: number; t: number; u: number}> = ({f, t, u}) => {
	if (t <= 0) return null;
	const d = WORLD.CRI.d;
	const v = d.split(/[ML]/).filter((s) => s.includes(',')).map((s) => s.replace('Z', '').split(',').map(Number));
	const step = Math.max(1, Math.floor(v.length / 22));
	return (
		<g opacity={t}>
			<path d={d} fill="none" stroke="#FFD23F" strokeWidth={5} opacity={0.5} filter="none" />
			<path d={d} fill="none" stroke="#FFE680" strokeWidth={2} />
			{v.filter((_, i) => i % step === 0).map(([x, y], i) => <Coin key={i} x={x} y={y - Math.max(0, Math.sin(f / 10 + i)) * 1.5} s={5.5} o={Math.min(1, popI(u, i, 3))} />)}
			{Array.from({length: 8}, (_, i) => { const [x, y] = v[(i * 37) % v.length]; const o = Math.max(0, Math.sin(f / 12 + i * 2)); return <path key={'s' + i} d={`M${x} ${y - 6} l1 5 l5 1 l-5 1 l-1 5 l-1 -5 l-5 -1 l5 -1z`} fill="#fff" opacity={o} />; })}
		</g>
	);
};
export const FxLake: React.FC<{f: number; t: number}> = ({f, t}) => {
	if (t <= 0) return null;
	return (
		<Clip k="NIC">
			<g opacity={t}>
				<ellipse cx={1012} cy={850} rx={8 + 22 * t} ry={5 + 14 * t} fill="#3fa9f5" transform="rotate(-35 1012 850)" />
				<ellipse cx={1001} cy={836} rx={4 + 8 * t} ry={3 + 5 * t} fill="#3fa9f5" transform="rotate(-30 1001 836)" />
				{[0, 1, 2].map((i) => <ellipse key={i} cx={1012} cy={850} rx={((f / 2 + i * 10) % 30)} ry={((f / 2 + i * 10) % 30) * 0.6} fill="none" stroke="#fff" strokeWidth={0.6} opacity={1 - ((f / 2 + i * 10) % 30) / 30} transform="rotate(-35 1012 850)" />)}
			</g>
		</Clip>
	);
};
export const FxTrees: React.FC<{u: number; t: number}> = ({u, t}) => t <= 0 ? null : (
	<g opacity={t}>{P.GTM.slice(0, 24).sort((a, b) => a[1] - b[1]).map(([x, y], i) => <Tree key={i} x={x} y={y} s={7.5 * Math.min(1.2, popI(u, i, 3))} c={['#2fbf63', '#26a352', '#3fd07a'][i % 3]} />)}</g>
);
export const FxMoon: React.FC<{f: number; t: number}> = ({f, t}) => {
	if (t <= 0) return null;
	const b = bb('MEX');
	return (
		<g>
			<Clip k="MEX">
				<g opacity={t}>
					<defs><radialGradient id="mn" cx="40%" cy="35%" r="70%"><stop offset="0" stopColor="#FFFDF2" /><stop offset="0.6" stopColor="#DCD6C3" /><stop offset="1" stopColor="#A9A28C" /></radialGradient></defs>
					<rect x={b[0][0]} y={b[0][1]} width={b[1][0] - b[0][0]} height={b[1][1] - b[0][1]} fill="url(#mn)" />
					{P.MEX.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={4 + rnd(i) * 7} fill="#BDB6A0" /><circle cx={x - 1} cy={y - 1} r={3 + rnd(i) * 6} fill="#CFC9B4" /></g>)}
				</g>
			</Clip>
			<path d={WORLD.MEX.d} fill="none" stroke="#FFF8D6" strokeWidth={3} opacity={t * (0.6 + 0.3 * Math.sin(f / 20))} />
		</g>
	);
};
export const FxCrops: React.FC<{u: number; t: number}> = ({u, t}) => t <= 0 ? null : (
	<g opacity={t}>{P.CUB.slice(0, 15).map(([x, y], i) => <Crop key={i} x={x} y={y} s={7.5 * Math.min(1.2, popI(u, i, 4))} kind={i} />)}</g>
);
export const FxSunday: React.FC<{f: number; u: number; t: number}> = ({f, u, t}) => t <= 0 ? null : (
	<g opacity={t}>
		{P.DOM.slice(0, 6).map(([x, y], i) => <Palm key={i} x={x} y={y} s={8 * Math.min(1.2, popI(u, i, 6))} />)}
		<Sun x={1182} y={728 + Math.sin(f / 25) * 2} s={22 * Math.min(1.2, popI(u, 0, 0))} r={Math.sin(f / 40) * 6} />
	</g>
);
export const FxTreasure: React.FC<{f: number; u: number; t: number}> = ({f, u, t}) => t <= 0 ? null : (
	<g opacity={t}>
		{[[1200, 770], [1238, 770], [1219, 790], [1205, 760]].map(([x, y], i) => <Caravel key={i} x={x + Math.sin(f / 50 + i) * 3} y={y} s={9 * Math.min(1.2, popI(u, i, 6))} r={Math.sin(f / 20 + i) * 6} />)}
		{P.PRI.slice(0, 5).map(([x, y], i) => <Chest key={i} x={x} y={y} s={4.5 * Math.min(1.2, popI(u - 20, i, 6))} />)}
		{P.PRI.slice(5, 16).map(([x, y], i) => <Coin key={i} x={x} y={y - Math.max(0, Math.sin(f / 9 + i)) * 2} s={2.6 * Math.min(1.2, popI(u - 30, i, 3))} />)}
	</g>
);
export const FxRabbits: React.FC<{f: number; u: number; t: number}> = ({f, u, t}) => t <= 0 ? null : (
	<g opacity={t}>{P.ESP.slice(0, 30).sort((a, b) => a[1] - b[1]).map(([x, y], i) => {
		const hop = Math.max(0, Math.sin(f / 7 + i * 1.3)) * 5;
		return <Rabbit key={i} x={x} y={y - hop} s={9 * Math.min(1.2, popI(u, i, 2.5))} c={['#f2ece4', '#d9c2a3', '#bfa58a', '#ffffff'][i % 4]} />;
	})}</g>
);

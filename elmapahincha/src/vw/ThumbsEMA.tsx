// Vídeo 37 · «Eliminando países de Latinoamérica hasta que quede 1» — calcando los formatos de El Mapa Animado
// (¿TU PROVINCIA SOBREVIVE?! · ¿CUÁL ESTADO SOBREVIVE?! · DÍA 0 / DÍA 1.537)
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {WORLD} from '../v5/WorldLayer5';
import {mainBox} from '../v21/Thumbs21b';
import {Fonts, LILITA} from '../fonts';
import F3 from '../iso3flag.json';

const NAVY = '#17213A';
const LAT = ['ARG', 'BOL', 'BRA', 'CHL', 'COL', 'CRI', 'CUB', 'DOM', 'ECU', 'SLV', 'GTM', 'HTI', 'HND', 'MEX', 'NIC', 'PAN', 'PRY', 'PER', 'URY', 'VEN'];
const NEAR = ['USA', 'CAN', 'GUY', 'SUR', 'GUF', 'BLZ', 'JAM', 'BHS', 'PRI', 'TTO', 'FLK'];
const FL = (k: string) => (F3 as Record<string, string>)[k];
type View = {x: number; y: number; s: number}; // world point at screen (960,540), scale
const P = (v: View, x: number, y: number) => [960 + (x - v.x) * v.s, 540 + (y - v.y) * v.s];
const viewFor = (keys: string[], cx: number, cy: number, hpx: number): View => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const k of keys) { const [x0, y0, x1, y1] = mainBox(k); a = Math.min(a, x0); b = Math.min(b, y0); c = Math.max(c, x1); d = Math.max(d, y1); } const sc = hpx / (d - b); return {x: (a + c) / 2 + (960 - cx) / sc, y: (b + d) / 2 + (540 - cy) / sc, s: sc}; };
const ctr = (k: string) => { const [a, b, c, d] = mainBox(k); return [(a + c) / 2, (b + d) / 2, c - a, d - b]; };

// ---------------------------------------------------------------- sea
const Sea: React.FC<{dark?: boolean}> = ({dark}) => (
	<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
		<defs>
			<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={dark ? '#1E5E92' : '#2F80BE'} /><stop offset="1" stopColor={dark ? '#174C7A' : '#2670AC'} /></linearGradient>
			<pattern id="wv" width={110} height={64} patternUnits="userSpaceOnUse"><path d="M8 20 q12 -9 24 0 t24 0" fill="none" stroke="#5FA4DA" strokeWidth={3.2} strokeLinecap="round" opacity={0.55} /><path d="M63 52 q12 -9 24 0 t24 0" fill="none" stroke="#5FA4DA" strokeWidth={3.2} strokeLinecap="round" opacity={0.55} /></pattern>
		</defs>
		<rect width={1920} height={1080} fill="url(#sea)" />
		<rect width={1920} height={1080} fill="url(#wv)" />
	</svg>
);
// ---------------------------------------------------------------- googly eyes (+ optional mouth)
type Eyes = 'open' | 'sleepy' | 'scared' | 'smug';
const EyePair: React.FC<{x: number; y: number; s: number; t?: Eyes; mouth?: 'scream' | 'smile' | 'none'}> = ({x, y, s, t = 'open', mouth = 'none'}) => (
	<svg width={s} height={s} viewBox="0 0 200 200" style={{position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible'}}>
		{[66, 134].map((cx, i) => (
			<g key={i}>
				<ellipse cx={cx} cy={90} rx={30} ry={36} fill="#fff" stroke={NAVY} strokeWidth={8} />
				<circle cx={cx + (t === 'smug' ? 6 : i ? -4 : 4)} cy={t === 'sleepy' ? 104 : t === 'scared' ? 84 : 98} r={t === 'scared' ? 10 : 15} fill={NAVY} />
				<circle cx={cx + (i ? -8 : 0)} cy={t === 'sleepy' ? 98 : 90} r={5} fill="#fff" />
				{(t === 'sleepy' || t === 'smug') && <path d={`M${cx - 33} 80 Q${cx} ${t === 'smug' ? 70 : 74} ${cx + 33} 80 L${cx + 33} 50 L${cx - 33} 50Z`} fill={NAVY} />}
				
			</g>
		))}
		{mouth === 'scream' && <g><path d="M78 140 Q100 128 122 140 Q126 176 100 180 Q74 176 78 140Z" fill="#1B1B22" stroke={NAVY} strokeWidth={6} /><path d="M82 141 Q100 133 118 141 L117 148 Q100 142 83 148Z" fill="#fff" /><path d="M86 168 Q100 158 114 168 Q108 176 100 176 Q92 176 86 168Z" fill="#FF7E92" /></g>}
		{mouth === 'smile' && <path d="M70 140 Q100 176 130 140 Q100 156 70 140Z" fill="#B3263A" stroke={NAVY} strokeWidth={6} strokeLinejoin="round" />}
	</svg>
);
// ---------------------------------------------------------------- flat map (flags or flat colours) with white coast border
const COLS = ['#F6A21E', '#FFD93B', '#E8342E', '#4CC94B', '#C55BE0', '#FF7FB6', '#3FB8E8', '#8FD14F', '#FF8A3D', '#6C7BF0'];
const FlatMap: React.FC<{v: View; mode: 'flag' | 'color'; keys?: string[]; eyes?: Eyes; minEye?: number; maxEye?: number; uid: string}> = ({v, mode, keys = LAT, eyes = 'open', minEye = 36, maxEye = 130, uid}) => (
	<>
		<svg width={1920} height={1080} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			<defs>{mode === 'flag' && keys.map((k) => <clipPath key={k} id={`${uid}${k}`}><path d={WORLD[k].d} /></clipPath>)}</defs>
			<g transform={`translate(${960 - v.x * v.s} ${540 - v.y * v.s}) scale(${v.s})`} strokeLinejoin="round">
				{NEAR.filter((k) => WORLD[k]).map((k) => <path key={k} d={WORLD[k].d} fill="#A5BDD6" />)}
				{keys.map((k) => <path key={k} d={WORLD[k].d} fill="#FFF6E2" stroke="#FFF6E2" strokeWidth={18 / v.s} />)}
				{keys.map((k, i) => {
					if (mode === 'color') return <path key={k} d={WORLD[k].d} fill={COLS[i % COLS.length]} stroke={NAVY} strokeWidth={2.6 / v.s} />;
					const [cx, cy, w, h] = ctr(k); const [a, b] = mainBox(k);
					return <g key={k}><image href={staticFile(`flags/${FL(k)}.svg`)} x={a} y={b} width={w} height={h} preserveAspectRatio="none" clipPath={`url(#${uid}${k})`} /><path d={WORLD[k].d} fill="none" stroke={NAVY} strokeWidth={2.6 / v.s} /></g>;
				})}
				{keys.map((k) => <path key={k + 'o'} d={WORLD[k].d} fill="none" stroke={NAVY} strokeWidth={3.4 / v.s} opacity={0.6} />)}
			</g>
		</svg>
		{keys.map((k, i) => {
			const [cx, cy, w, h] = ctr(k); const [sx, sy] = P(v, cx, cy);
			const s = Math.max(minEye, Math.min(maxEye, Math.min(w, h) * v.s * 0.55));
			if (s < minEye + 1 && Math.min(w, h) * v.s < 25) return null;
			return <EyePair key={k} x={sx} y={sy} s={s} t={eyes} />;
		})}
		<div style={{position: 'absolute', width: 1, height: 1, opacity: 0}}>{mode === 'flag' && keys.map((k) => <Img key={k} src={staticFile(`flags/${FL(k)}.svg`)} style={{width: 1, height: 1}} />)}</div>
	</>
);
// ---------------------------------------------------------------- title (Lilita, navy outline, soft 3D drop)
const T: React.FC<{lines: {t: string; c: 'w' | 'y' | 'r'}[]; x: number; y: number; size: number; anchor?: 'start' | 'middle'; rot?: number; gap?: number}> = ({lines, x, y, size, anchor = 'start', rot = 0, gap = 1.0}) => (
	<svg width={1920} height={1080} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
		<defs>
			<linearGradient id="ty" x1="0" y1="0" x2="0" y2="1"><stop offset="0.05" stopColor="#FFD640" /><stop offset="1" stopColor="#F6A10C" /></linearGradient>
			<linearGradient id="tr" x1="0" y1="0" x2="0" y2="1"><stop offset="0.05" stopColor="#FF5446" /><stop offset="1" stopColor="#D81E1E" /></linearGradient>
			<linearGradient id="tw" x1="0" y1="0" x2="0" y2="1"><stop offset="0.3" stopColor="#FFFFFF" /><stop offset="1" stopColor="#E9ECF2" /></linearGradient>
		</defs>
		<g transform={`rotate(${rot} ${x} ${y})`} style={{fontFamily: LILITA, fontSize: size}} textAnchor={anchor}>
			{lines.map((l, i) => {
				const yy = y + i * size * gap;
				return (
					<g key={i}>
						<text x={x} y={yy + size * 0.08} fill={NAVY} stroke={NAVY} strokeWidth={size * 0.2} strokeLinejoin="round" opacity={0.9}>{l.t}</text>
						<text x={x} y={yy} fill={NAVY} stroke={NAVY} strokeWidth={size * 0.17} strokeLinejoin="round">{l.t}</text>
						<text x={x} y={yy} fill={`url(#t${l.c})`}>{l.t}</text>
					</g>
				);
			})}
		</g>
	</svg>
);
// ---------------------------------------------------------------- giant crying ball in water (Argentina-provinces thumbnail)
const BigCry: React.FC<{flag: string; d: number; x: number; y: number; fx?: number; uid: string}> = ({flag, d, x, y, fx = -0.18, uid}) => (
	<div style={{position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d}}>
		<svg width={d * 1.6} height={d * 0.4} viewBox="0 0 320 80" style={{position: 'absolute', left: -d * 0.3, top: d * 0.86, overflow: 'visible'}}>
			<ellipse cx={160} cy={22} rx={130} ry={16} fill="none" stroke="#9FD3F4" strokeWidth={2} opacity={0.7} />
			<ellipse cx={160} cy={24} rx={155} ry={22} fill="none" stroke="#9FD3F4" strokeWidth={1.6} opacity={0.45} />
			{[[14, 30], [26, 18], [300, 26], [288, 14], [8, 12], [308, 40]].map(([cx, cy], i) => <path key={i} transform={`translate(${cx} ${cy}) scale(0.7)`} d="M0 -10 C6 -2 7 3 0 8 C-7 3 -6 -2 0 -10Z" fill="#fff" />)}
		</svg>
		<div style={{position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', background: '#fff'}}>
			<Img src={staticFile(`flags/${flag}.svg`)} style={{position: 'absolute', left: `${fx * 100 - 20}%`, top: 0, width: '150%', height: '100%', objectFit: 'cover'}} />
			<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 34% 28%, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.08) 30%, rgba(0,0,0,0) 50%, rgba(10,30,70,0.32) 100%)'}} />
			<div style={{position: 'absolute', left: '14%', top: '9%', width: '34%', height: '16%', borderRadius: '50%', background: 'rgba(255,255,255,0.45)', transform: 'rotate(-28deg)', filter: 'blur(4px)'}} />
		</div>
		<div style={{position: 'absolute', inset: 0, borderRadius: '50%', boxShadow: `inset 0 0 0 ${d * 0.012}px rgba(255,255,255,0.9), 0 0 0 ${d * 0.011}px ${NAVY}`}} />
		{/* face (left of centre, like the reference) */}
		<svg width={d} height={d} viewBox="0 0 400 400" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			<g transform="translate(-10 10)">
				<path d="M108 132 Q136 112 166 122" fill="none" stroke={NAVY} strokeWidth={9} strokeLinecap="round" />
				<path d="M176 122 Q206 112 234 132" fill="none" stroke={NAVY} strokeWidth={9} strokeLinecap="round" />
				{[136, 204].map((cx, i) => <g key={i}><ellipse cx={cx} cy={170} rx={34} ry={39} fill="#fff" stroke={NAVY} strokeWidth={7} /><circle cx={cx + (i ? -6 : 6)} cy={156} r={8} fill={NAVY} /><circle cx={cx + (i ? -9 : 3)} cy={152} r={2.6} fill="#fff" /></g>)}
				<path d="M140 226 Q170 214 200 226 Q206 274 170 280 Q134 274 140 226Z" fill="#1B1B22" stroke={NAVY} strokeWidth={6} strokeLinejoin="round" />
				<path d="M146 228 Q170 219 194 228 L192 240 Q170 232 148 240Z" fill="#fff" />
				<path d="M150 268 L190 268 L188 260 Q170 254 152 260Z" fill="#fff" />
				<path d="M156 262 Q170 246 184 262 Q170 268 156 262Z" fill="#FF7E92" />
				{/* sweat + tears */}
				{[[96, 172, -1], [246, 172, 1]].map(([cx, cy, s], i) => <path key={i} transform={`translate(${cx} ${cy}) scale(1.9) rotate(${s * -10})`} d="M0 -10 C7 -1 8 4 0 9 C-8 4 -7 -1 0 -10Z" fill="#7FCBFF" stroke={NAVY} strokeWidth={2.2} />)}
				<path d="M124 206 Q120 224 126 236" fill="none" stroke="#7FCBFF" strokeWidth={6} strokeLinecap="round" />
				<path d="M216 206 Q222 228 214 244" fill="none" stroke="#7FCBFF" strokeWidth={6} strokeLinecap="round" />
				<path transform="translate(214 250) scale(1.2)" d="M0 -10 C7 -1 8 4 0 9 C-8 4 -7 -1 0 -10Z" fill="#7FCBFF" stroke={NAVY} strokeWidth={2.4} />
			</g>
			{/* foam ring at the waterline */}
			<path d={'M70 372 ' + Array.from({length: 22}, (_, i) => `q6 ${-7 - (i % 3) * 2} 12 0`).join(' ') + ' Q200 392 70 372Z'} fill="#fff" stroke="#BFE3F8" strokeWidth={2} />
			{/* yellow emanata */}
			{[[322, 30, 338, -8], [352, 70, 392, 46], [356, 108, 398, 104]].map(([a, b, c, e], i) => <g key={i}><path d={`M${a} ${b} L${c} ${e}`} stroke={NAVY} strokeWidth={20} strokeLinecap="round" /><path d={`M${a} ${b} L${c} ${e}`} stroke="#FFC419" strokeWidth={11} strokeLinecap="round" /></g>)}
		</svg>
	</div>
);
const Frame: React.FC<{children: React.ReactNode; dark?: boolean}> = ({children, dark}) => <AbsoluteFill style={{overflow: 'hidden'}}><Fonts /><Sea dark={dark} />{children}</AbsoluteFill>;

// ================= 1 · «¿TU PAÍS SOBREVIVE?!» (formato Argentina provincias) — México gigante
const V1: View = viewFor(LAT, 390, 790, 600);
const Fmt1: React.FC<{flag: string; fx?: number; uid: string}> = ({flag, fx, uid}) => (
	<Frame>
		<FlatMap v={V1} mode="flag" minEye={30} maxEye={90} uid={uid} />
		<BigCry flag={flag} d={780} x={1430} y={560} fx={fx} uid={uid} />
		<T lines={[{t: '¿TU PAÍS', c: 'w'}, {t: 'SOBREVIVE?!', c: 'y'}]} x={50} y={175} size={170} gap={1.0} />
	</Frame>
);
export const TEma1: React.FC = () => <Fmt1 flag="mx" fx={0.05} uid="e1" />;
export const TEma2: React.FC = () => <Fmt1 flag="br" fx={-0.08} uid="e2" />;
export const TEma3: React.FC = () => <Fmt1 flag="ar" fx={-0.18} uid="e3" />;
// ================= 2 · «¿CUÁL PAÍS SOBREVIVE?!» (formato estados de México) — mapa a toda pantalla en colores planos
export const TEma4: React.FC = () => (
	<Frame>
		<FlatMap v={viewFor(['MEX', 'BRA', 'PER', 'COL', 'VEN', 'BOL'], 960, 540, 1250)} mode="color" eyes="sleepy" minEye={56} maxEye={170} uid="e4" />
		<T lines={[{t: '¿CUÁL PAÍS', c: 'w'}, {t: 'SOBREVIVE?!', c: 'y'}]} x={960} y={500} size={190} anchor="middle" gap={1.0} />
	</Frame>
);
export const TEma5: React.FC = () => (
	<Frame>
		<FlatMap v={viewFor(['MEX', 'BRA', 'PER', 'COL', 'VEN', 'BOL'], 960, 540, 1250)} mode="flag" eyes="sleepy" minEye={56} maxEye={170} uid="e5" />
		<T lines={[{t: '¿CUÁL PAÍS', c: 'w'}, {t: 'SOBREVIVE?!', c: 'y'}]} x={960} y={500} size={190} anchor="middle" gap={1.0} />
	</Frame>
);
// ================= 3 · «RONDA 1 / RONDA 12» (formato DÍA 0 / DÍA 1.537)
export const TEma6: React.FC = () => {
	const v: View = viewFor(['BRA', 'ARG', 'COL', 'VEN', 'PER', 'CHL'], 450, 600, 820);
	const [ax, ay] = P(v, ...(ctr('BRA').slice(0, 2) as [number, number]));
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}><Fonts />
			<div style={{position: 'absolute', inset: 0, clipPath: 'polygon(0 0, 1100px 0, 900px 1080px, 0 1080px)'}}>
				<Sea />
				<FlatMap v={v} mode="flag" minEye={26} maxEye={80} uid="e6" />
				{/* glowing protagonist */}
				<div style={{position: 'absolute', left: ax - 300, top: ay - 240, width: 600, height: 480, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,214,60,0.75), rgba(255,214,60,0) 70%)'}} />
				<EyePair x={ax} y={ay} s={250} t="smug" mouth="smile" />
			</div>
			<div style={{position: 'absolute', inset: 0, clipPath: 'polygon(1100px 0, 1920px 0, 1920px 1080px, 900px 1080px)', background: 'radial-gradient(ellipse at 68% 55%, #6B1A0E 0%, #2A0906 60%, #120403 100%)'}}>
				<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
					<g transform={`translate(${1480 - 1180 * 0.8} ${560 - 1330 * 0.8}) scale(0.8)`}>
						{['BRA', 'ARG', 'PER', 'COL', 'VEN', 'BOL', 'CHL', 'PRY', 'URY', 'ECU', 'GUY', 'SUR'].map((k) => <path key={k} d={WORLD[k].d} fill="#2B0B07" stroke="#FF5A1F" strokeWidth={6} style={{filter: 'drop-shadow(0 0 10px #FF3D00)'}} />)}
					</g>
					{Array.from({length: 16}, (_, i) => { const x0 = 1250 + ((i * 97) % 420), y0 = 260 + ((i * 151) % 560); return <path key={i} d={`M${x0} ${y0} l${18 - (i % 3) * 14} ${40} l${-14 + (i % 2) * 22} ${36}`} stroke="#FF8A2A" strokeWidth={4} fill="none" opacity={0.75} />; })}
				</svg>
				<svg width={430} height={340} viewBox="0 0 330 260" style={{position: 'absolute', left: 1480 - 215, top: 470 - 170, overflow: 'visible'}}>
					<path d="M30 40 L140 92" stroke="#000" strokeWidth={34} strokeLinecap="round" /><path d="M300 40 L190 92" stroke="#000" strokeWidth={34} strokeLinecap="round" />
					{[100, 230].map((cx, i) => <g key={i}><ellipse cx={cx} cy={120} rx={46} ry={40} fill="#fff" stroke="#000" strokeWidth={8} /><circle cx={cx + (i ? -10 : 10)} cy={122} r={18} fill="#C81414" /><circle cx={cx + (i ? -10 : 10)} cy={122} r={8} fill="#000" />{[0, 1, 2].map((q) => <path key={q} d={`M${cx - 40 + q * 6} ${112 + q * 8} l14 2`} stroke="#E02020" strokeWidth={2.5} />)}</g>)}
					<rect x={95} y={180} width={140} height={62} rx={14} fill="#fff" stroke="#000" strokeWidth={8} />
					{[1, 2, 3, 4, 5].map((q) => <path key={q} d={`M${95 + q * 23.3} 180 L${95 + q * 23.3} 242`} stroke="#000" strokeWidth={5} />)}
					<path d="M95 211 L235 211" stroke="#000" strokeWidth={5} />
					<circle cx={40} cy={-8} r={26} fill="#BDBDBD" opacity={0.9} /><circle cx={64} cy={-30} r={20} fill="#D9D9D9" opacity={0.9} /><circle cx={290} cy={-8} r={26} fill="#BDBDBD" opacity={0.9} /><circle cx={266} cy={-30} r={20} fill="#D9D9D9" opacity={0.9} />
				</svg>
				<div style={{position: 'absolute', left: 1640, top: 640, fontFamily: LILITA, fontSize: 220, color: '#FFC419', WebkitTextStroke: `16px ${NAVY}`, paintOrder: 'stroke fill', transform: 'rotate(12deg)'}}>?</div>
			</div>
			<svg width={1920} height={1080} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				<path d="M1100 0 L900 1080" stroke="#F2E6CF" strokeWidth={14} />
				<path d={`M${ax + 120} ${ay + 40} C${ax + 420} ${ay - 160} 1180 ${ay - 160} 1330 ${ay + 60}`} fill="none" stroke={NAVY} strokeWidth={60} strokeLinecap="round" />
				<path d={`M${ax + 120} ${ay + 40} C${ax + 420} ${ay - 160} 1180 ${ay - 160} 1330 ${ay + 60}`} fill="none" stroke="#F23A2A" strokeWidth={40} strokeLinecap="round" />
				<path d={`M1230 ${ay - 30} L1320 ${ay + 110} L1180 ${ay + 120}Z`} fill="#F23A2A" stroke={NAVY} strokeWidth={10} strokeLinejoin="round" />
			</svg>
			<T lines={[{t: 'RONDA 1', c: 'w'}]} x={470} y={190} size={150} anchor="middle" />
			<T lines={[{t: 'RONDA 12', c: 'r'}]} x={1470} y={190} size={150} anchor="middle" />
			<T lines={[{t: '20 PAÍSES', c: 'w'}]} x={470} y={1010} size={135} anchor="middle" />
			<T lines={[{t: 'QUEDA 1', c: 'y'}]} x={1450} y={1010} size={135} anchor="middle" />
		</AbsoluteFill>
	);
};

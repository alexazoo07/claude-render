// Miniaturas nuevas (formatos inspirados en El Mapa Animado) · vídeo 34 «Tu selección desaparece si su apodo tiene...»
import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {Fonts, LILITA} from '../fonts';
import {Map, mainBox} from '../v21/Thumbs21b';
import {StickerX, XM} from '../v21/Thumbs21c';
import {TT, Vig, Sparkles} from '../v22/Thumbs22b';
import {INK, Face12, FaceMood} from '../v21/Atlas21';
import {emojiSrc} from '../sh/Collapse';
import F3 from '../iso3flag.json';

const YEL = '#FFD23F', RED = '#FF3B3B', SW = 0.1, CREAM = '#FFF4DC';
type Cam = {x: number; y: number; z: number};
const FLG = (k: string) => ({...(F3 as Record<string, string>), ENG: 'gb-eng', SCT: 'gb-sct'} as Record<string, string>)[k];
const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
export const camOn = (keys: string[], z: number, dx = 0, dy = 0): Cam => {
	let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
	for (const k of keys) { const [x0, y0, x1, y1] = mainBox(k); a = Math.min(a, x0); b = Math.min(b, y0); c = Math.max(c, x1); d = Math.max(d, y1); }
	return {x: (a + c) / 2 + dx, y: (b + d) / 2 + dy, z};
};
const Base: React.FC<{children: React.ReactNode; bg?: string}> = ({children, bg = '#2A72BA'}) => <AbsoluteFill style={{background: bg, overflow: 'hidden'}}><Fonts />{children}</AbsoluteFill>;
// left-aligned tilted title (same TT style, thin outline)
const TL: React.FC<{parts: [string, string?][]; size: number; x: number; y: number; rot?: number}> = ({parts, size, x, y, rot = -3}) => (
	<TT parts={parts} size={size} sw={SW} rot={rot} style={{top: y, left: x, right: 'auto', justifyContent: 'flex-start', transformOrigin: '0% 50%'}} />
);
const Storm: React.FC = () => (
	<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 55% 30%, #8E52F0 0%, #4A1C93 45%, #1A0838 100%)'}}>
		<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
			{[[1240, 0, 1], [1700, 60, 0.8], [420, 0, 0.7]].map(([x, y, s], i) => (
				<g key={i} opacity={0.85}><path d={`M${x} ${y} l${-60 * s} ${170 * s} l${70 * s} ${8 * s} l${-90 * s} ${220 * s}`} stroke="#F3E8FF" strokeWidth={12 * s} fill="none" strokeLinejoin="round" style={{filter: 'drop-shadow(0 0 14px #C9A4FF)'}} /></g>
			))}
			{Array.from({length: 7}, (_, i) => <ellipse key={i} cx={200 + i * 290} cy={60 + (i % 2) * 50} rx={260} ry={90} fill="#2A0E5A" opacity={0.55} />)}
		</svg>
	</div>
);

// ---------------------------------------------------------------- expressive countryball
type Extra = {tears?: boolean; sweat?: boolean; lines?: boolean; splash?: boolean; ghost?: number};
export const BigBall: React.FC<{k: string; d: number; x: number; y: number; mood: FaceMood; look?: [number, number]; rot?: number} & Extra> = ({k, d, x, y, mood, look, rot = 0, tears, sweat, lines, splash}) => {
	const ex = [0.363 * d, 0.637 * d], ey = 0.6 * d;
	return (
		<div style={{position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, transform: `rotate(${rot}deg)`}}>
			{splash && (
				<svg width={d * 1.6} height={d * 0.5} style={{position: 'absolute', left: -d * 0.3, top: d * 0.78, overflow: 'visible'}}>
					<ellipse cx={d * 0.8} cy={d * 0.16} rx={d * 0.66} ry={d * 0.1} fill="#7FD8F0" opacity={0.55} />
					<ellipse cx={d * 0.8} cy={d * 0.16} rx={d * 0.52} ry={d * 0.065} fill="none" stroke="#fff" strokeWidth={d * 0.012} opacity={0.9} />
					<ellipse cx={d * 0.8} cy={d * 0.16} rx={d * 0.74} ry={d * 0.12} fill="none" stroke="#fff" strokeWidth={d * 0.008} opacity={0.6} />
					{[-0.55, -0.45, 0.45, 0.58, -0.62, 0.66].map((a, i) => <circle key={i} cx={d * 0.8 + a * d} cy={d * (0.06 - (i % 3) * 0.05)} r={d * (0.018 + (i % 2) * 0.01)} fill="#fff" stroke={INK} strokeWidth={d * 0.004} />)}
				</svg>
			)}
			<div style={{position: 'absolute', inset: 0, borderRadius: '50%', transform: `translate(${d * 0.02}px, ${d * 0.05}px)`, background: 'rgba(0,0,0,0.4)'}} />
			<div style={{position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', border: `${d * 0.035}px solid #fff`, boxShadow: `0 0 0 ${d * 0.018}px ${INK}`}}>
				<img src={staticFile(`flags/${FLG(k)}.svg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
				<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.45), rgba(255,255,255,0) 32%), radial-gradient(circle at 60% 70%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.32) 100%)'}} />
			</div>
			<svg width={d * 0.72} height={d * 0.72} viewBox="0 0 200 200" style={{position: 'absolute', left: d * 0.14, top: d * 0.15}}><Face12 mood={mood} look={look} /></svg>
			<svg width={d} height={d} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				{tears && ex.map((cx, i) => (
					<g key={i}>
						<path d={`M${cx - d * 0.03} ${ey - d * 0.02} Q${cx - d * 0.05} ${ey + d * 0.07} ${cx - d * 0.025} ${ey + d * 0.13} Q${cx} ${ey + d * 0.17} ${cx + d * 0.025} ${ey + d * 0.13} Q${cx + d * 0.05} ${ey + d * 0.07} ${cx + d * 0.03} ${ey - d * 0.02}Z`} fill="#6EC9FF" stroke={INK} strokeWidth={d * 0.007} opacity={0.95} />
						<path d={`M${cx - d * 0.01} ${ey + d * 0.01} L${cx - d * 0.012} ${ey + d * 0.09}`} stroke="#fff" strokeWidth={d * 0.008} strokeLinecap="round" opacity={0.85} />
						{[0, 1, 2].map((q) => <path key={q} transform={`translate(${cx + (i ? 1 : -1) * d * (0.12 + q * 0.07)} ${ey - d * (0.04 + q * 0.06)}) scale(${d * 0.0016})`} d="M0 -14 C8 -2 10 4 0 10 C-10 4 -8 -2 0 -14Z" fill="#6EC9FF" stroke={INK} strokeWidth={4} />)}
					</g>
				))}
				{sweat && <path transform={`translate(${d * 0.84} ${d * 0.2}) scale(${d * 0.004}) rotate(15)`} d="M0 -14 C8 -2 10 4 0 10 C-10 4 -8 -2 0 -14Z" fill="#8FDCFF" stroke={INK} strokeWidth={2.5} />}
				{lines && [[-0.08, -0.02, -0.17, -0.14], [0.02, -0.08, 0.0, -0.2], [0.11, -0.04, 0.17, -0.15]].map(([a, b, c, e], i) => (
					<g key={i} transform={`translate(${d * 0.82} ${d * 0.1})`}><path d={`M${a * d} ${b * d} L${c * d} ${e * d}`} stroke={INK} strokeWidth={d * 0.03} strokeLinecap="round" /><path d={`M${a * d} ${b * d} L${c * d} ${e * d}`} stroke={YEL} strokeWidth={d * 0.016} strokeLinecap="round" /></g>
				))}
			</svg>
		</div>
	);
};
// cream name plate
const Plate: React.FC<{parts: [string, string?][]; x: number; y: number; size?: number; rot?: number}> = ({parts, x, y, size = 44, rot = 0}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg)`, background: CREAM, border: `${size * 0.12}px solid ${INK}`, borderRadius: size * 0.3, padding: `${size * 0.12}px ${size * 0.4}px`, boxShadow: `0 ${size * 0.15}px 0 rgba(0,0,0,0.45)`, fontFamily: LILITA, fontSize: size, lineHeight: 1.05, whiteSpace: 'nowrap', color: INK}}>
		{parts.map(([t, c], i) => <span key={i} style={{color: c ?? INK}}>{t}</span>)}
	</div>
);
// magnifying glass with arbitrary content in the lens
const Lens: React.FC<{x: number; y: number; r: number; children: React.ReactNode; rot?: number}> = ({x, y, r, children, rot = 35}) => (
	<div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2}}>
		<div style={{position: 'absolute', left: r - r * 0.13, top: r * 1.55, width: r * 0.26, height: r * 1.0, background: '#7A4A22', border: `${r * 0.06}px solid ${INK}`, borderRadius: r * 0.1, transformOrigin: `50% ${-r * 0.55}px`, transform: `rotate(${-rot}deg)`}} />
		<div style={{position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', background: CREAM, boxShadow: `0 0 0 ${r * 0.09}px #3A3F4A, 0 0 0 ${r * 0.14}px ${INK}, 0 ${r * 0.12}px 0 ${r * 0.14}px rgba(0,0,0,0.35)`}}>
			{children}
			<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.7), rgba(255,255,255,0) 30%)'}} />
		</div>
	</div>
);
const Emo: React.FC<{e: string; x: number; y: number; s: number; rot?: number}> = ({e, x, y, s, rot = 0}) => <img src={emojiSrc(e)} style={{position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, transform: `rotate(${rot}deg)`, filter: `drop-shadow(0 ${s * 0.05}px 0 rgba(0,0,0,0.35))`}} />;
// roulette wheel
const SEGS: [string, string][] = [['🦁', '#E8453C'], ['🎨', '#FFB31F'], ['🔢', '#3BB273'], ['👤', '#2F80ED'], ['☀️', '#9B51E0'], ['🐉', '#E8453C'], ['🍺', '#FFB31F'], ['🔥', '#3BB273'], ['🛡️', '#2F80ED'], ['🔤', '#9B51E0']];
export const Wheel: React.FC<{x: number; y: number; r: number; rot?: number; hi?: number; blur?: boolean}> = ({x, y, r, rot = 0, hi = -1, blur}) => {
	const n = SEGS.length;
	return (
		<div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2}}>
			<svg width={r * 2} height={r * 2} viewBox="-100 -100 200 200" style={{position: 'absolute', inset: 0, overflow: 'visible', filter: blur ? 'blur(1.5px)' : undefined}}>
				<circle r={99} fill={INK} />
				<g transform={`rotate(${rot})`}>
					{SEGS.map(([, c], i) => { const a0 = (i / n) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2; return <path key={i} d={`M0 0 L${Math.cos(a0) * 92} ${Math.sin(a0) * 92} A92 92 0 0 1 ${Math.cos(a1) * 92} ${Math.sin(a1) * 92}Z`} fill={i === hi ? '#FFF3B0' : c} stroke={INK} strokeWidth={2} />; })}
					{Array.from({length: n * 2}, (_, i) => { const a = (i / (n * 2)) * Math.PI * 2; return <circle key={i} cx={Math.cos(a) * 96} cy={Math.sin(a) * 96} r={2.2} fill="#FFE9A8" />; })}
				</g>
				<circle r={16} fill={YEL} stroke={INK} strokeWidth={4} />
				<path d="M-11 -108 L11 -108 L0 -84Z" fill={RED} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
			</svg>
			{SEGS.map(([e], i) => { const a = ((i + 0.5) / n) * Math.PI * 2 - Math.PI / 2 + (rot * Math.PI) / 180; const s = r * 0.26; return <img key={i} src={emojiSrc(e)} style={{position: 'absolute', left: r + Math.cos(a) * r * 0.64 - s / 2, top: r + Math.sin(a) * r * 0.64 - s / 2, width: s, height: s, transform: `rotate(${(a * 180) / Math.PI + 90}deg)`, filter: blur ? 'blur(1.5px)' : undefined}} />; })}
		</div>
	);
};
export const Pedestal: React.FC<{x: number; y: number; w: number}> = ({x, y, w}) => (
	<svg width={w} height={w * 0.55} viewBox="0 0 200 110" style={{position: 'absolute', left: x - w / 2, top: y}}>
		<defs><linearGradient id="ped" x1="0" x2="1"><stop offset="0" stopColor="#8E96A3" /><stop offset="0.45" stopColor="#E4E8EE" /><stop offset="1" stopColor="#6B7380" /></linearGradient></defs>
		<path d="M10 22 L10 92 A90 16 0 0 0 190 92 L190 22Z" fill="url(#ped)" stroke={INK} strokeWidth={6} />
		<ellipse cx={100} cy={22} rx={90} ry={16} fill="#F4F6F9" stroke={INK} strokeWidth={6} />
	</svg>
);
// pixel dust for a dissolving shape
export const Dust: React.FC<{x: number; y: number; w: number; h: number; n?: number; seed?: number; cols?: string[]; dx?: number}> = ({x, y, w, h, n = 120, seed = 3, cols = ['#C60B1E', '#FFC400'], dx = -1}) => {
	const r = rnd(seed * 999 + 7);
	return (
		<svg width={1920} height={1080} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			{Array.from({length: n}, (_, i) => {
				const t = r();
				const px = x + (r() - 0.5) * w * 0.6 + dx * t * w * 1.1, py = y + (r() - 0.5) * h * 0.9 - t * h * 0.35;
				const s = 8 + r() * 26 * (1 - t * 0.6);
				return <rect key={i} x={px} y={py} width={s} height={s} rx={s * 0.2} fill={cols[i % cols.length]} stroke={INK} strokeWidth={2} opacity={1 - t * 0.7} transform={`rotate(${r() * 90} ${px} ${py})`} />;
			})}
		</svg>
	);
};
const fitH = (k: string, w: number) => { const [x0, y0, x1, y1] = mainBox(k); const bw = x1 - x0, bh = y1 - y0, pad = Math.max(bw, bh) * 0.12; return (w * (bh + pad * 2)) / (bw + pad * 2); };
// running country-shape character (sticker + limbs)
const Runner: React.FC<{k: string; w: number; x: number; y: number; m: XM; ph?: number; rot?: number; look?: [number, number]}> = ({k, w, x, y, m, ph = 0, rot = -8, look = [0.7, 0]}) => {
	const h = fitH(k, w);
	const lw = Math.max(14, w * 0.05);
	const by = y + h * 0.36, lx = x;
	const leg = (s: number) => { const a = Math.sin(ph + s * Math.PI) * 0.7; return `M${lx + s * w * 0.08} ${by} l${Math.sin(a) * h * 0.32} ${Math.cos(a) * h * 0.3}`; };
	const arm = (s: number) => { const a = Math.sin(ph + s * Math.PI + 1) * 0.9; return `M${x + s * w * 0.36} ${y} q${s * w * 0.14} ${-h * 0.05} ${s * w * 0.18 + Math.sin(a) * w * 0.05} ${-h * 0.2 * Math.cos(a)}`; };
	return (
		<>
			<svg width={1920} height={1080} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				{[-1, 1].map((s) => <g key={s}><path d={leg(s)} stroke={INK} strokeWidth={lw} strokeLinecap="round" fill="none" /><path d={arm(s)} stroke={INK} strokeWidth={lw * 0.85} strokeLinecap="round" fill="none" /></g>)}
				{[-1, 1].map((s) => { const a = Math.sin(ph + s * Math.PI) * 0.7; return <ellipse key={s} cx={lx + s * w * 0.08 + Math.sin(a) * h * 0.32 + lw * 0.6} cy={by + Math.cos(a) * h * 0.3} rx={lw * 1.4} ry={lw * 0.8} fill="#fff" stroke={INK} strokeWidth={lw * 0.35} />; })}
			</svg>
			<StickerX k={k} w={w} x={x} y={y} m={m} rot={rot} look={look} />
		</>
	);
};
const SpeedLines: React.FC<{x: number; y: number; w: number; n?: number; seed?: number}> = ({x, y, w, n = 10, seed = 2}) => {
	const r = rnd(seed);
	return <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>{Array.from({length: n}, (_, i) => { const yy = y + (r() - 0.5) * 300, xx = x + r() * 80; return <path key={i} d={`M${xx} ${yy} L${xx + w * (0.5 + r() * 0.5)} ${yy}`} stroke="#fff" strokeWidth={6 + r() * 6} strokeLinecap="round" opacity={0.75} />; })}</svg>;
};

// ================================================================= A · LUPA (Inglaterra)
export const TApA: React.FC = () => (
	<Base>
		<Map cam={camOn(['ENG', 'IRL'], 2.2, 230, -60)} mood="panic" dark={0.12} />
		<Vig o={0.45} />
		<BigBall k="ENG" d={900} x={1560} y={470} mood="panic" look={[-0.35, 0.25]} tears sweat lines splash rot={-6} />
		<Plate parts={[['THE THREE '], ['LIONS', RED]]} x={600} y={850} size={64} rot={-3} />
		<Lens x={1040} y={800} r={150} rot={40}>
			<Emo e="🦁" x={150} y={140} s={210} />
		</Lens>
		<TL parts={[['¿TU APODO']]} size={130} x={60} y={40} />
		<TL parts={[['TIENE UN ', '#fff'], ['ANIMAL?!', YEL]]} size={118} x={60} y={190} />
	</Base>
);
// ================================================================= B · PEDESTALES + RULETA (colores)
const ROW: [string, [string, string?][], FaceMood][] = [
	['ARG', [['ALBI'], ['CELESTE', '#3E9BE0']], 'scared'],
	['FRA', [['LES '], ['BLEUS', '#2F6BE0']], 'panic'],
	['ESP', [['LA '], ['ROJA', RED]], 'panic'],
	['NLD', [['ORANJE', '#F28C00']], 'shock'],
	['BEL', [['DIABLOS '], ['ROJOS', RED]], 'scared'],
];
export const TApB: React.FC = () => (
	<Base>
		<Map cam={{x: 1880, y: 860, z: 0.62}} mood="worried" dark={0.38} />
		<Vig o={0.6} />
		<Wheel x={960} y={600} r={330} rot={-54} hi={1} />
		<Sparkles seed={4} n={16} box={[500, 230, 920, 500]} />
		{ROW.map(([k, t, m], i) => {
			const x = 210 + i * 375, mid = i === 2, d = mid ? 260 : 215, by = mid ? 770 : 800;
			return (
				<React.Fragment key={k}>
					<Pedestal x={x} y={by + d * 0.38} w={d * 1.15} />
					<BigBall k={k} d={d} x={x} y={by} mood={m} look={[0, -0.6]} tears={mid} sweat={!mid} rot={(i - 2) * 3} />
					<Plate parts={t} x={x} y={by + d * 0.38 + d * 0.45} size={mid ? 46 : 38} />
				</React.Fragment>
			);
		})}
		<TT parts={[['¿EL APODO DE TU SELECCIÓN']]} size={92} sw={SW} style={{top: 16}} />
		<TT parts={[['TIENE UN ', '#fff'], ['COLOR?', YEL]]} size={122} sw={SW} style={{top: 118}} rot={-2} />
	</Base>
);
// ================================================================= C · ANTES / DESPUÉS (48 → 1)
export const TApC: React.FC = () => (
	<Base>
		<div style={{position: 'absolute', inset: 0, clipPath: 'polygon(0 0, 1060px 0, 860px 1080px, 0 1080px)'}}>
			<Map cam={{x: 1700, y: 820, z: 0.78}} mood="happy" dark={0.15} />
			<Vig o={0.45} />
		</div>
		<div style={{position: 'absolute', inset: 0, clipPath: 'polygon(1060px 0, 1920px 0, 1920px 1080px, 860px 1080px)'}}>
			<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 70% 55%, #FF5A2E 0%, #B3170F 38%, #3A0606 100%)'}} />
			<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>{Array.from({length: 14}, (_, i) => { const r = rnd(i + 3); const x = 1000 + r() * 920, y = r() * 1080; return <path key={i} d={`M${x} ${y} l${30 - r() * 60} ${80 + r() * 80} l${20 - r() * 40} ${60 + r() * 60}`} stroke="#FFB347" strokeWidth={5} fill="none" opacity={0.5} />; })}</svg>
			<div style={{position: 'absolute', left: 1460 - 300, top: 560 - 300, width: 600, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,210,63,0.6), rgba(255,210,63,0) 70%)'}} />
			<div style={{position: 'absolute', left: 1460 - 230, top: 580 - 230, width: 460, height: 460, borderRadius: '50%', background: '#15161B', border: '16px solid #fff', boxShadow: `0 0 0 9px ${INK}, 0 0 60px 20px rgba(255,190,60,0.7)`}} />
			<svg width={460} height={460} viewBox="0 0 200 200" style={{position: 'absolute', left: 1460 - 230, top: 580 - 230}}>
				{[70, 130].map((cx, i) => <g key={i}><ellipse cx={cx} cy={84} rx={24} ry={28} fill="#FFE14D" stroke="#fff" strokeWidth={4} /><circle cx={cx + (i ? -6 : 6)} cy={88} r={9} fill={INK} /><path d={i ? 'M106 66 L154 48' : 'M46 48 L94 66'} stroke="#fff" strokeWidth={10} strokeLinecap="round" /></g>)}
				<path d="M66 132 Q104 156 136 126" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" />
			</svg>
			<div style={{position: 'absolute', left: 1460 - 70, top: 330 - 230, fontFamily: LILITA, fontSize: 220, color: YEL, WebkitTextStroke: `16px ${INK}`, paintOrder: 'stroke fill', transform: 'rotate(10deg)'}}>?</div>
			<Emo e="👑" x={1310} y={330} s={170} rot={-18} />
		</div>
		<svg width={1920} height={1080} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			<path d="M1060 0 L860 1080" stroke="#fff" strokeWidth={16} />
			<path d="M1060 0 L860 1080" stroke={INK} strokeWidth={5} />
			<path d="M560 520 C760 360 980 360 1150 470" fill="none" stroke={INK} strokeWidth={46} strokeLinecap="round" />
			<path d="M560 520 C760 360 980 360 1150 470" fill="none" stroke={RED} strokeWidth={28} strokeLinecap="round" />
			<path d="M1110 400 L1215 505 L1075 530Z" fill={RED} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
		</svg>
		<TL parts={[['48 APODOS']]} size={124} x={60} y={36} />
		<TL parts={[['QUEDA ', '#fff'], ['1', YEL]]} size={150} x={1300} y={26} rot={-4} />
		<TL parts={[['¿CUÁL ', '#fff'], ['SOBREVIVE?', YEL]]} size={112} x={60} y={900} rot={-2} />
	</Base>
);
// ================================================================= D · HUYEN DE LA RULETA (tormenta)
export const TApD: React.FC = () => (
	<Base>
		<Storm />
		<div style={{position: 'absolute', left: -200, right: -200, top: 560, height: 900, transform: 'perspective(900px) rotateX(48deg)', transformOrigin: '50% 0%', overflow: 'hidden', borderTop: '6px solid #CFE8FF'}}>
			<div style={{position: 'absolute', left: 0, top: -260, width: 2320, height: 1300}}><Map cam={{x: 1900, y: 700, z: 0.9}} mood="panic" dark={0.1} faces={false} /></div>
		</div>
		<div style={{position: 'absolute', left: 1180, top: 120, width: 760, height: 760, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,230,120,0.55), rgba(255,230,120,0) 65%)'}} />
		<Wheel x={1560} y={470} r={330} rot={-18} hi={0} blur />
		<SpeedLines x={1080} y={640} w={240} n={12} seed={9} />
		<Runner k="MAR" w={330} x={1060} y={690} m="terror" ph={0.6} rot={-10} look={[-0.8, 0]} />
		<Runner k="ENG" w={300} x={720} y={760} m="cry" ph={2.2} rot={-12} look={[0.8, -0.2]} />
		<Runner k="CIV" w={320} x={420} y={700} m="terror" ph={1.2} rot={-6} look={[0.8, 0]} />
		<Runner k="SEN" w={280} x={150} y={850} m="shock" ph={2.8} rot={-14} look={[0.8, 0]} />
		<Emo e="🦁" x={1450} y={110} s={120} rot={-12} />
		<TL parts={[['SI TU APODO']]} size={120} x={50} y={36} />
		<TL parts={[['TIENE UN ', '#fff'], ['ANIMAL...', YEL]]} size={120} x={50} y={176} />
		<TL parts={[['¡CORRE!', RED]]} size={170} x={60} y={330} rot={-6} />
	</Base>
);
// ================================================================= E · ESPAÑA SE BORRA (LA ROJA)
export const TApE: React.FC = () => (
	<Base>
		<Map cam={camOn(['ESP', 'PRT'], 2.1, 170, -30)} mood="shock" dark={0.12} grey={(k) => k === 'ESP'} />
		<Vig o={0.45} />
		<div style={{position: 'absolute', inset: 0, WebkitMaskImage: 'linear-gradient(115deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 36%, rgba(0,0,0,1) 52%)'}}>
			<BigBall k="ESP" d={920} x={1500} y={500} mood="panic" look={[-0.4, 0.2]} tears sweat lines rot={4} />
		</div>
		<Dust x={1180} y={560} w={560} h={760} n={170} seed={7} />
		<Plate parts={[['LA '], ['ROJA', RED]]} x={760} y={840} size={80} rot={-4} />
		<Lens x={850} y={840} r={130} rot={40}>
			<div style={{position: 'absolute', left: -20, right: -20, top: 72, textAlign: 'center', fontFamily: LILITA, fontSize: 104, color: RED, WebkitTextStroke: `6px ${INK}`, paintOrder: 'stroke fill'}}>ROJA</div>
		</Lens>
		<TL parts={[['¿ESPAÑA', YEL]]} size={150} x={60} y={36} />
		<TL parts={[['DESAPARECE?!', RED]]} size={140} x={60} y={210} />
	</Base>
);

// ================================================================= ARGENTINA DESAPARECE (fondos simples)
const ARGBALL: React.FC<{dissolve?: boolean; splash?: boolean; x?: number}> = ({dissolve = true, splash, x = 1500}) => (
	<>
		<div style={{position: 'absolute', inset: 0, WebkitMaskImage: dissolve ? 'linear-gradient(115deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 36%, rgba(0,0,0,1) 52%)' : undefined}}>
			<BigBall k="ARG" d={920} x={x} y={500} mood="panic" look={[-0.4, 0.2]} tears sweat lines splash={splash} rot={4} />
		</div>
		{dissolve && <Dust x={x - 320} y={560} w={560} h={760} n={170} seed={7} cols={['#74ACDF', '#FFFFFF', '#F6B40E']} />}
	</>
);
const ALBI: React.FC<{x?: number; y?: number}> = ({x = 700, y = 850}) => (
	<>
		<Plate parts={[['LA ALBI'], ['CELESTE', '#3E9BE0']]} x={x} y={y} size={72} rot={-4} />
		<Lens x={x + 175} y={y - 10} r={135} rot={40}>
			<div style={{position: 'absolute', left: -40, right: -40, top: 92, textAlign: 'center', fontFamily: LILITA, fontSize: 66, color: '#3E9BE0', WebkitTextStroke: `6px ${INK}`, paintOrder: 'stroke fill'}}>CELESTE</div>
		</Lens>
	</>
);
const ATitle: React.FC = () => (<><TL parts={[['¿ARGENTINA', '#9AD3FF']]} size={150} x={60} y={36} /><TL parts={[['DESAPARECE?!', RED]]} size={140} x={60} y={210} /></>);
const ocean = (dx: number, dy: number, z = 2.0): Cam => camOn(['ARG'], z, dx, dy);
export const TArA: React.FC = () => (
	<Base>
		<Map cam={ocean(900, 250)} mood="panic" dark={0.05} />
		<Vig o={0.4} />
		<ARGBALL />
		<ALBI />
		<ATitle />
	</Base>
);
export const TArB: React.FC = () => (
	<Base>
		<Map cam={ocean(900, 250)} mood="panic" dark={0.05} />
		<div style={{position: 'absolute', inset: 0, WebkitMaskImage: 'radial-gradient(ellipse 430px 520px at 300px 700px, #000 55%, transparent 100%)'}}><Map cam={ocean(410, -150, 1.6)} mood="panic" dark={0.05} grey={(k) => k === 'ARG'} /></div>
		<Vig o={0.4} />
		<ARGBALL />
		<ALBI />
		<ATitle />
	</Base>
);
export const TArC: React.FC = () => (
	<Base>
		<Map cam={ocean(900, 250)} mood="panic" dark={0.05} />
		<Vig o={0.4} />
		<ARGBALL dissolve={false} splash />
		<ALBI />
		<ATitle />
	</Base>
);
export const TArD: React.FC = () => (
	<Base>
		<Map cam={ocean(900, 250)} mood="panic" dark={0.05} />
		<div style={{position: 'absolute', inset: 0, WebkitMaskImage: 'radial-gradient(ellipse 430px 520px at 300px 700px, #000 55%, transparent 100%)'}}><Map cam={ocean(410, -150, 1.6)} mood="panic" dark={0.05} grey={(k) => k === 'ARG'} /></div>
		<Vig o={0.4} />
		<ARGBALL dissolve={false} splash />
		<ALBI />
		<ATitle />
	</Base>
);

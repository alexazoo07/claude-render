// Miniatura «¿Argentina desaparece?!» con el estilo visual de la referencia (El Mapa Animado: fuente redonda, contorno navy, bolas planas brillantes)
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {WORLD} from '../v5/WorldLayer5';
import {mainBox} from '../v21/Thumbs21b';
import {FREDOKA_DATA} from './fredoka';

const NAVY = '#16202E', CREAM = '#FFF3D6', FONT = "'FredokaT', 'Arial Black', sans-serif";
const FontFace: React.FC = () => <style>{`@font-face{font-family:'FredokaT';src:url(${FREDOKA_DATA}) format('woff2');font-weight:700;font-display:block}`}</style>;
const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

// ---------------------------------------------------------------- background: flat blue sea with faint grid + waves
const Sea: React.FC = () => (
	<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
		<defs>
			<radialGradient id="seabg" cx="55%" cy="45%" r="75%"><stop offset="0" stopColor="#2FA4F2" /><stop offset="1" stopColor="#1478CF" /></radialGradient>
			<pattern id="grid" width={96} height={96} patternUnits="userSpaceOnUse"><path d="M96 0 L0 0 0 96" fill="none" stroke="#8FD3FF" strokeWidth={1.6} opacity={0.22} /></pattern>
			<pattern id="wv" width={150} height={70} patternUnits="userSpaceOnUse"><path d="M10 35 q12 -10 24 0 t24 0" fill="none" stroke="#A6E0FF" strokeWidth={3} strokeLinecap="round" opacity={0.4} /><path d="M85 68 q12 -10 24 0 t24 0" fill="none" stroke="#A6E0FF" strokeWidth={3} strokeLinecap="round" opacity={0.3} /></pattern>
		</defs>
		<rect width={1920} height={1080} fill="url(#seabg)" />
		<rect width={1920} height={1080} fill="url(#grid)" />
		<rect width={1920} height={1080} fill="url(#wv)" />
	</svg>
);

// ---------------------------------------------------------------- title: rounded font, navy outline, hard shadow
const Title: React.FC<{lines: {t: string; grad?: boolean}[]; x: number; y: number; size: number; rot?: number}> = ({lines, x, y, size, rot = -4}) => (
	<svg width={1920} height={1080} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
		<defs>
			<linearGradient id="ygrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0.1" stopColor="#FFD43A" /><stop offset="0.95" stopColor="#F7A40C" /></linearGradient>
		</defs>
		<g transform={`rotate(${rot} ${x} ${y})`} style={{fontFamily: FONT, fontWeight: 700, fontSize: size}}>
			{lines.map((l, i) => {
				const yy = y + i * size * 1.02;
				return (
					<g key={i}>
						<text x={x} y={yy + size * 0.07} fill={NAVY} stroke={NAVY} strokeWidth={size * 0.2} strokeLinejoin="round" style={{letterSpacing: size * 0.01}}>{l.t}</text>
						<text x={x} y={yy} fill={l.grad ? 'url(#ygrad)' : '#fff'} stroke={NAVY} strokeWidth={size * 0.14} strokeLinejoin="round" paintOrder="stroke fill" style={{letterSpacing: size * 0.01}}>{l.t}</text>
					</g>
				);
			})}
		</g>
	</svg>
);

// ---------------------------------------------------------------- countryball in the reference style
type Face = 'cry' | 'scream';
const RefBall: React.FC<{flag: string; d: number; x: number; y: number; face?: Face; small?: 'calm' | 'worried'; water?: boolean; rot?: number; uid: string}> = ({flag, d, x, y, face, small, water, rot = 0, uid}) => {
	const cry = face === 'cry', scream = face === 'scream';
	return (
		<div style={{position: 'absolute', left: x - d * 0.95, top: y - d * 0.8, width: d * 1.9, height: d * 1.6, transform: `rotate(${rot}deg)`}}>
		{water && <svg width={d * 1.9} height={d * 1.6} viewBox="-90 -80 380 320" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			<ellipse cx={100} cy={192} rx={150} ry={30} fill="#5FC3FF" opacity={0.55} />
			<ellipse cx={100} cy={194} rx={168} ry={34} fill="none" stroke="#fff" strokeWidth={2.2} opacity={0.75} />
			<ellipse cx={100} cy={196} rx={196} ry={42} fill="none" stroke="#fff" strokeWidth={1.6} opacity={0.45} />
		</svg>}
		<div style={{position: 'absolute', left: d * 0.465, top: d * 0.415, width: d * 0.97, height: d * 0.97, borderRadius: '50%', overflow: 'hidden', background: flag === 'ar' ? '#74ACDF' : undefined}}><Img src={staticFile(`flags/${flag}.svg`)} style={{position: 'absolute', left: -d * 0.24, top: flag === 'ar' ? d * 0.33 : 0, width: d * 1.455, height: d * 0.97, objectFit: 'cover'}} /></div>
		<svg width={d * 1.9} height={d * 1.6} viewBox="-90 -80 380 320" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			<defs>
				<clipPath id={`c${uid}`}><circle cx={100} cy={100} r={97} /></clipPath>
				<radialGradient id={`sh${uid}`} cx="38%" cy="30%" r="80%"><stop offset="0" stopColor="#fff" stopOpacity={0.28} /><stop offset="0.55" stopColor="#fff" stopOpacity={0} /><stop offset="1" stopColor="#0B2A55" stopOpacity={0.32} /></radialGradient>
			</defs>
			<g clipPath={`url(#c${uid})`}>
				<circle cx={100} cy={100} r={97} fill={`url(#sh${uid})`} />
				<path d="M18 96 A82 82 0 0 1 100 14" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.55} />
				<ellipse cx={58} cy={42} rx={26} ry={13} transform="rotate(-35 58 42)" fill="#fff" opacity={0.5} />
			</g>
			<circle cx={100} cy={100} r={97} fill="none" stroke={NAVY} strokeWidth={3.4} />
			{/* face */}
			{small ? (
				<g>
					{[78, 122].map((cx, i) => <g key={i}><ellipse cx={cx} cy={84} rx={17} ry={20} fill="#fff" stroke={NAVY} strokeWidth={5} /><circle cx={cx + 2} cy={88} r={7} fill={NAVY} /><circle cx={cx} cy={85} r={2.5} fill="#fff" /></g>)}
					<path d={small === 'worried' ? 'M86 128 Q100 120 114 128' : 'M86 124 Q100 134 114 124'} fill="none" stroke={NAVY} strokeWidth={5} strokeLinecap="round" />
				</g>
			) : (
				<g>
					{/* brows */}
					<path d="M42 46 Q62 42 84 28" fill="none" stroke={NAVY} strokeWidth={8} strokeLinecap="round" />
					<path d="M116 28 Q138 42 158 46" fill="none" stroke={NAVY} strokeWidth={8} strokeLinecap="round" />
					{/* eyes */}
					{[68, 132].map((cx, i) => (
						<g key={i}>
							<ellipse cx={cx} cy={74} rx={scream ? 25 : 23} ry={scream ? 29 : 26} fill="#fff" stroke={NAVY} strokeWidth={5.5} />
							<circle cx={cx + (i ? -3 : 3)} cy={scream ? 72 : 70} r={scream ? 5 : 7.5} fill={NAVY} />
							<circle cx={cx + (i ? -5 : 1)} cy={scream ? 70 : 67} r={2.4} fill="#fff" />
							{cry && <path d={`M${cx - 20} 88 Q${cx} 98 ${cx + 20} 88`} fill="#8FD8FF" stroke={NAVY} strokeWidth={3} />}
						</g>
					))}
					{/* blush */}
					<ellipse cx={42} cy={112} rx={15} ry={8} fill="#FF7A9A" opacity={0.45} />
					<ellipse cx={158} cy={112} rx={15} ry={8} fill="#FF7A9A" opacity={0.45} />
					{/* mouth: wailing, corners down */}
					<path d={scream ? 'M64 150 Q62 112 100 108 Q138 112 136 150 Q100 140 64 150Z' : 'M58 146 Q66 112 100 110 Q134 112 142 146 Q100 136 58 146Z'} fill="#6B1424" stroke={NAVY} strokeWidth={5} strokeLinejoin="round" />
					<path d={scream ? 'M74 116 Q100 104 126 116 L122 124 Q100 114 78 124Z' : 'M72 118 Q100 106 128 118 L124 126 Q100 116 76 126Z'} fill="#fff" />
					<path d={scream ? 'M76 146 Q100 128 124 146 Q100 140 76 146Z' : 'M72 142 Q100 124 128 142 Q100 136 72 142Z'} fill="#FF8FA8" />
					{/* tears */}
					{cry && [[50, -1], [150, 1]].map(([cx, s], i) => (
						<g key={i}>
							<path d={`M${cx} 92 C${cx + s * 6} 112 ${cx - s * 4} 128 ${cx + s * 4} 150 C${cx + s * 14} 152 ${cx + s * 16} 140 ${cx + s * 12} 128 C${cx + s * 10} 116 ${cx + s * 12} 104 ${cx + s * 6} 90Z`} fill="#8FD8FF" stroke={NAVY} strokeWidth={2.6} />
							{[[22, -6, 6], [36, -18, 5], [44, 4, 4], [30, 18, 4.5]].map(([dx, dy, r], q) => <path key={q} transform={`translate(${cx + s * dx} ${80 + dy}) rotate(${s * 60}) scale(${r / 6})`} d="M0 -10 C6 -2 7 3 0 8 C-7 3 -6 -2 0 -10Z" fill="#8FD8FF" stroke={NAVY} strokeWidth={2.6 * 6 / r} />)}
						</g>
					))}
				</g>
			)}
			{!small && (
				<g>
					{/* yellow emanata */}
					{[[30, -6, 14, -26], [44, -14, 40, -36], [60, -12, 68, -32]].map(([a, b, c, e], i) => <g key={i}><path d={`M${a} ${b} L${c} ${e}`} stroke={NAVY} strokeWidth={10} strokeLinecap="round" /><path d={`M${a} ${b} L${c} ${e}`} stroke="#FFC21A" strokeWidth={5.5} strokeLinecap="round" /></g>)}
					{/* shake lines */}
					<path d="M-18 70 L-18 112" stroke={NAVY} strokeWidth={3.5} strokeLinecap="round" />
					<path d="M-30 78 L-30 104" stroke={NAVY} strokeWidth={3} strokeLinecap="round" />
					<path d="M218 70 L218 112" stroke={NAVY} strokeWidth={3.5} strokeLinecap="round" />
				</g>
			)}
			{water && (
				<g>
					{/* foam ring */}
					<path d={'M-22 188 ' + Array.from({length: 16}, (_, i) => { const x0 = -22 + i * 15; return `Q${x0 + 7.5} ${178 - (i % 2) * 6} ${x0 + 15} 188`; }).join(' ') + ' Q100 214 -22 188Z'} fill="#fff" stroke="#8ED3F7" strokeWidth={1.6} />
					{[[-8, 168, 10, -40], [208, 168, 10, 40], [20, 158, 8, -20], [182, 158, 8, 20]].map(([cx, cy, r, a], i) => <path key={i} transform={`translate(${cx} ${cy}) rotate(${a})`} d={`M0 ${r} Q${-r * 0.8} 0 0 ${-r * 2.2} Q${r * 0.8} 0 0 ${r}Z`} fill="#fff" stroke="#8ED3F7" strokeWidth={1.5} />)}
					{[[-40, 140, 7], [-58, 120, 5], [232, 136, 7], [250, 116, 5], [-24, 108, 4], [222, 100, 4]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill="#fff" stroke="#7FCBF5" strokeWidth={1.5} />)}
				</g>
			)}
		</svg>
		</div>
	);
};

// ---------------------------------------------------------------- flat cartoon map inset (Chile flag + vanishing Argentina)
const MapPiece: React.FC<{dust?: number}> = ({dust = 1}) => {
	const [ax0, ay0, ax1, ay1] = mainBox('ARG');
	const s = 560 / (ay1 - ay0);
	const tx = 230 - ax0 * s, ty = 500 - ay0 * s;
	const [cx0, cy0, cx1, cy1] = mainBox('CHL');
	const r = rnd(11);
	return (
		<svg width={1920} height={1080} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			<defs><clipPath id="chl"><path d={WORLD.CHL.d} /></clipPath></defs>
			<g transform={`translate(${tx} ${ty}) scale(${s})`}>
				{/* soft halo around land */}
				<g fill="none" stroke="#BFE7FF" strokeLinejoin="round" opacity={0.6}>
					<path d={WORLD.CHL.d} strokeWidth={22 / s} /><path d={WORLD.ARG.d} strokeWidth={22 / s} />
				</g>
				<path d={WORLD.ARG.d} fill="#D7DCE2" stroke="#7B8794" strokeWidth={3.5 / s} strokeDasharray={`${10 / s} ${8 / s}`} strokeLinejoin="round" />
				<g clipPath="url(#chl)">
					<rect x={cx0 - 5} y={cy0 - 5} width={(cx1 - cx0) * 0.5 + 5} height={cy1 - cy0 + 10} fill="#fff" />
					<rect x={cx0 + (cx1 - cx0) * 0.5} y={cy0 - 5} width={(cx1 - cx0) * 0.5 + 10} height={cy1 - cy0 + 10} fill="#D52B1E" />
					<rect x={cx0 - 5} y={cy0 - 5} width={(cx1 - cx0) * 0.5 + 5} height={(cy1 - cy0) * 0.14} fill="#0039A6" />
				</g>
				<path d={WORLD.CHL.d} fill="none" stroke={NAVY} strokeWidth={3.4 / s} strokeLinejoin="round" />
			</g>
			<g>{[0, 1].map((i) => <g key={i}><ellipse cx={212 + i * 30} cy={560} rx={13} ry={16} fill="#fff" stroke={NAVY} strokeWidth={4} /><circle cx={215 + i * 30} cy={564} r={5.5} fill={NAVY} /></g>)}</g>
			{/* dissolving dots off Argentina's east coast */}
			{Array.from({length: Math.round(46 * dust)}, (_, i) => { const t = r(); const px = 470 + t * 170 + r() * 60, py = 560 + r() * 230 - t * 80; const sz = 5 + r() * 9 * (1 - t * 0.5); return <rect key={i} x={px} y={py} width={sz} height={sz} rx={2} fill={i % 3 ? '#C9CFD6' : '#A9B2BC'} stroke={NAVY} strokeWidth={1.5} opacity={1 - t * 0.7} />; })}
		</svg>
	);
};

// ---------------------------------------------------------------- name plate + magnifier
const PlateLens: React.FC<{x: number; y: number}> = ({x, y}) => {
	const fs = 92, w = 860, h = 140;
	const txt = (
		<div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 700, fontSize: fs, color: NAVY, letterSpacing: 1}}>LA ALBICELESTE</div>
	);
	const lx = 540, lr = 118, mag = 1.12;
	return (
		<div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h}}>
			<div style={{position: 'absolute', inset: 0, background: CREAM, borderRadius: 26, border: `9px solid ${NAVY}`, boxShadow: `0 10px 0 ${NAVY}`}} />
			<div style={{position: 'absolute', inset: 0}}>{txt}</div>
			{/* handle */}
			<div style={{position: 'absolute', left: lx + lr * 0.55, top: h / 2 + lr * 0.55, width: 44, height: 150, background: '#2B3442', border: `7px solid ${NAVY}`, borderRadius: 16, transformOrigin: '50% 0%', transform: 'rotate(-42deg)'}} />
			{/* lens */}
			<div style={{position: 'absolute', left: lx - lr, top: h / 2 - lr, width: lr * 2, height: lr * 2, borderRadius: '50%', overflow: 'hidden', background: CREAM, boxShadow: `0 0 0 14px #3C4656, 0 0 0 21px ${NAVY}`}}>
				<div style={{position: 'absolute', left: lr - lx * mag, top: lr - (h / 2) * mag, width: w, height: h, transform: `scale(${mag})`, transformOrigin: '0 0'}}>{txt}</div>
				<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 30% 26%, rgba(255,255,255,0.75), rgba(255,255,255,0) 32%), radial-gradient(circle at 50% 50%, rgba(160,215,255,0.0) 60%, rgba(120,180,230,0.25) 100%)'}} />
			</div>
		</div>
	);
};

const Frame: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill style={{overflow: 'hidden', background: '#1A86DA'}}><FontFace />{children}</AbsoluteFill>;

export const TRef1: React.FC = () => (
	<Frame>
		<Sea />
		<MapPiece />
		<RefBall flag="uy" d={96} x={600} y={712} small="worried" uid="uy1" />
		<RefBall flag="ar" d={610} x={1500} y={430} face="cry" water uid="ar1" rot={3} />
		<PlateLens x={950} y={938} />
		<Title lines={[{t: '¿ARGENTINA'}, {t: 'DESAPARECE?!', grad: true}]} x={58} y={190} size={150} />
	</Frame>
);
export const TRef2: React.FC = () => (
	<Frame>
		<Sea />
		<MapPiece dust={1.6} />
		<RefBall flag="uy" d={96} x={600} y={712} small="worried" uid="uy2" />
		<RefBall flag="ar" d={630} x={1490} y={420} face="scream" water uid="ar2" rot={-3} />
		<PlateLens x={950} y={938} />
		<Title lines={[{t: '¿ARGENTINA'}, {t: 'DESAPARECE?!', grad: true}]} x={58} y={190} size={150} />
	</Frame>
);

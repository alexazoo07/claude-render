// Vídeo 37 · «Eliminando países de Latinoamérica hasta que quede 1» — formatos nuevos con el estilo actual (mapa con ojos + texto Rubik con relieve)
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Map} from '../v21/Thumbs21b';
import {Fonts} from '../fonts';
import {RefTxt, R9Face, Pin, toS} from './ThumbsSbux2';
import {BigBall, Pedestal, Dust, camOn} from './ThumbsApodo';
import {INK} from '../v21/Atlas21';

const R9 = "'Rubik900', 'Arial Black', sans-serif";
const LAT = ['ARG', 'BOL', 'BRA', 'CHL', 'COL', 'CRI', 'CUB', 'DOM', 'ECU', 'SLV', 'GTM', 'HTI', 'HND', 'MEX', 'NIC', 'PAN', 'PRY', 'PER', 'URY', 'VEN'];
type Cam = {x: number; y: number; z: number};
const LCAM: Cam = camOn(['MEX', 'ARG', 'BRA', 'CHL'], 0.6, 330, 230);

const Shell: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill style={{overflow: 'hidden', background: '#1D5C9E'}}><Fonts /><R9Face />{children}</AbsoluteFill>;
const BottomShade: React.FC<{h?: number}> = ({h = 500}) => <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: h, background: 'linear-gradient(rgba(0,0,0,0), rgba(5,15,35,0.6))'}} />;
const Vig: React.FC = () => <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.5) 100%)'}} />;
// two-line title anchored at the bottom (white line + red line)
const Bottom2: React.FC<{l1: string; l2: string; s1?: number; s2?: number}> = ({l1, l2, s1 = 160, s2 = 190}) => (
	<><RefTxt t={l1} y={1080 - s2 * 1.18 - s1 * 1.08} size={s1} kind="white" id="b1" /><RefTxt t={l2} y={1080 - s2 * 1.22} size={s2} kind="red" id="b2" /></>
);
const Stamp: React.FC<{t: string; x: number; y: number; size: number; rot?: number}> = ({t, x, y, size, rot = -12}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg)`, padding: `${size * 0.08}px ${size * 0.3}px`, border: `${size * 0.11}px solid #E3201B`, borderRadius: size * 0.18, background: 'rgba(255,255,255,0.88)', boxShadow: `0 0 0 ${size * 0.05}px ${INK}, inset 0 0 0 ${size * 0.04}px ${INK}, 0 ${size * 0.1}px ${size * 0.15}px rgba(0,0,0,0.45)`, fontFamily: R9, fontWeight: 900, fontSize: size, lineHeight: 1, color: '#E3201B', whiteSpace: 'nowrap', letterSpacing: size * 0.02}}>{t}</div>
);
const XMark: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<svg width={s} height={s} viewBox="0 0 100 100" style={{position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible', filter: 'drop-shadow(0 5px 3px rgba(0,0,0,0.45))'}}>
		<path d="M18 18 L82 82 M82 18 L18 82" stroke={INK} strokeWidth={30} strokeLinecap="round" />
		<path d="M18 18 L82 82 M82 18 L18 82" stroke="#E8392F" strokeWidth={18} strokeLinecap="round" />
	</svg>
);
// mysterious last survivor: black ball with glowing eyes, crown and "?"
const Mystery: React.FC<{x: number; y: number; d: number}> = ({x, y, d}) => (
	<>
		<div style={{position: 'absolute', left: x - d, top: y - d, width: d * 2, height: d * 2, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,214,60,0.7) 0%, rgba(255,214,60,0.25) 35%, rgba(255,214,60,0) 65%)'}} />
		<div style={{position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #3A3D48, #121318 70%)', border: `${d * 0.035}px solid #fff`, boxShadow: `0 0 0 ${d * 0.02}px ${INK}, 0 ${d * 0.05}px ${d * 0.05}px rgba(0,0,0,0.5)`}} />
		<svg width={d} height={d} viewBox="0 0 200 200" style={{position: 'absolute', left: x - d / 2, top: y - d / 2}}>
			{[70, 130].map((cx, i) => <g key={i}><ellipse cx={cx} cy={92} rx={22} ry={26} fill="#FFE14D" stroke="#fff" strokeWidth={4} /><circle cx={cx + (i ? -5 : 5)} cy={96} r={9} fill="#121318" /><path d={i ? 'M108 62 L156 48' : 'M44 48 L92 62'} stroke="#fff" strokeWidth={9} strokeLinecap="round" /></g>)}
			<path d="M70 140 Q102 160 132 134" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" />
		</svg>
		<svg width={d * 0.6} height={d * 0.4} viewBox="0 0 120 80" style={{position: 'absolute', left: x - d * 0.3, top: y - d * 0.86, overflow: 'visible', filter: 'drop-shadow(0 6px 3px rgba(0,0,0,0.4))'}}>
			<path d="M8 70 L14 18 L38 44 L60 8 L82 44 L106 18 L112 70Z" fill="#FFD23F" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
			{[38, 60, 82].map((cx, i) => <circle key={i} cx={cx} cy={58} r={6} fill="#E8392F" stroke={INK} strokeWidth={3} />)}
		</svg>
		<div style={{position: 'absolute', left: x + d * 0.3, top: y - d * 0.78, fontFamily: R9, fontWeight: 900, fontSize: d * 0.55, color: '#FFD23F', WebkitTextStroke: `${d * 0.035}px ${INK}`, paintOrder: 'stroke fill', transform: 'rotate(14deg)', textShadow: `0 ${d * 0.03}px 0 ${INK}`}}>?</div>
	</>
);

// 1 · MAPA ELIMINADO: casi todo gris con chinchetas y el superviviente misterioso
export const TLat1: React.FC = () => (
	<Shell>
		<Map cam={LCAM} grey={(k) => LAT.includes(k) && !['BRA', 'MEX', 'ARG'].includes(k)} mood="panic" dark={0.15} big={['BRA', 'MEX', 'ARG']} />
		{['PER', 'COL', 'VEN', 'CHL', 'BOL', 'CUB', 'PRY'].map((k) => { const [x, y] = toS(LCAM, k); return <Pin key={k} x={x} y={y} s={78} />; })}
		<Vig /><BottomShade />
		<Mystery x={1450} y={330} d={340} />
		<Bottom2 l1="ELIMINANDO PAÍSES" l2="¡SOLO QUEDA 1!" s1={140} s2={185} />
	</Shell>
);
// 2 · ANTES / DESPUÉS: 20 países → 1
export const TLat2: React.FC = () => (
	<Shell>
		<div style={{position: 'absolute', inset: 0, clipPath: 'polygon(0 0, 1060px 0, 860px 1080px, 0 1080px)'}}>
			<Map cam={{...LCAM, x: LCAM.x + 380}} mood="happy" dark={0.1} />
		</div>
		<div style={{position: 'absolute', inset: 0, clipPath: 'polygon(1060px 0, 1920px 0, 1920px 1080px, 860px 1080px)'}}>
			<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 72% 45%, #FF5A2E 0%, #B3170F 40%, #3A0606 100%)'}} />
			<Mystery x={1440} y={430} d={360} />
		</div>
		<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
			<path d="M1060 0 L860 1080" stroke="#fff" strokeWidth={18} /><path d="M1060 0 L860 1080" stroke={INK} strokeWidth={6} />
		</svg>
		<BottomShade h={360} />
		<RefTxt t="20 PAÍSES" y={40} size={130} kind="white" id="a" cx={470} />
		<RefTxt t="QUEDA 1" y={40} size={130} kind="red" id="c" cx={1460} />
		<RefTxt t="¿CUÁL SOBREVIVE?" y={1080 - 200} size={175} kind="red" id="b" />
	</Shell>
);
// 3 · BOLA GIGANTE + sello ELIMINADO (Brasil)
export const TLat3: React.FC = () => (
	<Shell>
		<Map cam={camOn(['BRA', 'URY'], 1.15, -380, 160)} mood="panic" dark={0.12} grey={(k) => k === 'BRA'} />
		<Vig /><BottomShade />
		<BigBall k="BRA" d={700} x={1480} y={370} mood="panic" look={[-0.4, 0.2]} tears sweat lines rot={-4} />
		<Dust x={1100} y={520} w={420} h={560} n={110} seed={5} cols={['#009B3A', '#FFDF00', '#002776']} />
		<Stamp t="ELIMINADO" x={1460} y={520} size={118} rot={-14} />
		<Bottom2 l1="¿BRASIL" l2="ELIMINADO?!" s1={150} s2={200} />
	</Shell>
);
// 4 · PEDESTALES: favoritos tachados y el hueco del superviviente
const ROW = ['MEX', 'ARG', 'BRA', 'COL', 'CHL'];
export const TLat4: React.FC = () => (
	<Shell>
		<Map cam={LCAM} mood="worried" dark={0.45} />
		<Vig /><BottomShade h={420} />
		{ROW.map((k, i) => {
			const x = 220 + i * 370, mid = i === 2, d = mid ? 250 : 215, by = mid ? 330 : 360;
			return (
				<React.Fragment key={k}>
					<Pedestal x={x} y={by + d * 0.38} w={d * 1.15} />
					{mid ? <Mystery x={x} y={by} d={d} /> : <><div style={{filter: 'grayscale(0.45) brightness(0.9)'}}><BigBall k={k} d={d} x={x} y={by} mood="panic" look={[0, -0.5]} sweat /></div><XMark x={x + d * 0.32} y={by + d * 0.3} s={d * 0.5} /></>}
				</React.Fragment>
			);
		})}
		<Bottom2 l1="20 PAÍSES" l2="¿QUIÉN SOBREVIVE?" s1={150} s2={175} />
	</Shell>
);
// 5 · RULETA DE CATEGORÍAS: «SIN MAR» → Bolivia y Paraguay en pánico
const CATS: [string, string][] = [['SIN MAR', '#16A34A'], ['ISLA', '#2B2D35'], ['VOLCANES', '#8C8F99'], ['SELVA', '#F15BB5'], ['DESIERTO', '#7C3AED'], ['+4.000 M', '#D3202B'], ['DOS OCÉANOS', '#1D4ED8'], ['ANTÁRTIDA', '#3E9BE0']];
export const CatWheel: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => {
	const n = CATS.length, rot = -(0.5 / n) * 360;
	return (
		<svg width={r * 2.4} height={r * 2.4} viewBox="-120 -120 240 240" style={{position: 'absolute', left: x - r * 1.2, top: y - r * 1.2, overflow: 'visible', filter: 'drop-shadow(0 14px 10px rgba(0,0,0,0.5))'}}>
			<circle r={102} fill={INK} />
			<g transform={`rotate(${rot})`}>
				{CATS.map(([t, c], i) => { const a0 = (i / n) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2, am = (a0 + a1) / 2; return (
					<g key={i}>
						<path d={`M0 0 L${Math.cos(a0) * 95} ${Math.sin(a0) * 95} A95 95 0 0 1 ${Math.cos(a1) * 95} ${Math.sin(a1) * 95}Z`} fill={i === 0 ? '#FFD23F' : c} stroke={INK} strokeWidth={2.5} />
						<text transform={`rotate(${(am * 180) / Math.PI}) translate(58 0)`} textAnchor="middle" dominantBaseline="middle" style={{fontFamily: R9, fontWeight: 900, fontSize: t.length > 8 ? 9 : 11}} fill={i === 0 ? INK : '#fff'} stroke={i === 0 ? 'none' : INK} strokeWidth={0.8} paintOrder="stroke fill">{t}</text>
					</g>
				); })}
				{Array.from({length: n * 2}, (_, i) => { const a = (i / (n * 2)) * Math.PI * 2; return <circle key={i} cx={Math.cos(a) * 98.5} cy={Math.sin(a) * 98.5} r={2.3} fill="#FFE9A8" />; })}
			</g>
			<circle r={17} fill="#FFD23F" stroke={INK} strokeWidth={4} />
			<path d="M-14 -114 L14 -114 L0 -88Z" fill="#E8392F" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
		</svg>
	);
};
export const TLat5: React.FC = () => (
	<Shell>
		<Map cam={camOn(['BOL', 'PRY', 'PER', 'BRA'], 1.05, 0, -60)} mood="panic" dark={0.3} />
		<Vig /><BottomShade />
		<CatWheel x={960} y={380} r={300} />
		<BigBall k="BOL" d={300} x={330} y={420} mood="panic" look={[0.6, -0.2]} tears sweat lines rot={-8} />
		<BigBall k="PRY" d={280} x={1590} y={430} mood="panic" look={[-0.6, -0.2]} tears sweat rot={8} />
		<Bottom2 l1="¿TU PAÍS NO TIENE MAR?" l2="¡ELIMINADO!" s1={120} s2={200} />
	</Shell>
);

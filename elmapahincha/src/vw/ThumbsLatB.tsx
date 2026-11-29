// Vídeo 37 · formatos de El Mapa Animado con el ESTILO VISUAL DE EL MAPA HINCHA (mapa con relieve, TT Lilita contorno fino, bolas del canal)
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Fonts, LILITA} from '../fonts';
import {Map, mainBox} from '../v21/Thumbs21b';
import {StickerX} from '../v21/Thumbs21c';
import {TT, Vig, Sparkles} from '../v22/Thumbs22b';
import {INK} from '../v21/Atlas21';
import {BigBall, Pedestal, camOn} from './ThumbsApodo';
import {CatWheel} from './ThumbsLat';

const YEL = '#FFD23F', RED = '#FF3B3B', SW = 0.1, CREAM = '#FFF4DC';
const LAT = ['ARG', 'BOL', 'BRA', 'CHL', 'COL', 'CRI', 'CUB', 'DOM', 'ECU', 'SLV', 'GTM', 'HTI', 'HND', 'MEX', 'NIC', 'PAN', 'PRY', 'PER', 'URY', 'VEN'];
type Cam = {x: number; y: number; z: number};
const proj = (k: string, c: Cam) => { const [x0, y0, x1, y1] = mainBox(k); return [((x0 + x1) / 2 - c.x) * c.z + 960, ((y0 + y1) / 2 - c.y) * c.z + 540]; };
const Base: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill style={{background: '#2A72BA', overflow: 'hidden'}}><Fonts />{children}</AbsoluteFill>;
const TL: React.FC<{parts: [string, string?][]; size: number; x: number; y: number; rot?: number}> = ({parts, size, x, y, rot = -3}) => (
	<TT parts={parts} size={size} sw={SW} rot={rot} style={{top: y, left: x, right: 'auto', justifyContent: 'flex-start', transformOrigin: '0% 50%'}} />
);
const Plate: React.FC<{parts: [string, string?][]; x: number; y: number; size?: number; rot?: number}> = ({parts, x, y, size = 44, rot = 0}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg)`, background: CREAM, border: `${size * 0.12}px solid ${INK}`, borderRadius: size * 0.3, padding: `${size * 0.12}px ${size * 0.4}px`, boxShadow: `0 ${size * 0.15}px 0 rgba(0,0,0,0.45)`, fontFamily: LILITA, fontSize: size, lineHeight: 1.05, whiteSpace: 'nowrap', color: INK}}>
		{parts.map(([t, c], i) => <span key={i} style={{color: c ?? INK}}>{t}</span>)}
	</div>
);
const Lens: React.FC<{x: number; y: number; r: number; children: React.ReactNode; rot?: number}> = ({x, y, r, children, rot = 35}) => (
	<div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2}}>
		<div style={{position: 'absolute', left: r - r * 0.13, top: r * 1.55, width: r * 0.26, height: r * 1.0, background: '#7A4A22', border: `${r * 0.06}px solid ${INK}`, borderRadius: r * 0.1, transformOrigin: `50% ${-r * 0.55}px`, transform: `rotate(${-rot}deg)`}} />
		<div style={{position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', background: CREAM, boxShadow: `0 0 0 ${r * 0.09}px #3A3F4A, 0 0 0 ${r * 0.14}px ${INK}, 0 ${r * 0.12}px 0 ${r * 0.14}px rgba(0,0,0,0.35)`}}>
			{children}
			<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.7), rgba(255,255,255,0) 30%)'}} />
		</div>
	</div>
);
// Latam map on the left, rest of the screen sea
const camLeft = (z: number, sx: number, sy: number): Cam => { const c = camOn(LAT, z); return {x: c.x + (960 - sx) / z, y: c.y + (540 - sy) / z, z}; };

// ===== 1-2 · «¿TU PAÍS SOBREVIVE?!» — mapa a la izquierda + bola gigante llorando en el agua
const Fmt1: React.FC<{k: string}> = ({k}) => (
	<Base>
		<Map cam={camLeft(0.62, 330, 700)} mood="panic" dark={0.12} grey={(c) => !LAT.includes(c)} />
		<Vig o={0.45} />
		<BigBall k={k} d={800} x={1420} y={560} mood="panic" look={[-0.2, -0.5]} tears sweat lines splash rot={-4} />
		<TL parts={[['¿TU PAÍS']]} size={150} x={50} y={30} />
		<TL parts={[['SOBREVIVE?!', YEL]]} size={150} x={50} y={190} />
	</Base>
);
export const TLb1: React.FC = () => <Fmt1 k="MEX" />;
export const TLb2: React.FC = () => <Fmt1 k="BRA" />;
// ===== 3 · «¿CUÁL PAÍS SOBREVIVE?!» — mapa a pantalla completa con caras y el título en el centro
export const TLb3: React.FC = () => (
	<Base>
		<Map cam={camOn(['COL', 'BRA', 'PER', 'BOL', 'VEN', 'ECU'], 1.15, 0, 60)} mood="panic" dark={0.18} grey={(c) => !LAT.includes(c)} />
		<Vig o={0.5} />
		<TT parts={[['¿CUÁL PAÍS']]} size={185} sw={SW} style={{top: 300}} />
		<TT parts={[['SOBREVIVE?!', YEL]]} size={205} sw={SW} style={{top: 500}} />
	</Base>
);
// ===== 4 · «RONDA 1 / RONDA 12» — antes y después
export const TLb4: React.FC = () => {
	const cam = camLeft(0.62, 450, 600);
	const [bx, by] = proj('BRA', cam);
	return (
		<Base>
			<div style={{position: 'absolute', inset: 0, clipPath: 'polygon(0 0, 1060px 0, 860px 1080px, 0 1080px)'}}>
				<Map cam={cam} mood="happy" dark={0.15} grey={(c) => !LAT.includes(c)} />
				<Vig o={0.45} />
				<div style={{position: 'absolute', inset: 0, filter: 'drop-shadow(0 0 14px #FFD23F) drop-shadow(0 0 30px #FFD23F)'}}><StickerX k="BRA" w={330} x={bx + 10} y={by} m="evil" rot={-4} /></div>
			</div>
			<div style={{position: 'absolute', inset: 0, clipPath: 'polygon(1060px 0, 1920px 0, 1920px 1080px, 860px 1080px)'}}>
				<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 70% 55%, #FF5A2E 0%, #B3170F 38%, #3A0606 100%)'}} />
				<div style={{position: 'absolute', left: 1460 - 300, top: 560 - 300, width: 600, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,210,63,0.6), rgba(255,210,63,0) 70%)'}} />
				<div style={{position: 'absolute', left: 1460 - 220, top: 560 - 220, width: 440, height: 440, borderRadius: '50%', background: '#15161B', border: '16px solid #fff', boxShadow: `0 0 0 9px ${INK}, 0 0 60px 20px rgba(255,190,60,0.7)`}} />
				<svg width={440} height={440} viewBox="0 0 200 200" style={{position: 'absolute', left: 1460 - 220, top: 560 - 220}}>
					{[70, 130].map((cx, i) => <g key={i}><ellipse cx={cx} cy={84} rx={24} ry={28} fill="#FFE14D" stroke="#fff" strokeWidth={4} /><circle cx={cx + (i ? -6 : 6)} cy={88} r={9} fill={INK} /><path d={i ? 'M106 66 L154 48' : 'M46 48 L94 66'} stroke="#fff" strokeWidth={10} strokeLinecap="round" /></g>)}
					<path d="M66 132 Q104 156 136 126" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" />
				</svg>
				<div style={{position: 'absolute', left: 1600, top: 230, fontFamily: LILITA, fontSize: 200, color: YEL, WebkitTextStroke: `16px ${INK}`, paintOrder: 'stroke fill', transform: 'rotate(12deg)'}}>?</div>
			</div>
			<svg width={1920} height={1080} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				<path d="M1060 0 L860 1080" stroke="#fff" strokeWidth={16} /><path d="M1060 0 L860 1080" stroke={INK} strokeWidth={5} />
				<path d={`M${bx + 150} ${by} C${bx + 400} ${by - 220} 1100 ${by - 220} 1210 ${by - 30}`} fill="none" stroke={INK} strokeWidth={46} strokeLinecap="round" />
				<path d={`M${bx + 150} ${by} C${bx + 400} ${by - 220} 1100 ${by - 220} 1210 ${by - 30}`} fill="none" stroke={RED} strokeWidth={28} strokeLinecap="round" />
				<path d={`M1170 ${by - 100} L1260 ${by + 10} L1130 ${by + 30}Z`} fill={RED} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
			</svg>
			<TT parts={[['RONDA 1']]} size={130} sw={SW} style={{top: 24, left: 0, right: 960}} />
			<TT parts={[['RONDA 12', RED]]} size={130} sw={SW} style={{top: 24, left: 960, right: 0}} />
			<TT parts={[['20 PAÍSES']]} size={130} sw={SW} style={{top: 900, left: 0, right: 960}} />
			<TT parts={[['QUEDA 1', YEL]]} size={130} sw={SW} style={{top: 900, left: 960, right: 0}} />
		</Base>
	);
};
// ===== 5 · LUPA — «¿BOLIVIA ELIMINADA?!» con la placa «SIN MAR»
export const TLb5: React.FC = () => (
	<Base>
		<Map cam={camLeft(0.95, 330, 760)} mood="panic" dark={0.12} grey={(c) => c === 'BOL' || !LAT.includes(c)} />
		<Vig o={0.45} />
		<BigBall k="BOL" d={820} x={1440} y={500} mood="panic" look={[-0.35, 0.25]} tears sweat lines splash rot={-5} />
		<Plate parts={[['PAÍS '], ['SIN MAR', RED]]} x={600} y={900} size={74} rot={-3} />
		<Lens x={1010} y={860} r={130} rot={40}>
			<div style={{position: 'absolute', left: -20, right: -20, top: 92, textAlign: 'center', fontFamily: LILITA, fontSize: 96, color: RED, WebkitTextStroke: `6px ${INK}`, paintOrder: 'stroke fill'}}>MAR</div>
		</Lens>
		<TL parts={[['¿BOLIVIA']]} size={150} x={50} y={30} />
		<TL parts={[['ELIMINADA?!', YEL]]} size={150} x={50} y={190} />
	</Base>
);
// ===== 6 · PEDESTALES + RULETA — «¿CUÁL PAÍS SOBREVIVE?!»
const ROW: [string, string][] = [['MEX', 'MÉXICO'], ['ARG', 'ARGENTINA'], ['BRA', 'BRASIL'], ['COL', 'COLOMBIA'], ['CHL', 'CHILE']];
export const TLb6: React.FC = () => (
	<Base>
		<Map cam={camOn(LAT, 0.62, 0, 40)} mood="worried" dark={0.4} grey={(c) => !LAT.includes(c)} />
		<Vig o={0.6} />
		<CatWheel x={960} y={520} r={225} />
		<Sparkles seed={4} n={16} box={[560, 260, 800, 420]} />
		{ROW.map(([k, n], i) => {
			const x = 210 + i * 375, mid = i === 2, d = mid ? 235 : 210, by = 820;
			return (
				<React.Fragment key={k}>
					<Pedestal x={x} y={by + d * 0.38} w={d * 1.15} />
					<BigBall k={k} d={d} x={x} y={by} mood={mid ? 'panic' : i % 2 ? 'scared' : 'shock'} look={[0, -0.6]} tears={mid} sweat={!mid} rot={(i - 2) * 3} />
					<Plate parts={[[n]]} x={x} y={by + d * 0.38 + d * 0.45} size={mid ? 46 : 38} />
				</React.Fragment>
			);
		})}
		<TT parts={[['¿CUÁL PAÍS']]} size={120} sw={SW} style={{top: 14}} />
		<TT parts={[['SOBREVIVE?!', YEL]]} size={130} sw={SW} style={{top: 140}} rot={-2} />
	</Base>
);

// ===== base de Google Flow (antes/después) + textos del canal
import {Img, staticFile} from 'remotion';
const FlowBase: React.FC<{children: React.ReactNode; b?: number}> = ({children, b = 0.82}) => (
	<Base>
		<Img src={staticFile('x/lat_flow.png')} style={{position: 'absolute', inset: 0, width: 1920, height: 1080, objectFit: 'cover', filter: `brightness(${b}) saturate(0.95) contrast(1.05)`}} />
		<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)'}} />
		{children}
	</Base>
);
export const TLf1: React.FC = () => (
	<FlowBase>
		<TT parts={[['20 PAÍSES']]} size={140} sw={SW} style={{top: 26, left: 0, right: 900}} rot={-3} />
		<TT parts={[['QUEDA 1', YEL]]} size={150} sw={SW} style={{top: 20, left: 1000, right: 0}} rot={-3} />
		<TT parts={[['¿CUÁL SOBREVIVE?']]} size={130} sw={SW} style={{top: 905}} />
	</FlowBase>
);
export const TLf2: React.FC = () => (
	<FlowBase>
		<TT parts={[['ELIMINANDO PAÍSES']]} size={130} sw={SW} style={{top: 20}} />
		<TT parts={[['HASTA QUE QUEDE 1', YEL]]} size={135} sw={SW} style={{top: 900}} />
	</FlowBase>
);
export const TLf3: React.FC = () => (
	<FlowBase>
		<TT parts={[['RONDA 1']]} size={140} sw={SW} style={{top: 24, left: 0, right: 900}} rot={-3} />
		<TT parts={[['RONDA 12', RED]]} size={140} sw={SW} style={{top: 24, left: 1000, right: 0}} rot={-3} />
		<TT parts={[['20 PAÍSES']]} size={130} sw={SW} style={{top: 910, left: 0, right: 900}} rot={-3} />
		<TT parts={[['QUEDA 1', YEL]]} size={140} sw={SW} style={{top: 905, left: 1000, right: 0}} rot={-3} />
	</FlowBase>
);
export const TLf4: React.FC = () => (
	<FlowBase b={0.75}>
		<TT parts={[['ELIMINANDO']]} size={120} sw={SW} style={{top: 22, left: 0, right: 900}} rot={-3} />
		<TT parts={[['LATINOAMÉRICA', YEL]]} size={110} sw={SW} style={{top: 150, left: 0, right: 900}} rot={-3} />
		<TT parts={[['SOLO QUEDA 1', YEL]]} size={130} sw={SW} style={{top: 905, left: 960, right: 0}} rot={-3} />
	</FlowBase>
);

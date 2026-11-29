// «¿Dónde no hay Starbucks?» en el formato de las miniaturas de GTA 6 (mapa mundial con ojos, logo gigante, señal de prohibido)
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Map, mainBox} from '../v21/Thumbs21b';
import {Fonts, LILITA} from '../fonts';
import {HAS} from './ThumbsSbux';

const NAVY = '#101A2C';
type Cam = {x: number; y: number; z: number};
const noSbux = (k: string) => !HAS.has(k) || k === 'RUS';
export const toS = (cam: Cam, k: string) => { const [a, b, c, d] = mainBox(k); return [960 + ((a + c) / 2 - cam.x) * cam.z, 540 + ((b + d) / 2 - cam.y) * cam.z]; };

const Big: React.FC<{t: string; y: number; size: number; kind: 'silver' | 'red'; id: string}> = ({t, y, size, kind, id}) => (
	<svg width={1920} height={size * 1.4} style={{position: 'absolute', left: 0, top: y - size * 0.2, overflow: 'visible'}}>
		<defs>
			<linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1">
				{kind === 'silver' ? <><stop offset="0.15" stopColor="#FFFFFF" /><stop offset="0.6" stopColor="#E4E8EE" /><stop offset="1" stopColor="#A9B1BD" /></> : <><stop offset="0.1" stopColor="#FF5A4E" /><stop offset="0.6" stopColor="#E8251D" /><stop offset="1" stopColor="#A80F12" /></>}
			</linearGradient>
		</defs>
		<g style={{fontFamily: LILITA, fontSize: size}} textAnchor="middle">
			<text x={960} y={size * 1.0 + size * 0.07} fill={NAVY} stroke={NAVY} strokeWidth={size * (kind === 'red' ? 0.26 : 0.2)} strokeLinejoin="round">{t}</text>
			{kind === 'red' && <text x={960} y={size * 1.0} fill="#fff" stroke="#fff" strokeWidth={size * 0.13} strokeLinejoin="round">{t}</text>}
			{kind === 'silver' && <text x={960} y={size * 1.0} fill={NAVY} stroke={NAVY} strokeWidth={size * 0.14} strokeLinejoin="round">{t}</text>}
			<text x={960} y={size * 1.0} fill={`url(#g${id})`}>{t}</text>
		</g>
	</svg>
);
const Logo: React.FC<{d: number; x: number; y: number}> = ({d, x, y}) => (
	<>
		<div style={{position: 'absolute', left: x - d, top: y - d, width: d * 2, height: d * 2, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.55) 0%, rgba(120,255,190,0.25) 35%, rgba(255,255,255,0) 68%)'}} />
		<div style={{position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: '#fff', boxShadow: `0 0 0 ${d * 0.04}px #fff, 0 0 0 ${d * 0.065}px ${NAVY}, 0 ${d * 0.06}px ${d * 0.06}px ${d * 0.04}px rgba(0,0,0,0.5)`}}>
			<Img src={staticFile('x/starbucks.png')} style={{width: '100%', height: '100%', display: 'block'}} />
		</div>
	</>
);
const NoSign: React.FC<{d: number; x: number; y: number; rot?: number}> = ({d, x, y, rot = 0}) => (
	<svg width={d} height={d} viewBox="-60 -60 120 120" style={{position: 'absolute', left: x - d / 2, top: y - d / 2, overflow: 'visible', transform: `rotate(${rot}deg)`, filter: 'drop-shadow(0 6px 4px rgba(0,0,0,0.5))'}}>
		<circle r={52} fill="#fff" stroke={NAVY} strokeWidth={5} />
		<circle r={44} fill="#E0201B" />
		<circle r={29} fill="#fff" />
		<path d="M-22 -22 L22 22" stroke="#E0201B" strokeWidth={15} />
		<ellipse cx={-18} cy={-26} rx={14} ry={7} transform="rotate(-35 -18 -26)" fill="#fff" opacity={0.35} />
	</svg>
);
export const Pin: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 70}) => (
	<svg width={s} height={s * 1.35} viewBox="-30 -30 60 81" style={{position: 'absolute', left: x - s / 2, top: y - s * 1.32, overflow: 'visible', filter: 'drop-shadow(0 4px 3px rgba(0,0,0,0.45))'}}>
		<path d="M0 50 C-8 34 -26 18 -26 0 A26 26 0 0 1 26 0 C26 18 8 34 0 50Z" fill="#E0201B" stroke="#fff" strokeWidth={4} />
		<circle r={13} fill="#fff" />
		<path d="M-6 -6 L6 6 M6 -6 L-6 6" stroke="#E0201B" strokeWidth={5} strokeLinecap="round" />
	</svg>
);
const Bg: React.FC<{cam: Cam; pins: string[]}> = ({cam, pins}) => (
	<>
		<Map cam={cam} grey={noSbux} mood="worried" dark={0.18} />
		{pins.map((k) => { const [x, y] = toS(cam, k); return <Pin key={k} x={x} y={y} />; })}
		<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 100%)'}} />
	</>
);
const W1: Cam = {x: 1900, y: 820, z: 0.62};
const W2: Cam = {x: 2200, y: 760, z: 0.95};
const AF: Cam = {x: 2050, y: 980, z: 0.85};

// 1 · igual que «¿DÓNDE ESTÁ PROHIBIDO?»: título arriba, logo gigante, palabra roja abajo
export const TSbA: React.FC = () => (
	<AbsoluteFill style={{overflow: 'hidden', background: '#1D5C9E'}}><Fonts />
		<Bg cam={W1} pins={['ETH', 'RUS', 'NGA', 'IRN', 'PAK', 'VEN']} />
		<Logo d={440} x={960} y={545} />
		<NoSign d={210} x={1210} y={355} rot={8} />
		<Big t="¿DÓNDE NO HAY" y={18} size={150} kind="silver" id="a1" />
		<Big t="STARBUCKS?" y={840} size={185} kind="red" id="a2" />
	</AbsoluteFill>
);
// 2 · igual que «GTA 6 ¿PROHIBIDO?»: logo arriba con la señal al lado, dos líneas abajo
export const TSbB: React.FC = () => (
	<AbsoluteFill style={{overflow: 'hidden', background: '#1D5C9E'}}><Fonts />
		<Bg cam={W2} pins={['RUS', 'IRN', 'ETH', 'AFG', 'UZB', 'IRQ']} />
		<Logo d={370} x={1010} y={300} />
		<NoSign d={190} x={735} y={330} rot={-8} />
		<Big t="STARBUCKS" y={500} size={170} kind="silver" id="b1" />
		<Big t="¿DÓNDE NO HAY?" y={690} size={185} kind="red" id="b2" />
	</AbsoluteFill>
);
// 3 · formato 1 con el mapa en África (donde casi no hay)
export const TSbC: React.FC = () => (
	<AbsoluteFill style={{overflow: 'hidden', background: '#1D5C9E'}}><Fonts />
		<Bg cam={AF} pins={['ETH', 'NGA', 'COD', 'SDN', 'DZA', 'AGO', 'TZA']} />
		<Logo d={440} x={960} y={545} />
		<NoSign d={210} x={1210} y={355} rot={8} />
		<Big t="¿DÓNDE NO HAY" y={18} size={150} kind="silver" id="c1" />
		<Big t="STARBUCKS?" y={840} size={185} kind="red" id="c2" />
	</AbsoluteFill>
);
// 4 · formato 2 con «¿PROHIBIDO?»-style pregunta corta
export const TSbD: React.FC = () => (
	<AbsoluteFill style={{overflow: 'hidden', background: '#1D5C9E'}}><Fonts />
		<Bg cam={W1} pins={['ETH', 'RUS', 'NGA', 'IRN', 'PAK', 'VEN', 'COD']} />
		<Logo d={370} x={1010} y={300} />
		<NoSign d={190} x={735} y={330} rot={-8} />
		<Big t="¿EN TU PAÍS" y={500} size={170} kind="silver" id="d1" />
		<Big t="NO HAY STARBUCKS?" y={690} size={160} kind="red" id="d2" />
	</AbsoluteFill>
);

// ================================================================= v2: texto anclado abajo, logo más grande, estilo de texto de las referencias
import {RUBIK900} from './rubik900';
const R9 = "'Rubik900', 'Arial Black', sans-serif";
export const R9Face: React.FC = () => <style>{`@font-face{font-family:'Rubik900';src:url(${RUBIK900}) format('woff2');font-weight:900;font-display:block}`}</style>;
// heavy text with gradient fill, dark outline, 3D extrusion and soft shadow (as in the GTA 6 references)
export const RefTxt: React.FC<{t: string; y: number; size: number; kind: 'white' | 'red'; id: string; ls?: number; cx?: number}> = ({t, y, size, kind, id, ls = 0, cx = 960}) => {
	const edge = kind === 'red' ? '#152645' : '#0E0F14';
	const ex = size * 0.075, sw = size * 0.15;
	const common = {x: cx, textAnchor: 'middle' as const, style: {fontFamily: R9, fontWeight: 900, fontSize: size, letterSpacing: ls}};
	const by = size * 0.86;
	return (
		<svg width={1920} height={size * 1.35} style={{position: 'absolute', left: 0, top: y, overflow: 'visible'}}>
			<defs>
				<linearGradient id={`f${id}`} x1="0" y1="0" x2="0" y2="1">
					{kind === 'red' ? <><stop offset="0" stopColor="#FF5A47" /><stop offset="0.5" stopColor="#F2302A" /><stop offset="1" stopColor="#D41E1C" /></> : <><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.55" stopColor="#F1F2F5" /><stop offset="1" stopColor="#C9CDD6" /></>}
				</linearGradient>
				<filter id={`s${id}`} x="-10%" y="-30%" width="120%" height="180%"><feGaussianBlur stdDeviation={size * 0.06} /></filter>
			</defs>
			<text {...common} y={by + ex * 2.2} fill="#000" stroke="#000" strokeWidth={sw} strokeLinejoin="round" opacity={0.55} filter={`url(#s${id})`}>{t}</text>
			{Array.from({length: 6}, (_, i) => <text key={i} {...common} y={by + (ex * (i + 1)) / 6} fill={edge} stroke={edge} strokeWidth={sw} strokeLinejoin="round">{t}</text>)}
			<text {...common} y={by} fill={edge} stroke={edge} strokeWidth={sw} strokeLinejoin="round">{t}</text>
			<text {...common} y={by} fill={`url(#f${id})`}>{t}</text>
			<text {...common} y={by} fill="none" stroke="#fff" strokeWidth={size * 0.012} opacity={kind === 'red' ? 0.35 : 0.0}>{t}</text>
		</svg>
	);
};
export const RingNo: React.FC<{d: number; x: number; y: number}> = ({d, x, y}) => (
	<svg width={d} height={d} viewBox="-60 -60 120 120" style={{position: 'absolute', left: x - d / 2, top: y - d / 2, overflow: 'visible', filter: 'drop-shadow(0 8px 6px rgba(0,0,0,0.5))'}}>
		<circle r={50} fill="none" stroke="#fff" strokeWidth={17} />
		<path d="M-34 -34 L34 34" stroke="#fff" strokeWidth={17} strokeLinecap="butt" />
		<circle r={50} fill="none" stroke="#E3201B" strokeWidth={11} />
		<path d="M-35.5 -35.5 L35.5 35.5" stroke="#E3201B" strokeWidth={11} />
	</svg>
);
const V2: React.FC<{cam: Cam; pins: string[]; l1: string; l2: string; logo?: number; lx?: number; sign?: 'r' | 'l'; s1?: number; s2?: number}> = ({cam, pins, l1, l2, logo = 520, lx = 960, sign = 'r', s1 = 175, s2 = 190}) => (
	<AbsoluteFill style={{overflow: 'hidden', background: '#1D5C9E'}}><Fonts /><R9Face />
		<Bg cam={cam} pins={pins} />
		<div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 520, background: 'linear-gradient(rgba(0,0,0,0), rgba(5,15,35,0.55))'}} />
		<Logo d={logo} x={lx} y={logo / 2 + 40} />
		<RingNo d={logo * 0.52} x={sign === 'r' ? lx + logo * 0.5 : lx - logo * 0.5} y={logo * 0.22 + 40} />
		<RefTxt t={l1} y={1080 - s2 * 1.18 - s1 * 1.08} size={s1} kind="white" id="t1" />
		<RefTxt t={l2} y={1080 - s2 * 1.22} size={s2} kind="red" id="t2" />
	</AbsoluteFill>
);
export const TSbE: React.FC = () => <V2 cam={W2} pins={['RUS', 'IRN', 'ETH', 'AFG', 'UZB', 'IRQ']} l1="STARBUCKS" l2="¿DÓNDE NO HAY?" />;
export const TSbF: React.FC = () => <V2 cam={W2} pins={['RUS', 'IRN', 'ETH', 'AFG', 'UZB', 'IRQ']} l1="¿DÓNDE NO HAY" l2="STARBUCKS?" s1={165} s2={215} />;
export const TSbG: React.FC = () => <V2 cam={W1} pins={['ETH', 'RUS', 'NGA', 'IRN', 'PAK', 'VEN', 'COD']} l1="STARBUCKS" l2="¿DÓNDE NO HAY?" logo={560} sign="l" />;
export const TSbH: React.FC = () => <V2 cam={AF} pins={['ETH', 'NGA', 'COD', 'SDN', 'DZA', 'AGO', 'TZA']} l1="¿DÓNDE NO HAY" l2="STARBUCKS?" logo={560} sign="l" s1={165} s2={215} />;

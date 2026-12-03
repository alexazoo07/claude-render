// Salary video · more thumbnails in the old channel formats, with detailed money props
import React, {useId} from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {Fonts, LILITA} from '../fonts';
import {INK} from '../v21/Atlas21';
import {Bevel, FaceX, StickerX, XM, Storm} from '../v21/Thumbs21c';
import {TT, Bg, Vig, Rays, Sparkles, VsX, Crown, SplitBolt, RightClip} from '../v22/Thumbs22b';
import F3 from '../iso3flag.json';

const FLG = (k: string) => ({...(F3 as Record<string, string>), ENG: 'gb-eng', SCT: 'gb-sct'})[k];
const YEL = '#FFD23F', RED = '#FF3B3B', GOLD = '#FFC93C', GRN = '#7CFF8A';
const WORLD_CAM = {x: 1915, y: 880, z: 0.62};
const EU_CAM = {x: 1980, y: 560, z: 1.6};
const uid = () => useId().replace(/[^a-zA-Z0-9]/g, '');
const Base: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill style={{background: '#2A72BA', overflow: 'hidden'}}><Fonts />{children}</AbsoluteFill>;
const Glow: React.FC<{c: string; children: React.ReactNode; s?: number}> = ({c, children, s = 1}) => (
	<div style={{position: 'absolute', inset: 0, filter: `drop-shadow(0 0 ${10 * s}px ${c}) drop-shadow(0 0 ${30 * s}px ${c})`}}>{children}</div>
);
const Ball: React.FC<{k: string; d: number; x: number; y: number; m: XM; look?: [number, number]}> = ({k, d, x, y, m, look}) => {
	const u = uid();
	return (
		<svg width={d} height={d} viewBox="-115 -115 230 230" style={{position: 'absolute', left: x - d / 2, top: y - d / 2, overflow: 'visible'}}>
			<defs><clipPath id={`c${u}`}><circle r={100} /></clipPath><Bevel id={`b${u}`} s={0.55} k={0.6} /><filter id={`s${u}`}><feColorMatrix type="saturate" values="1.4" /></filter></defs>
			<circle cx={5} cy={14} r={112} fill="#000" opacity={0.45} />
			<circle r={112} fill={INK} /><circle r={108} fill="#F6F6F6" />
			<g filter={`url(#b${u})`}><g clipPath={`url(#c${u})`}><image href={staticFile(`flags/${FLG(k)}.svg`)} x={-150} y={-100} width={300} height={200} preserveAspectRatio="xMidYMid slice" filter={`url(#s${u})`} /></g></g>
			<circle r={100} fill="none" stroke={INK} strokeWidth={4} />
			<g transform="translate(-74 -70) scale(0.74)"><FaceX m={m} look={look} /></g>
		</svg>
	);
};

// ------------------------------------------------------------------ detailed money props
// gold coin seen from the front (tilt squashes it)
export const Coin: React.FC<{x: number; y: number; d: number; rot?: number; tilt?: number}> = ({x, y, d, rot = 0, tilt = 1}) => {
	const u = uid();
	return (
		<svg width={d * 1.2} height={d * 1.2} viewBox="-60 -60 120 120" style={{position: 'absolute', left: x - d * 0.6, top: y - d * 0.6, overflow: 'visible', transform: `rotate(${rot}deg) scaleX(${tilt})`, filter: 'drop-shadow(0 6px 0 rgba(0,0,0,0.4))'}}>
			<defs>
				<radialGradient id={`g${u}`} cx="38%" cy="32%" r="75%"><stop offset="0" stopColor="#FFF6B8" /><stop offset="0.35" stopColor="#FFD54A" /><stop offset="0.8" stopColor="#E09A12" /><stop offset="1" stopColor="#A86A00" /></radialGradient>
				<linearGradient id={`r${u}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFE680" /><stop offset="1" stopColor="#B57800" /></linearGradient>
			</defs>
			<circle r={50} fill={`url(#r${u})`} stroke={INK} strokeWidth={6} />
			{Array.from({length: 36}).map((_, i) => <line key={i} x1={0} y1={-44} x2={0} y2={-49} stroke="#8A5A00" strokeWidth={2} transform={`rotate(${i * 10})`} />)}
			<circle r={40} fill={`url(#g${u})`} stroke="#9A6400" strokeWidth={3} />
			<circle r={33} fill="none" stroke="#C98A10" strokeWidth={2.5} strokeDasharray="3 4" />
			<text x={2} y={18} textAnchor="middle" fontFamily={LILITA} fontSize={52} fill="#8A5A00">€</text>
			<text x={0} y={16} textAnchor="middle" fontFamily={LILITA} fontSize={52} fill="#FFF1A8" stroke="#B57800" strokeWidth={2}>€</text>
			<path d="M-30 -18 A34 34 0 0 1 -6 -36" stroke="#fff" strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.85} />
		</svg>
	);
};
// a stack of coins seen from the side
export const CoinStack: React.FC<{x: number; y: number; w: number; n: number}> = ({x, y, w, n}) => {
	const u = uid();
	const h = w * 0.13, ry = w * 0.16;
	return (
		<svg width={w + 20} height={n * h + ry * 2 + 20} viewBox={`-10 -10 ${w + 20} ${n * h + ry * 2 + 20}`} style={{position: 'absolute', left: x - w / 2 - 10, top: y - (n * h + ry * 2) - 10 + ry, overflow: 'visible', filter: 'drop-shadow(0 8px 0 rgba(0,0,0,0.4))'}}>
			<defs>
				<linearGradient id={`e${u}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#A86A00" /><stop offset="0.25" stopColor="#FFE07A" /><stop offset="0.55" stopColor="#E9A818" /><stop offset="1" stopColor="#8A5600" /></linearGradient>
				<radialGradient id={`t${u}`} cx="40%" cy="35%" r="70%"><stop offset="0" stopColor="#FFF3B0" /><stop offset="0.6" stopColor="#FFCB36" /><stop offset="1" stopColor="#C98500" /></radialGradient>
			</defs>
			{Array.from({length: n}).map((_, i) => {
				const yy = (n - 1 - i) * h + ry;
				const off = Math.sin(i * 2.7) * w * 0.035;
				return (
					<g key={i} transform={`translate(${off} 0)`}>
						<path d={`M0 ${yy} V${yy + h} A${w / 2} ${ry} 0 0 0 ${w} ${yy + h} V${yy} Z`} fill={`url(#e${u})`} stroke={INK} strokeWidth={4} />
						{Array.from({length: 14}).map((_, j) => <line key={j} x1={(w * (j + 0.5)) / 14} y1={yy + 3} x2={(w * (j + 0.5)) / 14} y2={yy + h + ry * 0.6 * Math.sin(((j + 0.5) / 14) * Math.PI) - 3} stroke="#9A6400" strokeWidth={1.6} opacity={0.6} />)}
						<ellipse cx={w / 2} cy={yy} rx={w / 2} ry={ry} fill={`url(#t${u})`} stroke={INK} strokeWidth={4} />
						{i === n - 1 && <>
							<ellipse cx={w / 2} cy={yy} rx={w * 0.36} ry={ry * 0.68} fill="none" stroke="#C98A10" strokeWidth={2.5} />
							<text x={w / 2} y={yy + ry * 0.45} textAnchor="middle" fontFamily={LILITA} fontSize={ry * 1.3} fill="#A86A00" transform={`translate(${w / 2} ${yy}) scale(1 0.55) translate(${-w / 2} ${-yy})`}>€</text>
							<path d={`M${w * 0.2} ${yy - ry * 0.3} Q${w * 0.32} ${yy - ry * 0.75} ${w * 0.5} ${yy - ry * 0.8}`} stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.8} />
						</>}
					</g>
				);
			})}
		</svg>
	);
};
// a banknote (generic design, not a real one), purple for the "500"
export const Note: React.FC<{x: number; y: number; w: number; rot?: number; v?: string; c?: [string, string]; flip?: number}> = ({x, y, w, rot = 0, v = '500', c = ['#B58AE6', '#7A4FC2'], flip = 1}) => {
	const u = uid();
	const h = w * 0.52;
	return (
		<svg width={w} height={h} viewBox="0 0 200 104" style={{position: 'absolute', left: x - w / 2, top: y - h / 2, overflow: 'visible', transform: `rotate(${rot}deg) skewY(${flip * 4}deg)`, filter: 'drop-shadow(0 7px 0 rgba(0,0,0,0.38))'}}>
			<defs>
				<linearGradient id={`n${u}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={c[0]} /><stop offset="1" stopColor={c[1]} /></linearGradient>
				<clipPath id={`k${u}`}><rect x={3} y={3} width={194} height={98} rx={7} /></clipPath>
			</defs>
			<rect x={3} y={3} width={194} height={98} rx={7} fill={`url(#n${u})`} />
			<g clipPath={`url(#k${u})`} fill="none" stroke="#fff" strokeOpacity={0.28} strokeWidth={1.2}>
				{Array.from({length: 9}).map((_, i) => <path key={i} d={`M-10 ${20 + i * 9} Q40 ${8 + i * 9} 100 ${22 + i * 9} T210 ${18 + i * 9}`} />)}
				{Array.from({length: 7}).map((_, i) => <circle key={'c' + i} cx={150} cy={52} r={10 + i * 6} />)}
			</g>
			<rect x={10} y={10} width={180} height={84} rx={5} fill="none" stroke="#fff" strokeOpacity={0.75} strokeWidth={2.5} />
			<rect x={22} y={24} width={58} height={56} rx={6} fill="#fff" fillOpacity={0.25} stroke="#fff" strokeOpacity={0.6} strokeWidth={2} />
			<path d="M30 70 L40 40 L52 58 L62 36 L72 70 Z" fill="#fff" fillOpacity={0.45} />
			<circle cx={150} cy={52} r={22} fill="#FFD54A" stroke={INK} strokeWidth={3} />
			<text x={150} y={62} textAnchor="middle" fontFamily={LILITA} fontSize={30} fill="#8A5A00">€</text>
			<text x={18} y={24} fontFamily={LILITA} fontSize={17} fill="#fff" stroke={INK} strokeWidth={3} paintOrder="stroke">{v}</text>
			<text x={182} y={94} textAnchor="end" fontFamily={LILITA} fontSize={22} fill="#fff" stroke={INK} strokeWidth={3} paintOrder="stroke">{v}</text>
			<rect x={3} y={3} width={194} height={98} rx={7} fill="none" stroke={INK} strokeWidth={5} />
			<path d="M8 8 L60 8" stroke="#fff" strokeWidth={3} strokeOpacity={0.7} strokeLinecap="round" />
		</svg>
	);
};
// fan of notes (held)
const NoteFan: React.FC<{x: number; y: number; w: number; rot?: number; n?: number}> = ({x, y, w, rot = 0, n = 5}) => (
	<div style={{position: 'absolute', left: x, top: y, width: 0, height: 0, transform: `rotate(${rot}deg)`}}>
		{Array.from({length: n}).map((_, i) => {
			const a = -40 + (80 * i) / (n - 1);
			return <div key={i} style={{position: 'absolute', left: 0, top: 0, transform: `rotate(${a}deg)`, transformOrigin: '0 0'}}><Note x={0} y={-w * 0.36} w={w} rot={-90} /></div>;
		})}
	</div>
);
// detailed sack of money
export const Sack: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = 0}) => {
	const u = uid();
	return (
		<svg width={s} height={s * 1.12} viewBox="0 0 200 224" style={{position: 'absolute', left: x - s / 2, top: y - s * 0.56, transform: `rotate(${rot}deg)`, overflow: 'visible', filter: 'drop-shadow(0 10px 0 rgba(0,0,0,0.42))'}}>
			<defs>
				<radialGradient id={`s${u}`} cx="38%" cy="45%" r="70%"><stop offset="0" stopColor="#F2D9A6" /><stop offset="0.6" stopColor="#D4A866" /><stop offset="1" stopColor="#8E6430" /></radialGradient>
				<pattern id={`p${u}`} width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 4 H8 M4 0 V8" stroke="#7A5226" strokeWidth={0.8} opacity={0.35} /></pattern>
			</defs>
			{/* top flaps */}
			<path d="M64 56 Q54 18 76 10 Q90 26 100 8 Q112 26 126 10 Q148 18 136 56 Z" fill={`url(#s${u})`} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
			<path d="M64 56 Q54 18 76 10 Q90 26 100 8 Q112 26 126 10 Q148 18 136 56 Z" fill={`url(#p${u})`} />
			{/* body */}
			<path d="M66 62 Q14 96 18 156 Q22 214 100 214 Q178 214 182 156 Q186 96 134 62 Z" fill={`url(#s${u})`} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
			<path d="M66 62 Q14 96 18 156 Q22 214 100 214 Q178 214 182 156 Q186 96 134 62 Z" fill={`url(#p${u})`} />
			<path d="M40 118 Q30 150 44 182" stroke="#FFF1D2" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.7} />
			<path d="M80 78 Q70 120 84 140 M150 100 Q160 140 146 176" stroke="#7A5226" strokeWidth={3} fill="none" opacity={0.5} />
			{/* rope */}
			<path d="M58 58 Q100 76 142 58" stroke={INK} strokeWidth={18} fill="none" strokeLinecap="round" />
			<path d="M58 58 Q100 76 142 58" stroke="#B8323A" strokeWidth={10} fill="none" strokeLinecap="round" />
			<path d="M120 66 Q140 90 128 110 M126 66 Q150 84 150 104" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
			<path d="M120 66 Q140 90 128 110 M126 66 Q150 84 150 104" stroke="#B8323A" strokeWidth={4.5} fill="none" strokeLinecap="round" />
			{/* euro badge */}
			<circle cx={100} cy={146} r={38} fill="#FFD54A" stroke={INK} strokeWidth={6} />
			<circle cx={100} cy={146} r={29} fill="none" stroke="#C98A10" strokeWidth={3} />
			<text x={100} y={166} textAnchor="middle" fontFamily={LILITA} fontSize={56} fill="#8A5A00">€</text>
			<path d="M76 130 A26 26 0 0 1 96 118" stroke="#fff" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.85} />
		</svg>
	);
};
// price tag hanging on a string
const Tag: React.FC<{x: number; y: number; w: number; t: string; sub?: string; c?: string; rot?: number}> = ({x, y, w, t, sub, c = YEL, rot = 0}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, 0) rotate(${rot}deg)`, transformOrigin: '50% 0'}}>
		<svg width={w} height={w * 0.62} viewBox="0 0 300 186" style={{overflow: 'visible', filter: 'drop-shadow(0 10px 0 rgba(0,0,0,0.42))'}}>
			<path d="M40 40 L110 6 H290 Q296 6 296 12 V174 Q296 180 290 180 H110 L40 146 Q30 140 30 128 V58 Q30 46 40 40 Z" fill={c} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
			<circle cx={72} cy={93} r={14} fill="#fff" stroke={INK} strokeWidth={7} />
			<path d="M120 22 H280" stroke="#fff" strokeOpacity={0.6} strokeWidth={6} strokeLinecap="round" />
		</svg>
		<div style={{position: 'absolute', left: w * 0.33, right: w * 0.04, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
			<div style={{fontFamily: LILITA, fontSize: w * Math.min(0.2, 1.12 / t.length), lineHeight: 1, color: INK, whiteSpace: 'nowrap'}}>{t}</div>
			{sub && <div style={{fontFamily: LILITA, fontSize: w * 0.085, color: INK, opacity: 0.85, whiteSpace: 'nowrap'}}>{sub}</div>}
		</div>
	</div>
);
const Big: React.FC<{n: string; c?: string; size?: number; x: number; y: number; rot?: number}> = ({n, c = YEL, size = 300, x, y, rot = -4}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg)`, fontFamily: LILITA, fontSize: size, lineHeight: 1, color: c, WebkitTextStroke: `${size * 0.08}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.05}px 0 ${INK}, 0 ${size * 0.09}px 0 ${INK}`, whiteSpace: 'nowrap'}}>{n}</div>
);
// flying notes + coins around a point
const MoneyRain: React.FC<{seed?: number; n?: number; box: [number, number, number, number]; avoid?: [number, number, number]}> = ({seed = 1, n = 10, box, avoid}) => {
	const out: React.ReactNode[] = [];
	let k = 0;
	for (let i = 0; out.length < n && k < 200; k++) {
		const r1 = (Math.sin(k * 12.9898 + seed * 78.233) * 43758.5453) % 1, r2 = (Math.sin(k * 39.346 + seed * 11.135) * 24634.6345) % 1, r3 = (Math.sin(k * 73.156 + seed) * 9631.1) % 1;
		const x = box[0] + Math.abs(r1) * (box[2] - box[0]), y = box[1] + Math.abs(r2) * (box[3] - box[1]);
		if (avoid && Math.hypot(x - avoid[0], y - avoid[1]) < avoid[2]) continue;
		out.push(out.length % 3 === 2 ? <Coin key={k} x={x} y={y} d={70 + Math.abs(r3) * 30} rot={r3 * 60} tilt={0.55 + Math.abs(r1) * 0.45} /> : <Note key={k} x={x} y={y} w={150 + Math.abs(r3) * 40} rot={r3 * 70} flip={r2 > 0 ? 1 : -1} />);
		i++;
	}
	return <>{out}</>;
};

// ================================================================ versions
// A · the original layout, now with a gold pile at England's feet and flying notes
export const SA1: React.FC = () => (
	<Base>
		<Bg cam={WORLD_CAM} mood="shock" />
		<Vig />
		<Rays c1="rgba(255,214,74,0.22)" c2="rgba(255,214,74,0)" cy="52%" n={20} />
		<MoneyRain seed={3} n={9} box={[140, 190, 1780, 760]} avoid={[960, 520, 420]} />
		<div style={{position: 'absolute', inset: 0}}><Glow c={GOLD}><StickerX k="ENG" w={540} x={960} y={520} m="evil" look={[0, 0.1]} /></Glow></div>
		<CoinStack x={640} y={860} w={150} n={6} /><CoinStack x={760} y={880} w={150} n={9} />
		<CoinStack x={1180} y={880} w={150} n={10} /><CoinStack x={1300} y={860} w={150} n={7} />
		<Coin x={530} y={850} d={110} rot={-20} tilt={0.8} /><Coin x={1420} y={850} d={110} rot={15} tilt={0.8} />
		<Sparkles seed={2} n={14} box={[300, 200, 1620, 860]} />
		<TT parts={[['¿CUÁNTO COBRA UN']]} size={112} sw={0.1} style={{top: 20}} />
		<TT parts={[['FUTBOLISTA?', YEL]]} size={150} sw={0.1} style={{top: 900}} />
	</Base>
);
// B · England holding a fan of 500s, Argentina with one coin
export const SA2: React.FC = () => (
	<Base>
		<Bg cam={WORLD_CAM} mood="scared" dark={0.28} />
		<Vig />
		<NoteFan x={1330} y={640} w={250} rot={24} n={6} />
		<div style={{position: 'absolute', inset: 0}}><Glow c={GOLD}><StickerX k="ENG" w={560} x={1080} y={560} m="evil" look={[-0.4, 0.1]} /></Glow></div>
		<div style={{position: 'absolute', inset: 0}}><Glow c={RED} s={0.7}><StickerX k="ARG" w={230} x={400} y={600} m="cry" look={[0.6, -0.2]} /></Glow></div>
		<Coin x={520} y={770} d={90} rot={-10} />
		<Tag x={400} y={760} w={300} t="9.400 €" sub="AL MES" c="#FF8A80" rot={6} />
		<Tag x={1500} y={800} w={430} t="346.000 €" sub="AL MES" c={GRN} rot={-5} />
		<TT parts={[['¿CUÁNTO COBRA UN'], ['FUTBOLISTA?', YEL]]} size={100} sw={0.1} style={{top: 22}} />
	</Base>
);
// C · price tags: the cheapest vs the most expensive league
export const SA3: React.FC = () => (
	<Base>
		<Bg cam={WORLD_CAM} mood="shock" dark={0.3} />
		<Vig />
		<div style={{position: 'absolute', left: 0, top: 0, width: 960, height: 1080}}><Glow c={RED} s={0.8}><StickerX k="EST" w={440} x={480} y={460} m="cry" look={[0.4, 0]} /></Glow></div>
		<div style={{position: 'absolute', left: 960, top: 0, width: 960, height: 1080}}><Glow c={GOLD}><StickerX k="ENG" w={470} x={480} y={460} m="evil" look={[-0.4, 0]} /></Glow></div>
		<Tag x={480} y={690} w={340} t="670 €" sub="AL MES" c="#FF8A80" rot={5} />
		<Tag x={1420} y={690} w={440} t="346.000 €" sub="AL MES" c={GRN} rot={-4} />
		<CoinStack x={1750} y={900} w={130} n={8} /><CoinStack x={1650} y={930} w={130} n={5} />
		<Coin x={190} y={930} d={80} rot={-15} />
		<VsX x={960} y={520} d={190} />
		<TT parts={[['EL QUE MENOS', RED], [' VS '], ['EL QUE MÁS', GRN]]} size={92} sw={0.1} style={{top: 30}} />
	</Base>
);
// D · the balance: England heavy with gold, Argentina flying up
const SC = {cx: 960, cy: 370, half: 520, ang: 14};
const SL = {x: SC.cx - SC.half * Math.cos((SC.ang * Math.PI) / 180), y: SC.cy - SC.half * Math.sin((SC.ang * Math.PI) / 180)};
const SR = {x: SC.cx + SC.half * Math.cos((SC.ang * Math.PI) / 180), y: SC.cy + SC.half * Math.sin((SC.ang * Math.PI) / 180)};
const PAN = 210;
const Scale: React.FC = () => (
	<svg width={1920} height={1080} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: 'drop-shadow(0 10px 0 rgba(0,0,0,0.4))'}}>
		<defs><linearGradient id="scg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#B57800" /><stop offset="0.4" stopColor="#FFE07A" /><stop offset="1" stopColor="#B57800" /></linearGradient></defs>
		<path d={`M${SC.cx - 55} 1040 H${SC.cx + 55} L${SC.cx + 28} ${SC.cy} H${SC.cx - 28} Z`} fill="url(#scg)" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
		<rect x={SC.cx - 160} y={1020} width={320} height={44} rx={14} fill="url(#scg)" stroke={INK} strokeWidth={10} />
		{[SL, SR].map((p, i) => <path key={i} d={`M${p.x} ${p.y} L${p.x - 120} ${p.y + PAN} M${p.x} ${p.y} L${p.x + 120} ${p.y + PAN}`} stroke={INK} strokeWidth={7} />)}
		<g transform={`rotate(${SC.ang} ${SC.cx} ${SC.cy})`}><rect x={SC.cx - SC.half - 20} y={SC.cy - 16} width={SC.half * 2 + 40} height={32} rx={14} fill="url(#scg)" stroke={INK} strokeWidth={10} /></g>
		<circle cx={SC.cx} cy={SC.cy} r={34} fill="#FFE07A" stroke={INK} strokeWidth={10} />
		{[SL, SR].map((p, i) => <circle key={'k' + i} cx={p.x} cy={p.y} r={14} fill="#FFE07A" stroke={INK} strokeWidth={7} />)}
	</svg>
);
const Pan: React.FC<{p: {x: number; y: number}}> = ({p}) => (
	<svg width={1920} height={1080} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: 'drop-shadow(0 8px 0 rgba(0,0,0,0.4))'}}>
		<path d={`M${p.x - 150} ${p.y + PAN} Q${p.x} ${p.y + PAN + 100} ${p.x + 150} ${p.y + PAN} Z`} fill="#E9A818" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
		<path d={`M${p.x - 110} ${p.y + PAN + 14} Q${p.x - 60} ${p.y + PAN + 50} ${p.x} ${p.y + PAN + 56}`} stroke="#FFF1A8" strokeWidth={7} fill="none" strokeLinecap="round" />
	</svg>
);
export const SA4: React.FC = () => (
	<Base>
		<Bg cam={WORLD_CAM} mood="scared" dark={0.32} />
		<Vig />
		<Scale />
		<Ball k="ARG" d={190} x={SL.x} y={SL.y + PAN - 80} m="shock" look={[0.6, 0.4]} />
		<Coin x={SL.x + 90} y={SL.y + PAN - 20} d={56} rot={10} tilt={0.7} />
		<Pan p={SL} />
		<div style={{position: 'absolute', inset: 0}}><Glow c={GOLD}><StickerX k="ENG" w={340} x={SR.x + 10} y={SR.y + PAN - 175} m="evil" look={[-0.6, -0.2]} /></Glow></div>
		<CoinStack x={SR.x - 95} y={SR.y + PAN + 12} w={90} n={6} /><CoinStack x={SR.x + 95} y={SR.y + PAN + 12} w={90} n={8} />
		<Pan p={SR} />
		<Sparkles seed={5} n={10} box={[1250, 450, 1850, 900]} />
		<Big n="×37" x={SC.cx} y={220} size={150} c={YEL} rot={-3} />
		<TT parts={[['ARGENTINA'], [' VS '], ['INGLATERRA', RED]]} size={96} sw={0.1} style={{top: 20}} />
	</Base>
);
// E · the podium of the richest leagues
const Podium: React.FC<{x: number; w: number; h: number; n: string; c: string}> = ({x, w, h, n, c}) => (
	<div style={{position: 'absolute', left: x - w / 2, top: 1080 - h, width: w, height: h + 20, background: `linear-gradient(180deg, ${c}, #00000040), ${c}`, border: `10px solid ${INK}`, borderRadius: '18px 18px 0 0', boxShadow: 'inset 0 18px 0 rgba(255,255,255,0.35)', display: 'flex', justifyContent: 'center', paddingTop: 10}}>
		<span style={{fontFamily: LILITA, fontSize: 130, color: '#fff', WebkitTextStroke: `10px ${INK}`, paintOrder: 'stroke fill', lineHeight: 1}}>{n}</span>
	</div>
);
export const SA5: React.FC = () => (
	<Base>
		<Bg cam={EU_CAM} mood="shock" dark={0.3} />
		<Vig />
		<Rays c1="rgba(255,214,74,0.25)" c2="rgba(255,214,74,0)" cy="60%" n={22} />
		<Podium x={960} w={420} h={330} n="1" c="#F5B800" />
		<Podium x={530} w={380} h={240} n="2" c="#B9C3CF" />
		<Podium x={1390} w={380} h={190} n="3" c="#D08A4A" />
		<div style={{position: 'absolute', inset: 0}}><Glow c={GOLD}><StickerX k="ENG" w={400} x={960} y={540} m="evil" /></Glow></div>
		<Crown x={960} y={300} w={210} rot={-6} />
		<Ball k="ITA" d={230} x={530} y={700} m="evil" look={[0.4, 0]} />
		<Ball k="DEU" d={230} x={1390} y={750} m="evil" look={[-0.4, 0]} />
		<CoinStack x={210} y={1040} w={130} n={7} /><CoinStack x={1720} y={1040} w={130} n={9} /><CoinStack x={1840} y={1050} w={120} n={5} />
		<MoneyRain seed={9} n={6} box={[80, 220, 1840, 520]} avoid={[960, 420, 330]} />
		<TT parts={[['LAS LIGAS QUE'], ['MÁS PAGAN', YEL]]} size={104} sw={0.1} style={{top: 20}} />
	</Base>
);

// ================================================================ no money, bigger England, basic variations
const Eng: React.FC<{w?: number; m?: XM; glow?: string; y?: number; s?: number}> = ({w = 660, m = 'evil', glow = GOLD, y = 535, s = 1}) => (
	<div style={{position: 'absolute', inset: 0}}><Glow c={glow} s={s}><StickerX k="ENG" w={w} x={960} y={y} m={m} look={[0, 0.1]} /></Glow></div>
);
const TitleA: React.FC = () => (<>
	<TT parts={[['¿CUÁNTO COBRA UN']]} size={112} sw={0.1} style={{top: 20}} />
	<TT parts={[['FUTBOLISTA?', YEL]]} size={150} sw={0.1} style={{top: 900}} />
</>);
export const SB1: React.FC = () => (<Base><Bg cam={WORLD_CAM} mood="shock" /><Vig /><Eng /><TitleA /></Base>);
export const SB2: React.FC = () => (<Base><Bg cam={WORLD_CAM} mood="scared" /><Vig /><Eng w={700} m="rage" glow={RED} y={540} /><TitleA /></Base>);
export const SB3: React.FC = () => (<Base><Bg cam={WORLD_CAM} mood="shock" dark={0.3} /><Vig /><div style={{position: "absolute", inset: 0, opacity: 0.35}}><Rays c1="rgba(255,214,74,0.5)" c2="rgba(255,214,74,0)" cy="50%" n={22} /></div><Eng w={680} glow="#FFFFFF" /><TitleA /></Base>);
export const SB4: React.FC = () => (<Base><Bg cam={WORLD_CAM} mood="shock" /><Vig /><Eng w={680} glow={GRN} s={1.5} /><TitleA /></Base>);
export const SB5: React.FC = () => (
	<Base><Bg cam={WORLD_CAM} mood="shock" /><Vig /><Eng w={640} y={560} />
		<TT parts={[['¿CUÁNTO COBRA UN'], ['FUTBOLISTA', YEL]]} size={100} sw={0.1} style={{top: 20}} />
		<TT parts={[['EN CADA PAÍS?', '#fff']]} size={130} sw={0.1} style={{top: 910}} />
	</Base>
);
export const SB6: React.FC = () => (<Base><Bg cam={WORLD_CAM} mood="shock" /><Vig /><Eng w={640} y={575} /><Crown x={960} y={285} w={230} rot={-6} /><TitleA /></Base>);

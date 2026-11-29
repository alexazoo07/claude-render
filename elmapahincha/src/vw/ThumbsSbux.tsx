// Miniatura «¿Dónde no hay Starbucks?» — estilo de la referencia (mapa difuminado por colores, países pegatina con cara, pastillas)
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {WORLD} from '../v5/WorldLayer5';
import {mainBox} from '../v21/Thumbs21b';
import {Fonts, LILITA} from '../fonts';

const NAVY = '#14223A', GREEN = '#2DBE5A', YEL = '#FFCB2E', RED = '#E8423F';
// markets with Starbucks (approx., only for the blurred background colouring)
export const HAS = new Set('USA CAN MEX GTM SLV HND CRI PAN COL PER CHL ARG BRA URY BOL ECU DOM PRI TTO BHS JAM GBR IRL FRA ESP PRT ITA DEU AUT CHE NLD BEL LUX DNK NOR SWE FIN ISL POL CZE SVK HUN ROU BGR GRC CYP SRB HRV SVN TUR AZE KAZ GEO CHN JPN KOR TWN PHL VNM THA MYS SGP IDN IND KHM LAO BRN MNG SAU ARE QAT KWT BHR OMN JOR LBN EGY MAR ZAF AUS NZL ISR BLR UKR'.split(' '));
const LEFT = new Set(['RUS', 'ISR', 'BLR', 'UKR']);
const status = (k: string) => (LEFT.has(k) ? YEL : HAS.has(k) ? GREEN : RED);

const MapBg: React.FC<{blur?: number}> = ({blur = 7}) => (
	<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 45%, #22568E 0%, #173E6C 60%, #0E2A4C 100%)'}}>
		<svg width={1920} height={1080} style={{position: 'absolute', inset: 0, filter: `blur(${blur}px)`}}>
			<g transform="translate(0 70) scale(0.5)">
				{Object.entries(WORLD).map(([k, w]) => k === 'ATA' ? null : <path key={k} d={w.d} fill={status(k)} stroke="#0E2440" strokeWidth={3} opacity={0.85} />)}
			</g>
		</svg>
		<div style={{position: 'absolute', inset: 0, background: 'rgba(10,25,50,0.22)'}} />
		<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)'}} />
	</div>
);

type Mood = 'happy' | 'angry' | 'sad';
const Face: React.FC<{m: Mood}> = ({m}) => (
	<g>
		{m === 'angry' && <><path d="M40 52 L88 70" stroke={NAVY} strokeWidth={10} strokeLinecap="round" /><path d="M160 52 L112 70" stroke={NAVY} strokeWidth={10} strokeLinecap="round" /></>}
		{m === 'sad' && <><path d="M44 62 Q64 46 88 50" fill="none" stroke={NAVY} strokeWidth={9} strokeLinecap="round" /><path d="M112 50 Q136 46 156 62" fill="none" stroke={NAVY} strokeWidth={9} strokeLinecap="round" /></>}
		{m === 'happy' && <><path d="M46 46 Q64 34 84 42" fill="none" stroke={NAVY} strokeWidth={8} strokeLinecap="round" /><path d="M116 42 Q136 34 154 46" fill="none" stroke={NAVY} strokeWidth={8} strokeLinecap="round" /></>}
		{[66, 134].map((cx, i) => (
			<g key={i}>
				<ellipse cx={cx} cy={98} rx={28} ry={32} fill="#fff" stroke={NAVY} strokeWidth={7} />
				<circle cx={cx + (i ? -2 : 2)} cy={m === 'sad' ? 104 : 100} r={15} fill={NAVY} />
				<circle cx={cx + (i ? -7 : -3)} cy={m === 'sad' ? 97 : 93} r={5.5} fill="#fff" />
			</g>
		))}
		<ellipse cx={34} cy={138} rx={14} ry={7} fill="#FF7E9C" opacity={0.5} />
		<ellipse cx={166} cy={138} rx={14} ry={7} fill="#FF7E9C" opacity={0.5} />
		{m === 'happy' && <path d="M78 140 Q100 166 122 140 Q100 150 78 140Z" fill="#8A1E2E" stroke={NAVY} strokeWidth={6} strokeLinejoin="round" />}
		{m === 'angry' && <path d="M84 152 Q100 140 116 152" fill="none" stroke={NAVY} strokeWidth={7} strokeLinecap="round" />}
		{m === 'sad' && <><path d="M80 158 Q100 140 120 158" fill="none" stroke={NAVY} strokeWidth={7} strokeLinecap="round" /><path d="M156 128 C162 140 164 148 156 154 C148 148 150 140 156 128Z" fill="#7FD3FF" stroke={NAVY} strokeWidth={3} /></>}
	</g>
);
// flat flag-filled country with white border + coloured ring
const Country: React.FC<{k: string; flag: string; w: number; x: number; y: number; ring: string; m: Mood; face?: number; fdx?: number; fdy?: number; rot?: number}> = ({k, flag, w, x, y, ring, m, face = 0.5, fdx = 0, fdy = 0, rot = 0}) => {
	const [x0, y0, x1, y1] = mainBox(k);
	const bw = x1 - x0, bh = y1 - y0, pad = Math.max(bw, bh) * 0.1;
	const h = (w * (bh + pad * 2)) / (bw + pad * 2);
	const sc = (bw + pad * 2) / w;
	const fs = bw * face;
	const cx = (x0 + x1) / 2 + fdx * bw, cy = (y0 + y1) / 2 + fdy * bh;
	return (
		<svg width={w} height={h} viewBox={`${x0 - pad} ${y0 - pad} ${bw + pad * 2} ${bh + pad * 2}`} style={{position: 'absolute', left: x - w / 2, top: y - h / 2, overflow: 'hidden', transform: `rotate(${rot}deg)`}}>
			<defs><clipPath id={`cl${k}`}><path d={WORLD[k].d} /></clipPath></defs>
			<path d={WORLD[k].d} fill="#000" opacity={0.45} transform={`translate(${6 * sc} ${16 * sc})`} stroke="#000" strokeWidth={30 * sc} strokeLinejoin="round" />
			<path d={WORLD[k].d} fill={ring} stroke={ring} strokeWidth={30 * sc} strokeLinejoin="round" />
			<path d={WORLD[k].d} fill="#fff" stroke="#fff" strokeWidth={19 * sc} strokeLinejoin="round" />
			<image href={staticFile(`flags/${flag}.svg`)} x={x0} y={y0} width={bw} height={bh} preserveAspectRatio="none" clipPath={`url(#cl${k})`} />
			<g transform={`translate(${cx} ${cy}) scale(${fs / 200}) translate(-100 -100)`}><Face m={m} /></g>
		</svg>
	);
};
const PillBox: React.FC<{x: number; y: number; bg: string; icon: 'ok' | 'warn' | 'no'; text: string; dark?: boolean; size?: number}> = ({x, y, bg, icon, text, dark, size = 92}) => {
	const fg = dark ? NAVY : '#fff';
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', display: 'flex', alignItems: 'center', gap: size * 0.28, padding: `${size * 0.14}px ${size * 0.5}px ${size * 0.14}px ${size * 0.32}px`, background: bg, borderRadius: 999, border: `${size * 0.09}px solid ${NAVY}`, boxShadow: `0 ${size * 0.12}px 0 ${NAVY}`, whiteSpace: 'nowrap'}}>
			<svg width={size * 0.95} height={size * 0.95} viewBox="0 0 100 100">
				{icon === 'ok' && <><circle cx={50} cy={50} r={46} fill="#fff" /><path d="M28 52 L44 68 L74 34" fill="none" stroke={bg} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" /></>}
				{icon === 'no' && <><circle cx={50} cy={50} r={46} fill="#fff" /><path d="M32 32 L68 68 M68 32 L32 68" stroke={bg} strokeWidth={14} strokeLinecap="round" /></>}
				{icon === 'warn' && <><path d="M50 8 L94 90 L6 90Z" fill={NAVY} stroke={NAVY} strokeWidth={6} strokeLinejoin="round" /><rect x={45} y={34} width={10} height={32} rx={4} fill={bg} /><circle cx={50} cy={77} r={6} fill={bg} /></>}
			</svg>
			<span style={{fontFamily: LILITA, fontSize: size, lineHeight: 1, color: fg}}>{text}</span>
		</div>
	);
};
const Txt: React.FC<{parts: [string, string][]; size: number; y: number; x?: number; children?: React.ReactNode}> = ({parts, size, y, x = 960, children}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: size * 0.18, whiteSpace: 'nowrap', fontFamily: LILITA, fontSize: size, lineHeight: 1}}>
		{parts.map(([t, c], i) => <span key={i} style={{color: c, WebkitTextStroke: `${size * 0.12}px ${NAVY}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.08}px 0 ${NAVY}`}}>{t}</span>)}
		{children}
	</div>
);
const Logo: React.FC<{d: number; x?: number; y?: number; inline?: boolean}> = ({d, x = 0, y = 0, inline}) => (
	<div style={{position: inline ? 'relative' : 'absolute', left: inline ? 0 : x - d / 2, top: inline ? 0 : y - d / 2, width: d, height: d, borderRadius: '50%', background: '#fff', boxShadow: `0 0 0 ${d * 0.035}px #fff, 0 0 0 ${d * 0.06}px ${NAVY}, 0 ${d * 0.07}px 0 ${d * 0.06}px rgba(0,0,0,0.45)`, flexShrink: 0}}>
		<Img src={staticFile('x/starbucks.png')} style={{width: '100%', height: '100%', display: 'block'}} />
	</div>
);
const Preload: React.FC<{flags: string[]}> = ({flags}) => <div style={{position: 'absolute', width: 1, height: 1, opacity: 0}}>{flags.map((f) => <Img key={f} src={staticFile(`flags/${f}.svg`)} style={{width: 1, height: 1}} />)}</div>;

// V1: logo in the centre between USA and Ethiopia
export const TSbux1: React.FC = () => (
	<AbsoluteFill style={{overflow: 'hidden'}}>
		<Fonts /><Preload flags={['us', 'et']} />
		<MapBg />
		<Txt parts={[['¿DÓNDE NO HAY ', '#fff'], ['STARBUCKS?', '#FF4B4B']]} size={128} y={46} />
		<Country k="USA" flag="us" w={620} x={345} y={520} ring={GREEN} m="happy" face={0.5} fdx={0.02} />
		<div style={{position: 'absolute', left: 960 - 230, top: 500 - 230, width: 460, height: 460, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.35), rgba(255,255,255,0) 70%)'}} />
		<Logo d={360} x={960} y={500} />
		<Country k="ETH" flag="et" w={480} x={1580} y={510} ring={RED} m="sad" face={0.7} fdx={0.05} />
		<PillBox x={350} y={832} bg={GREEN} icon="ok" text="16.933" />
		<PillBox x={1580} y={832} bg={RED} icon="no" text="NI UNO" />
		<div style={{position: 'absolute', left: 960, top: 990, transform: 'translate(-50%,-50%)', padding: '14px 70px 22px', background: '#E5373A', borderRadius: 999, border: `9px solid ${NAVY}`, boxShadow: `0 10px 0 ${NAVY}`}}>
			<span style={{fontFamily: LILITA, fontSize: 100, color: '#fff', lineHeight: 1, whiteSpace: 'nowrap'}}>¿EN TU PAÍS?</span>
		</div>
	</AbsoluteFill>
);
// V2: same 3-country layout as the reference, logo inside the title
export const TSbux2: React.FC = () => (
	<AbsoluteFill style={{overflow: 'hidden'}}>
		<Fonts /><Preload flags={['us', 'ru', 'et']} />
		<MapBg />
		<Txt parts={[['¿DÓNDE NO HAY', '#fff']]} size={140} y={50}>
			<Logo d={175} inline />
			<span style={{color: '#fff', WebkitTextStroke: `${140 * 0.12}px ${NAVY}`, paintOrder: 'stroke fill', textShadow: `0 ${140 * 0.08}px 0 ${NAVY}`}}>?</span>
		</Txt>
		<Country k="USA" flag="us" w={600} x={340} y={540} ring={GREEN} m="happy" face={0.5} fdx={0.02} />
		<Country k="RUS" flag="ru" w={580} x={960} y={520} ring={YEL} m="angry" face={0.34} fdx={-0.05} fdy={0.05} />
		<Country k="ETH" flag="et" w={470} x={1590} y={520} ring={RED} m="sad" face={0.7} fdx={0.05} />
		<PillBox x={350} y={835} bg={GREEN} icon="ok" text="16.933" />
		<PillBox x={960} y={835} bg={YEL} icon="warn" text="SE FUE" dark />
		<PillBox x={1590} y={835} bg={RED} icon="no" text="NI UNO" />
		<div style={{position: 'absolute', left: 960, top: 990, transform: 'translate(-50%,-50%)', padding: '14px 70px 22px', background: '#E5373A', borderRadius: 999, border: `9px solid ${NAVY}`, boxShadow: `0 10px 0 ${NAVY}`}}>
			<span style={{fontFamily: LILITA, fontSize: 100, color: '#fff', lineHeight: 1, whiteSpace: 'nowrap'}}>¿EN TU PAÍS?</span>
		</div>
	</AbsoluteFill>
);

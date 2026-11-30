// thumbnails for "¿Dónde está prohibido el fútbol?" (channel style: relief map, flag faces, Lilita, thin outline, no glow)
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Fonts, LILITA} from '../fonts';
import {Atlas, Face12, FaceMood, Fill, FaceSpec, INK} from '../v12/Atlas';
import {CS, COL} from './VideoBan';
import ISO from '../iso3flag.json';

const flagOf = (k: string) => (k === 'GBR' ? 'gb' : (ISO as Record<string, string>)[k]);
const PARTS: Record<string, string[]> = {GBR: ['ENG', 'SCT', 'WLS', 'NIR'], SOM: ['SOM', 'SOL'], CYP: ['CYP', 'CYN'], FRA: ['FRA', 'GUF']};
const allFills = (): Record<string, Fill> => {
	const f: Record<string, Fill> = {};
	for (const c of CS) for (const k of PARTS[c.k] ?? [c.k]) f[k] = {color: COL[c.st]};
	return f;
};
const Txt: React.FC<{t: string; size: number; color?: string; top: number}> = ({t, size, color = '#fff', top}) => (
	<div style={{position: 'absolute', top, left: 0, right: 0, textAlign: 'center', fontFamily: LILITA, fontSize: size, lineHeight: 1, color, WebkitTextStroke: `${Math.round(size / 26)}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${Math.round(size / 14)}px 0 ${INK}`}}>{t}</div>
);
const Ball: React.FC<{k: string; d: number; mood: FaceMood; x: number; y: number; rot?: number}> = ({k, d, mood, x, y, rot = 0}) => (
	<div style={{position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, transform: `rotate(${rot}deg)`}}>
		<div style={{position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', border: `${d / 22}px solid ${INK}`, boxShadow: `0 ${d / 16}px 0 rgba(0,0,0,0.4)`}}>
			<Img src={staticFile(`flags/${flagOf(k)}.svg`)} style={{position: 'absolute', left: '-25%', top: 0, width: '150%', height: '100%', objectFit: 'cover'}} />
			<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.35), rgba(255,255,255,0) 45%, rgba(0,0,0,0.2) 100%)'}} />
		</div>
		<svg viewBox="0 0 200 200" style={{position: 'absolute', left: d * 0.14, top: d * 0.12, width: d * 0.72, height: d * 0.72}}><Face12 mood={mood} noBlush /></svg>
	</div>
);
// football with a red "forbidden" sign
const BannedBall: React.FC<{d: number; x: number; y: number}> = ({d, x, y}) => (
	<svg width={d} height={d} viewBox="-60 -60 120 120" style={{position: 'absolute', left: x - d / 2, top: y - d / 2}}>
		<clipPath id="bb"><circle r={44} /></clipPath>
		<circle r={44} fill="#fff" />
		<g clipPath="url(#bb)" fill={INK}>
			<path d="M0 -14 L13 -4 L8 12 L-8 12 L-13 -4Z" />
			{[0, 72, 144, 216, 288].map((a) => <path key={a} transform={`rotate(${a}) translate(0 -40)`} d="M0 -12 L12 -3 L7 11 L-7 11 L-12 -3Z" />)}
		</g>
		<g stroke={INK} strokeWidth={3}>{[0, 72, 144, 216, 288].map((a) => <path key={a} transform={`rotate(${a})`} d="M0 -14 L0 -29" />)}</g>
		<circle r={44} fill="none" stroke={INK} strokeWidth={6} />
		<circle r={52} fill="none" stroke={INK} strokeWidth={17} />
		<circle r={52} fill="none" stroke="#E2453C" strokeWidth={11} />
		<path d="M-37 -37 L37 37" stroke={INK} strokeWidth={17} strokeLinecap="round" />
		<path d="M-37 -37 L37 37" stroke="#E2453C" strokeWidth={11} strokeLinecap="round" />
	</svg>
);
const Chip: React.FC<{t: string; c: string; x: number; y: number; size?: number; rot?: number}> = ({t, c, x, y, size = 46, rot = -3}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg)`, padding: '10px 26px', borderRadius: 16, background: c, border: `5px solid ${INK}`, fontFamily: LILITA, fontSize: size, color: c === COL.y ? INK : '#fff', WebkitTextStroke: c === COL.y ? undefined : `2px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap', boxShadow: '0 8px 0 rgba(0,0,0,0.35)'}}>{t}</div>
);

const W = {x: 1915, y: 900, z: 0.53};
export const ThumbBan: React.FC<{v: number}> = ({v}) => {
	const fills = allFills();
	const faces: Record<string, FaceSpec> = {};
	if (v === 1) {
		return (
			<AbsoluteFill>
				<Fonts />
				<Atlas cam={W} fills={fills} />
				<Txt t="¿DÓNDE ESTÁ" size={130} top={40} />
				<Txt t="PROHIBIDO EL FÚTBOL?" size={150} color="#FFD23F" top={180} />
				<BannedBall d={420} x={960} y={690} />
				<Ball k="AFG" d={250} mood="sad" x={420} y={760} rot={-8} />
				<Ball k="RUS" d={250} mood="angry" x={1500} y={760} rot={8} />
			</AbsoluteFill>
		);
	}
	if (v === 2) {
		for (const k of ['RUS', 'AFG', 'NPL']) fills[k] = {color: COL.r, flag: flagOf(k), lift: 1};
		faces.RUS = {mood: 'angry', max: 260, size: 1.3};
		return (
			<AbsoluteFill>
				<Fonts />
				<Atlas cam={{x: 2550, y: 520, z: 1.0}} fills={fills} faces={faces} />
				<Txt t="PAÍSES DONDE EL" size={120} top={40} />
				<Txt t="FÚTBOL ESTÁ PROHIBIDO" size={132} color="#FF5A4E" top={880} />
				<Chip t="VETADO" c={COL.r} x={1220} y={330} size={64} />
				<Chip t="PROHIBIDO" c={COL.r} x={790} y={560} size={56} rot={4} />
			</AbsoluteFill>
		);
	}
	if (v === 3) {
		return (
			<AbsoluteFill>
				<Fonts />
				<Atlas cam={{...W, z: 0.6, y: 860}} fills={fills} dark={0.25} />
				<Txt t="197 PAÍSES" size={150} top={40} />
				<Ball k="RUS" d={330} mood="sad" x={560} y={620} rot={-6} />
				<Ball k="AFG" d={330} mood="sad" x={960} y={600} />
				<Ball k="NPL" d={330} mood="sad" x={1360} y={620} rot={6} />
				<Txt t="3 PROHIBIDOS" size={140} color="#FF5A4E" top={860} />
			</AbsoluteFill>
		);
	}
	if (v === 4) {
		for (const k of ['ITA']) fills[k] = {color: COL.g};
		return (
			<AbsoluteFill>
				<Fonts />
				<Atlas cam={W} fills={fills} dark={0.2} />
				<Txt t="8 PAÍSES" size={170} color="#D7DCE2" top={30} />
				{['VAT', 'MCO', 'KIR', 'TUV', 'NRU', 'MHL', 'FSM', 'PLW'].map((k, i) => (
					<Ball key={k} k={k} d={200} mood={i % 2 ? 'shock' : 'worried'} x={260 + (i % 4) * 466} y={i < 4 ? 400 : 640} rot={(i % 3) * 5 - 5} />
				))}
				<Txt t="FUERA DE LA FIFA" size={140} color="#fff" top={860} />
			</AbsoluteFill>
		);
	}
	// v5: Spain vs Afghanistan split
	return (
		<AbsoluteFill>
			<Fonts />
			<Atlas cam={W} fills={fills} />
			<div style={{position: 'absolute', left: 0, top: 0, width: 960, height: 1080, background: 'rgba(70,185,94,0.18)'}} />
			<div style={{position: 'absolute', left: 960, top: 0, width: 960, height: 1080, background: 'rgba(226,69,60,0.22)'}} />
			<div style={{position: 'absolute', left: 952, top: 0, width: 16, height: 1080, background: INK}} />
			<Ball k="ESP" d={420} mood="happy" x={480} y={540} rot={-6} />
			<Ball k="AFG" d={420} mood="sad" x={1440} y={540} rot={6} />
			<Chip t="SE JUEGA" c={COL.g} x={480} y={860} size={80} />
			<Chip t="PROHIBIDO" c={COL.r} x={1440} y={860} size={80} rot={3} />
			<Txt t="¿DÓNDE ESTÁ PROHIBIDO EL FÚTBOL?" size={88} color="#FFD23F" top={40} />
		</AbsoluteFill>
	);
};

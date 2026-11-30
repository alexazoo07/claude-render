// split thumbnail "PERMITIDO vs PROHIBIDO" (inspired by the POOR vs RICH reference)
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Fonts, LILITA} from '../fonts';
import {Face12, INK} from '../v12/Atlas';
import {WORLD} from '../v5/WorldLayer5';
import {FlagCover} from '../flagCover';

// draws a country shape fitted into a box, filled with its flag
export const Country: React.FC<{k: string; x: number; y: number; w: number; h: number; flag?: string; fill?: string; stroke: string; sw: number; id: string; children?: React.ReactNode}> = ({k, x, y, w, h, flag, fill, stroke, sw, id, children}) => {
	const W = WORLD[k];
	const boxes = W.pb && W.pb.length ? W.pb : [[W.b[0][0], W.b[0][1], W.b[1][0], W.b[1][1]]];
	const q = boxes.reduce((a, b) => ((b[2] - b[0]) * (b[3] - b[1]) > (a[2] - a[0]) * (a[3] - a[1]) ? b : a));
	const s = Math.min(w / (q[2] - q[0]), h / (q[3] - q[1]));
	const ox = x + (w - (q[2] - q[0]) * s) / 2 - q[0] * s, oy = y + (h - (q[3] - q[1]) * s) / 2 - q[1] * s;
	const tf = `translate(${ox} ${oy}) scale(${s})`;
	return (
		<g>
			<clipPath id={id}><path d={W.d} transform={tf} /></clipPath>
			<path d={W.d} transform={`translate(${ox + 14} ${oy + 22}) scale(${s})`} fill="#000" opacity={0.35} />
			<path d={W.d} transform={tf} fill="none" stroke={stroke} strokeWidth={(sw * 2.4) / s} strokeLinejoin="round" style={{vectorEffect: 'none'}} />
			{fill && <path d={W.d} transform={tf} fill={fill} />}
			{flag && <g clipPath={`url(#${id})`}><FlagCover flag={flag} x={q[0] * s + ox - 6} y={q[1] * s + oy - 6} w={(q[2] - q[0]) * s + 12} h={(q[3] - q[1]) * s + 12} /></g>}
			<path d={W.d} transform={tf} fill="none" stroke={INK} strokeWidth={sw / s} strokeLinejoin="round" />
			{children}
		</g>
	);
};
export const Title: React.FC<{t: string; x: number}> = ({t, x}) => (
	<div style={{position: 'absolute', left: x, top: 30, transform: 'translateX(-50%)', fontFamily: LILITA, fontSize: 150, lineHeight: 1, color: '#fff', WebkitTextStroke: `12px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 14px 0 ${INK}, 0 22px 24px rgba(0,0,0,0.45)`, whiteSpace: 'nowrap'}}>{t}</div>
);
export const Football: React.FC<{r: number}> = ({r}) => (
	<g>
		<clipPath id="fbc"><circle r={r} /></clipPath>
		<circle r={r} fill="#fff" />
		<g clipPath="url(#fbc)" fill={INK} transform={`scale(${r / 44})`}>
			<path d="M0 -14 L13 -4 L8 12 L-8 12 L-13 -4Z" />
			{[0, 72, 144, 216, 288].map((a) => <path key={a} transform={`rotate(${a}) translate(0 -40)`} d="M0 -12 L12 -3 L7 11 L-7 11 L-12 -3Z" />)}
			<g stroke={INK} strokeWidth={3}>{[0, 72, 144, 216, 288].map((a) => <path key={a} transform={`rotate(${a})`} d="M0 -14 L0 -29" />)}</g>
		</g>
		<circle r={r} fill="none" stroke={INK} strokeWidth={r * 0.13} />
	</g>
);
export const ThumbVS: React.FC = () => {
	// lightning split: zigzag from top to bottom around x=960
	const bolt = 'M1010 0 L905 470 L1010 470 L890 1080 L1920 1080 L1920 0 Z';
	const boltEdge = 'M1010 0 L905 470 L1010 470 L890 1080';
	return (
		<AbsoluteFill>
			<Fonts />
			<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
				<defs>
					<radialGradient id="lb" cx="35%" cy="55%" r="75%"><stop offset="0%" stopColor="#3FE0E8" /><stop offset="60%" stopColor="#14A8C8" /><stop offset="100%" stopColor="#0B6E9C" /></radialGradient>
					<radialGradient id="rb" cx="70%" cy="55%" r="80%"><stop offset="0%" stopColor="#FF7A2E" /><stop offset="45%" stopColor="#D92B2B" /><stop offset="100%" stopColor="#5A0A16" /></radialGradient>
					<clipPath id="right"><path d={bolt} /></clipPath>
					<pattern id="dots" width={36} height={36} patternUnits="userSpaceOnUse"><circle cx={18} cy={18} r={3} fill="#fff" opacity={0.12} /></pattern>
					<pattern id="stripes" width={60} height={60} patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width={30} height={60} fill="#000" opacity={0.08} /></pattern>
				</defs>
				{/* left: clean bright turquoise */}
				<rect width={1920} height={1080} fill="url(#lb)" />
				<rect width={1920} height={1080} fill="url(#dots)" />
				<Country k="BRA" x={110} y={300} w={720} h={700} flag="br" stroke="#fff" sw={7} id="bra">
					<g transform="translate(470 610) scale(1.55) translate(-100 -100)"><Face12 mood="happy" noBlush /></g>
				</Country>
				{/* approval: football + green tick */}
				<g transform="translate(790 900)">
					<Football r={78} />
					<g transform="translate(70 -70)"><circle r={50} fill="#2FBF4F" stroke={INK} strokeWidth={10} /><path d="M-24 2 L-6 20 L26 -18" fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" /></g>
				</g>
				{/* right: dramatic red/orange */}
				<g clipPath="url(#right)">
					<rect width={1920} height={1080} fill="url(#rb)" />
					<rect width={1920} height={1080} fill="url(#stripes)" />
					<Country k="AFG" x={1060} y={300} w={760} h={680} fill="#1B1020" stroke="#FFB347" sw={7} id="afg" />
					{/* question mark integrated in the silhouette */}
					<text x={1455} y={860} textAnchor="middle" fontFamily="Lilita" fontSize={560} fill="#FFD23F" stroke={INK} strokeWidth={22} paintOrder="stroke" style={{fontFamily: LILITA}}>?</text>
					{/* banned football */}
					<g transform="translate(1735 880)">
						<Football r={92} />
						<circle r={112} fill="none" stroke={INK} strokeWidth={34} />
						<circle r={112} fill="none" stroke="#FF2D2D" strokeWidth={22} />
						<path d="M-79 -79 L79 79" stroke={INK} strokeWidth={34} strokeLinecap="round" />
						<path d="M-79 -79 L79 79" stroke="#FF2D2D" strokeWidth={22} strokeLinecap="round" />
					</g>
				</g>
				{/* lightning edge */}
				<path d={boltEdge} fill="none" stroke={INK} strokeWidth={34} strokeLinejoin="miter" />
				<path d={boltEdge} fill="none" stroke="#fff" strokeWidth={18} strokeLinejoin="miter" />
			</svg>
			<Title t="PERMITIDO" x={460} />
			<Title t="PROHIBIDO" x={1440} />
		</AbsoluteFill>
	);
};

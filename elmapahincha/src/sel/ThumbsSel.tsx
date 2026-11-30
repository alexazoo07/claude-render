// thumbnails: "Selección de $1 vs selección de $100M"
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Fonts, LILITA} from '../fonts';
import {Atlas, Face12, FaceMood, Fill, INK} from '../v12/Atlas';
import {Country} from '../ban/ThumbVS';
import {CS, COL} from './VideoSel';
import ISO from '../iso3flag.json';

const flagOf = (k: string) => (ISO as Record<string, string>)[k];
const T: React.FC<{t: string; x: number; y: number; size: number; color?: string}> = ({t, x, y, size, color = '#fff'}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', fontFamily: LILITA, fontSize: size, lineHeight: 1, color, WebkitTextStroke: `${Math.round(size / 13)}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${Math.round(size / 12)}px 0 ${INK}, 0 ${Math.round(size / 7)}px 24px rgba(0,0,0,0.45)`, whiteSpace: 'nowrap'}}>{t}</div>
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
const BOLT = 'M1010 0 L905 470 L1010 470 L890 1080 L1920 1080 L1920 0 Z', EDGE = 'M1010 0 L905 470 L1010 470 L890 1080';
const Split: React.FC<{left: string; right: string; children: React.ReactNode}> = ({left, right, children}) => (
	<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
		<defs>
			<radialGradient id="L" cx="35%" cy="55%" r="80%"><stop offset="0%" stopColor={left === 'poor' ? '#7FD3E6' : '#3FE0E8'} /><stop offset="100%" stopColor={left === 'poor' ? '#2D6F8C' : '#0B6E9C'} /></radialGradient>
			<radialGradient id="R" cx="70%" cy="55%" r="80%"><stop offset="0%" stopColor={right === 'gold' ? '#FFE27A' : '#FF7A2E'} /><stop offset="55%" stopColor={right === 'gold' ? '#F4B400' : '#D92B2B'} /><stop offset="100%" stopColor={right === 'gold' ? '#8A5A00' : '#5A0A16'} /></radialGradient>
			<clipPath id="rc"><path d={BOLT} /></clipPath>
			<pattern id="dots" width={36} height={36} patternUnits="userSpaceOnUse"><circle cx={18} cy={18} r={3} fill="#fff" opacity={0.12} /></pattern>
		</defs>
		<rect width={1920} height={1080} fill="url(#L)" />
		<rect width={1920} height={1080} fill="url(#dots)" />
		<g clipPath="url(#rc)"><rect width={1920} height={1080} fill="url(#R)" /><rect width={1920} height={1080} fill="url(#dots)" /></g>
		{children}
		<path d={EDGE} fill="none" stroke={INK} strokeWidth={34} />
		<path d={EDGE} fill="none" stroke="#fff" strokeWidth={18} />
	</svg>
);
const Coin: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => (
	<g transform={`translate(${x} ${y})`}><circle r={r} fill="#FFD23F" stroke={INK} strokeWidth={r * 0.14} /><circle r={r * 0.7} fill="none" stroke="#C98F00" strokeWidth={r * 0.08} /><text y={r * 0.36} textAnchor="middle" fontSize={r * 1.1} fontFamily="Lilita" fill="#8A5A00" style={{fontFamily: LILITA}}>$</text></g>
);
export const ThumbSel: React.FC<{v: number}> = ({v}) => {
	if (v === 1 || v === 2) {
		return (
			<AbsoluteFill>
				<Fonts />
				<Split left="poor" right="gold">
					{v === 1 ? (
						<Country k="ENG" x={1150} y={250} w={620} h={600} flag="gb-eng" stroke="#fff" sw={7} id="eng">
							<g transform="translate(1410 560) scale(1.5) translate(-100 -100)"><Face12 mood="cool" noBlush /></g>
						</Country>
					) : (
						<g>
							<Country k="ENG" x={1150} y={250} w={620} h={600} fill="#1B1020" stroke="#FFF1B0" sw={7} id="eng2" />
							<text x={1440} y={760} textAnchor="middle" fontSize={520} fill="#fff" stroke={INK} strokeWidth={22} paintOrder="stroke" style={{fontFamily: LILITA}}>?</text>
						</g>
					)}
					<Coin x={1780} y={300} r={70} /><Coin x={1150} y={880} r={55} /><Coin x={1820} y={760} r={45} />
				</Split>
				<Ball k="MDV" d={440} mood="sad" x={450} y={560} rot={-6} />
				<T t="POBRE" x={460} y={34} size={150} />
				<T t="RICA" x={1440} y={34} size={150} />
				<T t="$1" x={460} y={850} size={180} color="#FF6B5E" />
				<T t="$100M" x={1440} y={850} size={180} color="#7CFF8A" />
			</AbsoluteFill>
		);
	}
	if (v === 3) {
		const fills: Record<string, Fill> = {};
		for (const c of CS) for (const k of c.k === 'SOM' ? ['SOM', 'SOL'] : c.k === 'CYP' ? ['CYP', 'CYN'] : c.k === 'FRA' ? ['FRA', 'GUF'] : [c.k]) fills[k] = {color: COL[c.st]};
		return (
			<AbsoluteFill>
				<Fonts />
				<Atlas cam={{x: 1915, y: 900, z: 0.53}} fills={fills} />
				<T t="¿CUÁNTO VALE" x={960} y={30} size={130} />
				<T t="TU SELECCIÓN?" x={960} y={170} size={140} color="#FFD23F" />
				<Ball k="ENG" d={300} mood="cool" x={430} y={700} rot={-8} />
				<Ball k="MDV" d={300} mood="sad" x={1490} y={700} rot={8} />
				<T t="$1.690M" x={430} y={870} size={110} color="#FFD23F" />
				<T t="$115.000" x={1490} y={870} size={110} color="#FF6B5E" />
			</AbsoluteFill>
		);
	}
	if (v === 4) {
		return (
			<AbsoluteFill>
				<Fonts />
				<Split left="poor" right="gold">
					<Coin x={1700} y={260} r={70} /><Coin x={1820} y={420} r={50} />
				</Split>
				<Ball k="SMR" d={380} mood="worried" x={460} y={560} rot={-6} />
				<Ball k="ESP" d={420} mood="cool" x={1440} y={560} rot={6} />
				<T t="$1.500.000" x={460} y={40} size={120} color="#FF6B5E" />
				<T t="$1.620M" x={1440} y={40} size={150} color="#fff" />
				<T t="VS" x={960} y={480} size={140} color="#FFD23F" />
			</AbsoluteFill>
		);
	}
	return (
		<AbsoluteFill>
			<Fonts />
			<Split left="rich" right="red">
				<Country k="ARG" x={120} y={240} w={720} h={760} flag="ar" stroke="#fff" sw={7} id="arg">
					<g transform="translate(470 520) scale(1.3) translate(-100 -100)"><Face12 mood="smug" noBlush /></g>
				</Country>
				<Country k="BRA" x={1080} y={300} w={760} h={680} flag="br" stroke="#fff" sw={7} id="bra">
					<g transform="translate(1470 620) scale(1.4) translate(-100 -100)"><Face12 mood="shock" noBlush /></g>
				</Country>
			</Split>
			<T t="$1.030M" x={470} y={40} size={150} color="#7CFF8A" />
			<T t="$1.020M" x={1450} y={40} size={150} color="#fff" />
		</AbsoluteFill>
	);
};

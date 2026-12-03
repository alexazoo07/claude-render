// thumbnails: ¿Cuánto cobra un futbolista en cada país?
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Fonts, LILITA} from '../fonts';
import {Atlas, Face12, FaceMood, Fill, INK} from '../v12/Atlas';
import {Country} from '../ban/ThumbVS';
import SEQJ from './seq.json';
const COL: Record<string, string> = {r: '#E2453C', y: '#F2C230', g: '#46B95E', o: '#F49A00'};
const CS: {k: string; st: string}[] = [];
for (const it of SEQJ as any[]) { if (it.t === 'c') CS.push(it); if (it.t === 'q') CS.push(it.a, it.b); }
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
	<g transform={`translate(${x} ${y})`}><circle r={r} fill="#FFD23F" stroke={INK} strokeWidth={r * 0.14} /><circle r={r * 0.7} fill="none" stroke="#C98F00" strokeWidth={r * 0.08} /><text y={r * 0.36} textAnchor="middle" fontSize={r * 1.1} fontFamily="Lilita" fill="#8A5A00" style={{fontFamily: LILITA}}>€</text></g>
);

const Bill: React.FC<{x: number; y: number; w: number; rot: number}> = ({x, y, w, rot}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${w / 120})`}>
		<rect x={-60} y={-30} width={120} height={60} rx={7} fill="#5DBB63" stroke={INK} strokeWidth={5} />
		<circle r={15} fill="#BFE8B4" stroke="#2E7D35" strokeWidth={3} />
		<text y={8} textAnchor="middle" fontSize={22} fill="#1F5E24" style={{fontFamily: LILITA}}>€</text>
	</g>
);
export const ThumbSal: React.FC<{v: number}> = ({v}) => {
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
					<Bill x={1760} y={300} w={180} rot={-20} /><Bill x={1160} y={880} w={150} rot={15} /><Coin x={1830} y={760} r={50} />
				</Split>
				<Ball k="EST" d={440} mood="sad" x={450} y={560} rot={-6} />
				<T t="POBRE" x={460} y={34} size={150} />
				<T t="RICO" x={1440} y={34} size={150} />
				<T t="670 €" x={460} y={850} size={180} color="#FF6B5E" />
				<T t={v === 1 ? '346.000 €' : '??? €'} x={1440} y={850} size={170} color="#7CFF8A" />
			</AbsoluteFill>
		);
	}
	if (v === 3) {
		const fills: Record<string, Fill> = {};
		for (const c of CS) fills[c.k] = {color: COL[c.st]};
		return (
			<AbsoluteFill>
				<Fonts />
				<Atlas cam={{x: 1915, y: 900, z: 0.53}} fills={fills} />
				<T t="¿CUÁNTO COBRA UN" x={960} y={30} size={120} />
				<T t="FUTBOLISTA?" x={960} y={165} size={150} color="#7CFF8A" />
				<Ball k="ENG" d={300} mood="cool" x={430} y={690} rot={-8} />
				<Ball k="EST" d={300} mood="sad" x={1490} y={690} rot={8} />
				<T t="346.000 €" x={430} y={860} size={110} color="#FFD23F" />
				<T t="670 €" x={1490} y={860} size={110} color="#FF6B5E" />
			</AbsoluteFill>
		);
	}
	if (v === 4) {
		return (
			<AbsoluteFill>
				<Fonts />
				<Split left="rich" right="gold">
					<Bill x={300} y={250} w={200} rot={-25} /><Bill x={1650} y={220} w={220} rot={20} /><Bill x={1500} y={900} w={180} rot={-10} /><Bill x={250} y={880} w={170} rot={12} />
					<Coin x={1780} y={620} r={70} /><Coin x={160} y={560} r={55} />
				</Split>
				<Ball k="PRT" d={470} mood="cool" x={960} y={470} rot={-4} />
				<div style={{position: 'absolute', left: 960, top: 640, transform: 'translateX(-50%) rotate(-4deg)', padding: '0 30px', borderRadius: 24, background: INK, color: '#FFD23F', fontFamily: LILITA, fontSize: 90, border: '7px solid #fff'}}>CR7</div>
				<T t="CRISTIANO GANA" x={960} y={20} size={130} />
				<T t="8,5 € POR SEGUNDO" x={960} y={810} size={160} color="#7CFF8A" />
			</AbsoluteFill>
		);
	}
	if (v === 6) {
		const fl: Record<string, Fill> = {};
		for (const c of CS) fl[c.k] = {color: COL[c.st]};
		delete fl.ARG;
		const zl = 2.04, zr = 2.6;
		const POLY = 'polygon(1010px 0, 905px 470px, 1010px 470px, 890px 1080px, 1920px 1080px, 1920px 0)';
		const Zap: React.FC<{d: string; w: number}> = ({d, w}) => (
			<g><path d={d} fill="none" stroke={INK} strokeWidth={w + 12} strokeLinejoin="miter" /><path d={d} fill="none" stroke="#FFE14D" strokeWidth={w} strokeLinejoin="miter" /></g>
		);
		const Arm: React.FC<{d: string; fx: number; fy: number}> = ({d, fx, fy}) => (
			<g>
				<path d={d} fill="none" stroke={INK} strokeWidth={50} strokeLinecap="round" />
				<path d={d} fill="none" stroke="#fff" strokeWidth={30} strokeLinecap="round" />
				<circle cx={fx} cy={fy} r={52} fill="#fff" stroke={INK} strokeWidth={10} />
				<path d={`M${fx - 30} ${fy - 14} H${fx + 30} M${fx - 30} ${fy + 8} H${fx + 30} M${fx - 30} ${fy + 28} H${fx + 22}`} stroke={INK} strokeWidth={7} strokeLinecap="round" />
			</g>
		);
		return (
			<AbsoluteFill>
				<Fonts />
				<AbsoluteFill><Atlas cam={{x: 1281.3 + 480 / zl, y: 1456 - 80 / zl, z: zl}} fills={fl} /></AbsoluteFill>
				<AbsoluteFill style={{clipPath: POLY}}>
					<Atlas cam={{x: 1896 - 490 / zr, y: 350 - 40 / zr, z: zr}} fills={{}} dark={0.35} />
					<AbsoluteFill style={{background: 'radial-gradient(ellipse at 72% 50%, rgba(120,70,200,0.55), rgba(48,20,96,0.85) 60%, rgba(18,6,40,0.95) 100%)'}} />
					<AbsoluteFill style={{filter: 'blur(40px)', opacity: 0.55}}>
						<svg width={1920} height={1080}>
							{[[1150, 140, 260, 110], [1620, 90, 320, 120], [1900, 330, 220, 140], [1080, 760, 260, 120], [1750, 980, 330, 120], [1400, 1040, 260, 90]].map(([x, y, rx, ry], i) => <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill={i % 2 ? '#9C7BE0' : '#2A1150'} />)}
						</svg>
					</AbsoluteFill>
				</AbsoluteFill>
				<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
					<Zap d="M1905 380 L1855 500 L1895 508 L1845 640" w={13} />
					<Zap d="M1000 640 L960 800 L1010 805 L955 990" w={12} />
					<Zap d="M1860 700 L1800 840 L1845 850 L1790 1000" w={11} />
					<Country k="ARG" x={120} y={240} w={720} h={760} flag="ar" stroke="#fff" sw={7} id="arg6">
						<g transform="translate(470 520) scale(1.35) translate(-100 -100)"><Face12 mood="panic" noBlush /></g>
					</Country>
					<Arm d="M1360 620 Q1150 600 1095 400" fx={1090} fy={360} />
					<Arm d="M1600 560 Q1790 520 1790 330" fx={1790} fy={290} />
					<Country k="ENG" x={1110} y={250} w={680} h={680} flag="gb-eng" stroke="#fff" sw={7} id="eng6">
						<g transform="translate(1410 610) scale(1.55) translate(-100 -100)"><Face12 mood="angry" noBlush /></g>
					</Country>
					<path d={EDGE} fill="none" stroke={INK} strokeWidth={34} />
					<path d={EDGE} fill="none" stroke="#fff" strokeWidth={18} />
				</svg>
				<div style={{position: 'absolute', left: 960, top: 26, transform: 'translateX(-50%)', fontFamily: LILITA, fontSize: 116, lineHeight: 1, color: '#fff', WebkitTextStroke: `9px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 9px 0 ${INK}`, whiteSpace: 'nowrap'}}>
					¿CUÁNTO COBRA UN <span style={{color: '#FFD23F'}}>FUTBOLISTA?</span>
				</div>
				<T t="9.400 €" x={430} y={900} size={120} color="#FF6B5E" />
				<T t="346.000 €" x={1470} y={900} size={120} color="#7CFF8A" />
			</AbsoluteFill>
		);
	}
	const fills: Record<string, Fill> = {};
	for (const c of CS) fills[c.k] = {color: COL[c.st]};
	delete fills.ARG;
	const zl = 2.04, zr = 2.6;
	const POLY = 'polygon(1010px 0, 905px 470px, 1010px 470px, 890px 1080px, 1920px 1080px, 1920px 0)';
	return (
		<AbsoluteFill>
			<Fonts />
			<AbsoluteFill><Atlas cam={{x: 1281.3 + 480 / zl, y: 1456 - 80 / zl, z: zl}} fills={fills} /></AbsoluteFill>
			<AbsoluteFill style={{clipPath: POLY}}><Atlas cam={{x: 1896 - 490 / zr, y: 350 - 40 / zr, z: zr}} fills={fills} /></AbsoluteFill>
			<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
				<Country k="ARG" x={120} y={240} w={720} h={760} flag="ar" stroke="#fff" sw={7} id="arg">
					<g transform="translate(470 520) scale(1.3) translate(-100 -100)"><Face12 mood="shock" noBlush /></g>
				</Country>
				<Country k="ENG" x={1130} y={260} w={640} h={640} flag="gb-eng" stroke="#fff" sw={7} id="eng5">
					<g transform="translate(1400 600) scale(1.4) translate(-100 -100)"><Face12 mood="smug" noBlush /></g>
				</Country>
				<path d={EDGE} fill="none" stroke={INK} strokeWidth={34} />
				<path d={EDGE} fill="none" stroke="#fff" strokeWidth={18} />
			</svg>
			<T t="9.400 €" x={470} y={40} size={150} color="#FF6B5E" />
			<T t="346.000 €" x={1450} y={40} size={150} color="#7CFF8A" />
			<T t="AL MES" x={1450} y={920} size={110} color="#fff" />
		</AbsoluteFill>
	);
};

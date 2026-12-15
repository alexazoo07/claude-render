import React, {useMemo} from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame} from 'remotion';
import {WORLD as W0} from '../v5/WorldLayer5';
import {Fonts} from '../fonts';
import {FlagPreload} from '../v2/Preload';
import iso from '../iso3flag.json';
import {INK, F1, F2, clamp, easeOut, popT, FontsF, FaceN, Mood} from '../nom/VideoNom2';

// motor generico de los videos largos nuevos (cruz / lang / elim / chef)
// todo viene resuelto a frames desde tools/gen (timeline json)
const YEL = '#FFD23F';
const SW = 1920, SH = 1080;
type WG = {d: string; c: [number, number]; b: [[number, number], [number, number]]};
const W: Record<string, WG> = {...(W0 as any)};
const UK = ['ENG', 'SCT', 'WLS', 'NIR'];
W.GBR = {d: UK.map((k) => W[k].d).join(' '), c: [1858, 383], b: [[Math.min(...UK.map((k) => W[k].b[0][0])), Math.min(...UK.map((k) => W[k].b[0][1]))], [Math.max(...UK.map((k) => W[k].b[1][0])), Math.max(...UK.map((k) => W[k].b[1][1]))]]};
const FLAG: Record<string, string> = {...(iso as any), GBR: 'gb'};
const KEYS = Object.keys(W0);
const flagOf = (k: string) => FLAG[k];

export type Ev = {type: string; f0: number; f1: number; [k: string]: any};
export type TL = {key: string; lang: string; total: number; lines: Record<string, {st: number; en: number; who: string; text: string; mood?: string}>; ev: Ev[]; secs: [number, number, string][]};

// ---------- emoji -> twemoji ----------
export const STK = (w: number) => `drop-shadow(${w}px 0 0 #fff) drop-shadow(-${w}px 0 0 #fff) drop-shadow(0 ${w}px 0 #fff) drop-shadow(0 -${w}px 0 #fff) drop-shadow(${w * 0.7}px 0 0 #0b1328) drop-shadow(-${w * 0.7}px 0 0 #0b1328) drop-shadow(0 ${w * 0.7}px 0 #0b1328) drop-shadow(0 -${w * 0.7}px 0 #0b1328) drop-shadow(0 ${w * 1.6}px 0 rgba(0,0,0,0.35))`;
const EMO = /(\p{Extended_Pictographic}(?:️)?(?:‍\p{Extended_Pictographic}️?)*)/u;
const cp = (s: string) => Array.from(s).map((c) => c.codePointAt(0)!.toString(16)).filter((h) => h !== 'fe0f').join('-');
export const Tx: React.FC<{t: string; s?: number}> = ({t, s = 1}) => (
	<>{String(t).split(EMO).map((p, i) => (i % 2 ? <img key={i} src={staticFile(`emoji/${cp(p)}.svg`)} style={{height: `${0.95 * s}em`, verticalAlign: '-0.12em', margin: '0 0.12em', filter: STK(3)}} /> : <React.Fragment key={i}>{p}</React.Fragment>))}</>
);
const Emo: React.FC<{e: string; s: number; style?: React.CSSProperties}> = ({e, s, style}) => <img src={staticFile(`emoji/${e}.svg`)} style={{width: s, height: s, filter: STK(Math.max(1.5, s / 26)), ...style}} />;

// ---------- camara ----------
type C = {x: number; y: number; z: number};
const ease = (p: number) => 0.5 - 0.5 * Math.cos(Math.PI * p);
const camAt = (keys: {t: number; c: C; d: number}[], f: number): C => {
	let c = {...keys[0].c};
	for (let i = 1; i < keys.length; i++) {
		const k = keys[i];
		if (f < k.t) break;
		const p = ease(Math.min(1, (f - k.t) / Math.max(1, k.d)));
		c = {x: c.x + (k.c.x - c.x) * p, y: c.y + (k.c.y - c.y) * p, z: Math.exp(Math.log(c.z) + (Math.log(k.c.z) - Math.log(c.z)) * p)};
	}
	c.z *= 1 + 0.018 * Math.sin(f / 420) ; c.x += 6 * Math.sin(f / 510) / c.z; c.y += 4 * Math.cos(f / 610) / c.z;
	return c;
};
const toS = (c: C, x: number, y: number): [number, number] => [960 + (x - c.x) * c.z, 540 + (y - c.y) * c.z];
const faceR = (k: string, c: C, mul = 1) => { const b = W[k]?.b; if (!b) return 50; return clamp(Math.min(b[1][0] - b[0][0], b[1][1] - b[0][1]) * c.z * 0.3 * mul, 44, 115); };

// ---------- indice del timeline ----------
const index = (tl: TL) => {
	const by: Record<string, Ev[]> = {};
	for (const e of tl.ev) (by[e.type] = by[e.type] || []).push(e);
	const camK = [{t: 0, c: {x: 1915, y: 900, z: 0.5}, d: 1}, ...(by.cam || []).map((e) => ({t: e.f0, c: {x: e.x, y: e.y, z: e.z}, d: Math.max(110, e.d ?? 110)}))].sort((a, b) => a.t - b.t);
	const resets = [...(by.reset || []), ...(by.revive || [])].map((e) => e.f0).sort((a, b) => a - b);
	// pintura por pais
	const paint: Record<string, [number, string][]> = {};
	for (const e of by.paint || []) {
		const ks: string[] = Array.isArray(e.iso) ? e.iso : [e.iso];
		ks.forEach((k, i) => { const col = Array.isArray(e.c) ? e.c[i] : e.c; (paint[k] = paint[k] || []).push([e.f0 + i * (e.stg || 0), col]); });
	}
	Object.values(paint).forEach((a) => a.sort((x, y) => x[0] - y[0]));
	const elim: Record<string, number[]> = {};
	for (const e of by.elim || []) (e.iso as string[]).forEach((k, i) => (elim[k] = elim[k] || []).push(e.f0 + i * (e.stg || 0)));
	const flags: Record<string, number> = {};
	for (const e of by.flags || []) (e.iso as string[]).forEach((k, i) => { const t = e.f0 + i * (e.stg || 0); flags[k] = Math.min(flags[k] ?? 1e9, t); });
	const allFlags = (by.flagsall || [])[0]?.f0 ?? 1e9;
	const allList: string[] | undefined = (by.flagsall || [])[0]?.iso;
	const lines = Object.entries(tl.lines).map(([id, l]) => ({id, ...l})).sort((a, b) => a.st - b.st);
	return {by, camK, resets, paint, elim, flags, allFlags, allList, lines};
};
const lastReset = (rs: number[], f: number) => { let r = -1; for (const x of rs) if (x <= f) r = x; return r; };
const active = (arr: Ev[] | undefined, f: number, pre = 0, post = 0) => (arr || []).filter((e) => f >= e.f0 - pre && f < e.f1 + post);
const latest = (arr: Ev[] | undefined, f: number, post = 0) => { const a = active(arr, f, 0, post); return a.length ? a[a.length - 1] : undefined; };
const fadeIO = (f: number, a: number, b: number, d = 14) => clamp(Math.min((f - a) / d, (b - f) / d));

// ---------- mapa ----------
const MapG: React.FC<{cam: C; f: number; ix: ReturnType<typeof index>; lifts: Ev[]; children?: React.ReactNode}> = ({cam, f, ix, lifts, children}) => {
	const {x, y, z} = cam;
	const lw = Math.max(0.3, 1.1 / z);
	const rs = lastReset(ix.resets, f);
	const cols: [string, string, number][] = [];
	for (const [k, arr] of Object.entries(ix.paint)) {
		let cur: [number, string] | undefined;
		for (const p of arr) if (p[0] <= f && p[0] > rs) cur = p;
		if (cur && W[k]) cols.push([k, cur[1], clamp((f - cur[0]) / 15)]);
	}
	const dead: [string, number][] = [];
	for (const [k, arr] of Object.entries(ix.elim)) { const t = arr.filter((q) => q <= f && q > rs).pop(); if (t !== undefined && W[k]) dead.push([k, t]); }
	const deadSet = new Set(dead.map((d) => d[0]));
	const fl: [string, number][] = [];
	if (f >= ix.allFlags) (ix.allList || KEYS).forEach((k) => { if (FLAG[k] && !UK.includes(k) && W[k]) fl.push([k, clamp((f - ix.allFlags) / 20)]); });
	for (const [k, t] of Object.entries(ix.flags)) if (f >= t && f < ix.allFlags && t > rs) fl.push([k, clamp((f - t) / 15)]);
	const clipK = new Set<string>([...fl.map((q) => q[0]), ...lifts.map((l) => l.iso)]);
	return (
		<svg width={SW} height={SH} style={{position: 'absolute', inset: 0}}>
			<defs>
				<radialGradient id="sea" cx="50%" cy="45%" r="75%"><stop offset="0" stopColor="#2a8fd0" /><stop offset="0.6" stopColor="#1a6aa8" /><stop offset="1" stopColor="#0d3f73" /></radialGradient>
				<pattern id="wv" width={168} height={42} patternUnits="userSpaceOnUse" patternTransform={`translate(${(f * 0.15) % 168} 0)`}><image href={staticFile('tex/waves.png')} width={168} height={42} /></pattern>
				<clipPath id="land">{KEYS.map((k) => <path key={k} d={W[k].d} />)}</clipPath>
				<filter id="lsh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx={0} dy={6 / z} stdDeviation={9 / z} floodColor="#000" floodOpacity={0.45} /></filter>
				{[...clipK].map((k) => W[k] && <clipPath key={k} id={`c_${k}`}><path d={W[k].d} /></clipPath>)}
			</defs>
			<rect width={SW} height={SH} fill="url(#sea)" />
			<g transform={`translate(${SW / 2 - x * z} ${SH / 2 - y * z}) scale(${z})`}>
				<rect x={-200} y={-100} width={4300} height={2000} fill="url(#wv)" opacity={0.09} />
				<g stroke="#fff" strokeOpacity={0.07} strokeWidth={1.2 / z}>
					{Array.from({length: 20}, (_, i) => <line key={'x' + i} x1={i * 228} y1={-50} x2={i * 228} y2={1900} />)}
					{Array.from({length: 10}, (_, i) => <line key={'y' + i} x1={-50} y1={i * 223} x2={4300} y2={i * 223} />)}
				</g>
				<g transform={`translate(${2 / z} ${4 / z})`} fill="rgba(0,20,50,0.35)">{KEYS.map((k) => <path key={k} d={W[k].d} />)}</g>
				<g fill="#E9EDF2">{KEYS.map((k) => <path key={k} d={W[k].d} />)}</g>
				{fl.map(([k, a]) => !deadSet.has(k) && W[k] && flagOf(k) && (
					<image key={'f' + k} href={staticFile(`flags/${flagOf(k)}.svg`)} x={W[k].b[0][0]} y={W[k].b[0][1]} width={W[k].b[1][0] - W[k].b[0][0]} height={W[k].b[1][1] - W[k].b[0][1]} preserveAspectRatio="none" clipPath={`url(#c_${k})`} opacity={a} />
				))}
				{cols.map(([k, c, a]) => <path key={'p' + k} d={W[k].d} fill={c} opacity={0.92 * a} />)}
				{dead.map(([k, t]) => <path key={'d' + k} d={W[k].d} fill="#39404d" opacity={clamp((f - t) / 10)} />)}
				<image href={staticFile('tex/relief.jpg')} x={0} y={20} width={3830} height={1720} preserveAspectRatio="none" clipPath="url(#land)" style={{mixBlendMode: 'multiply'}} opacity={0.42} />
				<g fill="none" stroke="rgba(40,55,80,0.55)" strokeWidth={lw} strokeLinejoin="round">{KEYS.map((k) => <path key={k} d={W[k].d} />)}</g>
				{dead.map(([k, t]) => {
					const u = f - t; if (u > 50 || u < 0) return null; const [cx, cy] = W[k].c; const s = (8 + 22 * easeOut(u / 10)) / z * 1.4;
					return <g key={'x' + k} opacity={1 - clamp((u - 30) / 20)} stroke="#ff3b3b" strokeWidth={6 / z} strokeLinecap="round"><line x1={cx - s} y1={cy - s} x2={cx + s} y2={cy + s} /><line x1={cx + s} y1={cy - s} x2={cx - s} y2={cy + s} /></g>;
				})}
				{(ix.by.merge || []).filter((e) => f >= e.f0 && f < e.f1 + 14 && e.f0 > rs).map((e, j) => {
					const a = clamp((f - e.f0) / 20) * clamp((e.f1 + 14 - f) / 14); const pl = 0.6 + 0.4 * Math.sin((f - e.f0) / 9);
					return <g key={'mg' + j} fill="none" strokeLinejoin="round" opacity={a}>
						{(e.iso as string[]).filter((k) => W[k]).map((k) => <path key={k} d={W[k].d} stroke="#fff" strokeWidth={(2.2 + 1.6 * pl) / z} />)}
					</g>;
				})}
				{lifts.map((l) => {
					const g = W[l.iso]; if (!g) return null;
					const p = clamp((f - l.f0) / 18) * clamp((l.f1 - f) / 14);
					if (p <= 0) return null;
					const sc = 1 + 0.18 * (1 - easeOut(clamp((f - l.f0) / 18)));
					const [cx, cy] = g.c;
					const pc = cols.find((q) => q[0] === l.iso);
					return (
						<g key={'l' + l.iso + l.f0} transform={`translate(${cx} ${cy}) scale(${sc}) translate(${-cx} ${-cy})`} opacity={clamp(p * 2)}>
							<path d={g.d} fill={deadSet.has(l.iso) ? '#39404d' : '#fff'} filter="url(#lsh)" />
							{!deadSet.has(l.iso) && <image href={staticFile(`flags/${flagOf(l.iso)}.svg`)} x={g.b[0][0]} y={g.b[0][1]} width={g.b[1][0] - g.b[0][0]} height={g.b[1][1] - g.b[0][1]} preserveAspectRatio="none" clipPath={`url(#c_${l.iso})`} />}
							{pc && <path d={g.d} fill={pc[1]} opacity={0.35 * pc[2]} />}
							<image href={staticFile('tex/relief.jpg')} x={0} y={20} width={3830} height={1720} preserveAspectRatio="none" clipPath={`url(#c_${l.iso})`} style={{mixBlendMode: 'multiply'}} opacity={0.5} />
							<path d={g.d} fill="none" stroke="#fff" strokeWidth={3.2 / z} strokeLinejoin="round" />
						</g>
					);
				})}
				{children}
			</g>
		</svg>
	);
};

// ---------- piezas de interfaz ----------
const Pill: React.FC<{x: number; y: number; s: number; bg?: string; fg?: string; t: string; fs?: number}> = ({x, y, s, bg = INK, fg = '#fff', t, fs = 26}) => s <= 0 ? null : (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, background: bg, color: fg, fontFamily: F1, fontSize: fs, padding: '4px 14px', borderRadius: 18, whiteSpace: 'nowrap', border: `3px solid ${INK}`, boxShadow: '0 5px 0 rgba(0,0,0,0.3)'}}><Tx t={t} /></div>
);
const txtOn = (c: string) => { const h = c.replace('#', ''); const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16); return r * 0.299 + g * 0.587 + b * 0.114 > 150 ? INK : '#fff'; };
const Big: React.FC<{f: number; a: number; b: number; l1: string; l2?: string}> = ({f, a, b, l1, l2}) => {
	if (f < a || f > b + 15) return null;
	const u = popT(f, a, 22) * (1 - clamp((f - b) / 15));
	const sh = f - a < 18 ? Math.sin((f - a) * 1.6) * 10 * (1 - (f - a) / 18) : 0;
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 270, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `translateX(${sh}px) scale(${clamp(u, 0, 1.25)}) rotate(-3deg)`, opacity: clamp(u * 3)}}>
			<div style={{fontFamily: F1, fontSize: 140, lineHeight: 1, color: YEL, WebkitTextStroke: '10px #0b1328', paintOrder: 'stroke fill', textShadow: '0 12px 0 rgba(0,0,0,0.45)', whiteSpace: 'nowrap'}}><Tx t={l1} /></div>
			{l2 && <div style={{marginTop: 8, fontFamily: F1, fontSize: 48, color: '#fff', background: '#ee4646', border: '5px solid #0b1328', borderRadius: 18, padding: '2px 26px', boxShadow: '0 8px 0 rgba(0,0,0,0.35)', whiteSpace: 'nowrap'}}><Tx t={l2} /></div>}
		</div>
	);
};
const Box: React.FC<{p: number; top: number; l1: string; l2?: string; big?: boolean}> = ({p, top, l1, l2, big}) => p <= 0 ? null : (
	<div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center', transform: `scale(${clamp(p, 0, 1.2)})`, transformOrigin: '50% 0'}}>
		<div style={{background: INK, border: '5px solid #fff', borderRadius: 30, padding: '14px 40px', boxShadow: '0 10px 0 rgba(0,0,0,0.3)', textAlign: 'center', maxWidth: 1500}}>
			<div style={{fontFamily: F1, fontSize: big ? 70 : 58, color: big ? YEL : '#fff', lineHeight: 1.05}}><Tx t={l1} /></div>
			{l2 && <div style={{fontFamily: big ? F2 : F1, fontWeight: 700, fontSize: big ? 36 : 66, color: big ? '#fff' : YEL, lineHeight: 1.1, marginTop: big ? 6 : 0}}><Tx t={l2} /></div>}
		</div>
	</div>
);
const FlagC: React.FC<{k: string; s: number; ring?: string}> = ({k, s, ring = '#fff'}) => (
	<div style={{width: s, height: s, borderRadius: '50%', overflow: 'hidden', border: `${Math.max(3, s * 0.06)}px solid ${ring}`, boxShadow: '0 6px 0 rgba(0,0,0,0.3)', flexShrink: 0, background: '#fff'}}>
		<img src={staticFile(`flags/${flagOf(k)}.svg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
	</div>
);

const Bubble: React.FC<{f: number; a: number; b: number; text: string; x: number; y: number; r: number}> = ({f, a, b, text, x, y, r}) => {
	if (f < a - 3 || f > b + 14) return null;
	const words = text.split(' ');
	const shown = Math.ceil(words.length * clamp((f - a) / ((b - a) * 0.85) + 0.05));
	const u = popT(f, a - 3, 18) * (1 - clamp((f - b) / 12));
	const bw = 540;
	const right = x + r + 40 + bw < 1880;
	const bx = right ? x + r + 26 : x - r - 26 - bw;
	const by = clamp(y - r - 150, 120, 640);
	return (
		<div style={{position: 'absolute', left: clamp(bx, 20, 1880 - bw), top: by, width: bw, transform: `scale(${clamp(u)})`, transformOrigin: right ? 'left bottom' : 'right bottom'}}>
			<div style={{background: '#fff', border: `5px solid ${INK}`, borderRadius: 28, padding: '16px 22px', boxShadow: '0 8px 0 rgba(0,0,0,0.3)', fontFamily: F2, fontWeight: 700, fontSize: 34, lineHeight: 1.18, color: INK}}>
				<span>{words.slice(0, shown).join(' ')}</span><span style={{opacity: 0}}> {words.slice(shown).join(' ')}</span>
			</div>
			<svg width={60} height={40} style={{position: 'absolute', bottom: -34, [right ? 'left' : 'right']: 30} as React.CSSProperties}><path d={right ? 'M0 0 L18 36 L40 0 Z' : 'M20 0 L42 36 L60 0 Z'} fill="#fff" stroke={INK} strokeWidth={5} /></svg>
		</div>
	);
};

const Card: React.FC<{f: number; e: Ev}> = ({f, e}) => {
	const u = easeOut(clamp((f - e.f0) / 15)) * clamp((e.f1 - f) / 12);
	if (u <= 0) return null;
	return (
		<div style={{position: 'absolute', left: 26, bottom: 30 - (1 - u) * 80, opacity: u, maxWidth: 1250, background: INK, border: `5px solid ${e.color || YEL}`, borderRadius: 24, padding: '12px 18px', display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 10px 0 rgba(0,0,0,0.3)'}}>
			{e.flagless ? <div style={{width: 80, height: 58, borderRadius: 10, background: e.color, border: '3px solid #fff'}} /> : <img src={staticFile(`flags/${flagOf(e.iso)}.svg`)} style={{width: 88, height: 63, objectFit: 'cover', borderRadius: 6, border: '3px solid #fff'}} />}
			<div style={{minWidth: 0, marginRight: 8}}>
				<div style={{fontFamily: F1, fontSize: 38, color: '#fff', whiteSpace: 'nowrap'}}>{String(e.title).toUpperCase()}</div>
				{e.sub && <div style={{fontFamily: F2, fontWeight: 600, fontSize: 23, color: '#c7d2ea', marginTop: 2, whiteSpace: 'nowrap'}}><Tx t={e.sub} /></div>}
			</div>
			{(e.chips || []).map((c: any, i: number) => {
				const p = popT(f, e.f0 + 8 + i * 6, 16);
				return (
					<div key={i} style={{display: 'flex', alignItems: 'center', gap: 8, background: i === 0 ? YEL : '#243556', borderRadius: 14, padding: '6px 14px', transform: `scale(${p})`, border: `3px solid ${i === 0 ? '#c79a00' : '#3d5280'}`}}>
						<Emo e={c.e} s={40} />
						<div style={{fontFamily: F1, fontSize: 34, color: i === 0 ? INK : '#fff', whiteSpace: 'nowrap'}}>{c.t}</div>
					</div>
				);
			})}
		</div>
	);
};

// panel VS (cocina)
const VS: React.FC<{f: number; e: Ev; ss?: number; sw?: number}> = ({f, e, ss, sw}) => {
	const u = easeOut(clamp((f - e.f0) / 16)) * clamp((e.f1 - f) / 12);
	if (u <= 0) return null;
	const showS = ss !== undefined && f >= ss;
	const won = sw !== undefined && f >= sw;
	const side = (k: string, n: string, d: any, s: number, left: boolean) => {
		const isW = won && e.win === k, isL = won && e.win !== k;
		return (
			<div style={{width: 620, display: 'flex', flexDirection: left ? 'row' : 'row-reverse', alignItems: 'center', gap: 18, opacity: isL ? 0.55 : 1, filter: isL ? 'grayscale(0.7)' : 'none', transform: `scale(${isW ? 1 + 0.06 * popT(f, sw!, 16) : 1})`}}>
				<FlagC k={k} s={120} ring={isW ? YEL : '#fff'} />
				<div style={{display: 'flex', flexDirection: 'column', alignItems: left ? 'flex-start' : 'flex-end', gap: 6}}>
					<div style={{fontFamily: F1, fontSize: n.length > 10 ? 30 : 40, color: '#fff', whiteSpace: 'nowrap'}}>{n.toUpperCase()}</div>
					<div style={{display: 'flex', alignItems: 'center', gap: 8, background: '#243556', borderRadius: 14, padding: '4px 12px', border: '3px solid #3d5280'}}>
						<Emo e={d.e} s={40} /><span style={{fontFamily: F2, fontWeight: 700, fontSize: 26, color: '#fff', whiteSpace: 'nowrap'}}>{d.n}</span>
					</div>
				</div>
				<div style={{marginLeft: left ? 'auto' : 0, marginRight: left ? 0 : 'auto', fontFamily: F1, fontSize: 64, color: isW ? INK : '#fff', background: isW ? YEL : '#0b1328', borderRadius: 18, padding: '2px 14px', minWidth: 130, textAlign: 'center', flexShrink: 0, transform: `scale(${showS ? popT(f, ss!, 18) : 1})`, border: '3px solid #fff'}}>
					{showS ? s.toFixed(2).replace('.', ',') : '?'}
				</div>
			</div>
		);
	};
	return (
		<div style={{position: 'absolute', left: 960, bottom: 34 - (1 - u) * 260, transform: 'translateX(-50%)', opacity: u, display: 'flex', alignItems: 'center', gap: 22, background: 'rgba(20,33,61,0.95)', border: '5px solid #fff', borderRadius: 30, padding: '18px 26px', boxShadow: '0 10px 0 rgba(0,0,0,0.35)'}}>
			{side(e.a, e.an, e.da, e.sa, true)}
			<div style={{fontFamily: F1, fontSize: 60, color: YEL, WebkitTextStroke: '6px #0b1328', paintOrder: 'stroke fill', margin: '0 6px'}}>VS</div>
			{side(e.b, e.bn, e.db, e.sb, false)}
			{won && <div style={{position: 'absolute', top: -46, [e.win === e.a ? 'left' : 'right']: 120, transform: `rotate(-6deg) scale(${popT(f, sw!, 16)})`, background: '#2fbf63', color: '#fff', fontFamily: F1, fontSize: 40, padding: '2px 22px', borderRadius: 14, border: '4px solid #0b1328'} as React.CSSProperties}>¡PASA!</div>}
		</div>
	);
};

// cuadro del torneo
const Bracket: React.FC<{f: number; e: Ev}> = ({f, e}) => {
	const u = easeOut(clamp((f - e.f0) / 18)) * clamp((e.f1 - f) / 14);
	if (u <= 0) return null;
	const R: [string, string, string | null][][] = e.rounds;
	const fs = 46, fh = 33;
	const cols = [70, 250, 420, 580, 740];
	const node: React.ReactNode[] = [];
	const ys = (round: number, i: number, n: number) => { const half = n / 2; const j = i % half; const top = 120, span = 820; return top + (j + 0.5) * (span / half); };
	R.forEach((rd, ri) => {
		const n = rd.length;
		rd.forEach(([a, b, w], i) => {
			const right = ri < 4 && i >= n / 2;
			const x = ri === 4 ? 960 - fs - 10 : right ? 1920 - cols[ri] - fs : cols[ri];
			const y = ri === 4 ? 540 : ys(ri, i, n);
			const d = ri === 4 ? 1 : 1;
			const p = popT(f, e.f0 + 6 + ri * 10 + (i % 8) * 2, 14);
			[a, b].forEach((k, s) => {
				const yy = y + (s ? 4 : -fh - 4);
				const lost = w && w !== k;
				node.push(<div key={`${ri}-${i}-${s}`} style={{position: 'absolute', left: ri === 4 ? x + s * (fs + 20) : x, top: ri === 4 ? y - fh / 2 : yy, width: fs, height: fh, transform: `scale(${p})`, opacity: lost ? 0.35 : 1, filter: lost ? 'grayscale(1)' : 'none'}}>
					<img src={staticFile(`flags/${flagOf(k)}.svg`)} style={{width: '100%', height: '100%', objectFit: 'cover', borderRadius: 5, border: `3px solid ${w === k ? YEL : '#fff'}`}} />
				</div>);
			});
		});
	});
	return (
		<div style={{position: 'absolute', inset: 0, opacity: u, background: 'rgba(8,18,40,0.82)'}}>
			<div style={{position: 'absolute', top: 30, left: 0, right: 0, textAlign: 'center', fontFamily: F1, fontSize: 56, color: YEL, WebkitTextStroke: '6px #0b1328', paintOrder: 'stroke fill'}}>{e.title || 'EL CUADRO'}</div>
			<div style={{position: 'absolute', left: 960, top: 600, transform: 'translateX(-50%)'}}><Emo e="1f3c6" s={120} /></div>
			{node}
		</div>
	);
};

const Board: React.FC<{f: number; e: Ev}> = ({f, e}) => {
	const u = easeOut(clamp((f - e.f0) / 16)) * clamp((e.f1 - f) / 12);
	if (u <= 0) return null;
	const mx = Math.max(...e.rows.map((r: any) => r.v));
	return (
		<div style={{position: 'absolute', right: 30 - (1 - u) * 700, top: 150, width: 640, background: 'rgba(20,33,61,0.95)', border: '5px solid #fff', borderRadius: 26, padding: '16px 20px', boxShadow: '0 10px 0 rgba(0,0,0,0.3)'}}>
			<div style={{fontFamily: F1, fontSize: 38, color: YEL, marginBottom: 10}}>{e.title}</div>
			{e.rows.map((r: any, i: number) => {
				const p = easeOut(clamp((f - e.f0 - 10 - i * 7) / 22));
				return (
					<div key={i} style={{display: 'flex', alignItems: 'center', gap: 12, height: 56, marginBottom: 6}}>
						{r.iso ? <img src={staticFile(`flags/${flagOf(r.iso)}.svg`)} style={{width: 58, height: 41, objectFit: 'cover', borderRadius: 5, border: '2px solid #fff'}} /> : <div style={{width: 18, height: 41, borderRadius: 5, background: r.c}} />}
						{r.lbl && <div style={{width: 230, fontFamily: F1, fontSize: 25, color: '#fff', whiteSpace: 'nowrap'}}>{r.lbl}</div>}
						<div style={{flex: 1, height: 34, background: '#2a3a5e', borderRadius: 10, overflow: 'hidden'}}><div style={{width: `${(r.v / mx) * 100 * p}%`, height: '100%', background: r.c, borderRadius: 10}} /></div>
						<div style={{width: 150, textAlign: 'right', fontFamily: F1, fontSize: 28, color: '#fff', whiteSpace: 'nowrap', opacity: p}}>{r.t}</div>
					</div>
				);
			})}
		</div>
	);
};

const Confetti: React.FC<{f: number; a: number}> = ({f, a}) => {
	const u = f - a; if (u < 0) return null;
	const cs = ['#ffd23f', '#ee4646', '#2fbf63', '#3d7bff', '#ff8c2e', '#9b5de5', '#fff'];
	return <>{Array.from({length: 90}, (_, i) => {
		const r1 = Math.sin(i * 91.7) * 0.5 + 0.5, r2 = Math.sin(i * 37.3) * 0.5 + 0.5;
		const t = (u + r2 * 400) % 400;
		const x = r1 * 1920 + Math.sin(t / 20 + i) * 40, y = -40 + t * 3.2;
		return <div key={i} style={{position: 'absolute', left: x, top: y, width: 14, height: 22, background: cs[i % cs.length], transform: `rotate(${t * 6 + i * 40}deg)`, borderRadius: 3, opacity: clamp(u / 20)}} />;
	})}</>;
};

// ---------- composicion ----------
export const VideoGen: React.FC<{tl: TL; thumb?: boolean}> = ({tl, thumb}) => {
	const f = useCurrentFrame();
	const ix = useMemo(() => index(tl), [tl]);
	const by0 = ix.by;
	const HIDE = ['big', 'end', 'title', 'board', 'vs', 'bracket', 'duel', 'vsmini', 'rules', 'icons', 'tags', 'counter', 'cta', 'pin', 'q', 'skip', 'podium', 'confetti', 'flash', 'dish'];
	const by: typeof by0 = thumb ? Object.fromEntries(Object.entries(by0).filter(([k]) => !HIDE.includes(k))) : by0;
	const cam = camAt(ix.camK, f);
	const lifts = active(by.lift, f, 0, 14);
	// caras: los que hablan + los levantados
	const curLine = ix.lines.find((l) => f >= l.st - 6 && f < l.en + 10 && l.who !== 'N');
	type FS = {k: string; mood: Mood; open: number; p: number};
	const faces: FS[] = [];
	const talk = (k: string) => { const l = ix.lines.find((q) => q.who === k && f >= q.st && f < q.en); return l ? 0.45 + 0.45 * Math.sin(f / 2.4) : 0; };
	for (const e of active(by.spk, f)) if (!faces.find((q) => q.k === e.iso)) faces.push({k: e.iso, mood: e.mood as Mood, open: talk(e.iso), p: popT(f, e.f0, 18) * clamp((e.f1 - f) / 12)});
	for (const l of lifts) if (!faces.find((q) => q.k === l.iso) && W[l.iso]) faces.push({k: l.iso, mood: 'curious', open: 0, p: popT(f, l.f0 + 8, 20) * clamp((l.f1 - f) / 12)});
	const rs0 = lastReset(ix.resets, f);
	for (const e of active(by.merge, f, 0, 12).filter((e) => e.f0 > rs0)) {
		const ks = (e.iso as string[]).filter((k) => W[k] && !faces.find((q) => q.k === k)).map((k) => { const b = W[k].b; return {k, r: Math.min(b[1][0] - b[0][0], b[1][1] - b[0][1]) * cam.z * 0.3}; }).filter((o) => o.r >= 24).sort((a, b) => b.r - a.r).slice(0, 9);
		const MO: Mood[] = ['happy', 'love', 'curious', 'happy', 'shock'];
		ks.forEach((o, i) => faces.push({k: o.k, mood: MO[(i + o.k.charCodeAt(0)) % MO.length], open: 0, p: popT(f, e.f0 + 20 + i * 7, 18) * clamp((e.f1 - f) / 12) * 0.85}));
	}
	const scr = faces.map((q) => { const [x, y] = toS(cam, W[q.k]?.c[0] ?? 0, W[q.k]?.c[1] ?? 0); return {...q, x, y, r: faceR(q.k, cam) * q.p}; });
	const offS = (q?: {x: number; y: number}) => !q || q.x < 60 || q.x > 1860 || q.y < 110 || q.y > 1000;
	const card = latest(by.card, f, 12);
	const vs = latest(by.vs, f, 12);
	const vss = vs ? (by.vss || []).find((e) => e.id === vs.id)?.f0 : undefined;
	const vsw = vs ? (by.vsw || []).find((e) => e.id === vs.id)?.f0 : undefined;
	const region = latest(by.region, f);
	const legend = latest(by.legend, f);
	const counter = latest(by.counter, f);
	const prevCounter = counter ? (by.counter || []).filter((e) => e.f0 < counter.f0).pop() : undefined;
	const flash = (by.flash || []).reduce((m, e) => Math.max(m, 1 - Math.abs(f - e.f0) / 9), 0);
	const allF = Object.values(FLAG);
	return (
		<AbsoluteFill style={{background: '#0d3f73', overflow: 'hidden'}}>
			<Fonts /><FontsF />
			<FlagPreload flags={allF} />
			<MapG cam={cam} f={f} ix={ix} lifts={lifts}>
				{active(by.route, f, 0, 14).map((e, i) => {
					const p = easeOut(clamp((f - e.f0) / 70)); const o = clamp((e.f1 + 14 - f) / 14) * clamp((f - e.f0) / 8);
					const [ax, ay] = e.a, [bx, by2] = e.b; const x = ax + (bx - ax) * p, y = ay + (by2 - ay) * p; const z = cam.z;
					return <g key={i} opacity={o}>
						<line x1={ax} y1={ay} x2={x} y2={y} stroke="#0b1328" strokeWidth={7 / z} strokeLinecap="round" />
						<line x1={ax} y1={ay} x2={x} y2={y} stroke="#fff" strokeWidth={3.5 / z} strokeDasharray={`${10 / z} ${7 / z}`} strokeLinecap="round" />
						<circle cx={ax} cy={ay} r={7 / z} fill="#ee4646" stroke="#fff" strokeWidth={2.5 / z} /><circle cx={x} cy={y} r={7 / z} fill="#2fbf63" stroke="#fff" strokeWidth={2.5 / z} />
						<image href={staticFile('emoji/1f6b6.svg')} x={x - 22 / z} y={y - 50 / z} width={44 / z} height={44 / z} />
					</g>;
				})}
				{active(by.pin, f, 0, 14).map((e, i) => { const z = cam.z; const p = popT(f, e.f0, 16) * clamp((e.f1 + 14 - f) / 14); return <g key={i} transform={`translate(${e.at[0]} ${e.at[1]}) scale(${p / z})`}><path d="M0 0 C-14 -20 -22 -30 -22 -42 A22 22 0 1 1 22 -42 C22 -30 14 -20 0 0Z" fill="#ee4646" stroke="#fff" strokeWidth={4} /><circle cy={-42} r={8} fill="#fff" /></g>; })}
			</MapG>
			{/* etiquetas */}
			{active(by.tags, f, 0, 12).map((e, j) => (e.items as any[]).map((it, i) => {
				const a = e.f0 + i * (e.stg || 0); if (f < a || !W[it.iso]) return null;
				const [x, y] = toS(cam, W[it.iso].c[0], W[it.iso].c[1]); if (x < 30 || x > 1890 || y < 100 || y > 1050) return null;
				return <Pill key={j + '-' + i} x={x} y={y} s={popT(f, a, 14) * clamp((e.f1 + 12 - f) / 12) * 0.85} bg={it.c} fg={txtOn(it.c)} t={it.t} fs={24} />;
			}))}
			{active(by.pin, f, 0, 14).map((e, i) => { const [x, y] = toS(cam, e.at[0], e.at[1]); return <Pill key={'pin' + i} x={x} y={y + 30} s={popT(f, e.f0 + 6, 16) * clamp((e.f1 + 14 - f) / 14)} t={e.t} />; })}
			{active(by.dish, f, 0, 12).map((e, i) => { const [x, y] = toS(cam, W[e.iso].c[0], W[e.iso].c[1]); const p = popT(f, e.f0, 16) * clamp((e.f1 + 12 - f) / 12); return <div key={'d' + i} style={{position: 'absolute', left: x - 60, top: y - 150, transform: `scale(${p})`}}><Emo e={e.e} s={120} /></div>; })}
			{/* caras */}
			<svg width={SW} height={SH} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				{scr.map((q, i) => (q.r > 1 && !offS(q) ? <FaceN key={q.k} x={q.x} y={q.y} r={q.r} mood={q.mood} open={q.open} f={f} seed={i + 3} /> : null))}
			</svg>
			{active(by.crown, f).map((e, i) => { const q = scr.find((s) => s.k === e.iso); const [x, y] = q ? [q.x, q.y - q.r * 1.25] : toS(cam, W[e.iso].c[0], W[e.iso].c[1] - 40); return <div key={'cr' + i} style={{position: 'absolute', left: x - 55, top: y - 60, transform: `scale(${popT(f, e.f0, 18)}) rotate(-8deg)`}}><Emo e="1f451" s={110} /></div>; })}
			{active(by.q, f, 0, 10).map((e, i) => { const [x, y] = toS(cam, W[e.iso].c[0], W[e.iso].c[1]); return <div key={'q' + i} style={{position: 'absolute', left: x + 50, top: y - 150, transform: `scale(${popT(f, e.f0, 16) * clamp((e.f1 + 10 - f) / 10)})`, width: 90, height: 90, borderRadius: '50%', background: '#ee4646', border: `6px solid ${INK}`, color: '#fff', fontFamily: F1, fontSize: 64, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>?</div>; })}
			{/* medallas de los q hablan desde fuera */}
			{!thumb && ix.lines.filter((l) => l.who !== 'N' && f >= l.st - 10 && f < l.en + 20).map((l) => {
				const q = scr.find((s) => s.k === l.who);
				if (!offS(q)) return null;
				const p = popT(f, l.st - 10, 18) * (1 - clamp((f - l.en - 8) / 12)); const R = 70;
				return <div key={'m' + l.id} style={{position: 'absolute', left: 1380 - R, top: 760 - R, width: R * 2, height: R * 2, transform: `scale(${p})`}}>
					<FlagC k={l.who} s={R * 2} />
					<svg width={R * 2} height={R * 2} style={{position: 'absolute', inset: 0, overflow: 'visible'}}><FaceN x={R} y={R + 4} r={R * 0.62} mood={(l.mood as Mood) || 'happy'} open={f >= l.st && f < l.en ? 0.45 + 0.45 * Math.sin(f / 2.4) : 0} f={f} seed={7} /></svg>
				</div>;
			})}
			{active(by.icons, f, 0, 12).map((e, j) => <div key={'ic' + j} style={{position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center', gap: 60}}>{(e.items as string[]).map((c, i) => <div key={i} style={{transform: `scale(${popT(f, e.f0 + i * 14, 16) * clamp((e.f1 + 12 - f) / 12)})`, background: '#fff', borderRadius: 40, border: `6px solid ${INK}`, padding: 22, boxShadow: '0 10px 0 rgba(0,0,0,0.3)'}}><Emo e={c} s={150} /></div>)}</div>)}
			{active(by.rules, f, 0, 12).map((e, j) => <div key={'ru' + j} style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18}}>{(e.items as any[]).map((it, i) => {
				const span = (e.f1 - e.f0) * 0.75; const a = e.f0 + (i * span) / e.items.length;
				return <div key={i} style={{display: 'flex', alignItems: 'center', gap: 18, background: INK, border: '5px solid #fff', borderRadius: 24, padding: '10px 28px', transform: `scale(${popT(f, a, 16) * clamp((e.f1 + 12 - f) / 12)})`, boxShadow: '0 8px 0 rgba(0,0,0,0.3)'}}><Emo e={it.e} s={70} /><span style={{fontFamily: F1, fontSize: 52, color: '#fff', whiteSpace: 'nowrap'}}>{it.t}</span></div>;
			})}</div>)}
			{(() => { const e = latest(by.vsmini, f, 12); if (!e) return null; const u = easeOut(clamp((f - e.f0) / 14)) * clamp((e.f1 + 12 - f) / 12); return <div style={{position: 'absolute', left: 960, top: 30 - (1 - u) * 160, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 18, background: INK, border: '5px solid #fff', borderRadius: 26, padding: '10px 24px', boxShadow: '0 8px 0 rgba(0,0,0,0.3)'}}><FlagC k={e.a} s={74} /><span style={{fontFamily: F1, fontSize: 44, color: YEL, whiteSpace: 'nowrap'}}>{e.t}</span><FlagC k={e.b} s={74} /></div>; })()}
			{(() => { const e = latest(by.duel, f, 12); if (!e) return null; const u = easeOut(clamp((f - e.f0) / 14)) * clamp((e.f1 + 12 - f) / 12); return <div style={{position: 'absolute', left: 960, top: 170, transform: `translateX(-50%) scale(${u})`, background: 'rgba(20,33,61,0.95)', border: '5px solid #fff', borderRadius: 26, padding: '14px 24px', boxShadow: '0 10px 0 rgba(0,0,0,0.3)'}}>{(e.rows as any[]).map((r, i) => <div key={i} style={{display: 'flex', alignItems: 'center', gap: 18, height: 70}}><div style={{width: 230, textAlign: 'right', fontFamily: F1, fontSize: 42, color: r.w === 'a' ? INK : '#fff', background: r.w === 'a' ? e.ca : 'transparent', borderRadius: 12, padding: '0 10px'}}>{r.a}</div><div style={{width: 280, textAlign: 'center', fontFamily: F1, fontSize: 30, color: '#c7d2ea'}}>{r.l}</div><div style={{width: 230, fontFamily: F1, fontSize: 42, color: r.w === 'b' ? '#fff' : '#fff', background: r.w === 'b' ? e.cb : 'transparent', borderRadius: 12, padding: '0 10px'}}>{r.b}</div></div>)}</div>; })()}
			{card && !thumb && <Card f={f} e={card} />}
			{vs && <VS f={f} e={vs} ss={vss} sw={vsw} />}
			{active(by.big, f, 0, 15).map((e, i) => <Big key={'b' + i} f={f} a={e.f0} b={e.f1} l1={e.l1} l2={e.l2} />)}
			{region && !thumb && (() => { const p = popT(f, region.f0, 18); return <div style={{position: 'absolute', left: 26, top: 24, transform: `scale(${p})`, transformOrigin: '0 0', background: INK, border: `4px solid ${YEL}`, borderRadius: 18, padding: '6px 22px', fontFamily: F1, fontSize: 36, color: '#fff', boxShadow: '0 6px 0 rgba(0,0,0,0.3)'}}>{region.t}</div>; })()}
			{legend && !thumb && <div style={{position: 'absolute', right: 26, bottom: card ? 140 : 30, background: 'rgba(20,33,61,0.92)', border: '4px solid #fff', borderRadius: 18, padding: '10px 16px', transform: `scale(${popT(f, legend.f0, 18)})`, transformOrigin: '100% 100%'}}>{(legend.items as any[]).map((it, i) => <div key={i} style={{display: 'flex', alignItems: 'center', gap: 10, height: 36}}><div style={{width: 26, height: 26, borderRadius: 6, background: it.c, border: '2px solid #fff'}} /><span style={{fontFamily: F1, fontSize: 26, color: '#fff'}}>{it.t}</span></div>)}</div>}
			{counter && (() => {
				const from = prevCounter ? prevCounter.n : counter.n; const p = clamp((f - counter.f0) / 40); let n = Math.round(from + (counter.n - from) * easeOut(p));
				if (counter.l === 'QUEDAN') { const rs = lastReset(ix.resets, f); let dd = 0; for (const arr of Object.values(ix.elim)) if (arr.some((q) => q <= f && q > rs)) dd++; n = Math.max(1, 196 - dd); }
				return <div style={{position: 'absolute', right: 26, top: 24, background: INK, border: '4px solid #fff', borderRadius: 20, padding: '6px 22px', display: 'flex', alignItems: 'baseline', gap: 12, boxShadow: '0 6px 0 rgba(0,0,0,0.3)', transform: `scale(${1 + 0.1 * Math.max(0, 1 - (f - counter.f0) / 14)})`}}><span style={{fontFamily: F1, fontSize: 28, color: '#c7d2ea'}}>{counter.l}</span><span style={{fontFamily: F1, fontSize: 56, color: YEL}}>{n}</span></div>;
			})()}
			{active(by.skip, f, 0, 12).map((e, i) => <div key={'sk' + i} style={{position: 'absolute', left: 0, right: 0, top: 200, display: 'flex', justifyContent: 'center', gap: 14, transform: `scale(${popT(f, e.f0, 18) * clamp((e.f1 + 12 - f) / 12)})`}}>{Array.from({length: e.b - e.a + 1}, (_, j) => <div key={j} style={{width: 120, height: 120, borderRadius: 24, background: INK, border: '5px solid #fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: clamp((f - e.f0 - j * 8) / 10)}}><span style={{fontFamily: F1, fontSize: 22, color: '#c7d2ea'}}>RONDA</span><span style={{fontFamily: F1, fontSize: 52, color: '#fff'}}>{e.a + j}</span><span style={{fontFamily: F1, fontSize: 20, color: '#2fbf63'}}>NADIE</span></div>)}</div>)}
			{active(by.medal, f).map((e, i) => { const [x, y] = toS(cam, W[e.iso].c[0], W[e.iso].c[1]); return <div key={'me' + i} style={{position: 'absolute', left: x + 40, top: y - 40, transform: `scale(${popT(f, e.f0, 18)})`}}><Emo e="1f949" s={90} /></div>; })}
			{active(by.podium, f).map((e, i) => <div key={'po' + i} style={{position: 'absolute', left: 960, bottom: 60, transform: `translateX(-50%) scale(${popT(f, e.f0, 20)})`, display: 'flex', alignItems: 'flex-end', gap: 16}}>{[[e.b, 2, 200, '#c0c7d2'], [e.a, 1, 270, YEL], [e.c, 3, 150, '#cd7f32']].map(([k, n, h, c]) => <div key={n as number} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}><FlagC k={k as string} s={130} /><div style={{width: 200, height: h as number, background: c as string, border: `5px solid ${INK}`, borderRadius: '16px 16px 0 0', display: 'flex', justifyContent: 'center', fontFamily: F1, fontSize: 90, color: INK}}>{n}</div></div>)}</div>)}
			{active(by.bracket, f, 0, 14).map((e, i) => <Bracket key={'br' + i} f={f} e={e} />)}
			{active(by.board, f, 0, 12).map((e, i) => <Board key={'bo' + i} f={f} e={e} />)}
			{/* bocadillos */}
			{!thumb && ix.lines.filter((l) => l.who !== 'N' && f >= l.st - 3 && f < l.en + 14).map((l) => {
				const q = scr.find((s) => s.k === l.who);
				const [x, y, r] = offS(q) ? [1380, 760, 70] : [q!.x, q!.y, q!.r];
				return <Bubble key={'bu' + l.id} f={f} a={l.st} b={l.en} text={l.text} x={x} y={y} r={r} />;
			})}
			{active(by.title, f, 0, 12).map((e, i) => <Box key={'t' + i} p={popT(f, e.f0, 22) * (1 - clamp((f - e.f1) / 12))} top={40} l1={e.l1} l2={e.l2} />)}
			{active(by.end, f).map((e, i) => <Box key={'e' + i} p={popT(f, e.f0, 22)} top={50} l1={e.l1} l2={e.l2} big />)}
			{active(by.cta, f, 0, 15).map((e, i) => {
				const p = popT(f, e.f0, 20) * (1 - clamp((f - e.f1) / 15)); const clicked = f > e.f0 + (e.f1 - e.f0) * 0.45;
				return <div key={'c' + i} style={{position: 'absolute', left: 960, top: 640, transform: `translate(-50%,-50%) scale(${p})`, display: 'flex', alignItems: 'center', gap: 18, background: clicked ? '#3a3a3a' : '#e62117', color: '#fff', fontFamily: F1, fontSize: 58, padding: '16px 44px', borderRadius: 24, border: '6px solid #fff', boxShadow: '0 10px 0 rgba(0,0,0,0.35)'}}>{clicked ? (tl.lang === 'en' ? 'SUBSCRIBED ✓' : 'SUSCRITO ✓') : (tl.lang === 'en' ? 'SUBSCRIBE' : 'SUSCRÍBETE')}<Emo e="1f514" s={56} /></div>;
			})}
			{active(by.confetti, f).map((e, i) => <Confetti key={'cf' + i} f={f} a={e.f0} />)}
			{flash > 0 && <AbsoluteFill style={{background: '#fff', opacity: flash * 0.5}} />}
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 75% at 50% 50%, rgba(0,0,0,0) 62%, rgba(2,14,40,0.35) 100%)', pointerEvents: 'none'}} />
		</AbsoluteFill>
	);
};

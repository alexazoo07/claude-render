// 198 · overlays in the channel style (Lilita titles, cream cards, thin dark outline)
import React from 'react';
import {Img, staticFile} from 'remotion';
import {LILITA, RUBIK} from '../fonts';
import {Face12, FaceMood, INK} from '../v12/Atlas';
import {TEAMS, S} from './sim';

export const CREAM = '#FFF7E6';
export const GOLD = '#FFD23F';
export const RED = '#FF4D5E';
export const GREEN = '#3DB86B';
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
export const easeInOut = (t: number) => { const x = clamp01(t); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const backOut = (t: number) => { const x = clamp01(t), c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
export const fmtN = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const tk = (k: string) => TEAMS.find((t) => t.k === k)!;

export const T: React.FC<{children: React.ReactNode; size: number; color?: string; stroke?: number; shadow?: number; style?: React.CSSProperties}> = ({children, size, color = '#fff', stroke, shadow, style}) => (
	<span style={{fontFamily: LILITA, fontSize: size, color, lineHeight: 1.05, WebkitTextStroke: `${stroke ?? size * 0.09}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${shadow ?? size * 0.07}px 0 ${INK}`, ...style}}>{children}</span>
);
export const Flag: React.FC<{f: string; w: number; r?: number; grey?: boolean; style?: React.CSSProperties}> = ({f, w, r = 6, grey, style}) => (
	<Img src={staticFile(`flags/${f}.svg`)} style={{width: w, height: w * 0.66, objectFit: 'cover', borderRadius: r, border: `${Math.max(2, w / 22)}px solid ${INK}`, display: 'block', flexShrink: 0, filter: grey ? 'grayscale(1) brightness(0.75)' : undefined, ...style}} />
);
// round flag ball with the channel's cartoon eyes
export const Ball: React.FC<{k: string; d: number; mood?: FaceMood; talk?: number; look?: [number, number]; grey?: boolean}> = ({k, d, mood = 'neutral', talk = 0, look, grey}) => (
	<div style={{position: 'relative', width: d, height: d, flexShrink: 0}}>
		<div style={{position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', border: `${Math.max(3, d / 22)}px solid ${INK}`, boxShadow: `0 ${d / 18}px 0 rgba(0,0,0,0.35)`, filter: grey ? 'grayscale(1) brightness(0.8)' : undefined}}>
			<Img src={staticFile(`flags/${tk(k).flag}.svg`)} style={{position: 'absolute', left: '-25%', top: 0, width: '150%', height: '100%', objectFit: 'cover'}} />
			<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.35), rgba(255,255,255,0) 45%, rgba(0,0,0,0.18) 100%)'}} />
		</div>
		<svg viewBox="0 0 200 200" style={{position: 'absolute', left: d * 0.14, top: d * 0.12, width: d * 0.72, height: d * 0.72}}><Face12 mood={mood} talk={talk} look={look} noBlush /></svg>
	</div>
);

// ---------------------------------------------------------------- persistent HUD
export const Counter: React.FC<{alive: number; last?: number; flash: number; p: number}> = ({alive, last, flash, p}) => {
	const lt = last !== undefined ? TEAMS[last] : undefined;
	return (
		<div style={{position: 'absolute', left: 34, top: 28, width: 250, transform: `translateX(${(1 - easeOut(p)) * -330}px)`}}>
			<div style={{borderRadius: 20, background: flash > 0 ? `rgb(${255},${Math.round(247 - 170 * flash)},${Math.round(230 - 150 * flash)})` : CREAM, border: `5px solid ${INK}`, boxShadow: '0 8px 0 rgba(0,0,0,0.35)', padding: '8px 16px 10px', transform: `scale(${1 + 0.06 * flash})`, transformOrigin: '0 0'}}>
				<div style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 18, letterSpacing: 2, color: '#6B6250'}}>QUEDAN</div>
				<div style={{fontFamily: LILITA, fontSize: 92, lineHeight: 0.92, color: flash > 0.3 ? '#C8102E' : INK}}>{alive}</div>
				<div style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 19, letterSpacing: 1.5, color: '#6B6250'}}>{alive === 1 ? 'SELECCIÓN' : 'SELECCIONES'}</div>
				{lt && (
					<div style={{display: 'flex', alignItems: 'center', gap: 8, marginTop: 6, paddingTop: 6, borderTop: '3px dashed rgba(0,0,0,0.18)'}}>
						<Flag f={lt.flag} w={34} r={3} grey />
						<span style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 17, color: '#C8102E', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{lt.es}</span>
					</div>
				)}
			</div>
		</div>
	);
};
export const StatusBar: React.FC<{day: number; speed: number; mode: 'sim' | 'rew' | 'pause' | 'end' | 'ff'; p: number}> = ({day, speed, mode, p}) => {
	const dot = mode === 'rew' ? '#FFB020' : mode === 'pause' ? '#9AA3B5' : mode === 'end' ? GOLD : '#3DDC84';
	const lab = mode === 'rew' ? 'REBOBINANDO' : mode === 'pause' ? 'EN PAUSA' : mode === 'end' ? 'TERMINADA' : 'SIMULANDO';
	const sp = mode === 'rew' ? `◀◀ ×${fmtN(speed)}` : mode === 'pause' ? '❚❚' : `▶▶ ×${fmtN(speed)}`;
	return (
		<div style={{position: 'absolute', right: 34, top: 30, transform: `translateY(${(1 - easeOut(p)) * -120}px)`, display: 'flex', alignItems: 'center', gap: 14, padding: '9px 20px', borderRadius: 14, background: 'rgba(14,16,24,0.9)', border: '3px solid rgba(255,255,255,0.85)', boxShadow: '0 6px 0 rgba(0,0,0,0.35)'}}>
			<span style={{width: 14, height: 14, borderRadius: 7, background: dot, boxShadow: `0 0 10px ${dot}`}} />
			<span style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 19, letterSpacing: 1.5, color: dot}}>{lab}</span>
			<span style={{fontFamily: LILITA, fontSize: 30, color: '#fff'}}>DÍA {fmtN(day)}</span>
			<span style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 19, color: 'rgba(255,255,255,0.75)'}}>{sp}</span>
			<span style={{fontFamily: RUBIK, fontWeight: 600, fontSize: 16, color: 'rgba(255,255,255,0.55)'}}>PARTIDA 1 · SEMILLA {S.seed}</span>
		</div>
	);
};
// recent eliminations (right column)
export const Ticker: React.FC<{items: {l: number; w: number; place: number; age: number}[]; p: number}> = ({items, p}) => (
	<div style={{position: 'absolute', right: 34, top: 104, width: 330, display: 'flex', flexDirection: 'column', gap: 8, opacity: p}}>
		{items.map((it, i) => {
			const a = easeOut(it.age / 14);
			return (
				<div key={it.l} style={{display: 'flex', alignItems: 'center', gap: 10, padding: '6px 12px', borderRadius: 12, background: 'rgba(255,247,230,0.95)', border: `3px solid ${INK}`, boxShadow: '0 4px 0 rgba(0,0,0,0.3)', transform: `translateX(${(1 - a) * 380}px)`, opacity: 1 - i * 0.12}}>
					<Flag f={TEAMS[it.l].flag} w={38} r={3} grey />
					<div style={{display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1}}>
						<span style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 18, color: INK, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{TEAMS[it.l].es}</span>
						<span style={{fontFamily: RUBIK, fontWeight: 600, fontSize: 14, color: '#6B6250', whiteSpace: 'nowrap'}}>por {TEAMS[it.w].es}</span>
					</div>
					<span style={{fontFamily: LILITA, fontSize: 22, color: '#C8102E'}}>#{it.place}</span>
				</div>
			);
		})}
	</div>
);

// ---------------------------------------------------------------- captions & bubbles
export const Caption: React.FC<{text: string; hl?: string; u: number; dur: number}> = ({text, hl, u, dur}) => {
	const pIn = easeOut(u / 10), pOut = clamp01((u - dur + 10) / 10);
	const parts = hl ? text.split(hl) : [text];
	return (
		<div style={{position: 'absolute', left: 0, right: 0, bottom: 58, display: 'flex', justifyContent: 'center', opacity: pIn * (1 - pOut), transform: `translateY(${(1 - pIn) * 24}px)`}}>
			<div style={{padding: '8px 26px 10px', borderRadius: 16, background: 'rgba(14,16,24,0.82)', border: '3px solid rgba(255,255,255,0.9)', boxShadow: '0 6px 0 rgba(0,0,0,0.35)', maxWidth: 1500, textAlign: 'center'}}>
				<T size={46} stroke={0} shadow={0}>{parts[0]}{hl && <span style={{color: GOLD}}>{hl}</span>}{parts[1]}</T>
			</div>
		</div>
	);
};
export const Bubble: React.FC<{x: number; y: number; text: string; p: number}> = ({x, y, text, p}) => {
	const side = x < 1150 ? 'r' : 'l';
	const cx = Math.max(120, Math.min(1800, x)), cy = Math.max(230, Math.min(900, y));
	return (
		<div style={{position: 'absolute', left: side === 'r' ? cx + 26 : cx - 26, top: cy - 132, transform: `translateX(${side === 'r' ? 0 : -100}%) scale(${p})`, transformOrigin: side === 'r' ? '0% 100%' : '100% 100%'}}>
			<div style={{position: 'relative', padding: '12px 22px', borderRadius: 22, background: '#fff', border: `5px solid ${INK}`, boxShadow: '0 6px 0 rgba(0,0,0,0.3)', fontFamily: LILITA, fontSize: 38, color: INK, whiteSpace: 'nowrap'}}>
				{text}
				<svg width={44} height={30} style={{position: 'absolute', [side === 'r' ? 'left' : 'right']: 16, bottom: -27}}><path d={side === 'r' ? 'M2 0 L4 28 L36 0' : 'M42 0 L40 28 L8 0'} fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><rect x={4} y={-6} width={36} height={8} fill="#fff" /></svg>
			</div>
		</div>
	);
};

// ---------------------------------------------------------------- cards
export const ElimCard: React.FC<{l: number; w: number; place: number; score: string; days: number; u: number; dur: number}> = ({l, w, place, score, days, u, dur}) => {
	const pIn = backOut(u / 16), pOut = easeInOut((u - dur + 16) / 16);
	const st = u - 34;
	return (
		<div style={{position: 'absolute', left: 40, bottom: 150, width: 520, transform: `translateX(${(1 - pIn) * -620 - pOut * 620}px) rotate(-1deg)`}}>
			<div style={{display: 'inline-block', marginLeft: 22, padding: '4px 16px', borderRadius: '10px 10px 0 0', background: '#C8102E', fontFamily: LILITA, fontSize: 26, color: '#fff', border: `3px solid ${INK}`, borderBottom: 'none'}}>ELIMINADO</div>
			<div style={{position: 'relative', borderRadius: 20, background: CREAM, border: `5px solid ${INK}`, boxShadow: '0 10px 0 rgba(0,0,0,0.35)', padding: '14px 20px'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 16}}>
					<Ball k={TEAMS[l].k} d={86} mood="sad" />
					<div style={{display: 'flex', flexDirection: 'column'}}>
						<span style={{fontFamily: LILITA, fontSize: 46, color: INK, lineHeight: 1}}>{TEAMS[l].es}</span>
						<span style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 19, color: '#6B6250'}}>Elo {TEAMS[l].elo}</span>
					</div>
				</div>
				<div style={{display: 'grid', gridTemplateColumns: '1fr auto', rowGap: 6, marginTop: 12, fontFamily: RUBIK, fontWeight: 800, fontSize: 22, color: '#2B2A26'}}>
					<span style={{color: '#6B6250'}}>PUESTO</span><span style={{fontFamily: LILITA, fontSize: 28}}>#{place} de 198</span>
					<span style={{color: '#6B6250'}}>LO ELIMINÓ</span><span style={{display: 'flex', alignItems: 'center', gap: 8}}><Flag f={TEAMS[w].flag} w={34} r={3} />{TEAMS[w].es}</span>
					<span style={{color: '#6B6250'}}>RESULTADO</span><span style={{fontFamily: LILITA, fontSize: 28}}>{score}</span>
					<span style={{color: '#6B6250'}}>AGUANTÓ</span><span style={{fontFamily: LILITA, fontSize: 28}}>{days} {days === 1 ? 'día' : 'días'}</span>
				</div>
				{st > 0 && (
					<div style={{position: 'absolute', right: 18, top: 18, transform: `scale(${1 + 1.4 * Math.max(0, 1 - st / 8)}) rotate(-14deg)`, padding: '4px 14px', border: '6px solid #C8102E', borderRadius: 12, fontFamily: LILITA, fontSize: 40, color: '#C8102E', background: 'rgba(255,255,255,0.75)', opacity: 0.95}}>¡FUERA!</div>
				)}
			</div>
		</div>
	);
};
export const VSCard: React.FC<{a: string; b: string; u: number; dur: number; ga?: number; gb?: number; at?: number; moods?: [FaceMood, FaceMood]}> = ({a, b, u, dur, ga, gb, at = 60, moods = ['angry', 'angry']}) => {
	const pIn = easeOut(u / 16), pOut = easeInOut((u - dur + 14) / 14);
	const sc = u - at;
	const side = (k: string, d: number, mood: FaceMood, g?: number) => (
		<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, transform: `translateX(${(1 - backOut((u - 4) / 16)) * d * 600}px)`}}>
			<Ball k={k} d={190} mood={mood} />
			<T size={50}>{tk(k).es}</T>
			<div style={{padding: '3px 14px', borderRadius: 10, background: '#fff', border: `4px solid ${INK}`, fontFamily: RUBIK, fontWeight: 800, fontSize: 22, color: INK}}>Elo {tk(k).elo}</div>
			{g !== undefined && sc > 0 && <div style={{transform: `scale(${backOut(sc / 12)})`}}><T size={120} color={GOLD}>{g}</T></div>}
		</div>
	);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', gap: 80, opacity: pIn * (1 - pOut)}}>
			{side(a, -1, moods[0], ga)}
			<div style={{marginTop: 40, width: 150, height: 150, borderRadius: '50%', background: GOLD, border: `8px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${backOut((u - 14) / 10)}) rotate(-8deg)`, fontFamily: LILITA, fontSize: 74, color: INK, boxShadow: '0 8px 0 rgba(0,0,0,0.35)'}}>VS</div>
			{side(b, 1, moods[1], gb)}
		</div>
	);
};
export const Chapter: React.FC<{n: number; title: string; u: number; dur: number}> = ({n, title, u, dur}) => {
	const pIn = easeOut(u / 14), pOut = easeInOut((u - dur + 14) / 14);
	return (
		<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: pIn * (1 - pOut)}}>
			<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, rgba(5,10,22,0.78) 0%, rgba(5,10,22,0.35) 60%, rgba(5,10,22,0) 100%)'}} />
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, transform: `scale(${0.9 + 0.1 * backOut(u / 18)})`}}>
				<div style={{padding: '4px 20px', borderRadius: 12, background: GOLD, border: `4px solid ${INK}`, fontFamily: RUBIK, fontWeight: 800, fontSize: 28, letterSpacing: 4, color: INK}}>CAPÍTULO {n}</div>
				<T size={104} style={{textAlign: 'center'}}>{title}</T>
			</div>
		</div>
	);
};
export const Panel: React.FC<{u: number; dur: number; w: number; children: React.ReactNode; top?: number; dark?: boolean}> = ({u, dur, w, children, top = 140, dark}) => {
	const pIn = backOut(u / 16), pOut = easeInOut((u - dur + 14) / 14);
	return (
		<div style={{position: 'absolute', left: 960 - w / 2, top, width: w, transform: `translateY(${(1 - pIn) * 700 + pOut * 800}px)`}}>
			<div style={{borderRadius: 24, background: dark ? 'rgba(16,18,26,0.95)' : CREAM, border: `5px solid ${dark ? '#fff' : INK}`, boxShadow: '0 12px 0 rgba(0,0,0,0.35)', padding: '18px 26px 22px'}}>{children}</div>
		</div>
	);
};
export const Rules: React.FC<{u: number; dur: number}> = ({u, dur}) => {
	const rows = [
		['26bd', 'Cada día, las selecciones juegan contra sus vecinas'],
		['1f4ca', 'Su fuerza: el ranking Elo real (más de 50.000 partidos)'],
		['1f5fa', 'Quien gana le quita provincias al que pierde'],
		['1f3df', 'Si cae tu capital... quedas ELIMINADO'],
	];
	return (
		<Panel u={u} dur={dur} w={1100} top={190}>
			<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
				<span style={{fontFamily: LILITA, fontSize: 56, color: INK}}>CÓMO FUNCIONA</span>
				<span style={{padding: '4px 14px', borderRadius: 10, background: '#1B1D26', fontFamily: RUBIK, fontWeight: 800, fontSize: 20, color: '#fff'}}>SIMULADOR · 198 SELECCIONES</span>
			</div>
			<div style={{display: 'flex', flexDirection: 'column', gap: 12, marginTop: 14}}>
				{rows.map(([ic, tx], i) => {
					const a = easeOut((u - 24 - i * 40) / 14);
					return (
						<div key={i} style={{display: 'flex', alignItems: 'center', gap: 18, opacity: a, transform: `translateX(${(1 - a) * -60}px)`, padding: '10px 16px', borderRadius: 16, background: '#fff', border: `4px solid ${INK}`}}>
							<span style={{width: 56, height: 56, borderRadius: 28, background: i === 3 ? '#C8102E' : GOLD, border: `4px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Img src={staticFile(`emoji/${ic}.svg`)} style={{width: 32, height: 32}} /></span>
							<span style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 32, color: i === 3 ? '#C8102E' : INK}}>{tx}</span>
						</div>
					);
				})}
			</div>
		</Panel>
	);
};
// 1.000 simulated games: waffle + top winners
const WCOL: Record<string, string> = {ESP: '#E8394A', ENG: '#F2F2F2', ARG: '#74ACDF', FRA: '#2C4CB0', BRA: '#2BA84A', COL: '#FCD116', MAR: '#0F7A3C', DEU: '#222'};
export const Thousand: React.FC<{u: number; dur: number; n: number; wins: [string, number][]}> = ({u, dur, n, wins}) => {
	const cells: string[] = [];
	for (const [k, c] of wins) for (let i = 0; i < c; i++) cells.push(k ?? '-');
	const shown = Math.floor(n * easeInOut((u - 20) / 120));
	const top = wins.filter(([k]) => k).slice(0, 6);
	return (
		<Panel u={u} dur={dur} w={1460} top={150}>
			<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
				<span style={{fontFamily: LILITA, fontSize: 54, color: INK}}>{fmtN(n)} PARTIDAS: ¿QUIÉN GANA?</span>
				<span style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 22, color: '#6B6250'}}>MISMAS REGLAS · DISTINTA SUERTE</span>
			</div>
			<div style={{display: 'flex', gap: 28, marginTop: 14}}>
				<div style={{display: 'grid', gridTemplateColumns: 'repeat(40, 17px)', gap: 3}}>
					{cells.slice(0, n).map((k, i) => <div key={i} style={{width: 17, height: 17, borderRadius: 4, background: i < shown ? (WCOL[k] ?? '#999') : '#E4DCC8', border: `1.5px solid ${i < shown ? INK : 'transparent'}`}} />)}
				</div>
				<div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 10}}>
					{top.map(([k, c], i) => {
						const a = easeOut((u - 150 - i * 14) / 14);
						const hl = k === 'ARG';
						return (
							<div key={k} style={{display: 'flex', alignItems: 'center', gap: 12, opacity: a, transform: `translateX(${(1 - a) * 60}px)`, padding: '6px 12px', borderRadius: 12, background: hl ? '#E3F1FF' : '#fff', border: `3px solid ${INK}`}}>
								<span style={{width: 18, height: 18, borderRadius: 4, background: WCOL[k] ?? '#999', border: `2px solid ${INK}`}} />
								<Flag f={tk(k).flag} w={46} r={3} />
								<span style={{flex: 1, fontFamily: RUBIK, fontWeight: 800, fontSize: 26, color: INK}}>{tk(k).es}</span>
								<span style={{fontFamily: LILITA, fontSize: 34, color: INK}}>{(c / n * 100).toFixed(1).replace('.', ',')} %</span>
							</div>
						);
					})}
				</div>
			</div>
		</Panel>
	);
};
// all 198 flags, eliminated ones greyed with a red cross
export const AliveGrid: React.FC<{u: number; dur: number; dead: Set<number>; alive: number}> = ({u, dur, dead, alive}) => {
	const order = TEAMS.map((t, i) => i).sort((a, b) => TEAMS[a].es.localeCompare(TEAMS[b].es, 'es'));
	return (
		<Panel u={u} dur={dur} w={1560} top={130} dark>
			<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12}}>
				<T size={54} color={GOLD}>¿SIGUE VIVO TU PAÍS?</T>
				<span style={{padding: '4px 14px', borderRadius: 10, background: '#2A2E3C', fontFamily: RUBIK, fontWeight: 800, fontSize: 20, color: '#fff'}}>❚❚ EN PAUSA</span>
			</div>
			<div style={{display: 'grid', gridTemplateColumns: 'repeat(18, 1fr)', gap: 7}}>
				{order.map((i, j) => {
					const d = dead.has(i);
					const a = easeOut((u - 10 - j * 0.6) / 10);
					return (
						<div key={i} style={{position: 'relative', opacity: a, transform: `scale(${0.6 + 0.4 * a})`}}>
							<Flag f={TEAMS[i].flag} w={74} r={4} grey={d} />
							{d && <svg viewBox="0 0 10 10" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}><path d="M2 1.5 L8 8.5 M8 1.5 L2 8.5" stroke="#FF2A3D" strokeWidth={1.4} strokeLinecap="round" /></svg>}
						</div>
					);
				})}
			</div>
			<div style={{display: 'flex', justifyContent: 'center', gap: 22, marginTop: 14}}>
				<span style={{fontFamily: LILITA, fontSize: 40, color: GREEN}}>{alive} SIGUEN</span>
				<span style={{fontFamily: LILITA, fontSize: 40, color: 'rgba(255,255,255,0.5)'}}>·</span>
				<span style={{fontFamily: LILITA, fontSize: 40, color: RED}}>{198 - alive} FUERA</span>
			</div>
		</Panel>
	);
};
// title card used in the hook
export const BigTitle: React.FC<{u: number; dur: number}> = ({u, dur}) => {
	const pIn = backOut(u / 18), pOut = easeInOut((u - dur + 14) / 14);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, opacity: 1 - pOut, transform: `scale(${pIn}) rotate(-1.5deg)`}}>
			<T size={112} style={{textAlign: 'center'}}>ENFRENTÉ A LAS <span style={{color: GOLD}}>198</span> SELECCIONES</T>
			<T size={112} style={{textAlign: 'center'}}>HASTA QUE QUEDÓ <span style={{color: RED}}>1</span></T>
		</div>
	);
};
// final: share of the planet over time
export const ShareChart: React.FC<{u: number; dur: number; keys: string[]}> = ({u, dur, keys}) => {
	const sh = S.share as unknown as Record<string, number[]> & {days: number[]};
	const days = sh.days;
	const W = 1000, H = 470;
	const prog = easeInOut((u - 20) / 200);
	const nShow = Math.max(2, Math.floor(days.length * prog));
	const col: Record<string, string> = {ARG: '#74ACDF', ESP: '#E8394A', ENG: '#FFFFFF', COL: '#FCD116', MEX: '#1E8E4E', BRA: '#2BA84A', USA: '#3C5CC4', JPN: '#FF8FA3'};
	const x = (i: number) => (i / (days.length - 1)) * W, y = (v: number) => H - (v / 100) * H;
	return (
		<Panel u={u} dur={dur} w={1400} top={150} dark>
			<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
				<T size={50} color={GOLD}>CUOTA DE TODA LA TIERRA</T>
				<span style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 22, color: 'rgba(255,255,255,0.7)'}}>% DE PROVINCIAS · DÍAS 0 - {S.days}</span>
			</div>
			<div style={{display: 'flex', gap: 20, marginTop: 10}}>
				<svg width={W + 60} height={H + 40}>
					<g transform="translate(50 10)">
						{[0, 25, 50, 75, 100].map((v) => <g key={v}><line x1={0} x2={W} y1={y(v)} y2={y(v)} stroke="rgba(255,255,255,0.15)" /><text x={-10} y={y(v) + 6} textAnchor="end" fill="rgba(255,255,255,0.6)" style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 16}}>{v}%</text></g>)}
						{keys.map((k) => {
							const s = (sh as any)[k] as number[];
							const pts = s.slice(0, nShow).map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
							const lx = x(nShow - 1), ly = y(s[nShow - 1]);
							return (
								<g key={k}>
									<polyline points={pts} fill="none" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
									<polyline points={pts} fill="none" stroke={col[k] ?? '#ccc'} strokeWidth={5} strokeLinejoin="round" />
									<circle cx={lx} cy={ly} r={9} fill={col[k] ?? '#ccc'} stroke={INK} strokeWidth={3} />
								</g>
							);
						})}
					</g>
				</svg>
				<div style={{display: 'flex', flexDirection: 'column', gap: 10, justifyContent: 'center'}}>
					{keys.map((k) => {
						const s = (sh as any)[k] as number[];
						return (
							<div key={k} style={{display: 'flex', alignItems: 'center', gap: 8}}>
								<span style={{width: 18, height: 18, borderRadius: 4, background: col[k], border: `2px solid ${INK}`}} />
								<Flag f={tk(k).flag} w={36} r={3} />
								<span style={{fontFamily: LILITA, fontSize: 28, color: '#fff', width: 82, textAlign: 'right'}}>{Math.round(s[nShow - 1])}%</span>
							</div>
						);
					})}
				</div>
			</div>
		</Panel>
	);
};
// final ranking pages (198 -> 1)
export const Ranking: React.FC<{u: number; dur: number; page: number}> = ({u, dur, page}) => {
	const order: {i: number; place: number; day: number}[] = [{i: S.el[S.el.length - 1][2], place: 1, day: S.days}];
	for (let j = S.el.length - 1; j >= 0; j--) order.push({i: S.el[j][1], place: S.el[j][3], day: S.el[j][0]});
	const per = 50;
	const rows = order.slice(page * per, page * per + per);
	return (
		<Panel u={u} dur={dur} w={1700} top={110} dark>
			<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10}}>
				<T size={50} color={GOLD}>¿HASTA DÓNDE LLEGÓ TU PAÍS?</T>
				<span style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 22, color: 'rgba(255,255,255,0.7)'}}>PÁGINA {page + 1}/4 · ESCRIBE TU PAÍS Y SU PUESTO ↓</span>
			</div>
			<div style={{display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '6px 12px'}}>
				{rows.map((r, j) => {
					const a = easeOut((u - 8 - j * 0.9) / 10);
					return (
						<div key={r.i} style={{display: 'flex', alignItems: 'center', gap: 8, opacity: a, padding: '3px 8px', borderRadius: 8, background: r.place === 1 ? 'rgba(255,210,63,0.25)' : 'rgba(255,255,255,0.06)'}}>
							<span style={{fontFamily: LILITA, fontSize: 22, color: r.place <= 3 ? GOLD : '#fff', width: 52, textAlign: 'right'}}>#{r.place}</span>
							<Flag f={TEAMS[r.i].flag} w={36} r={3} />
							<span style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 18, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{TEAMS[r.i].es}</span>
						</div>
					);
				})}
			</div>
		</Panel>
	);
};

// biggest empires right now (provinces share)
export const TopEmp: React.FC<{u: number; dur: number; rows: {t: number; n: number}[]; day: number}> = ({u, dur, rows, day}) => {
	const max = rows[0]?.n ?? 1;
	return (
		<Panel u={u} dur={dur} w={1000} top={150}>
			<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12}}>
				<span style={{fontFamily: LILITA, fontSize: 50, color: INK}}>LOS IMPERIOS MÁS GRANDES</span>
				<span style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 22, color: '#6B6250'}}>DÍA {fmtN(day)} · % DEL PLANETA</span>
			</div>
			<div style={{display: 'flex', flexDirection: 'column', gap: 9}}>
				{rows.map((r, i) => {
					const a = easeOut((u - 14 - i * 8) / 14);
					return (
						<div key={r.t} style={{display: 'flex', alignItems: 'center', gap: 12, opacity: a}}>
							<span style={{width: 40, fontFamily: LILITA, fontSize: 30, color: INK, textAlign: 'right'}}>{i + 1}º</span>
							<Ball k={TEAMS[r.t].k} d={50} mood={i === 0 ? 'smug' : 'neutral'} />
							<span style={{width: 230, fontFamily: RUBIK, fontWeight: 800, fontSize: 26, color: INK}}>{TEAMS[r.t].es}</span>
							<div style={{height: 30, width: Math.max(8, (r.n / max) * 480 * easeOut((u - 20 - i * 8) / 30)), borderRadius: 8, background: i === 0 ? GOLD : '#4C8DFF', border: `3px solid ${INK}`}} />
							<span style={{fontFamily: LILITA, fontSize: 30, color: INK}}>{((r.n / 3467) * 100).toFixed(1).replace('.', ',')} %</span>
						</div>
					);
				})}
			</div>
		</Panel>
	);
};

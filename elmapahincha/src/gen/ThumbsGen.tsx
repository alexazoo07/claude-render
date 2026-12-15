import React from 'react';
import {AbsoluteFill, Composition, staticFile} from 'remotion';
import {VideoGen, Tx} from './VideoGen';
import {TLS} from './Gen';
import {F1, FaceN, Mood} from '../nom/VideoNom2';
import iso from '../iso3flag.json';
import TH from './thumbs.json';
// miniaturas: fotograma del video de fondo + textos grandes + bolas grandes
const FLAG: Record<string, string> = {...(iso as any), GBR: 'gb'};
type Ball = {iso: string; x: number; y: number; s: number; mood: Mood; open?: number};
type Th = {tl: string; frame: number; top?: string; bot?: string; botc?: string; topc?: string; balls?: Ball[]; badges?: {t: string; x: number; y: number; c: string; r?: number; fs?: number}[]; dark?: number};
const txt = (c: string, fs: number): React.CSSProperties => ({fontFamily: F1, fontSize: fs, color: c, WebkitTextStroke: `${Math.round(fs / 18)}px #0b1328`, paintOrder: 'stroke fill', textShadow: '0 10px 0 rgba(0,0,0,0.5)', lineHeight: 1, whiteSpace: 'nowrap', textAlign: 'center'});
const Thumb: React.FC<{t: Th}> = ({t}) => (
	<AbsoluteFill>
		<VideoGen tl={TLS[t.tl]} thumb />
		<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.35) 100%)'}} />
		{(t.balls || []).map((b, i) => (
			<div key={i} style={{position: 'absolute', left: b.x - b.s / 2, top: b.y - b.s / 2, width: b.s, height: b.s}}>
				<div style={{position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', border: `${b.s * 0.035}px solid #0b1328`, boxShadow: '0 14px 0 rgba(0,0,0,0.35)'}}>
					<img src={staticFile(`flags/${FLAG[b.iso]}.svg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
					<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 35% 28%, rgba(255,255,255,0.35), rgba(255,255,255,0) 45%, rgba(0,0,0,0.25) 100%)'}} />
				</div>
				<svg width={b.s} height={b.s} style={{position: 'absolute', inset: 0, overflow: 'visible'}}><FaceN x={b.s / 2} y={b.s / 2 + b.s * 0.04} r={b.s * 0.36} mood={b.mood} open={b.open ?? 0} f={10} seed={3} look={0} /></svg>
			</div>
		))}
		{(t.badges || []).map((b, i) => (
			<div key={i} style={{position: 'absolute', left: b.x, top: b.y, transform: `translate(-50%,-50%) rotate(${b.r ?? -4}deg)`, background: b.c, border: '8px solid #0b1328', borderRadius: 26, padding: '6px 28px', boxShadow: '0 12px 0 rgba(0,0,0,0.4)', ...txt('#fff', b.fs ?? 110), WebkitTextStroke: '0px', textShadow: 'none', color: b.c === '#ffd23f' ? '#0b1328' : '#fff'}}><Tx t={b.t} /></div>
		))}
		{t.top && <div style={{position: 'absolute', top: 28, left: 0, right: 0, display: 'flex', justifyContent: 'center', ...txt(t.topc || '#fff', t.top.length > 16 ? 112 : 140)}}><Tx t={t.top} /></div>}
		{t.bot && <div style={{position: 'absolute', bottom: 34, left: 0, right: 0, display: 'flex', justifyContent: 'center', ...txt(t.botc || '#ffd23f', t.bot.length > 18 ? 108 : 132)}}><Tx t={t.bot} /></div>}
	</AbsoluteFill>
);
export const ThumbComps: React.FC = () => (
	<>
		{Object.entries(TH as Record<string, Th>).map(([id, t]) => (
			<Composition key={id} id={`T-${id}`} component={Thumb as any} defaultProps={{t}} durationInFrames={TLS[t.tl].total} fps={60} width={1920} height={1080} />
		))}
	</>
);

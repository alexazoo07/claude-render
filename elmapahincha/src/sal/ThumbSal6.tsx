// Miniatura 6 — estilo "¿La más fuerte del mundo?" (v22 U7): mapa | rayo | tormenta
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Fonts} from '../fonts';
import {bboxOf} from '../v5/WorldLayer5';
import {YEL, RED, Pill} from '../v21/Thumbs21b';
import {StickerX, Storm} from '../v21/Thumbs21c';
import {Bg, Vig, TT, SplitBolt, RightClip, Zap} from '../v22/Thumbs22b';

const camAt = (k: string, sx: number, sy: number, z: number) => {
	const b = bboxOf(k);
	return {x: (b.x0 + b.x1) / 2 + (960 - sx) / z, y: (b.y0 + b.y1) / 2 + (540 - sy) / z, z};
};
const Glow: React.FC<{c: string; children: React.ReactNode}> = ({c, children}) => (
	<div style={{position: 'absolute', inset: 0, filter: `drop-shadow(0 0 12px ${c}) drop-shadow(0 0 36px ${c})`}}>{children}</div>
);
export const ThumbSal6: React.FC = () => (
	<AbsoluteFill><Fonts />
		<div style={{position: 'absolute', inset: 0, filter: 'brightness(1.12)'}}><Bg cam={camAt('ARG', 470, 620, 1.25)} dark={0} mood="panic" /></div>
		<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 25% 50%, rgba(255,250,225,0.22), rgba(255,250,225,0) 60%)'}} />
		<RightClip><Storm /></RightClip>
		<SplitBolt x={960} />
		<StickerX k="ARG" w={420} x={420} y={620} m="terror" look={[0.6, 0]} rot={-5} face={0.95} fdy={-0.2} />
		<Glow c="#B46BFF"><StickerX k="ENG" w={700} x={1450} y={610} m="rage" look={[-0.6, 0]} rot={4} /></Glow>
		<Zap x={1130} y={330} s={150} rot={14} /><Zap x={1820} y={880} s={130} rot={-12} />
		<Pill x={420} y={985} size={74} bg="#fff" col={RED}>9.400 €</Pill>
		<Pill x={1450} y={985} size={74} bg={YEL}>346.000 €</Pill>
		<TT parts={[['¿CUÁNTO COBRA UN'], ['FUTBOLISTA?', YEL]]} size={108} style={{top: 20}} />
	</AbsoluteFill>
);

// 198 · thumbnails in the channel style (relief map with flag countries + faces, Lilita text, balls)
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Fonts} from '../fonts';
import {INK} from '../v12/Atlas';
import {Txt, Top, Bottom, VSb} from '../v18/Thumbs18';
import {SimMap} from './SimMap';
import {Ball, Flag} from './UI198';
import {TEAMS, S} from './sim';

const B: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill style={{background: '#2A72BA', overflow: 'hidden'}}><Fonts />{children}</AbsoluteFill>;
const Shade: React.FC = () => <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(4,10,24,0.55) 0%, rgba(4,10,24,0) 24%, rgba(4,10,24,0) 70%, rgba(4,10,24,0.6) 100%)'}} />;
const At: React.FC<{x: number; y: number; children: React.ReactNode; rot?: number}> = ({x, y, children, rot = 0}) => <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg)`}}>{children}</div>;

// A · conquest map + Argentina survivor
export const T198a: React.FC = () => (
	<B>
		<SimMap cam={{x: 1850, y: 860, z: 0.62}} ev={4214} faceOv={{}} faceMin={9999} />
		<Shade />
		<At x={960} y={560}><Ball k="ARG" d={430} mood="angry" /></At>
		<At x={500} y={620} rot={-10}><Ball k="ESP" d={210} mood="scared" /></At>
		<At x={1420} y={620} rot={10}><Ball k="ENG" d={210} mood="panic" /></At>
		<Top size={140}>198 SELECCIONES</Top>
		<Bottom size={170} color="#FFD23F">SOLO QUEDA 1</Bottom>
	</B>
);
// B · Spain's empire vs Argentina
export const T198b: React.FC = () => (
	<B>
		<SimMap cam={{x: 1900, y: 820, z: 0.6}} ev={5926} faceOv={{}} faceMin={9999} />
		<Shade />
		<At x={560} y={560}><Ball k="ESP" d={360} mood="smug" /></At>
		<VSb />
		<At x={1360} y={560}><Ball k="ARG" d={360} mood="angry" /></At>
		<Top size={140}>198 SELECCIONES</Top>
		<Bottom size={160}>¿QUIÉN SOBREVIVE?</Bottom>
	</B>
);
// C · the 198 flags crossed out, one survives
export const T198c: React.FC = () => {
	const order = TEAMS.map((t, i) => i).sort((a, b) => TEAMS[a].es.localeCompare(TEAMS[b].es, 'es'));
	const win = S.el[S.el.length - 1][2];
	return (
		<B>
			<SimMap cam={{x: 1915, y: 900, z: 0.56}} ev={0} faceOv={{}} faceMin={9999} dim={0.35} />
			<div style={{position: 'absolute', left: 70, top: 230, display: 'grid', gridTemplateColumns: 'repeat(22, 74px)', gap: 7}}>
				{order.map((i) => (
					<div key={i} style={{position: 'relative'}}>
						<Flag f={TEAMS[i].flag} w={74} r={4} grey={i !== win} />
						{i !== win && <svg viewBox="0 0 10 10" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}><path d="M2 1.5 L8 8.5 M8 1.5 L2 8.5" stroke="#FF2A3D" strokeWidth={1.4} strokeLinecap="round" /></svg>}
					</div>
				))}
			</div>
			<At x={960} y={590}><Ball k="ARG" d={380} mood="cool" /></At>
			<Top size={150}>198 SELECCIONES</Top>
			<Bottom size={170} color="#FFD23F">SOLO QUEDA 1</Bottom>
		</B>
	);
};
// D · big "198 → 1"
export const T198d: React.FC = () => (
	<B>
		<SimMap cam={{x: 1900, y: 840, z: 0.62}} ev={2180} faceOv={{}} faceMin={9999} />
		<Shade />
		<At x={960} y={520}><div style={{display: 'flex', alignItems: 'center', gap: 30}}><Txt size={330} color="#FFFFFF">198</Txt><Txt size={220} color="#FFD23F">→</Txt><Txt size={330} color="#F0141F">1</Txt></div></At>
		<At x={300} y={820} rot={-8}><Ball k="BRA" d={220} mood="panic" /></At>
		<At x={1620} y={820} rot={8}><Ball k="MEX" d={220} mood="angry" /></At>
		<Top size={130}>LAS SELECCIONES LUCHAN</Top>
		<Bottom size={150} color="#FFD23F">HASTA QUE QUEDA 1</Bottom>
	</B>
);
// E · zoom on the empires: Spain eating the world, tiny Argentina
export const T198e: React.FC = () => (
	<B>
		<SimMap cam={{x: 1650, y: 900, z: 0.82}} ev={5900} faceOv={{}} faceMin={9999} />
		<Shade />
		<At x={1200} y={540}><Ball k="ESP" d={420} mood="smug" /></At>
		<At x={470} y={690} rot={-6}><Ball k="ARG" d={180} mood="angry" /></At>
		<Top size={140}>198 SELECCIONES</Top>
		<Bottom size={160} color="#FFD23F">¿QUIÉN GANA?</Bottom>
	</B>
);
void INK;

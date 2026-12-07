// miniaturas liga de selecciones j1 (kit v21/v22)
import React from 'react';
import {AbsoluteFill, registerRoot, Still} from 'remotion';
import {Fonts} from '../fonts';
import {YEL, RED} from '../v21/Thumbs21b';
import {StickerX} from '../v21/Thumbs21c';
import {TT, Bg, Vig, Rays, Sparkles, Confetti, BallX, VsX, Cup, Crown, RightClip, SplitBolt} from '../v22/Thumbs22b';
import {LILITA} from '../fonts';
import {INK} from '../v21/Atlas21';

const SA = {x: 1250, y: 1210, z: 1.05};
const TEN = ['ARG', 'COL', 'BRA', 'URY', 'ECU', 'PRY', 'CHL', 'VEN', 'PER', 'BOL'];

const Big: React.FC<{t: string; x: number; y: number; s: number; c?: string; rot?: number}> = ({t, x, y, s, c = '#fff', rot = 0}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg)`, fontFamily: LILITA, fontSize: s, lineHeight: 1, color: c, WebkitTextStroke: `${s * 0.09}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${s * 0.05}px 0 ${INK}, 0 ${s * 0.1}px ${s * 0.1}px rgba(0,0,0,0.5)`, whiteSpace: 'nowrap'}}>{t}</div>
);

// 1. 10 selecciones en anillo + copa: ¿quién gana?
export const TL1: React.FC = () => (
	<AbsoluteFill><Fonts />
		<Bg cam={SA} blur={3} dark={0.3} mood="happy" />
		<Vig o={0.55} />
		<Sparkles seed={4} n={16} box={[500, 260, 1420, 860]} />
		<Cup x={960} y={575} h={430} />
		{TEN.map((k, i) => {
			const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
			return <BallX key={k} k={k} d={k === 'ARG' || k === 'BRA' ? 215 : 185} x={960 + Math.cos(a) * 650} y={575 + Math.sin(a) * 255} m={k === 'ARG' ? 'rage' : k === 'COL' ? 'evil' : i % 2 ? 'shock' : 'evil'} look={[-Math.cos(a) * 0.6, -Math.sin(a) * 0.5]} />;
		})}
		<TT parts={[['LIGA DE'], ['SELECCIONES', YEL]]} size={120} style={{top: 20}} />
		<TT parts={[['¿QUIÉN', '#fff'], ['GANA?', RED]]} size={130} style={{top: 905}} />
	</AbsoluteFill>
);
// 2. Colombia líder con corona, Argentina quinta llorando
export const TL2: React.FC = () => (
	<AbsoluteFill><Fonts />
		<Bg cam={SA} blur={2} dark={0.3} />
		<RightClip><Rays cx="70%" cy="55%" /><Confetti seed={6} n={40} /></RightClip>
		<SplitBolt x={960} />
		<StickerX k="ARG" w={560} x={470} y={600} m="cry" look={[0.4, -0.2]} />
		<Big t="5º" x={250} y={330} s={230} c={RED} rot={-10} />
		<StickerX k="COL" w={560} x={1450} y={620} m="evil" look={[-0.4, 0]} />
		<Crown x={1450} y={300} w={300} rot={8} />
		<Big t="1º" x={1720} y={380} s={200} c={YEL} rot={10} />
		<TT parts={[['¿ARGENTINA'], ['QUINTA?!', RED]]} size={124} style={{top: 20}} />
		<TT parts={[['COLOMBIA', YEL], ['LÍDER']]} size={110} style={{top: 920}} />
	</AbsoluteFill>
);
// 3. ARG vs ECU 0-0
export const TL3: React.FC = () => (
	<AbsoluteFill><Fonts />
		<Bg cam={{x: 1190, y: 1180, z: 1.5}} blur={5} dark={0.35} mood="worried" />
		<Vig o={0.6} />
		<StickerX k="ARG" w={600} x={430} y={590} m="shock" look={[0.6, 0]} />
		<StickerX k="ECU" w={540} x={1500} y={580} m="evil" look={[-0.6, 0]} />
		<Big t="0-0" x={960} y={560} s={300} />
		<TT parts={[['ARGENTINA'], ['NO PUDO', RED]]} size={122} style={{top: 22}} />
		<TT parts={[['CON'], ['ECUADOR', YEL]]} size={122} style={{top: 910}} />
	</AbsoluteFill>
);
// 4. simulación: balón + "simulamos una liga"
export const TL4: React.FC = () => (
	<AbsoluteFill><Fonts />
		<Bg cam={SA} blur={4} dark={0.3} />
		<Rays c1="#2B7BD8" c2="#1C5BB0" cx="50%" cy="58%" />
		<Confetti seed={9} n={50} />
		<BallX k="ARG" d={330} x={330} y={600} m="rage" look={[0.5, 0]} />
		<BallX k="BRA" d={330} x={1590} y={600} m="shock" look={[-0.5, 0]} />
		<VsX x={960} y={600} d={250} />
		<BallX k="URY" d={200} x={700} y={850} m="evil" look={[0.3, -0.4]} />
		<BallX k="COL" d={200} x={1220} y={850} m="evil" look={[-0.3, -0.4]} />
		<TT parts={[['SIMULÉ UNA'], ['LIGA', YEL]]} size={130} style={{top: 30}} />
		<TT parts={[['DE SELECCIONES', '#fff']]} size={96} style={{top: 190}} />
	</AbsoluteFill>
);
// 5. Uruguay 88'
export const TL5: React.FC = () => (
	<AbsoluteFill><Fonts />
		<Bg cam={{x: 1300, y: 1380, z: 1.6}} blur={4} dark={0.35} />
		<RightClip><Rays c1="#5CBFEB" c2="#2E8BC0" cx="70%" cy="55%" /></RightClip>
		<SplitBolt x={960} />
		<BallX k="CHL" d={400} x={470} y={640} m="cry" look={[0.5, 0]} />
		<Big t="0-0" x={470} y={300} s={180} />
		<StickerX k="URY" w={560} x={1440} y={630} m="evil" look={[-0.5, 0]} />
		<Big t="88'" x={1440} y={260} s={240} c={YEL} rot={-6} />
		<TT parts={[['GOL EN EL'], ['88\'', YEL]]} size={128} style={{top: 920}} />
		<TT parts={[['URUGUAY', '#5CBFEB'], ['LO HIZO', '#fff']]} size={110} style={{top: 20}} />
	</AbsoluteFill>
);

const R: React.FC = () => (
	<>
		{[TL1, TL2, TL3, TL4, TL5].map((C, i) => <Still key={i} id={`TL${i + 1}`} component={C} width={1920} height={1080} />)}
	</>
);
registerRoot(R);

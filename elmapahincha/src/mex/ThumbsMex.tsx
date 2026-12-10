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

const NA = {x: 1050, y: 620, z: 1.25};
export const TM1: React.FC = () => (
	<AbsoluteFill><Fonts />
		<Bg cam={NA} blur={2} dark={0.3} mood="happy" />
		<Vig o={0.5} />
		<Sparkles seed={5} n={14} box={[400, 200, 1520, 860]} />
		<Confetti seed={4} n={50} />
		<StickerX k="MEX" w={760} x={960} y={600} m="evil" look={[0, -0.2]} />
		<Cup x={1500} y={480} h={420} />
		<TT parts={[['¿Y SI'], ['MÉXICO', '#3FD47A']]} size={140} style={{top: 20}} />
		<TT parts={[['GANABA EL'], ['MUNDIAL?', YEL]]} size={130} style={{top: 905}} />
	</AbsoluteFill>
);
export const TM2: React.FC = () => (
	<AbsoluteFill><Fonts />
		<Bg cam={NA} blur={2} dark={0.3} />
		<RightClip><Rays c1="#1E9E55" c2="#0E7A3E" cx="70%" cy="55%" /><Confetti seed={6} n={40} /></RightClip>
		<SplitBolt x={960} />
		<BallX k="ENG" d={430} x={470} y={600} m="cry" look={[0.5, 0]} />
		<StickerX k="MEX" w={600} x={1450} y={620} m="evil" look={[-0.4, 0]} />
		<Big t="3-2" x={960} y={560} s={230} c={YEL} />
		<TT parts={[['MÉXICO ROMPE'], ['LA MALDICIÓN', RED]]} size={118} style={{top: 20}} />
		<TT parts={[['¡A CUARTOS!', '#3FD47A']]} size={120} style={{top: 920}} />
	</AbsoluteFill>
);
export const TM3: React.FC = () => (
	<AbsoluteFill><Fonts />
		<Bg cam={{x: 1300, y: 700, z: 0.8}} blur={3} dark={0.3} />
		<Vig o={0.55} />
		<Sparkles seed={8} n={14} box={[500, 200, 1420, 800]} />
		<StickerX k="MEX" w={620} x={960} y={610} m="evil" look={[0, 0]} />
		<Crown x={960} y={250} w={320} rot={-6} />
		<BallX k="ESP" d={250} x={300} y={640} m="cry" look={[0.6, 0]} />
		<BallX k="ARG" d={250} x={1620} y={640} m="cry" look={[-0.6, 0]} />
		<TT parts={[['MÉXICO', '#3FD47A'], ['CAMPEÓN']]} size={130} style={{top: 20}} />
		<TT parts={[['DEL MUNDO', YEL]]} size={140} style={{top: 905}} />
	</AbsoluteFill>
);
export const TM4: React.FC = () => (
	<AbsoluteFill><Fonts />
		<Bg cam={NA} blur={2} dark={0.35} />
		<Vig o={0.5} />
		<Sparkles seed={5} n={14} box={[400, 200, 1520, 860]} />
		<StickerX k="MEX" w={600} x={480} y={600} m="shock" look={[0.5, 0]} />
		<Big t="3,7%" x={1330} y={540} s={300} c={YEL} rot={-4} />
		<TT parts={[['¿MÉXICO'], ['CAMPEÓN?', '#3FD47A']]} size={140} style={{top: 20}} />
		<TT parts={[['SOLO UN 3,7% DE OPCIONES']]} size={90} style={{top: 930}} />
	</AbsoluteFill>
);
export const TM5: React.FC = () => (
	<AbsoluteFill><Fonts />
		<Bg cam={{x: 1300, y: 700, z: 0.8}} blur={2} dark={0.3} />
		<Vig o={0.5} />
		<Sparkles seed={5} n={14} box={[400, 200, 1520, 860]} />
		<StickerX k="MEX" w={560} x={960} y={600} m="evil" look={[0, 0]} />
		{(['ENG', 'NOR', 'ARG', 'ESP'] as const).map((k, i) => <BallX key={k} k={k} d={220} x={[260, 520, 1400, 1660][i]} y={[480, 780, 780, 480][i]} m="cry" look={[i < 2 ? 0.6 : -0.6, 0]} />)}
		<TT parts={[['LOS ELIMINÓ'], ['A TODOS', RED]]} size={140} style={{top: 20}} />
		<TT parts={[['MÉXICO CAMPEÓN', '#3FD47A']]} size={110} style={{top: 920}} />
	</AbsoluteFill>
);
const R: React.FC = () => (<>{[TM1, TM2, TM3, TM4, TM5].map((C, i) => <Still key={i} id={`TM${i + 1}`} component={C} width={1920} height={1080} />)}</>);
registerRoot(R);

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

const EU = {x: 1980, y: 420, z: 1.6};
const CELc = '#5CBFEB';
export const TU1: React.FC = () => (
	<AbsoluteFill><Fonts />
		<Bg cam={EU} blur={2} dark={0.3} mood="happy" />
		<Vig o={0.5} />
		<Sparkles seed={5} n={14} box={[400, 200, 1520, 860]} />
		<Confetti seed={4} n={40} />
		<StickerX k="URY" w={520} x={700} y={600} m="evil" look={[0.3, -0.2]} />
		<Cup x={1300} y={540} h={460} />
		<TT parts={[['URUGUAY', CELc], ['EN LA']]} size={140} style={{top: 20}} />
		<TT parts={[['EUROCOPA', YEL]]} size={150} style={{top: 900}} />
	</AbsoluteFill>
);
export const TU2: React.FC = () => (
	<AbsoluteFill><Fonts />
		<Bg cam={EU} blur={2} dark={0.3} />
		<RightClip><Rays c1="#3B9FE0" c2="#1C6FB8" cx="70%" cy="55%" /><Confetti seed={6} n={40} /></RightClip>
		<SplitBolt x={960} />
		<BallX k="ENG" d={430} x={470} y={600} m="cry" look={[0.5, 0]} />
		<StickerX k="URY" w={470} x={1450} y={620} m="evil" look={[-0.4, 0]} />
		<Big t="4-3" x={960} y={560} s={230} c={YEL} />
		<TT parts={[['FINAL EN'], ['WEMBLEY', RED]]} size={130} style={{top: 20}} />
		<TT parts={[['URUGUAY CAMPEÓN', CELc]]} size={110} style={{top: 920}} />
	</AbsoluteFill>
);
export const TU3: React.FC = () => (
	<AbsoluteFill><Fonts />
		<Bg cam={EU} blur={3} dark={0.3} />
		<Vig o={0.55} />
		<StickerX k="URY" w={480} x={960} y={600} m="evil" look={[0, 0]} />
		{(['ESP', 'FRA', 'ITA', 'ENG'] as const).map((k, i) => <BallX key={k} k={k} d={230} x={[270, 520, 1400, 1650][i]} y={[470, 790, 790, 470][i]} m={i % 2 ? 'terror' : 'shock'} look={[i < 2 ? 0.6 : -0.6, 0]} />)}
		<TT parts={[['¿Y SI URUGUAY', CELc]]} size={130} style={{top: 20}} />
		<TT parts={[['JUGARA LA EURO?', YEL]]} size={130} style={{top: 905}} />
	</AbsoluteFill>
);
export const TU4: React.FC = () => (
	<AbsoluteFill><Fonts />
		<Bg cam={EU} blur={2} dark={0.35} />
		<Vig o={0.5} />
		<Sparkles seed={5} n={14} box={[400, 200, 1520, 860]} />
		<StickerX k="URY" w={460} x={480} y={600} m="shock" look={[0.5, 0]} />
		<Big t="1,7%" x={1330} y={540} s={300} c={YEL} rot={-4} />
		<TT parts={[['¿URUGUAY', CELc], ['GANA LA EURO?']]} size={120} style={{top: 20}} />
		<TT parts={[['10.000 SIMULACIONES']]} size={100} style={{top: 920}} />
	</AbsoluteFill>
);
export const TU5: React.FC = () => (
	<AbsoluteFill><Fonts />
		<Bg cam={EU} blur={3} dark={0.3} mood="happy" />
		<Sparkles seed={8} n={14} box={[500, 200, 1420, 800]} />
		<StickerX k="URY" w={520} x={960} y={620} m="evil" look={[0, 0]} />
		<Crown x={960} y={250} w={320} rot={-6} />
		<BallX k="ESP" d={250} x={330} y={640} m="cry" look={[0.6, 0]} />
		<BallX k="FRA" d={250} x={1600} y={640} m="cry" look={[-0.6, 0]} />
		<TT parts={[['URUGUAY', CELc], ['CAMPEÓN']]} size={130} style={{top: 20}} />
		<TT parts={[['DE EUROPA', YEL]]} size={150} style={{top: 900}} />
	</AbsoluteFill>
);
const R: React.FC = () => (<>{[TU1, TU2, TU3, TU4, TU5].map((C, i) => <Still key={i} id={`TU${i + 1}`} component={C} width={1920} height={1080} />)}</>);
registerRoot(R);

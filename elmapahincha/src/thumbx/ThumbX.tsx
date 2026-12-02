import React from 'react';
import {AbsoluteFill, Img, Still, registerRoot, staticFile} from 'remotion';
import {Fonts, LILITA} from '../fonts';
const INK = '#15161C';
const T: React.FC<{t: string; x: number; color: string}> = ({t, x, color}) => (
	<div style={{position: 'absolute', left: x, top: 34, transform: 'translateX(-50%)', fontFamily: LILITA, fontSize: 172, lineHeight: 1, color, WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 15px 0 ${INK}, 0 26px 30px rgba(0,0,0,0.5)`, whiteSpace: 'nowrap'}}>{t}</div>
);
const X: React.FC = () => (
	<AbsoluteFill>
		<Fonts />
		<Img src={staticFile('tmp/thumbx_bg.png')} style={{width: 1920, height: 1080, objectFit: 'cover'}} />
		<T t="$1.000M" x={480} color="#7CFF8A" />
		<T t="$1" x={1490} color="#FFFFFF" />
	</AbsoluteFill>
);
const Root: React.FC = () => <Still id="THX" component={X} width={1920} height={1080} />;
registerRoot(Root);

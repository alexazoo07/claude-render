import React from 'react';
import {AbsoluteFill, registerRoot, Composition, useCurrentFrame} from 'remotion';
import {Fonts} from '../fonts';
import {PitchBG, PlayersLayer, playersAt, ballWorld, Play, PCam} from './Pitch';
const PLAY: Play = {att: 'h', t0: 0, out: 'post', end: 200, evs: [
	{t: 0, x: 48, y: 30, who: 6}, {t: 30, x: 60, y: 18, who: 8, kind: 'pass'}, {t: 60, x: 74, y: 20, who: 8, kind: 'dribble'},
	{t: 85, x: 84, y: 38, who: 9, kind: 'pass'}, {t: 105, x: 105, y: 30.6, z: 1.4, who: 9, kind: 'shot'}]};
const T: React.FC = () => {
	const f = useCurrentFrame();
	const b = ballWorld(PLAY, f);
	const c: PCam = {lx: Math.max(30, Math.min(75, b[0])), ly: 30, dist: 62, h: 28, F: 1900};
	return <AbsoluteFill><Fonts /><PitchBG c={c} f={f} home={['#74ACDF', '#FFFFFF']} away={['#FFDD00', '#034EA2']} /><PlayersLayer c={c} sprites={playersAt(PLAY, f, f, 0)} ball={b} home="ar" away="ec" f={f} /></AbsoluteFill>;
};
const R: React.FC = () => <Composition id="TP" component={T} durationInFrames={200} fps={60} width={1920} height={1080} />;
registerRoot(R);

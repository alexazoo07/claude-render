import React from 'react';
import {Composition} from 'remotion';
import {VideoAbr, TOTAL} from './VideoAbr';
export const RootAbr: React.FC = () => (
	<>
		<Composition id="VABR" component={VideoAbr} durationInFrames={TOTAL} fps={60} width={1920} height={1080} />
	</>
);

import React from 'react';
import {Composition} from 'remotion';
import {VideoSal, TOTAL} from './VideoSal';
export const RootSal: React.FC = () => (
	<>
		<Composition id="VSAL" component={VideoSal} durationInFrames={TOTAL} fps={60} width={1920} height={1080} />
	</>
);

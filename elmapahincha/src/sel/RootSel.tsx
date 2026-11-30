import React from 'react';
import {Composition, Still} from 'remotion';
import {VideoSel, TOTAL} from './VideoSel';
import {ThumbSel} from './ThumbsSel';
export const RootSel: React.FC = () => (
	<>
		<Composition id="VSEL" component={VideoSel} durationInFrames={TOTAL} fps={60} width={1920} height={1080} />
		{[1, 2, 3, 4, 5].map((v) => <Still key={v} id={`TSEL-${v}`} component={() => <ThumbSel v={v} />} width={1920} height={1080} />)}
	</>
);

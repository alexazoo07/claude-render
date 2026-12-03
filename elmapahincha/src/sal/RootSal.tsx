import {ThumbSal6} from './ThumbSal6';
import React from 'react';
import {Composition} from 'remotion';
import {Still} from 'remotion';
import {VideoSal, TOTAL} from './VideoSal';
import {ThumbSal} from './ThumbsSal';
export const RootSal: React.FC = () => (
	<>
		<Composition id="VSAL" component={VideoSal} durationInFrames={TOTAL} fps={60} width={1920} height={1080} />
		<Still id="TSAL-6" component={ThumbSal6} width={1920} height={1080} />
		{[1, 2, 3, 4, 5].map((v) => <Still key={v} id={`TSAL-${v}`} component={() => <ThumbSal v={v} />} width={1920} height={1080} />)}
	</>
);

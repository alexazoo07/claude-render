import React from 'react';
import {Composition, Still} from 'remotion';
import {VideoBan, TOTAL} from './VideoBan';
import {ThumbBan} from './ThumbsBan';
import {ThumbVS} from './ThumbVS';
export const RootBan: React.FC = () => (
	<>
		<Composition id="VBAN" component={VideoBan} durationInFrames={TOTAL} fps={60} width={1920} height={1080} />
		{[1, 2, 3, 4, 5].map((v) => <Still key={v} id={`TBAN-${v}`} component={() => <ThumbBan v={v} />} width={1920} height={1080} />)}
		<Still id="TBAN-VS" component={ThumbVS} width={1920} height={1080} />
	</>
);

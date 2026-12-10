import React from 'react';
import {registerRoot, Composition, Still} from 'remotion';
import {VideoCol, VCOL_TOTAL} from './VideoCol';
import {T27a, T27b, T27c, T27d, T27e} from './ThumbsCol';
const R: React.FC = () => (
	<>
		<Composition id="VCOL" component={VideoCol} durationInFrames={VCOL_TOTAL} fps={60} width={1920} height={1080} />
		{[T27a, T27b, T27c, T27d, T27e].map((C, i) => <Still key={i} id={`TCOL${i + 1}`} component={C} width={1920} height={1080} />)}
	</>
);
registerRoot(R);

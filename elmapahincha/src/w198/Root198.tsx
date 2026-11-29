import React from 'react';
import {Composition, Still} from 'remotion';
import {MapTestA, MapTestB, MapTestC} from './Test198';
import {Video198, TOTAL} from './Video198';
import {T198a, T198b, T198c, T198d, T198e} from './Thumbs198';
export const Root198: React.FC = () => (
	<>
		<Composition id="V198" component={Video198} durationInFrames={TOTAL} fps={60} width={1920} height={1080} />
		{[T198a, T198b, T198c, T198d, T198e].map((C, i) => <Still key={i} id={`T198-${i + 1}`} component={C} width={1920} height={1080} />)}
		<Still id="MapA" component={MapTestA} width={1920} height={1080} />
		<Still id="MapB" component={MapTestB} width={1920} height={1080} />
		<Still id="MapC" component={MapTestC} width={1920} height={1080} />
	</>
);

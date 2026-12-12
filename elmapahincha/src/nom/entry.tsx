import React from 'react';
import {registerRoot, Composition} from 'remotion';
import {VideoNom, NOM_TOTAL} from './VideoNom';
import {VideoNom2} from './VideoNom2';
import {VideoNom3, NOM3_TOTAL} from './VideoNom3';
const R: React.FC = () => (
	<>
		<Composition id="VNOM" component={VideoNom} durationInFrames={NOM_TOTAL} fps={60} width={1920} height={1080} />
		<Composition id="VNOM2" component={VideoNom2} durationInFrames={NOM_TOTAL} fps={60} width={1920} height={1080} />
		<Composition id="VNOM3" component={VideoNom3} durationInFrames={NOM3_TOTAL} fps={60} width={1920} height={1080} />
	</>
);
registerRoot(R);

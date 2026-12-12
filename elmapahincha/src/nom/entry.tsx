import React from 'react';
import {registerRoot, Composition} from 'remotion';
import {VideoNom, NOM_TOTAL} from './VideoNom';
const R: React.FC = () => <Composition id="VNOM" component={VideoNom} durationInFrames={NOM_TOTAL} fps={60} width={1920} height={1080} />;
registerRoot(R);

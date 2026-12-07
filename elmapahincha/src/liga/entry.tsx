import React from 'react';
import {registerRoot, Composition} from 'remotion';
import {VideoLiga, TOTAL} from './VideoLiga';
const R: React.FC = () => <Composition id="VLIGA" component={VideoLiga} durationInFrames={TOTAL} fps={60} width={1920} height={1080} />;
registerRoot(R);

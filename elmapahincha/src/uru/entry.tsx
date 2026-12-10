import React from 'react';
import {registerRoot, Composition} from 'remotion';
import {VideoUru, TOTAL} from './VideoUru';
const R: React.FC = () => <Composition id="VURU" component={VideoUru} durationInFrames={TOTAL} fps={60} width={1920} height={1080} />;
registerRoot(R);

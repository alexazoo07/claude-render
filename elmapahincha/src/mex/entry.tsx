import React from 'react';
import {registerRoot, Composition} from 'remotion';
import {VideoMex, TOTAL} from './VideoMex';
const R: React.FC = () => <Composition id="VMEX" component={VideoMex} durationInFrames={TOTAL} fps={60} width={1920} height={1080} />;
registerRoot(R);

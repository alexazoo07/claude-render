import React from 'react';
import {Composition} from 'remotion';
import {VideoSel, TOTAL} from './VideoSel';
export const RootSel: React.FC = () => <Composition id="VSEL" component={VideoSel} durationInFrames={TOTAL} fps={60} width={1920} height={1080} />;

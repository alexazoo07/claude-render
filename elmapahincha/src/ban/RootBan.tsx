import React from 'react';
import {Composition} from 'remotion';
import {VideoBan, TOTAL} from './VideoBan';
export const RootBan: React.FC = () => <Composition id="VBAN" component={VideoBan} durationInFrames={TOTAL} fps={60} width={1920} height={1080} />;

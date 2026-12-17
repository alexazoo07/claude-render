import React from 'react';
import {Composition} from 'remotion';
import {Vueltas, vueltasFrames} from './Vueltas';
export const RootVueltas: React.FC = () => (<Composition id="Vueltas" component={Vueltas} durationInFrames={vueltasFrames()} fps={60} width={1920} height={1080} />);

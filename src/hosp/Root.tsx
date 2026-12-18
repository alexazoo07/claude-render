import React from 'react';
import {Composition} from 'remotion';
import {Video, DUR} from './Video';
import {Test} from './Test';
import {TestS} from './TestS';
export const Root: React.FC = () => (
  <>
    <Composition id="HospES" component={Video} durationInFrames={DUR} fps={60} width={1920} height={1080} defaultProps={{audioOnly: false}} />
    <Composition id="HTest" component={Test} durationInFrames={60} fps={60} width={1920} height={1080} />
    <Composition id="HStory" component={TestS} durationInFrames={17} fps={60} width={1920} height={1080} />
  </>
);
